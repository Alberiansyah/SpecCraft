import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { agentPrompt, designMdAllowed, normalizeKind } from "@/lib/prompts";
import { latestVersion } from "@/lib/generator";
import { eq } from "drizzle-orm";

/**
 * Prompt implementasi siap-copy untuk agentic coding AI.
 * Default: mode RINGKAS — tidak meng-embed PRD/design; merujuk file bundle SpecCraft
 * (docs/spec/PRD.md, tasks.md, dst.) + AGENTS.md di repo target.
 * `?embed=1` (atau `?mode=full`): mode LENGKAP — embed PRD (+ DESIGN.md hanya untuk proyek baru)
 * untuk agent chat tanpa akses file.
 * Komposisi murni — tidak memanggil LLM.
 */
export async function GET(req: NextRequest, ctx: { params: { slug: string } }) {
  const project = db.select().from(projects).where(eq(projects.slug, ctx.params.slug)).get();
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const latest = await latestVersion(project.id);
  if (!latest) {
    return NextResponse.json({ error: "PRD belum ada — generate PRD dulu." }, { status: 400 });
  }

  const kind = normalizeKind(project.meta?.kind);
  const parentProj =
    kind !== "new" && project.sourceProjectId
      ? db.select({ name: projects.name, designMd: projects.designMd }).from(projects).where(eq(projects.id, project.sourceProjectId)).get()
      : null;

  const url = new URL(req.url);
  const embed = url.searchParams.get("mode") === "full" || url.searchParams.get("embed") === "1";
  const ownDesign = designMdAllowed(kind) ? project.designMd : null;
  const prompt = agentPrompt({
    prd: latest.contentMd,
    designMd: ownDesign,
    parentDesignMd: parentProj?.designMd ?? null,
    parentProjectName: parentProj?.name ?? null,
    kind,
    projectName: project.name,
    stackHint: url.searchParams.get("stack_hint") ?? project.meta?.platform ?? null,
    embed,
    prdFile: url.searchParams.get("prd_file") ?? undefined,
    bundleDir: url.searchParams.get("bundle_dir") ?? undefined,
  });

  if (url.searchParams.get("mode") === "raw") {
    return new NextResponse(prompt, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="agent-prompt-${project.slug}.txt"`,
      },
    });
  }

  return NextResponse.json({
    prompt,
    mode: embed ? "full" : "compact",
    char_count: prompt.length,
    has_design_md: Boolean(ownDesign?.trim()),
    inherited_design: kind === "new" && !ownDesign?.trim() && Boolean(parentProj?.designMd?.trim()),
    parent_design_available: Boolean(parentProj?.designMd?.trim()),
    prd_version: latest.versionNo,
  });
}
