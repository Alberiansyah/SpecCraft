import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects, changeRequests } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { latestVersion, saveVersion } from "@/lib/generator";

/**
 * Gabungkan Change Request (Delta PRD) yang sudah selesai/shipped ke Master PRD induk.
 * Selalu membuat versi baru via saveVersion() — versi lama tetap bisa di-restore kapan saja!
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
  const deltaEntry = `\n\n---\n\n> **Merged Change (${cr.crCode} · ${stamp})**: ${cr.title} — Risk Gate: \`${cr.riskLevel.toUpperCase()}\`\n\n${cr.deltaPrdMarkdown.trim()}\n`;
  const baseMd = latest?.contentMd?.trim()
    ? latest.contentMd.trim()
    : `# ${proj.name}\n\n${proj.meta?.snapshotSummary ? `## Konteks Baseline\n\n${proj.meta.snapshotSummary}` : proj.ideaRaw}`;

  const saved = await saveVersion({
    projectId: proj.id,
    contentMd: baseMd + deltaEntry,
    language: proj.outputLanguage,
    trigger: "merge_delta",
    triggerDetail: `Merge ${cr.crCode}: ${cr.title}`,
    model: cr.model ?? "merge-delta",
  });

  const mergedMnc = Array.from(new Set([...(proj.mustNotChangeJson ?? []), ...(cr.mustNotChange ?? [])]));
  db.update(projects)
    .set({ mustNotChangeJson: mergedMnc, updatedAt: Date.now() })
    .where(eq(projects.id, proj.id))
    .run();

  db.update(changeRequests)
    .set({ status: "merged_to_baseline", mergedVersionNo: saved.versionNo, updatedAt: Date.now() })
    .where(eq(changeRequests.id, cr.id))
    .run();

  return NextResponse.json({
    ok: true,
    version_no: saved.versionNo,
    cr_code: cr.crCode,
    must_not_change_count: mergedMnc.length,
  });
}
