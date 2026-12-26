import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects, prdVersions } from "@/lib/db/schema";
import { uuid } from "@/lib/crypto";
import { eq, like, or, desc, and } from "drizzle-orm";

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 48) || "proyek";

function uniqueSlug(base: string): string {
  let slug = base;
  let i = 2;
  while (db.select().from(projects).where(eq(projects.slug, slug)).all().length) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q");
  const conds = [];
  if (status) conds.push(eq(projects.status, status));
  if (q) conds.push(or(like(projects.name, `%${q}%`), like(projects.ideaRaw, `%${q}%`)));
  const rows = db
    .select()
    .from(projects)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(projects.updatedAt))
    .all();

  // Info PRD terakhir per proyek (untuk pemilih sumber Clone & indikator hasil generate)
  const allVersions = db
    .select({
      projectId: prdVersions.projectId,
      versionNo: prdVersions.versionNo,
      language: prdVersions.language,
      trigger: prdVersions.trigger,
    })
    .from(prdVersions)
    .orderBy(prdVersions.versionNo)
    .all();
  const prdInfo = new Map<string, { versionNo: number; language: string; trigger: string; count: number }>();
  for (const v of allVersions) {
    const prev = prdInfo.get(v.projectId);
    prdInfo.set(v.projectId, {
      versionNo: v.versionNo,
      language: v.language,
      trigger: v.trigger,
      count: (prev?.count ?? 0) + 1,
    });
  }

  return NextResponse.json({
    items: rows.map((r) => {
      const prd = prdInfo.get(r.id);
      const kind = (r.meta?.kind === "change" || r.meta?.kind === "feature" ? r.meta.kind : "new") as "new" | "feature" | "change";
      return {
        id: r.id,
        slug: r.slug,
        name: r.name,
        status: r.status,
        output_language: r.outputLanguage,
        updated_at: r.updatedAt,
        idea_snippet: r.ideaRaw.slice(0, 140),
        source_project_id: r.sourceProjectId,
        kind,
        is_clone: Boolean(r.cloneOptions),
        has_design_md: kind === "new" && Boolean(r.designMd),
        design_preset: r.meta?.designPreset ?? null,
        latest_prd_version_no: prd?.versionNo ?? null,
        latest_prd_language: prd?.language ?? null,
        latest_prd_trigger: prd?.trigger ?? null,
        prd_version_count: prd?.count ?? 0,
        must_not_change_count: (r.mustNotChangeJson ?? []).length,
        export_count_paste: r.exportCountPaste,
        export_count_commit: r.exportCountCommit,
      };
    }),
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const prdMd = String(body.prd_md ?? "");
  const idea = String(body.idea_raw ?? "").trim() || (prdMd.trim() ? "PRD diimport langsung dari file (proyek sumber/referensi — jangan digenerate ulang)." : "");
  if (idea.length < 20) {
    return NextResponse.json({ error: "Ide minimal 20 karakter" }, { status: 400 });
  }
  const name = String(body.name ?? "").trim() || idea.split(/\s+/).slice(0, 8).join(" ");
  const id = uuid();
  const slug = uniqueSlug(slugify(name));
  const rawMeta = body.meta && typeof body.meta === "object" && !Array.isArray(body.meta) ? (body.meta as Record<string, unknown>) : {};
  const kind: "new" | "feature" | "change" =
    rawMeta.kind === "change" || rawMeta.kind === "feature" ? rawMeta.kind : "new";
  const safeMeta = {
    ...(typeof rawMeta.targetUser === "string" ? { targetUser: rawMeta.targetUser } : {}),
    ...(typeof rawMeta.platform === "string" ? { platform: rawMeta.platform } : {}),
    ...(typeof rawMeta.notes === "string" ? { notes: rawMeta.notes } : {}),
    ...(typeof rawMeta.contractNote === "string" ? { contractNote: rawMeta.contractNote } : {}),
    ...(typeof rawMeta.designPreset === "string" ? { designPreset: rawMeta.designPreset } : {}),
    ...(typeof rawMeta.templateId === "string" ? { templateId: rawMeta.templateId } : {}),
    ...(typeof rawMeta.snapshotSummary === "string" ? { snapshotSummary: rawMeta.snapshotSummary } : {}),
    kind,
  };
  const mustNotChange = Array.isArray(body.must_not_change)
    ? body.must_not_change.map((x: unknown) => String(x).trim()).filter(Boolean)
    : [];
  db.insert(projects)
    .values({
      id,
      name,
      slug,
      ideaRaw: idea,
      meta: safeMeta,
      mustNotChangeJson: mustNotChange,
      outputLanguage: body.output_language === "en" ? "en" : "id",
    })
    .run();
  const row = db.select().from(projects).where(eq(projects.id, id)).get();
  // import PRD markdown: simpan langsung sebagai versi pertama (proyek sumber, tanpa generate)
  if (prdMd.trim()) {
    const { saveVersion } = await import("@/lib/generator");
    await saveVersion({
      projectId: id,
      contentMd: prdMd,
      language: body.output_language === "en" ? "en" : "id",
      trigger: "import",
      model: null,
    });
    db.update(projects).set({ status: "draft", updatedAt: Date.now() }).where(eq(projects.id, id)).run();
  }
  return NextResponse.json({ id, slug, name: row?.name, status: row?.status }, { status: 201 });
}
