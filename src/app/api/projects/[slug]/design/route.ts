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

/** Cek DESIGN.md memuat 8 section bernomor (1..8) sesuai struktur wajib di prompt. */
function designDocComplete(md: string): boolean {
  const nums = new Set(Array.from(md.matchAll(/^##\s+(\d+)[.)]?\s+/gm)).map((m) => Number(m[1])));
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
  if (typeof body.preset === "string" && body.preset !== project.meta?.designPreset) {
    db.update(projects)
      .set({ meta: { ...(project.meta ?? {}), designPreset: body.preset }, updatedAt: Date.now() })
      .where(eq(projects.id, project.id))
      .run();
  }

  const parentProj = project.sourceProjectId
    ? db.select().from(projects).where(eq(projects.id, project.sourceProjectId)).get()
    : null;
  const parentDesignCtx =
    kind !== "new" && parentProj?.designMd?.trim()
      ? `\n\nDESIGN.md Produk Induk (${parentProj.name}) — selaraskan token, tipografi, & pola shell:\n${parentProj.designMd.trim()}`
      : "";

  const cfg = getLlmConfig();
  // Streaming supaya model reasoning tidak terpotong timeout non-streaming & user melihat progres.
  const maxTokens = Math.min(cfg.maxTokens, 32000);
  const system = designPrompt(project.outputLanguage, preset);
  const user = `Nama produk: ${project.name}
Jenis PRD: ${kind}
Target user: ${project.meta?.targetUser ?? "(tidak disebut)"}
Platform: ${project.meta?.platform ?? "(lihat PRD)"}
Ide / cakupan:
${project.ideaRaw}${parentDesignCtx}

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
          !designDocComplete(content) &&
          content.trim().length >= 200 &&
          continuations < 2 &&
          finish === "length" &&
          !req.signal.aborted
        ) {
          continuations++;
          send({
            type: "warn",
            message: `DESIGN.md belum utuh (output terpotong max_tokens) — meminta lanjutan #${continuations}…`,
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
          content += cont.content.replace(/^\s*\n+/, "");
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
    model: designApplicable ? project.designMdModel : null,
    generated_at: designApplicable ? project.designMdAt : null,
    validations: ownDesign ? validateDesignMd(ownDesign) : [],
    design_applicable: designApplicable,
    parent_design_available: Boolean(parentProj?.designMd?.trim()),
    parent_project_name: parentProj?.name ?? null,
  });
}
