import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects, prdVersions, validationResults, clarifications, changeRequests, pagePrototypes, projectSnapshots } from "@/lib/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { computePrdMetrics } from "@/lib/validate";
import { designMdAllowed, normalizeKind } from "@/lib/prompts";

async function findProject(slug: string) {
  return db.select().from(projects).where(eq(projects.slug, slug)).get() ?? null;
}

export async function GET(_req: NextRequest, ctx: { params: { slug: string } }) {
  const project = await findProject(ctx.params.slug);
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const latest = db
    .select()
    .from(prdVersions)
    .where(eq(prdVersions.projectId, project.id))
    .orderBy(desc(prdVersions.versionNo))
    .limit(1)
    .get() ?? null;

  let latestPrd = null;
  if (latest) {
    const vals = db.select().from(validationResults).where(eq(validationResults.prdVersionId, latest.id)).all();
    latestPrd = {
      version_no: latest.versionNo,
      language: latest.language,
      content_md: latest.contentMd,
      model: latest.model,
      prompt_tokens: latest.promptTokens,
      completion_tokens: latest.completionTokens,
      created_at: latest.createdAt,
      trigger: latest.trigger,
      validations: vals.map((v) => ({ check_key: v.checkKey, status: v.status, detail: v.detail })),
      metrics: computePrdMetrics(latest.contentMd, latest.language),
    };
  }

  let sourceProject = null;
  if (project.sourceProjectId) {
    const src = db.select().from(projects).where(eq(projects.id, project.sourceProjectId)).get();
    if (src) sourceProject = { slug: src.slug, name: src.name };
  }

  const crCount = db
    .select({ c: sql<number>`count(*)` })
    .from(changeRequests)
    .where(eq(changeRequests.projectId, project.id))
    .get()?.c ?? 0;

  const protoCount = db
    .select({ c: sql<number>`count(*)` })
    .from(pagePrototypes)
    .where(eq(pagePrototypes.projectId, project.id))
    .get()?.c ?? 0;

  const snapCount = db
    .select({ c: sql<number>`count(*)` })
    .from(projectSnapshots)
    .where(eq(projectSnapshots.projectId, project.id))
    .get()?.c ?? 0;

  const kind = normalizeKind(project.meta?.kind);
  const designApplicable = designMdAllowed(kind);

  return NextResponse.json({
    project: {
      id: project.id,
      slug: project.slug,
      name: project.name,
      status: project.status,
      idea_raw: project.ideaRaw,
      meta: project.meta,
      output_language: project.outputLanguage,
      source_project_id: project.sourceProjectId,
      is_clone: Boolean(project.cloneOptions),
      design_applicable: designApplicable,
      design_md: designApplicable ? project.designMd : null,
      design_md_model: designApplicable ? project.designMdModel : null,
      design_md_at: designApplicable ? project.designMdAt : null,
      repo_path: project.repoPath,
      repo_context_at: project.repoContextAt,
      repo_context_stats: project.repoContextStats,
      must_not_change: project.mustNotChangeJson ?? [],
      preflight: project.preflightJson ?? null,
      change_count: Number(crCount),
      prototype_count: Number(protoCount),
      snapshot_count: Number(snapCount),
      updated_at: project.updatedAt,
    },
    source_project: sourceProject,
    latest_prd: latestPrd,
  });
}

export async function PATCH(req: NextRequest, ctx: { params: { slug: string } }) {
  const project = await findProject(ctx.params.slug);
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const patch: Record<string, unknown> = { updatedAt: Date.now() };
  if (body.name !== undefined) patch.name = String(body.name);
  if (body.output_language !== undefined) patch.outputLanguage = body.output_language === "en" ? "en" : "id";
  if (body.status !== undefined) {
    if (!["ide", "klarifikasi", "draft", "final"].includes(body.status)) {
      return NextResponse.json({ error: "status tidak valid" }, { status: 400 });
    }
    patch.status = body.status;
  }
  if (body.meta !== undefined) {
    if (!body.meta || typeof body.meta !== "object" || Array.isArray(body.meta)) {
      return NextResponse.json({ error: "meta harus berupa object" }, { status: 400 });
    }
    const incoming = body.meta as Record<string, unknown>;
    const merged = { ...(project.meta ?? {}) } as Record<string, unknown>;
    for (const k of ["targetUser", "platform", "notes", "contractNote", "designPreset"]) {
      if (typeof incoming[k] === "string") merged[k] = incoming[k];
    }
    if (typeof incoming.designNotes === "string") {
      merged.designNotes = incoming.designNotes.trim().slice(0, 4000);
    }
    if (incoming.kind === "new" || incoming.kind === "feature" || incoming.kind === "change") {
      merged.kind = incoming.kind;
    }
    if (typeof incoming.snapshotSummary === "string") {
      merged.snapshotSummary = incoming.snapshotSummary;
    }
    patch.meta = merged;
  }
  if (Array.isArray(body.must_not_change)) {
    patch.mustNotChangeJson = body.must_not_change.map((x: unknown) => String(x).trim()).filter(Boolean);
  }
  db.update(projects).set(patch).where(eq(projects.id, project.id)).run();
  const row = await findProject(ctx.params.slug);
  return NextResponse.json({
    project: { id: row!.id, slug: row!.slug, name: row!.name, status: row!.status, output_language: row!.outputLanguage },
  });
}

export async function DELETE(_req: NextRequest, ctx: { params: { slug: string } }) {
  const project = await findProject(ctx.params.slug);
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  // hapus data turunan dulu (validasi → versi → klarifikasi → proyek)
  const versions = db.select({ id: prdVersions.id }).from(prdVersions).where(eq(prdVersions.projectId, project.id)).all();
  for (const v of versions) {
    db.delete(validationResults).where(eq(validationResults.prdVersionId, v.id)).run();
  }
  db.delete(prdVersions).where(eq(prdVersions.projectId, project.id)).run();
  db.delete(clarifications).where(eq(clarifications.projectId, project.id)).run();
  db.delete(projects).where(eq(projects.id, project.id)).run();

  return NextResponse.json({ deleted: true, slug: project.slug });
}
