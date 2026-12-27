import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects, prdVersions } from "@/lib/db/schema";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { saveVersion } from "@/lib/generator";
import { diffLines } from "@/lib/diff";

export async function GET(_req: NextRequest, ctx: { params: { slug: string } }) {
  const project = db.select().from(projects).where(eq(projects.slug, ctx.params.slug)).get();
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
  const rows = db
    .select({
      versionNo: prdVersions.versionNo,
      language: prdVersions.language,
      trigger: prdVersions.trigger,
      triggerDetail: prdVersions.triggerDetail,
      createdAt: prdVersions.createdAt,
      charCount: sql<number>`length(${prdVersions.contentMd})`,
      promptTokens: prdVersions.promptTokens,
      completionTokens: prdVersions.completionTokens,
    })
    .from(prdVersions)
    .where(eq(prdVersions.projectId, project.id))
    .orderBy(desc(prdVersions.versionNo))
    .all();
  return NextResponse.json({
    items: rows.map((r) => ({
      version_no: r.versionNo,
      language: r.language,
      trigger: r.trigger,
      trigger_detail: r.triggerDetail,
      created_at: r.createdAt,
      char_count: Number(r.charCount ?? 0),
      prompt_tokens: r.promptTokens,
      completion_tokens: r.completionTokens,
    })),
  });
}

export async function POST(req: NextRequest, ctx: { params: { slug: string } }) {
  const project = db.select().from(projects).where(eq(projects.slug, ctx.params.slug)).get();
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
  const body = await req.json().catch(() => ({}));

  if (body.action === "diff") {
    const v1 = Number(body.v1);
    const v2 = Number(body.v2);
    if (!Number.isInteger(v1) || !Number.isInteger(v2)) {
      return NextResponse.json({ error: "v1 dan v2 tidak valid" }, { status: 400 });
    }
    const rows = db
      .select({ versionNo: prdVersions.versionNo, contentMd: prdVersions.contentMd })
      .from(prdVersions)
      .where(and(eq(prdVersions.projectId, project.id), inArray(prdVersions.versionNo, [v1, v2])))
      .all();
    const a = rows.find((r) => r.versionNo === v1);
    const b = rows.find((r) => r.versionNo === v2);
    if (!a || !b) return NextResponse.json({ error: "Versi tidak ditemukan" }, { status: 404 });
    return NextResponse.json({ diff: diffLines(a.contentMd, b.contentMd) });
  }

  if (body.action === "restore") {
    const v = Number(body.version_no);
    if (!Number.isInteger(v)) return NextResponse.json({ error: "version_no tidak valid" }, { status: 400 });
    const row = db
      .select()
      .from(prdVersions)
      .where(and(eq(prdVersions.projectId, project.id), eq(prdVersions.versionNo, v)))
      .get();
    if (!row) return NextResponse.json({ error: "Versi tidak ditemukan" }, { status: 404 });
    const saved = await saveVersion({
      projectId: project.id,
      contentMd: row.contentMd,
      language: row.language,
      trigger: "restore",
      triggerDetail: `dari v${row.versionNo}`,
      model: row.model,
    });
    if (row.language && row.language !== project.outputLanguage) {
      db.update(projects).set({ outputLanguage: row.language, updatedAt: Date.now() }).where(eq(projects.id, project.id)).run();
    }
    return NextResponse.json({ new_version_no: saved.versionNo, language: row.language });
  }

  return NextResponse.json({ error: "action tidak dikenal" }, { status: 400 });
}
