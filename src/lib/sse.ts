import { getLlmConfig, reasoningField, type LlmConfig } from "@/lib/llm";
import { sectionCountFor, type PrdKind } from "@/lib/prompts";
import type { Check } from "@/lib/validate";

export interface StreamUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
}

export interface PumpResult {
  content: string;
  usage: StreamUsage | null;
  finish: string | null;
}

/** Baca stream OpenAI-compatible → kumpulkan content + usage + finish_reason. */
export async function pumpStream(
  upstream: Response,
  onDelta: (text: string) => void,
  onWarn?: (msg: string) => void,
  onThinking?: (text: string) => void
): Promise<PumpResult> {
  const dec = new TextDecoder();
  let buf = "";
  let content = "";
  let usage: StreamUsage | null = null;
  let finish: string | null = null;
  const handleLine = (rawLine: string) => {
    const line = rawLine.trim();
    if (!line.startsWith("data:")) return;
    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") return;
    try {
      const json = JSON.parse(payload);
      if (json.usage) usage = json.usage;
      const delta = json.choices?.[0]?.delta;
      // Provider OpenAI-compatible berbeda penamaan field reasoning: sebagian
      // memakai reasoning_content (DeepSeek/GLM), sebagian reasoning/thinking.
      // Semua diteruskan ke tab Thinking supaya user bisa memantau model bekerja.
      const think = delta?.reasoning_content || delta?.reasoning || delta?.thinking;
      if (typeof think === "string" && think) onThinking?.(think);
      if (delta?.content) {
        content += delta.content;
        onDelta(delta.content);
      }
      const f = json.choices?.[0]?.finish_reason;
      if (f) finish = f;
      if (f && f !== "stop") onWarn?.(`finish_reason: ${f}`);
    } catch {}
  };

  if (!upstream.body) {
    throw new Error("Respons stream upstream kosong (tanpa body).");
  }
  for await (const chunk of upstream.body as unknown as AsyncIterable<Uint8Array>) {
    buf += dec.decode(chunk, { stream: true }).replace(/\r\n/g, "\n");
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i);
      buf = buf.slice(i + 1);
      handleLine(line);
    }
  }
  buf += dec.decode().replace(/\r\n/g, "\n");
  if (buf.trim()) {
    for (const line of buf.split(/\r?\n/)) handleLine(line);
  }
  return { content, usage, finish };
}

/** Apakah dokumen PRD utuh sesuai jumlah section kind-nya (15 new, 11 feature, 9 change)? */
export function docComplete(md: string, kind: PrdKind): boolean {
  const target = sectionCountFor(kind);
  const stripped = md.replace(/```[\s\S]*?```/g, "");
  const nums = new Set(Array.from(stripped.matchAll(/^##\s+(\d+)\./gm)).map((m) => Number(m[1])));
  for (let i = 1; i <= target; i++) {
    if (!nums.has(i)) return false;
  }
  return true;
}

/** Normalisasi format hasil validasi agar seragam antara REST GET, PUT, dan SSE done. */
export function formatChecks(checks: Check[]) {
  return checks.map((c) => ({
    check_key: c.key,
    status: c.status,
    detail: c.detail,
  }));
}

export function mergeUsage(a: StreamUsage | null, b: StreamUsage | null): StreamUsage | null {
  if (a && b) {
    return {
      prompt_tokens: (a.prompt_tokens ?? 0) + (b.prompt_tokens ?? 0),
      completion_tokens: (a.completion_tokens ?? 0) + (b.completion_tokens ?? 0),
    };
  }
  return a ?? b ?? null;
}

/**
 * Auto-continue bersama untuk generate/revise/translate bila respons terpotong sebelum section terakhir.
 * Mendukung retry 2x per lanjutan & live-reload config dari Settings.
 */
export async function autoContinueDoc(opts: {
  initial: PumpResult;
  kind: PrdKind;
  system: string;
  userPrompt: string;
  initialCfg: LlmConfig;
  controller: ReadableStreamDefaultController<Uint8Array>;
  encoder: TextEncoder;
  label?: string;
  signal?: AbortSignal;
}): Promise<{ content: string; usage: StreamUsage | null; cfg: LlmConfig }> {
  const { kind, system, userPrompt, controller, encoder, signal } = opts;
  const targetCount = sectionCountFor(kind);
  const label = opts.label ?? "Dokumen";
  let cfg = opts.initialCfg;
  let content = opts.initial.content;
  let totalUsage = opts.initial.usage;
  let lastFinish = opts.initial.finish;

  const send = (obj: Record<string, unknown>) => {
    if (signal?.aborted) return;
    try {
      controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
    } catch {}
  };

  let continuations = 0;
  while (
    (!docComplete(content, kind) || lastFinish === "length") &&
    continuations < 3 &&
    content.trim().length > 0 &&
    !signal?.aborted
  ) {
    continuations++;
    const cutReason = lastFinish === "length" ? "output dipotong (max_tokens)" : "koneksi upstream terputus tanpa tanda selesai";
    send({ type: "warn", message: `${label} belum utuh (${cutReason}) — meminta lanjutan #${continuations}…` });

    const tail = content.slice(-4000);
    const cfgNow = getLlmConfig();
    if (cfgNow.model !== cfg.model || cfgNow.effort !== cfg.effort || cfgNow.maxTokens !== cfg.maxTokens) {
      cfg = cfgNow;
      send({ type: "meta", model: cfgNow.model, effort: cfgNow.effort || "default", max_tokens: cfgNow.maxTokens });
    }

    let contRes: Response | null = null;
    let contErr = "";
    for (let attempt = 1; attempt <= 2; attempt++) {
      if (signal?.aborted) break;
      if (attempt > 1) {
        send({ type: "warn", message: `Permintaan lanjutan gagal (${contErr}) — mencoba ulang (percobaan 2/2)…` });
        await new Promise((r) => setTimeout(r, 1500));
        if (signal?.aborted) break;
      }
      const attemptRes = await fetch(`${cfgNow.baseUrl}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfgNow.apiKey}` },
        signal,
        body: JSON.stringify({
          model: cfgNow.model,
          ...reasoningField(cfgNow),
          stream: true,
          max_tokens: cfgNow.maxTokens,
          messages: [
            { role: "system", content: system },
            {
              role: "user",
              content:
                `${userPrompt}\n\n---\nKita sedang menyusun dokumen di atas, tetapi respons terputus di tengah. ` +
                `Berikut bagian akhir yang sudah tertulis (jangan diulang, jangan diringkas ulang):\n\n<snip>\n${tail}\n</snip>\n\n` +
                `Tugas kamu: tulis KELANJUTAN langsung dari titik teks di <snip> berhenti — mulai dari kata/kalimat terakhir yang terpotong, ` +
                `tanpa pengantar ("Baik", "Berikut"), tanpa mengulang bagian apa pun, dan selesaikan hingga section ${targetCount} berakhir lengkap.`,
            },
          ],
        }),
      }).catch((e) => (e instanceof Error ? e : new Error(String(e))));
      if (attemptRes instanceof Error) {
        contErr = attemptRes.message;
        continue;
      }
      if (!attemptRes.ok) {
        const txt = await attemptRes.text().catch(() => "");
        contErr = `LLM ${attemptRes.status}: ${txt.slice(0, 160)}`;
        continue;
      }
      contRes = attemptRes;
      break;
    }

    if (signal?.aborted) break;
    if (!contRes) {
      send({
        type: "error",
        message: `Lanjutan #${continuations} gagal 2x: ${contErr}. Hasil sejauh ini tetap tersimpan.`,
      });
      break;
    }

    const res = await pumpStream(
      contRes,
      (t) => send({ type: "content", text: t }),
      undefined,
      (t) => send({ type: "thinking", text: t })
    );
    lastFinish = res.finish;
    if (!res.content.trim()) break;
    const add = res.content.replace(/^\s*\n+/, "");
    const endsWithNewline = /\n\s*$/.test(content);
    const startsBlock = /^(?:#{1,6}\s|[-*+]\s|\d+\.\s|\||```)/.test(add);
    if (!endsWithNewline && !startsBlock) {
      content = content + add;
    } else {
      content = content.replace(/\s+$/, "") + "\n\n" + add;
    }
    totalUsage = mergeUsage(totalUsage, res.usage);
  }

  if (!signal?.aborted && !docComplete(content, kind)) {
    send({
      type: "error",
      message: `${label} masih belum utuh setelah ${continuations} lanjutan — tersimpan sebagai draft. Jalankan ulang atau pakai 'Regen Section' untuk bagian yang hilang.`,
    });
  }

  return { content, usage: totalUsage, cfg };
}
