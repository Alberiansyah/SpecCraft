import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects, changeRequests, changeImpactedFiles, pagePrototypes } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { latestVersion } from "@/lib/generator";
import { generateTasksMd } from "@/lib/tasks";
import { agentPrompt } from "@/lib/prompts";
import { buildIncrementalAgentPrompt } from "@/lib/delta";
import JSZip from "jszip";

export async function GET(req: NextRequest, ctx: { params: { slug: string } }) {
  const project = db.select().from(projects).where(eq(projects.slug, ctx.params.slug)).get();
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const { searchParams } = new URL(req.url);
  const rawMode = searchParams.get("mode");
  const mode = rawMode === "commit" ? "commit" : rawMode === "tasks" ? "tasks" : rawMode === "zip" ? "zip" : "paste";
  const filename = searchParams.get("filename") === "PRD" ? "PRD.md" : `prd-${project.slug}.md`;

  const latest = await latestVersion(project.id);
  const crs = db.select().from(changeRequests).where(eq(changeRequests.projectId, project.id)).all();
  const protos = db.select().from(pagePrototypes).where(eq(pagePrototypes.projectId, project.id)).all();

  if (mode === "zip") {
    const zip = new JSZip();
    const date = latest ? new Date(latest.createdAt).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
    const frontmatter = latest
      ? `---\nname: ${project.name}\nslug: ${project.slug}\nversion: ${latest.versionNo}\ndate: ${date}\nlanguage: ${latest.language}\nstatus: ${project.status}\nmodel: ${latest.model ?? "-"}\n---\n\n`
      : "";

    if (latest) {
      zip.file("PRD.md", frontmatter + latest.contentMd);
      zip.file(
        "tasks.md",
        generateTasksMd({
          projectName: project.name,
          slug: project.slug,
          versionNo: latest.versionNo,
          language: latest.language,
          prdMd: latest.contentMd,
        })
      );
      zip.file(
        "AGENT_PROMPT.txt",
        agentPrompt({
          projectName: project.name,
          prd: latest.contentMd,
          designMd: project.designMd ?? null,
          kind: project.meta?.kind === "change" || project.meta?.kind === "feature" ? project.meta.kind : "new",
          stackHint: project.meta?.platform ?? null,
        })
      );
    }

    if (project.designMd?.trim()) {
      zip.file("DESIGN.md", project.designMd);
    }

    if (project.meta?.snapshotSummary?.trim()) {
      zip.file("BASELINE_SNAPSHOT.md", project.meta.snapshotSummary);
    }

    const mnc = project.mustNotChangeJson ?? [];
    if (mnc.length) {
      zip.file(
        "MUST_NOT_CHANGE.md",
        `# Wajib Tidak Berubah — ${project.name}\n\n${mnc.map((x) => `- [LOCKED] ${x}`).join("\n")}\n`
      );
    }

    for (const cr of crs) {
      if (!cr.deltaPrdMarkdown?.trim()) continue;
      const files = db
        .select()
        .from(changeImpactedFiles)
        .where(eq(changeImpactedFiles.changeRequestId, cr.id))
        .all();
      zip.file(`deltas/${cr.crCode}.md`, `# ${cr.crCode} — ${cr.title}\n\nRisk Gate: \`${cr.riskLevel.toUpperCase()}\`\nStatus: \`${cr.status}\`\n\n${cr.deltaPrdMarkdown}`);
      zip.file(
        `deltas/${cr.crCode}-AGENT-PROMPT.txt`,
        buildIncrementalAgentPrompt({
          projectName: project.name,
          crCode: cr.crCode,
          title: cr.title,
          riskLevel: cr.riskLevel,
          mustNotChange: cr.mustNotChange ?? [],
          impactedFiles: files.map((f) => ({ filePath: f.filePath, changeType: f.changeType, note: f.note })),
          deltaMarkdown: cr.deltaPrdMarkdown,
        })
      );
    }

    for (const p of protos) {
      if (!p.htmlContent?.trim()) continue;
      zip.file(`prototypes/${p.pageKey}.html`, p.htmlContent);
    }

    const readme = [
      `# ${project.name} — Spec Bundle`,
      ``,
      `Diekspor dari SpecCraft / PRDForge v3.0 pada ${date}.`,
      ``,
      `## Isi Paket`,
      latest ? `- \`PRD.md\` (v${latest.versionNo}) — Dokumen spesifikasi utama` : null,
      latest ? `- \`tasks.md\` — Checklist implementasi berurutan` : null,
      latest ? `- \`AGENT_PROMPT.txt\` — Prompt siap tempel (frontend-first + anti-slop)` : null,
      project.designMd?.trim() ? `- \`DESIGN.md\` — Design tokens & aturan visual` : null,
      mnc.length ? `- \`MUST_NOT_CHANGE.md\` — Daftar guardrail terkunci` : null,
      crs.some((c) => c.deltaPrdMarkdown?.trim()) ? `- \`deltas/\` — Delta PRD & Incremental Prompt tiap Change Request` : null,
      protos.some((p) => p.htmlContent?.trim()) ? `- \`prototypes/\` — HTML/CSS standalone prototype per halaman` : null,
    ]
      .filter(Boolean)
      .join("\n");
    zip.file("README.md", readme);

    db.update(projects)
      .set({ exportCountCommit: sql`${projects.exportCountCommit} + 1` })
      .where(eq(projects.id, project.id))
      .run();

    const buf = await zip.generateAsync({ type: "uint8array" });
    return new Response(Buffer.from(buf), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="spec-bundle-${project.slug}.zip"`,
      },
    });
  }

  if (!latest) return NextResponse.json({ error: "PRD belum ada" }, { status: 404 });

  if (mode === "tasks") {
    const tasksMd = generateTasksMd({
      projectName: project.name,
      slug: project.slug,
      versionNo: latest.versionNo,
      language: latest.language,
      prdMd: latest.contentMd,
    });
    return new Response(tasksMd, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="tasks-${project.slug}.md"`,
      },
    });
  }

  db.update(projects)
    .set(
      mode === "commit"
        ? { exportCountCommit: sql`${projects.exportCountCommit} + 1` }
        : { exportCountPaste: sql`${projects.exportCountPaste} + 1` }
    )
    .where(eq(projects.id, project.id))
    .run();

  if (mode === "paste") {
    return NextResponse.json({ content_md: latest.contentMd, language: latest.language, version_no: latest.versionNo });
  }

  const date = new Date(latest.createdAt).toISOString().slice(0, 10);
  const frontmatter = [
    "---",
    `name: ${project.name}`,
    `slug: ${project.slug}`,
    `version: ${latest.versionNo}`,
    `date: ${date}`,
    `language: ${latest.language}`,
    `status: ${project.status}`,
    `model: ${latest.model ?? "-"}`,
    "---",
    "",
  ].join("\n");
  return new Response(frontmatter + latest.contentMd, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
