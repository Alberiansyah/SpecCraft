import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getLlmConfig, llmComplete, latestVersion } from "@/lib/generator";
import { preflightPrompt, parsePreflightResult } from "@/lib/preflight";
import { designMdAllowed, normalizeKind } from "@/lib/prompts";

export async function POST(_req: NextRequest, { params }: { params: { slug: string } }) {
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
    const designMd = designMdAllowed(normalizeKind(proj.meta?.kind)) ? proj.designMd : null;
    const { system, user } = preflightPrompt(proj.outputLanguage, latest.contentMd, designMd);
    const raw = await llmComplete(cfg, system, user, 4096);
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
