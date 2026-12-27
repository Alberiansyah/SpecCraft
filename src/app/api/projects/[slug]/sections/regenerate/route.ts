import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getLlmConfig, reasoningField } from "@/lib/llm";
import { saveVersion, latestVersion, sectionRegenPrompt } from "@/lib/generator";
import { formatChecks, pumpStream } from "@/lib/sse";

export const maxDuration = 600;

export async function POST(req: NextRequest, ctx: { params: { slug: string } }) {
  const project = db.select().from(projects).where(eq(projects.slug, ctx.params.slug)).get();
  if (!project) return new Response(JSON.stringify({ error: "Proyek tidak ditemukan" }), { status: 404 });

  const body = await req.json().catch(() => ({}));
  const sectionHeading = String(body.section_heading ?? "").trim();
  const instruction = String(body.instruction ?? "").trim();
  if (!sectionHeading || !instruction) {
    return new Response(JSON.stringify({ error: "section_heading dan instruction wajib" }), { status: 400 });
  }
  const src = await latestVersion(project.id);
  if (!src) return new Response(JSON.stringify({ error: "PRD belum ada" }), { status: 400 });

  const cfg = getLlmConfig();
  const upstream = await fetch(`${cfg.baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.apiKey}` },
    signal: req.signal,
    body: JSON.stringify({
      model: cfg.model,
      ...reasoningField(cfg),
      stream: true,
      max_tokens: Math.min(cfg.maxTokens, 16384),
      messages: [
        { role: "system", content: sectionRegenPrompt(src.language) },
        {
          role: "user",
          content: `PRD saat ini:\n\n${src.contentMd}\n\nSection yang diregenerasi: "${sectionHeading}"\nInstruksi user: ${instruction}\n\nKeluarkan isi baru section tersebut saja (tanpa heading).`,
        },
      ],
    }),
  }).catch((e) => e);

  if (upstream instanceof Error || !upstream.ok) {
    const msg = upstream instanceof Error ? upstream.message : `LLM ${upstream.status}`;
    return new Response(JSON.stringify({ error: `Gagal regenerate: ${msg}` }), { status: 502 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: Record<string, unknown>) => {
        if (req.signal.aborted) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
        } catch {}
      };
      try {
        send({ type: "meta", model: cfg.model, effort: cfg.effort || "default", max_tokens: Math.min(cfg.maxTokens, 16384) });
        const result = await pumpStream(
          upstream as Response,
          (t) => send({ type: "content", text: t }),
          (m) => send({ type: "warn", message: m }),
          (t) => send({ type: "thinking", text: t })
        );
        if (req.signal.aborted) return;
        const content = result.content.trim();
        if (!content) {
          send({ type: "error", message: "Model mengembalikan output section kosong — section lama dipertahankan." });
          return;
        }
        if (result.finish === "length") {
          send({ type: "warn", message: "Output section terpotong (max_tokens) — periksa hasil bagian akhir." });
        }
        const usage = result.usage;
        // ganti hanya section terpilih di dokumen (hormati CRLF & abaikan # di dalam fenced code block)
        const lines = src.contentMd.split(/\r?\n/);
        const reqNumMatch = sectionHeading.match(/^\s*(?:#+\s*)?(\d+)[.)]/);
        const reqNum = reqNumMatch ? Number(reqNumMatch[1]) : null;
        const cleanHeadingInput = sectionHeading.replace(/^#+\s*/, "").replace(/^\d+[.)]?\s*/, "").trim();
        const searchKey = cleanHeadingInput.toLowerCase().split(/[(&]/)[0].trim();
        if (!reqNum && !searchKey) {
          throw new Error(`Nama section "${sectionHeading}" tidak valid — pilih heading section yang lengkap.`);
        }
        let inFence = false;
        let secIdx = -1;
        // 1) Prioritas utama: cocok nomor section persis (mis. "## 7.")
        if (reqNum !== null) {
          for (let i = 0; i < lines.length; i++) {
            if (/^\s*```/.test(lines[i])) { inFence = !inFence; continue; }
            if (inFence) continue;
            if (new RegExp(`^##\\s+${reqNum}\\.`).test(lines[i])) {
              secIdx = i;
              break;
            }
          }
        }
        // 2) Fallback: cocok nama heading yang tidak kosong
        if (secIdx === -1 && searchKey) {
          inFence = false;
          for (let i = 0; i < lines.length; i++) {
            if (/^\s*```/.test(lines[i])) { inFence = !inFence; continue; }
            if (inFence) continue;
            if (lines[i].startsWith("## ") && lines[i].toLowerCase().includes(searchKey)) {
              secIdx = i;
              break;
            }
          }
        }
        if (secIdx === -1) throw new Error(`Section "${sectionHeading}" tidak ditemukan di PRD aktif`);
        let end = lines.length;
        inFence = false;
        for (let i = secIdx + 1; i < lines.length; i++) {
          if (/^\s*```/.test(lines[i])) { inFence = !inFence; continue; }
          if (inFence) continue;
          if (/^#{1,2}\s/.test(lines[i])) {
            end = i;
            break;
          }
        }
        // Pertahankan heading kanonik asli agar validasi struktur PRD tetap aman
        const headingLine = lines[secIdx].trim();
        // Buang heading duplikat jika model tetap menyertakannya di baris pertama
        const strippedBody = content.replace(/^##\s+[^\r\n]+\r?\n+/, "").trim();
        const newSection = [headingLine, "", strippedBody, ""];
        const before = lines.slice(0, secIdx);
        const after = lines.slice(end);
        const newMd = [...before, ...newSection, ...after].join("\n");
        const saved = await saveVersion({
          projectId: project.id,
          contentMd: newMd,
          language: src.language,
          trigger: "regenerate_section",
          triggerDetail: sectionHeading,
          model: cfg.model,
          promptTokens: usage?.prompt_tokens ?? null,
          completionTokens: usage?.completion_tokens ?? null,
        });
        send({ type: "done", version_no: saved.versionNo, changed_section: sectionHeading, validations: formatChecks(saved.checks) });
      } catch (err) {
        if (!req.signal.aborted) {
          send({ type: "error", message: err instanceof Error ? err.message : String(err) });
        }
      } finally {
        try { controller.close(); } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform" },
  });
}
