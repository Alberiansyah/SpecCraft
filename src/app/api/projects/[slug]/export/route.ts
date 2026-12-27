import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects, changeRequests, changeImpactedFiles, pagePrototypes } from "@/lib/db/schema";
import { eq, inArray, sql } from "drizzle-orm";
import { latestVersion } from "@/lib/generator";
import { generateTasksMd } from "@/lib/tasks";
import { agentPrompt, designMdAllowed, normalizeKind } from "@/lib/prompts";
import { buildIncrementalAgentPrompt } from "@/lib/delta";
import JSZip from "jszip";

const BUNDLE_DIR = "docs/spec";

export async function GET(req: NextRequest, ctx: { params: { slug: string } }) {
  const project = db.select().from(projects).where(eq(projects.slug, ctx.params.slug)).get();
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const { searchParams } = new URL(req.url);
  const rawMode = searchParams.get("mode");
  const mode = rawMode === "commit" ? "commit" : rawMode === "tasks" ? "tasks" : rawMode === "zip" ? "zip" : "paste";
  const filename = searchParams.get("filename") === "PRD" ? "PRD.md" : `prd-${project.slug}.md`;
  const kind = normalizeKind(project.meta?.kind);

  const latest = await latestVersion(project.id);

  if (mode === "zip") {
    const crs = db.select().from(changeRequests).where(eq(changeRequests.projectId, project.id)).all();
    const protos = db.select().from(pagePrototypes).where(eq(pagePrototypes.projectId, project.id)).all();
    const zip = new JSZip();
    const date = latest ? new Date(latest.createdAt).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
    const frontmatter = latest
      ? `---\nname: ${JSON.stringify(project.name)}\nslug: ${JSON.stringify(project.slug)}\nversion: ${latest.versionNo}\ndate: ${date}\nlanguage: ${latest.language}\nstatus: ${project.status}\nmodel: ${JSON.stringify(latest.model ?? "-")}\n---\n\n`
      : "";

    // DESIGN.md milik proyek hanya untuk kind new (greenfield/clone). feature/change memakai kontrak visual repo.
    const ownDesign = designMdAllowed(kind) ? project.designMd?.trim() || null : null;
    const parentProj =
      kind !== "new" && project.sourceProjectId
        ? db
            .select({
              name: projects.name,
              designMd: projects.designMd,
              mustNotChangeJson: projects.mustNotChangeJson,
              meta: projects.meta,
            })
            .from(projects)
            .where(eq(projects.id, project.sourceProjectId))
            .get()
        : null;
    const parentDesign = kind !== "new" ? parentProj?.designMd?.trim() || null : null;

    if (latest) {
      zip.file(`${BUNDLE_DIR}/PRD.md`, frontmatter + latest.contentMd);
      zip.file(
        `${BUNDLE_DIR}/tasks.md`,
        generateTasksMd({
          projectName: project.name,
          slug: project.slug,
          versionNo: latest.versionNo,
          language: latest.language,
          prdMd: latest.contentMd,
        })
      );
      zip.file(
        `${BUNDLE_DIR}/AGENT_PROMPT.txt`,
        agentPrompt({
          projectName: project.name,
          prd: latest.contentMd,
          designMd: ownDesign,
          parentDesignMd: parentDesign,
          parentProjectName: parentProj?.name ?? null,
          kind,
          stackHint: project.meta?.platform ?? null,
          embed: false,
          bundleDir: BUNDLE_DIR,
        })
      );
    }

    if (ownDesign) {
      zip.file(`${BUNDLE_DIR}/DESIGN.md`, ownDesign);
    }
    if (parentDesign) {
      zip.file(`${BUNDLE_DIR}/PARENT_DESIGN.md`, parentDesign);
    }

    const snapshotSummary = project.meta?.snapshotSummary?.trim() || parentProj?.meta?.snapshotSummary?.trim() || "";
    if (snapshotSummary) {
      zip.file(`${BUNDLE_DIR}/BASELINE_SNAPSHOT.md`, snapshotSummary);
    }

    const mnc = Array.from(
      new Set([...(parentProj?.mustNotChangeJson ?? []), ...(project.mustNotChangeJson ?? [])])
    );
    if (mnc.length) {
      zip.file(
        `${BUNDLE_DIR}/MUST_NOT_CHANGE.md`,
        `# Wajib Tidak Berubah — ${project.name}\n\n${mnc.map((x) => `- [LOCKED] ${x}`).join("\n")}\n`
      );
    }

    const crIds = crs.filter((c) => c.deltaPrdMarkdown?.trim()).map((c) => c.id);
    const filesByCr = new Map<string, { filePath: string; changeType: string; note: string | null }[]>();
    if (crIds.length) {
      const allFiles = db
        .select()
        .from(changeImpactedFiles)
        .where(inArray(changeImpactedFiles.changeRequestId, crIds))
        .all();
      for (const f of allFiles) {
        const list = filesByCr.get(f.changeRequestId) ?? [];
        list.push({ filePath: f.filePath, changeType: f.changeType, note: f.note });
        filesByCr.set(f.changeRequestId, list);
      }
    }

    for (const cr of crs) {
      if (!cr.deltaPrdMarkdown?.trim()) continue;
      const files = filesByCr.get(cr.id) ?? [];
      zip.file(`${BUNDLE_DIR}/deltas/${cr.crCode}.md`, `# ${cr.crCode} — ${cr.title}\n\nRisk Gate: \`${cr.riskLevel.toUpperCase()}\`\nStatus: \`${cr.status}\`\n\n${cr.deltaPrdMarkdown}`);
      zip.file(
        `${BUNDLE_DIR}/deltas/${cr.crCode}-AGENT-PROMPT.txt`,
        buildIncrementalAgentPrompt({
          projectName: project.name,
          crCode: cr.crCode,
          title: cr.title,
          riskLevel: cr.riskLevel,
          mustNotChange: cr.mustNotChange ?? [],
          impactedFiles: files,
          deltaMarkdown: cr.deltaPrdMarkdown,
        })
      );
    }

    for (const p of protos) {
      if (!p.htmlContent?.trim()) continue;
      zip.file(`${BUNDLE_DIR}/prototypes/${p.pageKey}.html`, p.htmlContent);
    }

    const readme = [
      `# ${project.name} — Spec Bundle`,
      ``,
      `Diekspor dari SpecCraft / PRDForge v3.0 pada ${date}.`,
      ``,
      `## Cara Pakai`,
      `1. Ekstrak ZIP ini ke root repo target. Di dalam ZIP sudah ada folder \`${BUNDLE_DIR}/\` sehingga file berada di \`${BUNDLE_DIR}/PRD.md\` (jangan ekstrak ke dalam folder \`${BUNDLE_DIR}/\` agar tidak menjadi dobel).`,
      `2. Salin isi \`${BUNDLE_DIR}/AGENT_PROMPT.txt\` sebagai prompt pertama di coding agent (Cursor / Claude Code / Antigravity).`,
      ownDesign ? `3. Salin \`${BUNDLE_DIR}/DESIGN.md\` ke root repo target sebagai \`DESIGN.md\` sebelum mulai coding.` : null,
      kind !== "new"
        ? `3. Kontrak mekanis & aturan visual mengikuti \`AGENTS.md\`/\`CLAUDE.md\` + \`DESIGN.md\` repo target (bila ada) dan komponen existing — jangan buat design system baru.`
        : null,
      ``,
      `## Isi Paket`,
      latest ? `- \`${BUNDLE_DIR}/PRD.md\` (v${latest.versionNo}) — Dokumen spesifikasi utama` : null,
      latest ? `- \`${BUNDLE_DIR}/tasks.md\` — Checklist implementasi berurutan` : null,
      latest ? `- \`${BUNDLE_DIR}/AGENT_PROMPT.txt\` — Prompt ringkas siap tempel (merujuk file bundle + \`AGENTS.md\` repo)` : null,
      ownDesign ? `- \`${BUNDLE_DIR}/DESIGN.md\` — Design tokens & aturan visual (untuk proyek greenfield/clone)` : null,
      parentDesign ? `- \`${BUNDLE_DIR}/PARENT_DESIGN.md\` — Referensi visual read-only dari produk induk (bukan DESIGN.md baru)` : null,
      mnc.length ? `- \`${BUNDLE_DIR}/MUST_NOT_CHANGE.md\` — Daftar guardrail terkunci` : null,
      crs.some((c) => c.deltaPrdMarkdown?.trim()) ? `- \`${BUNDLE_DIR}/deltas/\` — Delta PRD & Incremental Prompt tiap Change Request` : null,
      protos.some((p) => p.htmlContent?.trim()) ? `- \`${BUNDLE_DIR}/prototypes/\` — HTML/CSS standalone prototype per halaman` : null,
    ]
      .filter(Boolean)
      .join("\n");
    zip.file(`${BUNDLE_DIR}/README.md`, readme);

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
    `name: ${JSON.stringify(project.name)}`,
    `slug: ${JSON.stringify(project.slug)}`,
    `version: ${latest.versionNo}`,
    `date: ${date}`,
    `language: ${latest.language}`,
    `status: ${project.status}`,
    `model: ${JSON.stringify(latest.model ?? "-")}`,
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
