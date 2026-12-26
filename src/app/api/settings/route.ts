import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import { encrypt } from "@/lib/crypto";
import { eq } from "drizzle-orm";
import { getLlmConfig, llmComplete } from "@/lib/llm";

function ensureRow() {
  const rows = db.select().from(settings).where(eq(settings.id, 1)).all();
  if (!rows.length) {
    db.insert(settings).values({ id: 1 }).run();
  }
  return db.select().from(settings).where(eq(settings.id, 1)).get()!;
}

export async function GET() {
  const s = ensureRow();
  return NextResponse.json({
    setting: {
      provider: s.provider,
      base_url: s.baseUrl,
      api_key_set: Boolean(s.apiKeyEncrypted),
      model: s.model,
      reasoning_effort: s.reasoningEffort,
      max_tokens: s.maxTokens, // null = default 179200
      default_output_language: s.defaultOutputLanguage,
      master_prompt_override: s.masterPromptOverride ?? "",
    },
  });
}

export async function PUT(req: NextRequest) {
  ensureRow();
  const body = await req.json().catch(() => ({}));
  const patch: Record<string, unknown> = { updatedAt: Date.now() };
  if (body.provider !== undefined) {
    const p = String(body.provider);
    if (!["openai-compatible", "anthropic"].includes(p)) {
      return NextResponse.json({ error: "provider tidak valid" }, { status: 400 });
    }
    patch.provider = p;
  }
  if (body.base_url !== undefined) {
    const rawUrl = String(body.base_url).trim();
    if (rawUrl) {
      try {
        const parsed = new URL(rawUrl);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          return NextResponse.json({ error: "base_url harus menggunakan http:// atau https://" }, { status: 400 });
        }
      } catch {
        return NextResponse.json({ error: "Format base_url tidak valid" }, { status: 400 });
      }
    }
    patch.baseUrl = rawUrl;
  }
  if (body.api_key) patch.apiKeyEncrypted = encrypt(String(body.api_key)); // kosong = tidak diubah
  if (body.model !== undefined) patch.model = String(body.model);
  if (body.reasoning_effort !== undefined) {
    const v = String(body.reasoning_effort);
    patch.reasoningEffort = ["", "low", "medium", "high"].includes(v) ? v : "";
  }
  if (body.max_tokens !== undefined) {
    // null / string kosong = kembali ke default 179200; selain itu clamp 1024..200000
    const raw = body.max_tokens;
    if (raw === null || raw === "") patch.maxTokens = null;
    else {
      const n = Number(raw);
      patch.maxTokens = Number.isFinite(n) ? Math.min(200000, Math.max(1024, Math.round(n))) : null;
    }
  }
  if (body.default_output_language !== undefined) patch.defaultOutputLanguage = body.default_output_language === "en" ? "en" : "id";
  if (body.master_prompt_override !== undefined) patch.masterPromptOverride = String(body.master_prompt_override || "") || null;
  db.update(settings).set(patch).where(eq(settings.id, 1)).run();
  const s = db.select().from(settings).where(eq(settings.id, 1)).get()!;
  return NextResponse.json({
    setting: {
      provider: s.provider,
      base_url: s.baseUrl,
      api_key_set: Boolean(s.apiKeyEncrypted),
      model: s.model,
      reasoning_effort: s.reasoningEffort,
      max_tokens: s.maxTokens,
      default_output_language: s.defaultOutputLanguage,
      master_prompt_override: s.masterPromptOverride ?? "",
    },
  });
}

export async function POST(req: NextRequest) {
  // test koneksi: 1 panggilan minimal. Body opsional = nilai form saat ini yang
  // belum tentu sudah disimpan, supaya tombol Test menguji pilihan user sekarang
  // dan tidak diam-diam menguji model lama yang tersimpan di DB.
  try {
    const body = await req.json().catch(() => ({}));
    const base = getLlmConfig();
    const cfg = { ...base };

    if (typeof body.base_url === "string") {
      const rawUrl = body.base_url.trim();
      if (rawUrl) {
        try {
          const parsed = new URL(rawUrl);
          if (!["http:", "https:"].includes(parsed.protocol)) {
            return NextResponse.json(
              { ok: false, error: "base_url harus menggunakan http:// atau https://" },
              { status: 422 }
            );
          }
        } catch {
          return NextResponse.json({ ok: false, error: "Format base_url tidak valid" }, { status: 422 });
        }
        cfg.baseUrl = rawUrl.replace(/\/+$/, "");
      } else {
        cfg.baseUrl = (process.env.LLM_BASE_URL ?? "http://localhost:20128/v1").replace(/\/+$/, "");
      }
    }
    if (typeof body.api_key === "string" && body.api_key.trim()) cfg.apiKey = body.api_key.trim();
    if (typeof body.model === "string" && body.model.trim()) cfg.model = body.model.trim();
    if (typeof body.reasoning_effort === "string") {
      cfg.effort = ["", "low", "medium", "high"].includes(body.reasoning_effort) ? body.reasoning_effort : "";
    }

    const reply = await llmComplete(cfg, "Balas tepat satu kata: OK", "ping", 16);
    return NextResponse.json({ ok: true, model: cfg.model, reply: reply.trim().slice(0, 40) });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : String(err) }, { status: 422 });
  }
}
