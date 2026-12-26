import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects, projectSnapshots } from "@/lib/db/schema";
import { and, desc, eq, sql } from "drizzle-orm";
import { uuid } from "@/lib/crypto";
import { getLlmConfig, llmComplete } from "@/lib/llm";
import {
  baselineExtractorPrompt,
  detectSecrets,
  redactSecrets,
  summarizeSnapshotDeterministic,
  type SnapshotType,
} from "@/lib/snapshot";

const ALLOWED_TYPES = new Set<SnapshotType>(["prd_md", "db_schema", "package_json", "folder_tree", "notes"]);

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  const proj = db.select().from(projects).where(eq(projects.slug, params.slug)).get();
  if (!proj) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const items = db
    .select({
      id: projectSnapshots.id,
      snapshot_type: projectSnapshots.snapshotType,
      file_name: projectSnapshots.fileName,
      char_count: sql<number>`length(${projectSnapshots.rawContent})`,
      extracted_summary_md: projectSnapshots.extractedSummaryMd,
      created_at: projectSnapshots.createdAt,
    })
    .from(projectSnapshots)
    .where(eq(projectSnapshots.projectId, proj.id))
    .orderBy(desc(projectSnapshots.createdAt))
    .all();

  return NextResponse.json({
    items,
    baseline_summary: proj.meta?.snapshotSummary ?? "",
  });
}

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const proj = db.select().from(projects).where(eq(projects.slug, params.slug)).get();
  if (!proj) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as {
    snapshots?: { snapshot_type?: string; file_name?: string; raw_content?: string }[];
    run_ai_extract?: boolean;
  };

  // Mode 1: Simpan snapshot baru
  if (Array.isArray(body.snapshots) && body.snapshots.length > 0) {
    const inserted: { snapshotType: string; fileName: string; rawContent: string }[] = [];
    const secretWarnings: { fileName: string; pattern: string; sample: string }[] = [];

    for (const s of body.snapshots.slice(0, 10)) {
      const raw = String(s.raw_content ?? "").trim();
      if (!raw) continue;
      const t = ALLOWED_TYPES.has(s.snapshot_type as SnapshotType)
        ? (s.snapshot_type as SnapshotType)
        : "notes";
      const fileName = String(s.file_name ?? `${t}.txt`).trim().slice(0, 120) || `${t}.txt`;
      const warnings = detectSecrets(raw);
      for (const w of warnings) secretWarnings.push({ fileName, ...w });
      const safeRaw = redactSecrets(raw).slice(0, 60000);

      db.insert(projectSnapshots)
        .values({
          id: uuid(),
          projectId: proj.id,
          snapshotType: t,
          fileName,
          rawContent: safeRaw,
          extractedSummaryMd: "",
        })
        .run();
      inserted.push({ snapshotType: t, fileName, rawContent: safeRaw });
    }

    if (!inserted.length) {
      return NextResponse.json({ error: "Tidak ada isi snapshot yang valid" }, { status: 400 });
    }

    const allSnaps = db
      .select()
      .from(projectSnapshots)
      .where(eq(projectSnapshots.projectId, proj.id))
      .orderBy(desc(projectSnapshots.createdAt))
      .all();

    let summary = summarizeSnapshotDeterministic(allSnaps);
    let aiUsed = false;
    let aiError: string | null = null;

    if (body.run_ai_extract) {
      const cfg = getLlmConfig();
      if (!cfg.apiKey) {
        aiError = "API Key LLM belum diatur di halaman Pengaturan";
      } else {
        try {
          const { system, user } = baselineExtractorPrompt(proj.outputLanguage, allSnaps);
          const extracted = await llmComplete(cfg, system, user, 4096);
          if (extracted.trim().length > 40) {
            summary = extracted.trim();
            aiUsed = true;
          } else {
            aiError = "Model tidak mengembalikan ringkasan baseline yang memadai";
          }
        } catch (e) {
          // Snapshot tetap aman dengan ringkasan deterministik, tetapi error LLM wajib dilaporkan ke UI.
          aiError = e instanceof Error ? e.message : String(e);
        }
      }
    }

    const nextMeta = { ...(proj.meta ?? {}), snapshotSummary: summary };
    db.update(projects)
      .set({ meta: nextMeta, updatedAt: Date.now() })
      .where(eq(projects.id, proj.id))
      .run();

    return NextResponse.json({
      saved: inserted.length,
      ai_extracted: aiUsed,
      ai_error: aiError,
      secret_warnings: secretWarnings,
      baseline_summary: summary,
    });
  }

  // Mode 2: Hanya jalankan AI Baseline Extractor dari snapshot yang sudah tersimpan
  if (body.run_ai_extract) {
    const allSnaps = db
      .select()
      .from(projectSnapshots)
      .where(eq(projectSnapshots.projectId, proj.id))
      .all();
    if (!allSnaps.length) {
      return NextResponse.json({ error: "Belum ada snapshot tersimpan untuk diekstrak" }, { status: 400 });
    }
    const cfg = getLlmConfig();
    if (!cfg.apiKey) {
      return NextResponse.json({ error: "API Key LLM belum diatur di halaman Pengaturan" }, { status: 400 });
    }
    const { system, user } = baselineExtractorPrompt(proj.outputLanguage, allSnaps);
    let extracted = "";
    try {
      extracted = await llmComplete(cfg, system, user, 4096);
    } catch (e) {
      return NextResponse.json(
        { error: `LLM gagal mengekstrak snapshot: ${e instanceof Error ? e.message : String(e)}` },
        { status: 502 }
      );
    }
    const summary = extracted.trim() || summarizeSnapshotDeterministic(allSnaps);

    db.update(projects)
      .set({ meta: { ...(proj.meta ?? {}), snapshotSummary: summary }, updatedAt: Date.now() })
      .where(eq(projects.id, proj.id))
      .run();

    return NextResponse.json({
      ai_extracted: Boolean(extracted.trim()),
      ai_error: extracted.trim() ? null : "Model mengembalikan ringkasan kosong",
      baseline_summary: summary,
    });
  }

  return NextResponse.json({ error: "Payload snapshot kosong" }, { status: 400 });
}

export async function DELETE(req: NextRequest, { params }: { params: { slug: string } }) {
  const proj = db.select().from(projects).where(eq(projects.slug, params.slug)).get();
  if (!proj) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Parameter id wajib" }, { status: 400 });

  const remainingSummary = db.transaction((tx) => {
    const del = tx
      .delete(projectSnapshots)
      .where(and(eq(projectSnapshots.id, id), eq(projectSnapshots.projectId, proj.id)))
      .run();
    if (del.changes === 0) return null;
    const remaining = tx
      .select()
      .from(projectSnapshots)
      .where(eq(projectSnapshots.projectId, proj.id))
      .orderBy(desc(projectSnapshots.createdAt))
      .all();
    const summary = remaining.length ? summarizeSnapshotDeterministic(remaining) : "";
    tx.update(projects)
      .set({ meta: { ...(proj.meta ?? {}), snapshotSummary: summary }, updatedAt: Date.now() })
      .where(eq(projects.id, proj.id))
      .run();
    return summary;
  });

  if (remainingSummary === null) {
    return NextResponse.json({ error: "Snapshot tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, baseline_summary: remainingSummary });
}
