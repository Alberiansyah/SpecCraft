import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getLlmConfig, llmComplete, latestVersion } from "@/lib/generator";
import { preflightPrompt, parsePreflightResult } from "@/lib/preflight";
import { designMdAllowed, normalizeKind } from "@/lib/prompts";

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const proj = db.select().from(projects).where(eq(projects.slug, params.slug)).get();
  if (!proj) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const latest = await latestVersion(proj.id);
  if (!latest?.contentMd?.trim()) {
    return NextResponse.json({ error: "Belum ada PRD untuk diperiksa" }, { status: 400 });
  }

  const cfg = getLlmConfig();
  if (!cfg.apiKey) {
    return NextResponse.json({ error: "API Key LLM belum diatur di halaman Pengaturan" }, { status: 400 });
  }

  try {
    const kind = normalizeKind(proj.meta?.kind);
    const designMd = designMdAllowed(kind) ? proj.designMd : null;
    const srcProj = proj.sourceProjectId
      ? db.select({ meta: projects.meta, repoContextMd: projects.repoContextMd, mustNotChangeJson: projects.mustNotChangeJson })
          .from(projects)
          .where(eq(projects.id, proj.sourceProjectId))
          .get()
      : null;
    const mustNotChange = Array.from(
      new Set([...(proj.mustNotChangeJson ?? []), ...(srcProj?.mustNotChangeJson ?? [])])
    ).filter(Boolean);
    const contractNote = proj.meta?.contractNote?.trim() || srcProj?.meta?.contractNote?.trim() || "";
    const snap = proj.meta?.snapshotSummary?.trim() || srcProj?.meta?.snapshotSummary?.trim() || "";
    const repo = proj.repoContextMd?.trim() || srcProj?.repoContextMd?.trim() || "";
    const repoContext = [snap, repo].filter(Boolean).join("\n\n");

    const { system, user } = preflightPrompt(proj.outputLanguage, latest.contentMd, {
      kind,
      designMd,
      mustNotChange,
      contractNote,
      repoContext,
    });
    const raw = await llmComplete(cfg, system, user, 4096, req.signal);
    const result = parsePreflightResult(raw, cfg.model);

    db.update(projects)
      .set({ preflightJson: result, updatedAt: Date.now() })
      .where(eq(projects.id, proj.id))
      .run();

    return NextResponse.json({ preflight: result });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Pre-Flight Check gagal" },
      { status: 502 }
    );
  }
}
