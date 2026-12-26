import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects, changeRequests, prdVersions, validationResults } from "@/lib/db/schema";
import { eq, and, ne, desc } from "drizzle-orm";
import { latestVersion } from "@/lib/generator";
import { normalizeKind } from "@/lib/prompts";
import { validateByKind } from "@/lib/validate";
import { uuid } from "@/lib/crypto";

/** Turunkan heading ## -> ### (di luar fenced code block) agar struktur ## 1..N Master PRD tetap utuh. */
function demoteH2Headings(md: string): string {
  const lines = md.split(/\r?\n/);
  let inFence = false;
  return lines
    .map((line) => {
      if (/^\s*```/.test(line)) {
        inFence = !inFence;
        return line;
      }
      if (!inFence && /^##\s+/.test(line)) return `#${line}`;
      return line;
    })
    .join("\n");
}

/**
 * Gabungkan Change Request (Delta PRD) yang sudah selesai/shipped ke Master PRD induk.
 * Atomik via db.transaction() — menolak merge ganda (409 Conflict) dan selalu menjaga versi lama.
 */
export async function POST(_req: NextRequest, { params }: { params: { slug: string; crId: string } }) {
  const proj = db.select().from(projects).where(eq(projects.slug, params.slug)).get();
  if (!proj) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const cr = db
    .select()
    .from(changeRequests)
    .where(and(eq(changeRequests.id, params.crId), eq(changeRequests.projectId, proj.id)))
    .get();
  if (!cr) return NextResponse.json({ error: "Change Request tidak ditemukan" }, { status: 404 });
  if (cr.status === "merged_to_baseline") {
    return NextResponse.json(
      { error: `${cr.crCode} sudah pernah digabung ke Master PRD${cr.mergedVersionNo ? ` (v${cr.mergedVersionNo})` : ""}.` },
      { status: 409 }
    );
  }
  if (!cr.deltaPrdMarkdown?.trim()) {
    return NextResponse.json({ error: "Delta PRD masih kosong — generate dulu sebelum digabung" }, { status: 400 });
  }

  const latest = await latestVersion(proj.id);
  const stamp = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const safeDelta = demoteH2Headings(cr.deltaPrdMarkdown.trim());
  const deltaEntry = `\n\n---\n\n> **Merged Change (${cr.crCode} · ${stamp})**: ${cr.title} — Risk Gate: \`${cr.riskLevel.toUpperCase()}\`\n\n${safeDelta}\n`;
  const baseMd = latest?.contentMd?.trim()
    ? latest.contentMd.trim()
    : `# ${proj.name}\n\n${proj.meta?.snapshotSummary ? `## Konteks Baseline\n\n${proj.meta.snapshotSummary}` : proj.ideaRaw}`;
  const fullMd = baseMd + deltaEntry;
  const mergedMnc = Array.from(new Set([...(proj.mustNotChangeJson ?? []), ...(cr.mustNotChange ?? [])]));
  const kind = normalizeKind(proj.meta?.kind);
  const srcName =
    kind === "new" && proj.sourceProjectId && !proj.cloneOptions
      ? db.select({ name: projects.name }).from(projects).where(eq(projects.id, proj.sourceProjectId)).get()?.name ?? null
      : null;
  const checks = validateByKind(fullMd, proj.outputLanguage, kind, srcName);

  const txResult = db.transaction((tx) => {
    const claim = tx
      .update(changeRequests)
      .set({ status: "merged_to_baseline", updatedAt: Date.now() })
      .where(and(eq(changeRequests.id, cr.id), ne(changeRequests.status, "merged_to_baseline")))
      .run();
    if (claim.changes === 0) return null;

    const last = tx
      .select({ versionNo: prdVersions.versionNo })
      .from(prdVersions)
      .where(eq(prdVersions.projectId, proj.id))
      .orderBy(desc(prdVersions.versionNo))
      .limit(1)
      .get();
    const versionNo = (last?.versionNo ?? 0) + 1;
    const versionId = uuid();
    tx.insert(prdVersions)
      .values({
        id: versionId,
        projectId: proj.id,
        versionNo,
        contentMd: fullMd,
        language: proj.outputLanguage,
        trigger: "merge_delta",
        triggerDetail: `Merge ${cr.crCode}: ${cr.title}`,
        model: cr.model ?? "merge-delta",
      })
      .run();

    for (const c of checks) {
      tx.insert(validationResults)
        .values({ id: uuid(), prdVersionId: versionId, checkKey: c.key, status: c.status, detail: c.detail })
        .run();
    }

    tx.update(projects)
      .set({ mustNotChangeJson: mergedMnc, updatedAt: Date.now() })
      .where(eq(projects.id, proj.id))
      .run();

    tx.update(changeRequests)
      .set({ mergedVersionNo: versionNo, updatedAt: Date.now() })
      .where(eq(changeRequests.id, cr.id))
      .run();

    return versionNo;
  });

  if (txResult === null) {
    return NextResponse.json(
      { error: `${cr.crCode} sudah pernah digabung ke Master PRD.` },
      { status: 409 }
    );
  }

  return NextResponse.json({
    ok: true,
    version_no: txResult,
    cr_code: cr.crCode,
    must_not_change_count: mergedMnc.length,
  });
}
