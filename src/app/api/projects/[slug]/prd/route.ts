import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects, prdVersions, validationResults } from "@/lib/db/schema";
import { uuid } from "@/lib/crypto";
import { eq } from "drizzle-orm";
import { latestVersion, saveVersion } from "@/lib/generator";
import { validateByKind, computePrdMetrics } from "@/lib/validate";
import { normalizeKind } from "@/lib/prompts";
import { formatChecks } from "@/lib/sse";

export async function PUT(req: NextRequest, ctx: { params: { slug: string } }) {
  const project = db.select().from(projects).where(eq(projects.slug, ctx.params.slug)).get();
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const content = String(body.content_md ?? "");
  if (!content.trim()) return NextResponse.json({ error: "content_md kosong" }, { status: 400 });

  const makeVersion = body.make_version !== false;
  const last = await latestVersion(project.id);

  // update konten versi terakhir bila tidak minta versi baru; kalau tidak, buat snapshot manual_save
  if (last && !makeVersion) {
    const kind = normalizeKind(project.meta?.kind);
    const savedAt = Date.now();
    // Proyek hasil Clone Pola memang menyalin PRD sumber, jadi bukan dianggap "kebocoran nama sumber".
    const checks = db.transaction((tx) => {
      tx.update(prdVersions).set({ contentMd: content }).where(eq(prdVersions.id, last.id)).run();
      tx.delete(validationResults).where(eq(validationResults.prdVersionId, last.id)).run();
      const srcName =
        kind === "new" && project.sourceProjectId && !project.cloneOptions
          ? tx.select({ name: projects.name }).from(projects).where(eq(projects.id, project.sourceProjectId)).get()?.name ?? null
          : null;
      const computed = validateByKind(content, last.language, kind, srcName);
      for (const c of computed) {
        tx.insert(validationResults)
          .values({ id: uuid(), prdVersionId: last.id, checkKey: c.key, status: c.status, detail: c.detail })
          .run();
      }
      tx.update(projects).set({ updatedAt: savedAt }).where(eq(projects.id, project.id)).run();
      return computed;
    });
    const formatted = formatChecks(checks);
    return NextResponse.json({
      version_no: last.versionNo,
      saved_at: savedAt,
      revalidated: true,
      checks: formatted,
      validations: formatted,
      metrics: computePrdMetrics(content, last.language),
    });
  }

  const targetLang = last?.language ?? project.outputLanguage;
  const saved = await saveVersion({
    projectId: project.id,
    contentMd: content,
    language: targetLang,
    trigger: "manual_save",
    model: last?.model ?? null,
  });
  const formatted = formatChecks(saved.checks);
  return NextResponse.json({
    version_no: saved.versionNo,
    saved_at: Date.now(),
    checks: formatted,
    validations: formatted,
    metrics: computePrdMetrics(content, targetLang),
  });
}

export async function GET(_req: NextRequest, ctx: { params: { slug: string } }) {
  const project = db.select().from(projects).where(eq(projects.slug, ctx.params.slug)).get();
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
  const latest = await latestVersion(project.id);
  return NextResponse.json({
    content_md: latest?.contentMd ?? null,
    version_no: latest?.versionNo ?? null,
    language: latest?.language ?? project.outputLanguage,
  });
}
