"use client";

import { useEffect, useState } from "react";
import { Save, PlugZap, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
import { TopNav } from "@/components/AppShell";
import { useTheme } from "@/components/ThemeProvider";
import SearchableSelect from "@/components/SearchableSelect";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [hasKey, setHasKey] = useState(false);
  const [model, setModel] = useState("");
  const [customModelMode, setCustomModelMode] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [effort, setEffort] = useState("");
  const [maxTokens, setMaxTokens] = useState("179200");
  const [lang, setLang] = useState<"id" | "en">("id");
  const [masterOverride, setMasterOverride] = useState("");
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        const s = d.setting;
        if (!s) return;
        setBaseUrl(s.base_url ?? "");
        setHasKey(Boolean(s.api_key_set ?? s.has_api_key));
        setModel(s.model ?? "");
        setEffort(s.reasoning_effort ?? "");
        setMaxTokens(String(s.max_tokens ?? 179200));
        setLang(s.default_output_language === "en" ? "en" : "id");
        setMasterOverride(s.master_prompt_override ?? "");
      })
      .catch(() => {});

    fetch("/api/llm-models")
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error ?? `Gagal memuat daftar model (HTTP ${r.status})`);
        if (Array.isArray(d.models)) setModels(d.models);
      })
      .catch((e) => {
        setMsg({
          kind: "error",
          text: e instanceof Error ? e.message : "Gagal memuat daftar model — koneksi ke server terputus.",
        });
      });
  }, []);

  async function loadModels() {
    setLoadingModels(true);
    setMsg(null);
    try {
      const res = await fetch("/api/llm-models?refresh=1");
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg({ kind: "error", text: d.error ?? `Gagal memuat daftar model (HTTP ${res.status})` });
        return;
      }
      const list = Array.isArray(d.models) ? d.models : [];
      setModels(list);
      setMsg({ kind: "ok", text: `${list.length} model dimuat dari gateway.` });
    } catch {
      setMsg({ kind: "error", text: "Gagal memuat daftar model — koneksi ke server terputus." });
    } finally {
      setLoadingModels(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const hadNewKey = Boolean(apiKey.trim());
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base_url: baseUrl.trim(),
          ...(hadNewKey ? { api_key: apiKey.trim() } : {}),
          model: model.trim(),
          reasoning_effort: effort,
          max_tokens: Number(maxTokens) || null,
          default_output_language: lang,
          master_prompt_override: masterOverride.trim() || null,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg({ kind: "error", text: d.error ?? "Gagal menyimpan pengaturan" });
        return;
      }
      setApiKey("");
      setHasKey(Boolean(d.setting?.api_key_set ?? (hadNewKey || hasKey)));
      setMsg({ kind: "ok", text: "Pengaturan tersimpan (API Key dienkripsi AES-256-GCM)." });
    } catch {
      setMsg({ kind: "error", text: "Gagal menyimpan pengaturan — koneksi ke server terputus." });
    } finally {
      setBusy(false);
    }
  }

  async function testConnection() {
    setTesting(true);
    setMsg(null);
    try {
      // Kirim nilai form saat ini supaya Test Koneksi menguji pilihan yang sedang
      // terlihat di layar (model/effort/base URL/key), bukan setting lama di DB.
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base_url: baseUrl.trim(),
          ...(apiKey.trim() ? { api_key: apiKey.trim() } : {}),
          model: model.trim(),
          reasoning_effort: effort,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d.ok === false) throw new Error(d.error ?? "Koneksi gagal");
      setMsg({ kind: "ok", text: `Koneksi berhasil (${d.model ?? model}).` });
    } catch (e) {
      setMsg({ kind: "error", text: e instanceof Error ? e.message : "Gagal menghubungi gateway LLM" });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav active="settings" />
      <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="pb-6 border-b mb-6" style={{ borderColor: "var(--border-default)" }}>
          <p className="font-mono text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--ink-muted)" }}>
            Konfigurasi Private Lokal
          </p>
          <h1 className="font-serif text-[30px] leading-tight font-medium">Pengaturan Gateway LLM</h1>
          <p className="text-[13.5px] mt-1" style={{ color: "var(--ink-secondary)" }}>
            Mendukung semua endpoint OpenAI-compatible (OpenRouter, gateway lokal, Ollama adapter, vLLM). API key disimpan terenkripsi di SQLite lokal.
          </p>
        </div>

        <form onSubmit={save} className="space-y-5">
          <div className="sc-panel p-5 space-y-4">
            <div>
              <label className="sc-label">Base URL OpenAI-Compatible</label>
              <input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="http://localhost:20128/v1 atau https://openrouter.ai/api/v1" className="sc-input mono" />
            </div>

            <div>
              <label className="sc-label">
                API Key {hasKey && <span className="font-mono text-[11px]" style={{ color: "var(--safe-ink)" }}>· tersimpan terenkripsi</span>}
              </label>
              <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder={hasKey ? "Kosongkan bila tidak ingin mengubah" : "sk-..."} className="sc-input mono" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="sc-model-select" className="sc-label !mb-0">
                  Model Default {models.length > 0 && <span className="font-mono text-[11px]" style={{ color: "var(--ink-muted)" }}>({models.length} dari gateway)</span>}
                </label>
                <button type="button" onClick={loadModels} disabled={loadingModels} className="inline-flex items-center gap-1 font-mono text-[11px] hover:underline" style={{ color: "var(--info-ink)" }}>
                  <RefreshCw className={`w-3 h-3 ${loadingModels ? "animate-spin" : ""}`} strokeWidth={1.5} />
                  {loadingModels ? "Memuat…" : "Muat /v1/models"}
                </button>
              </div>
              <SearchableSelect
                id="sc-model-select"
                mono
                allowCustom
                customLabel="Gunakan model custom (unlisted)"
                value={customModelMode ? "__custom__" : model}
                placeholder="Pilih atau cari model…"
                searchPlaceholder="Cari model (mis. deepseek, claude, gemini)…"
                emptyText="Model tidak ditemukan — ketik untuk pakai sebagai custom."
                options={[
                  ...(model && !models.includes(model)
                    ? [{ value: model, label: model, hint: "saat ini" }]
                    : []),
                  ...models.map((m) => ({ value: m, label: m })),
                  { value: "__custom__", label: "Model custom / unlisted (tulis sendiri)" },
                ]}
                onChange={(val) => {
                  if (val === "__custom__") {
                    setCustomModelMode(true);
                  } else {
                    setCustomModelMode(false);
                    setModel(val);
                  }
                }}
              />
              {customModelMode && (
                <input
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="mis. cmd/deepseek/deepseek-v4.1-flash"
                  className="sc-input mono mt-2"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="sc-label">Reasoning Effort</label>
                <select value={effort} onChange={(e) => setEffort(e.target.value)} className="sc-input">
                  <option value="">Default model</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="sc-label">Max Tokens Respons</label>
                <input type="number" min={1024} max={200000} value={maxTokens} onChange={(e) => setMaxTokens(e.target.value)} className="sc-input mono" />
              </div>
              <div>
                <label className="sc-label">Bahasa Default PRD</label>
                <div className="sc-seg w-full">
                  <button type="button" className={`flex-1 justify-center ${lang === "id" ? "on" : ""}`} onClick={() => setLang("id")}>ID</button>
                  <button type="button" className={`flex-1 justify-center ${lang === "en" ? "on" : ""}`} onClick={() => setLang("en")}>EN</button>
                </div>
              </div>
            </div>
          </div>

          <div className="sc-panel p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-[13.5px] font-medium">Tema Ruang Kerja</p>
              <p className="text-[12px]" style={{ color: "var(--ink-secondary)" }}>
                Warm Drafting Paper (terang) atau True Drafting Graphite (gelap tanpa tint biru).
              </p>
            </div>
            <div className="sc-seg">
              <button type="button" className={theme === "light" ? "on" : ""} onClick={() => setTheme("light")}>Kertas</button>
              <button type="button" className={theme === "dark" ? "on" : ""} onClick={() => setTheme("dark")}>Graphite</button>
            </div>
          </div>

          <details className="sc-panel p-5">
            <summary className="text-[13.5px] font-medium cursor-pointer">Override Master Prompt (Opsional)</summary>
            <textarea rows={6} value={masterOverride} onChange={(e) => setMasterOverride(e.target.value)} placeholder="Kosongkan untuk memakai Master Prompt 15-section bawaan…" className="sc-input mono mt-3" />
          </details>

          {msg && (
            <div
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-ctl border text-[13px]"
              style={{
                background: msg.kind === "ok" ? "var(--safe-soft)" : "var(--danger-soft)",
                borderColor: msg.kind === "ok" ? "var(--safe-ink)" : "var(--danger-ink)",
                color: msg.kind === "ok" ? "var(--safe-ink)" : "var(--danger-ink)",
              }}
            >
              {msg.kind === "ok" ? <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} /> : <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
              {msg.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" onClick={testConnection} disabled={testing} className="sc-btn">
              <PlugZap className="w-3.5 h-3.5" strokeWidth={1.5} />
              {testing ? "Menguji…" : "Test Koneksi"}
            </button>
            <button type="submit" disabled={busy} className="sc-btn sc-btn-primary">
              <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
              {busy ? "Menyimpan…" : "Simpan Pengaturan"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
