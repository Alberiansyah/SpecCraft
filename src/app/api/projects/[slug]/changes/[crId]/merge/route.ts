import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects, changeRequests, prdVersions, validationResults } from "@/lib/db/schema";
import { eq, and, ne, desc } from "drizzle-orm";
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
  const projInit = db.select().from(projects).where(eq(projects.slug, params.slug)).get();
  if (!projInit) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const crInit = db
    .select()
    .from(changeRequests)
    .where(and(eq(changeRequests.id, params.crId), eq(changeRequests.projectId, projInit.id)))
    .get();
  if (!crInit) return NextResponse.json({ error: "Change Request tidak ditemukan" }, { status: 404 });
  if (crInit.status === "merged_to_baseline") {
    return NextResponse.json(
      { error: `${crInit.crCode} sudah pernah digabung ke Master PRD${crInit.mergedVersionNo ? ` (v${crInit.mergedVersionNo})` : ""}.` },
      { status: 409 }
    );
  }
  if (!crInit.deltaPrdMarkdown?.trim()) {
    return NextResponse.json({ error: "Delta PRD masih kosong — generate dulu sebelum digabung" }, { status: 400 });
  }

  const stamp = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  const txResult = db.transaction((tx) => {
    const claim = tx
      .update(changeRequests)
      .set({ status: "merged_to_baseline", updatedAt: Date.now() })
      .where(and(eq(changeRequests.id, crInit.id), ne(changeRequests.status, "merged_to_baseline")))
      .run();
    if (claim.changes === 0) return null;

    const proj = tx.select().from(projects).where(eq(projects.id, projInit.id)).get() ?? projInit;
    const cr = tx.select().from(changeRequests).where(eq(changeRequests.id, crInit.id)).get() ?? crInit;
    const safeDelta = demoteH2Headings((cr.deltaPrdMarkdown ?? "").trim());
    const deltaEntry = `\n\n---\n\n> **Merged Change (${cr.crCode} · ${stamp})**: ${cr.title} — Risk Gate: \`${cr.riskLevel.toUpperCase()}\`\n\n${safeDelta}\n`;

    const last = tx
      .select({ versionNo: prdVersions.versionNo, contentMd: prdVersions.contentMd })
      .from(prdVersions)
      .where(eq(prdVersions.projectId, proj.id))
      .orderBy(desc(prdVersions.versionNo))
      .limit(1)
      .get();
    const baseMd = last?.contentMd?.trim()
      ? last.contentMd.trim()
      : `# ${proj.name}\n\n${proj.meta?.snapshotSummary ? `## Konteks Baseline\n\n${proj.meta.snapshotSummary}` : proj.ideaRaw}`;
    const fullMd = baseMd + deltaEntry;
    const mergedMnc = Array.from(new Set([...(proj.mustNotChangeJson ?? []), ...(cr.mustNotChange ?? [])]));
    const kind = normalizeKind(proj.meta?.kind);
    const srcName =
      kind === "new" && proj.sourceProjectId && !proj.cloneOptions
        ? tx.select({ name: projects.name }).from(projects).where(eq(projects.id, proj.sourceProjectId)).get()?.name ?? null
        : null;
    const checks = validateByKind(fullMd, proj.outputLanguage, kind, srcName);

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

    const nextStatus = proj.status === "final" ? "final" : "draft";
    tx.update(projects)
      .set({ mustNotChangeJson: mergedMnc, status: nextStatus, updatedAt: Date.now() })
      .where(eq(projects.id, proj.id))
      .run();

    tx.update(changeRequests)
      .set({ mergedVersionNo: versionNo, updatedAt: Date.now() })
      .where(eq(changeRequests.id, cr.id))
      .run();

    return { versionNo, crCode: cr.crCode, mergedMncCount: mergedMnc.length };
  });

  if (txResult === null) {
    return NextResponse.json(
      { error: `${crInit.crCode} sudah pernah digabung ke Master PRD.` },
      { status: 409 }
    );
  }

  return NextResponse.json({
    ok: true,
    version_no: txResult.versionNo,
    cr_code: txResult.crCode,
    must_not_change_count: txResult.mergedMncCount,
  });
}
