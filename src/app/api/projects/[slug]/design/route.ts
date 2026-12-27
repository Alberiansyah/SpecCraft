import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getLlmConfig, reasoningField } from "@/lib/llm";
import { mergeUsage, pumpStream } from "@/lib/sse";
import { designMdAllowed, designPrompt, normalizeKind } from "@/lib/prompts";
import { latestVersion } from "@/lib/generator";
import { validateDesignMd } from "@/lib/validate";

export const maxDuration = 300;

/** Cek DESIGN.md memuat 8 section bernomor (1..8) di luar fenced code block. */
function designDocComplete(md: string): boolean {
  const stripped = md.replace(/```[\s\S]*?```/g, "");
  const nums = new Set(Array.from(stripped.matchAll(/^##\s+(\d+)[.)]?\s+/gm)).map((m) => Number(m[1])));
  return [1, 2, 3, 4, 5, 6, 7, 8].every((n) => nums.has(n));
}

/** Buang pembungkus ```markdown ... ``` kalau model tetap menambahkannya. */
function stripWrappingFence(md: string): string {
  const m = md.trim().match(/^```(?:markdown|md)?\s*\r?\n([\s\S]*?)\r?\n```$/i);
  return m ? m[1].trim() : md.trim();
}

/**
 * Generate DESIGN.md untuk proyek — arsitektur visual, token, screen blueprint, & aturan anti-slop.
 * Jika ini proyek feature/change dan induk punya DESIGN.md, selaraskan dengan induk.
 */
export async function POST(req: NextRequest, ctx: { params: { slug: string } }) {
  const project = db.select().from(projects).where(eq(projects.slug, ctx.params.slug)).get();
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const kind = normalizeKind(project.meta?.kind);
  if (!designMdAllowed(kind)) {
    return NextResponse.json(
      {
        error:
          "DESIGN.md hanya untuk proyek greenfield (new / clone). Untuk proyek fitur/perubahan, kontrak visual mengikuti repo target: AGENTS.md / CLAUDE.md, DESIGN.md repo bila ada, dan komponen existing.",
      },
      { status: 400 }
    );
  }

  const latest = await latestVersion(project.id);
  if (!latest) {
    return NextResponse.json(
      { error: "Generate PRD dulu — DESIGN.md disusun dari PRD agar keputusan visual & blueprint layarnya relevan." },
      { status: 400 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const preset = typeof body.preset === "string" ? body.preset : project.meta?.designPreset ?? "auto";
  const instruction = typeof body.instruction === "string" ? body.instruction.trim().slice(0, 3000) : "";
  const existingDesign = project.designMd?.trim() ?? "";
  const mode: "revise" | "fresh" =
    body.mode === "fresh"
      ? "fresh"
      : body.mode === "revise"
        ? existingDesign
          ? "revise"
          : "fresh"
        : instruction && existingDesign
          ? "revise"
          : "fresh";
  const saveNotes = body.save_notes === true;

  let effectiveNotes: string =
    typeof body.design_notes === "string"
      ? body.design_notes.trim().slice(0, 4000)
      : (project.meta?.designNotes ?? "").trim();

  if (saveNotes && instruction) {
    const bullet = `- ${instruction}`;
    const alreadyExists = effectiveNotes
      .split(/\r?\n/)
      .some((line: string) => line.replace(/^[-*]\s*/, "").trim().toLowerCase() === instruction.toLowerCase());
    if (!alreadyExists) {
      effectiveNotes = (effectiveNotes ? `${effectiveNotes}\n${bullet}` : bullet).slice(0, 4000);
    }
  }

  // Persist preset dan arahan UI permanen secara atomik agar tidak menimpa key meta lain
  const metaChanged =
    (typeof body.preset === "string" && body.preset !== project.meta?.designPreset) ||
    effectiveNotes !== (project.meta?.designNotes ?? "").trim();
  if (metaChanged) {
    db.transaction((tx) => {
      const fresh = tx.select({ meta: projects.meta }).from(projects).where(eq(projects.id, project.id)).get();
      const nextMeta = { ...(fresh?.meta ?? {}) };
      if (typeof body.preset === "string") nextMeta.designPreset = body.preset;
      nextMeta.designNotes = effectiveNotes;
      tx.update(projects).set({ meta: nextMeta, updatedAt: Date.now() }).where(eq(projects.id, project.id)).run();
    });
  }

  const notesBlock = effectiveNotes
    ? `\n\nARAHAN & PREFERENSI UI PERMANEN USER (WAJIB DIPATUHI — menang atas default preset bila ada benturan, dan JANGAN dihapus/di-reset saat ganti model atau tema):\n${effectiveNotes}`
    : "";

  const cfg = getLlmConfig();
  // Streaming supaya model reasoning tidak terpotong timeout non-streaming & user melihat progres.
  const maxTokens = Math.min(cfg.maxTokens, 32000);
  const system = designPrompt(project.outputLanguage, preset);
  const user =
    mode === "revise" && existingDesign
      ? `Nama produk: ${project.name}
Jenis PRD: ${kind}
Target user: ${project.meta?.targetUser ?? "(tidak disebut)"}
Platform: ${project.meta?.platform ?? "(lihat PRD)"}${notesBlock}

MODE: REVISI DESIGN.md YANG SUDAH ADA
INSTRUKSI PENYESUAIAN USER (WAJIB diterapkan konsisten ke seluruh section yang relevan — tokens CSS, tipografi, layout, blueprint halaman, komponen, dan state):
${instruction || "Selaraskan DESIGN.md saat ini dengan preset arah visual & arahan permanen user di atas."}

DESIGN.md SAAT INI (pertahankan keputusan baik yang tidak bertentangan dengan instruksi revisi/arahan user):
${existingDesign}

PRD terbaru (v${latest.versionNo}) sebagai referensi fitur & halaman:
${latest.contentMd}

Keluarkan dokumen DESIGN.md lengkap hasil revisi dengan tepat 8 section bernomor (## 1. s/d ## 8.).`
      : `Nama produk: ${project.name}
Jenis PRD: ${kind}
Target user: ${project.meta?.targetUser ?? "(tidak disebut)"}
Platform: ${project.meta?.platform ?? "(lihat PRD)"}
Ide / cakupan:
${project.ideaRaw}${notesBlock}${instruction ? `\n\nINSTRUKSI TAMBAHAN USER (WAJIB diterapkan):\n${instruction}` : ""}

PRD terbaru (v${latest.versionNo}):
${latest.contentMd}

Hasilkan dokumen DESIGN.md lengkap 8 section sesuai instruksi system.`;

  const encoder = new TextEncoder();
  const upstream = await fetch(`${cfg.baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.apiKey}` },
    signal: req.signal,
    body: JSON.stringify({
      model: cfg.model,
      ...reasoningField(cfg),
      stream: true,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  }).catch((e) => (e instanceof Error ? e : new Error(String(e))));

  if (upstream instanceof Error || !upstream.ok) {
    let msg: string;
    if (upstream instanceof Error) msg = upstream.message;
    else {
      const text = await upstream.text().catch(() => "");
      msg = `LLM ${upstream.status} ${upstream.statusText}: ${text.slice(0, 300)}`;
    }
    return NextResponse.json({ error: `LLM gagal menyusun DESIGN.md: ${msg}` }, { status: 502 });
  }

  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: Record<string, unknown>) => {
        if (req.signal.aborted) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
        } catch {}
      };
      try {
        send({ type: "meta", model: cfg.model, effort: cfg.effort || "default", max_tokens: maxTokens });
        const res = await pumpStream(
          upstream as Response,
          (t) => send({ type: "content", text: t }),
          (m) => send({ type: "warn", message: m }),
          (t) => send({ type: "thinking", text: t })
        );

        let content = res.content;
        let finish = res.finish;
        let usage = res.usage;
        let continuations = 0;

        while (
          (!designDocComplete(content) || finish === "length") &&
          content.trim().length >= 200 &&
          continuations < 2 &&
          !req.signal.aborted
        ) {
          continuations++;
          send({
            type: "warn",
            message:
              finish === "length"
                ? `DESIGN.md terpotong (max_tokens) — meminta lanjutan #${continuations}…`
                : `DESIGN.md belum utuh — meminta lanjutan #${continuations}…`,
          });
          const tail = content.slice(-3000);
          const contRes = await fetch(`${cfg.baseUrl}/chat/completions`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.apiKey}` },
            signal: req.signal,
            body: JSON.stringify({
              model: cfg.model,
              ...reasoningField(cfg),
              stream: true,
              max_tokens: maxTokens,
              messages: [
                { role: "system", content: system },
                {
                  role: "user",
                  content:
                    `Kita sedang menyusun dokumen DESIGN.md. Respons terpotong di tengah. ` +
                    `Berikut bagian akhir yang sudah tertulis (jangan diulang, jangan diringkas ulang):\n\n<snip>\n${tail}\n</snip>\n\n` +
                    `Tugas kamu: tulis KELANJUTAN langsung dari titik teks di <snip> berhenti — mulai dari kata/kalimat terakhir yang terpotong, ` +
                    `tanpa pengantar, tanpa mengulang bagian apa pun, dan selesaikan hingga section 8 berakhir lengkap.`,
                },
              ],
            }),
          }).catch((e) => (e instanceof Error ? e : new Error(String(e))));

          if (req.signal.aborted) return;
          if (contRes instanceof Error || !contRes.ok) {
            const msg = contRes instanceof Error ? contRes.message : `LLM ${contRes.status}`;
            send({ type: "error", message: `Lanjutan #${continuations} gagal: ${msg}. DESIGN.md belum tersimpan — coba lagi.` });
            return;
          }
          const cont = await pumpStream(
            contRes as Response,
            (t) => send({ type: "content", text: t }),
            (m) => send({ type: "warn", message: m }),
            (t) => send({ type: "thinking", text: t })
          );
          usage = mergeUsage(usage, cont.usage);
          finish = cont.finish;
          if (!cont.content.trim()) break;
          const chunk = cont.content.replace(/^\s*\n+/, "");
          const startsBlock = /^(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|\||```)/.test(chunk);
          const endsWithNewline = /\n\s*$/.test(content);
          content += startsBlock && !endsWithNewline ? `\n\n${chunk}` : chunk;
        }

        if (req.signal.aborted) return;
        const md = stripWrappingFence(content);
        if (!md || md.length < 200) {
          send({
            type: "error",
            message: "Model tidak menghasilkan DESIGN.md yang layak (kosong / hanya reasoning). Coba ulangi generate.",
          });
          return;
        }
        if (!designDocComplete(md)) {
          send({
            type: "error",
            message: "DESIGN.md belum utuh — section 1–8 tidak lengkap atau output terpotong. Coba ulangi generate.",
          });
          return;
        }

        const now = Date.now();
        db.update(projects)
          .set({ designMd: md, designMdModel: cfg.model, designMdAt: now, updatedAt: now })
          .where(eq(projects.id, project.id))
          .run();

        send({
          type: "done",
          design_md: md,
          design_notes: effectiveNotes,
          mode,
          model: cfg.model,
          generated_at: now,
          validations: validateDesignMd(md),
          continuations,
          finish_reason: finish,
          usage,
        });
      } catch (err) {
        if (!req.signal.aborted) {
          send({ type: "error", message: err instanceof Error ? err.message : "Gagal menyusun DESIGN.md" });
        }
      } finally {
        try { controller.close(); } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

/** PUT: simpan edit manual DESIGN.md dari workspace. */
export async function PUT(req: NextRequest, ctx: { params: { slug: string } }) {
  const project = db.select().from(projects).where(eq(projects.slug, ctx.params.slug)).get();
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  if (!designMdAllowed(normalizeKind(project.meta?.kind))) {
    return NextResponse.json(
      {
        error:
          "DESIGN.md hanya untuk proyek greenfield (new / clone). Kontrak visual proyek fitur/perubahan mengikuti repo target (AGENTS.md / DESIGN.md repo / komponen existing).",
      },
      { status: 400 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const md = String(body.design_md ?? "").trim();
  if (!md) return NextResponse.json({ error: "design_md kosong" }, { status: 400 });

  const now = Date.now();
  db.update(projects)
    .set({ designMd: md, updatedAt: now })
    .where(eq(projects.id, project.id))
    .run();

  return NextResponse.json({
    design_md: md,
    saved_at: now,
    validations: validateDesignMd(md),
  });
}

/** GET: ambil DESIGN.md tersimpan (tanpa generate); ?download=1 → sebagai file. */
export async function GET(req: NextRequest, ctx: { params: { slug: string } }) {
  const project = db.select().from(projects).where(eq(projects.slug, ctx.params.slug)).get();
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
  const kind = normalizeKind(project.meta?.kind);
  const designApplicable = designMdAllowed(kind);
  const ownDesign = designApplicable ? project.designMd : null;
  if (new URL(req.url).searchParams.get("download") === "1") {
    if (!ownDesign?.trim()) {
      return NextResponse.json(
        { error: designApplicable ? "DESIGN.md belum digenerate" : "DESIGN.md tidak berlaku untuk proyek fitur/perubahan — ikuti kontrak visual repo." },
        { status: 404 }
      );
    }
    return new Response(ownDesign, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="DESIGN-${project.slug}.md"`,
      },
    });
  }
  const parentProj =
    project.sourceProjectId && !designApplicable
      ? db.select({ name: projects.name, designMd: projects.designMd }).from(projects).where(eq(projects.id, project.sourceProjectId)).get()
      : null;
  return NextResponse.json({
    design_md: ownDesign,
    design_notes: designApplicable ? (project.meta?.designNotes ?? "") : "",
    model: designApplicable ? project.designMdModel : null,
    generated_at: designApplicable ? project.designMdAt : null,
    validations: ownDesign ? validateDesignMd(ownDesign) : [],
    design_applicable: designApplicable,
    parent_design_available: Boolean(parentProj?.designMd?.trim()),
    parent_project_name: parentProj?.name ?? null,
  });
}
