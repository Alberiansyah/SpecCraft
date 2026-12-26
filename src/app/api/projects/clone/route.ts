import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { uuid } from "@/lib/crypto";
import { eq } from "drizzle-orm";
import { latestVersion, saveVersion } from "@/lib/generator";
import { normalizeKind } from "@/lib/prompts";
import { validateByKind } from "@/lib/validate";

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

/** Nama fallback dari path folder / URL Git (mis. C:\app\kasir atau https://github.com/u/app.git → "kasir"). */
function repoDisplayName(input: string): string {
  const clean = input.trim().replace(/[?#].*$/, "").replace(/[\\/]+$/, "");
  const base = clean.split(/[\\/]/).pop() || "repo";
  const name = base.replace(/\.git$/i, "").replace(/[-_]+/g, " ").trim();
  return name || "repo";
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const incomingMeta = (body.meta && typeof body.meta === "object" ? body.meta : {}) as Record<string, unknown>;
  const requestedKind: "new" | "feature" | "change" =
    incomingMeta.kind === "change" || incomingMeta.kind === "feature" ? incomingMeta.kind : "new";
  const sourceId = String(body.source_project_id ?? "");
  const repoPathInput = String(body.repo_path ?? "").trim().replace(/^["']|["']$/g, "");

  // ── Mode Clone Pola dari folder lokal / Git repo ──
  // Sumber = aplikasi yang sudah ada (belum tentu punya PRD di SpecCraft). Dipakai untuk rombak total:
  // pindah stack/bahasa, bahasa output, desain UI ulang, dll. Recon & impor kontrak dijalankan klien via endpoint proyek.
  if (!sourceId && repoPathInput && requestedKind === "new") {
    const adjustments = String(body.adjustments ?? body.notes ?? "").trim();
    const finalName = String(body.name ?? "").trim() || `${repoDisplayName(repoPathInput)} (Clone)`;
    const slug = uniqueSlug(slugify(finalName));
    const ideaRaw =
      adjustments ||
      `Clone pola arsitektur dari repo ${repoPathInput} untuk membangun aplikasi baru (stack, bahasa, & desain UI boleh dirombak total).`;

    const meta: { targetUser?: string; platform?: string; notes?: string; designPreset?: string; kind: "new" } = {
      kind: "new",
    };
    if (typeof incomingMeta.targetUser === "string") meta.targetUser = incomingMeta.targetUser;
    if (typeof incomingMeta.platform === "string") meta.platform = incomingMeta.platform;
    if (adjustments) meta.notes = adjustments;
    if (typeof incomingMeta.designPreset === "string") meta.designPreset = incomingMeta.designPreset;

    const id = uuid();
    db.insert(projects)
      .values({
        id,
        name: finalName,
        slug,
        ideaRaw,
        meta,
        outputLanguage: body.output_language === "en" ? "en" : "id",
        status: "ide",
        sourceProjectId: null,
        // Non-null menandai proyek ini hasil Clone Pola (sumber repo lokal / Git)
        cloneOptions: { structure: true, stack: true, apiPatterns: true, criteriaStyle: true },
        repoPath: repoPathInput,
      })
      .run();
    return NextResponse.json(
      { id, slug, name: finalName, status: "ide", repo_path: repoPathInput, source: "repo" },
      { status: 201 }
    );
  }

  const src = db.select().from(projects).where(eq(projects.id, sourceId)).get();
  if (!src) return NextResponse.json({ error: "Proyek sumber tidak ditemukan" }, { status: 404 });

  const srcMeta = src.meta ?? {};

  // ── Mode Clone Pola: sumber = PRD yang sudah selesai (hasil generate / recon) ──
  // Salin PRD versi terakhir + DESIGN.md + konteks repo + Must Not Change sebagai baseline proyek baru.
  if (requestedKind === "new") {
    const srcLatest = await latestVersion(src.id);
    if (!srcLatest) {
      return NextResponse.json(
        { error: "Proyek sumber belum memiliki PRD selesai (hasil generate/recon) untuk di-clone." },
        { status: 400 }
      );
    }

    const srcKind = normalizeKind(srcMeta.kind);
    const adjustments = String(body.adjustments ?? body.notes ?? "").trim();
    const baseIdea = (src.ideaRaw ?? "").trim() || `Clone arsitektur dari ${src.name}`;
    const ideaRaw = adjustments ? `${baseIdea}\n\nCatatan penyesuaian clone: ${adjustments}` : baseIdea;
    const finalName = String(body.name ?? "").trim() || `${src.name} (Clone)`;
    const slug = uniqueSlug(slugify(finalName));
    const srcLanguage = srcLatest.language === "en" ? "en" : "id";

    const meta: {
      targetUser?: string;
      platform?: string;
      notes?: string;
      contractNote?: string;
      designPreset?: string;
      snapshotSummary?: string;
      kind: "new";
    } = { kind: "new" };
    if (typeof srcMeta.targetUser === "string") meta.targetUser = srcMeta.targetUser;
    if (typeof srcMeta.platform === "string") meta.platform = srcMeta.platform;
    if (adjustments) meta.notes = adjustments;
    else if (typeof srcMeta.notes === "string") meta.notes = srcMeta.notes;
    if (typeof srcMeta.contractNote === "string") meta.contractNote = srcMeta.contractNote;
    if (typeof incomingMeta.designPreset === "string") meta.designPreset = incomingMeta.designPreset;
    else if (typeof srcMeta.designPreset === "string") meta.designPreset = srcMeta.designPreset;
    if (typeof srcMeta.snapshotSummary === "string") meta.snapshotSummary = srcMeta.snapshotSummary;

    const id = uuid();
    db.insert(projects)
      .values({
        id,
        name: finalName,
        slug,
        ideaRaw,
        meta,
        outputLanguage: srcLanguage,
        status: "draft",
        sourceProjectId: src.id,
        // Non-null menandai proyek ini hasil Clone Pola (bukan turunan Delta biasa)
        cloneOptions: { structure: true, stack: true, apiPatterns: true, criteriaStyle: true },
        // Clone Pola selalu proyek greenfield ("new"), termasuk saat sumbernya PRD
        // fitur/change. DESIGN.md milik sumber hanya disalin bila sumber memang
        // proyek new yang sah; artefak lama pada proyek non-new diabaikan.
        designMd: srcKind === "new" ? (src.designMd ?? null) : null,
        designMdModel: srcKind === "new" ? (src.designMdModel ?? null) : null,
        designMdAt: srcKind === "new" ? (src.designMdAt ?? null) : null,
        repoPath: src.repoPath ?? null,
        repoContextMd: src.repoContextMd ?? null,
        repoContextAt: src.repoContextAt ?? null,
        repoContextStats: src.repoContextStats ?? null,
        mustNotChangeJson: src.mustNotChangeJson ?? [],
      })
      .run();

    try {
      // Baseline v1 = salinan PRD terakhir sumber. Validasi struktur mengikuti kind
      // sumber (new → 15 section, feature → 11 section, change → 9 section) karena
      // konten yang disalin berasal dari struktur tersebut, tanpa cek source_leakage
      // karena isi PRD memang sengaja di-clone dari proyek sumber.
      const checks = validateByKind(srcLatest.contentMd, srcLanguage, srcKind);
      await saveVersion({
        projectId: id,
        contentMd: srcLatest.contentMd,
        language: srcLanguage,
        trigger: "clone_adapt",
        triggerDetail: `Clone dari ${src.name} (PRD v${srcLatest.versionNo})`,
        model: srcLatest.model ?? null,
        kind: srcKind,
        checks,
      });
    } catch {
      db.delete(projects).where(eq(projects.id, id)).run();
      return NextResponse.json({ error: "Gagal menyalin PRD proyek sumber" }, { status: 500 });
    }

    return NextResponse.json(
      {
        id,
        slug,
        name: finalName,
        status: "draft",
        source_project_id: src.id,
        prd_version_no: 1,
        copied_version_no: srcLatest.versionNo,
      },
      { status: 201 }
    );
  }

  // ── Delta turunan (fitur/perubahan di produk existing): butuh deskripsi fitur baru ──
  const idea = String(body.idea_raw ?? "").trim();
  if (idea.length < 20) {
    return NextResponse.json({ error: "Ide baru minimal 20 karakter" }, { status: 400 });
  }

  const name = String(body.name ?? "").trim() || idea.split(/\s+/).slice(0, 8).join(" ");
  const slug = uniqueSlug(slugify(name));
  const meta = {
    ...(typeof incomingMeta.targetUser === "string" ? { targetUser: incomingMeta.targetUser } : {}),
    ...(typeof incomingMeta.platform === "string" ? { platform: incomingMeta.platform } : {}),
    ...(typeof incomingMeta.notes === "string" ? { notes: incomingMeta.notes } : {}),
    ...(typeof incomingMeta.contractNote === "string" ? { contractNote: incomingMeta.contractNote } : {}),
    kind: requestedKind,
    ...(typeof incomingMeta.designPreset === "string"
      ? { designPreset: incomingMeta.designPreset }
      : srcMeta.designPreset
        ? { designPreset: srcMeta.designPreset }
        : {}),
  };

  const id = uuid();
  db.insert(projects)
    .values({
      id,
      name,
      slug,
      ideaRaw: idea,
      meta,
      outputLanguage: body.output_language === "en" ? "en" : "id",
      sourceProjectId: src.id,
      cloneOptions: null,
    })
    .run();
  return NextResponse.json({ id, slug, name, status: "ide", source_project_id: src.id }, { status: 201 });
}
