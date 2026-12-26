"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Sparkles, Plus, Trash2, Wand2 } from "lucide-react";
import { TopNav } from "@/components/AppShell";
import PrototypePreview from "@/components/PrototypePreview";

interface ProtoItem {
  id: string;
  page_key: string;
  title: string;
  route: string;
  summary: string;
  html_content: string;
  last_instruction: string | null;
  version_no: number;
  model: string | null;
}

export default function PrototypeStudioPage() {
  const { slug } = useParams<{ slug: string }>();
  const [items, setItems] = useState<ProtoItem[]>([]);
  const [activeKey, setActiveKey] = useState<string>("");
  const [instruction, setInstruction] = useState("");
  const [viewportHint, setViewportHint] = useState<"mobile" | "desktop">("desktop");
  const [extracting, setExtracting] = useState(false);
  const [genBusy, setGenBusy] = useState(false);
  const [genStatus, setGenStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [addingBusy, setAddingBusy] = useState(false);
  const [removingKey, setRemovingKey] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newRoute, setNewRoute] = useState("");
  const [thinkText, setThinkText] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${slug}/prototypes`);
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? `HTTP ${res.status}`);
      const list: ProtoItem[] = d.prototypes ?? d.items ?? [];
      setItems(list);
      if (!activeKey && list.length) setActiveKey(list[0].page_key);
    } catch {
      setError("Gagal memuat daftar prototype — periksa koneksi ke server lalu muat ulang halaman.");
    }
  }, [slug, activeKey]);

  useEffect(() => {
    load();
  }, [load]);

  const active = items.find((x) => x.page_key === activeKey) ?? items[0] ?? null;

  async function extractPages() {
    setExtracting(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${slug}/prototypes/extract`, { method: "POST" });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Gagal mengekstrak halaman");
      const list: ProtoItem[] = d.prototypes ?? [];
      setItems(list);
      if (list.length && !activeKey) setActiveKey(list[0].page_key);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal ekstrak halaman");
    } finally {
      setExtracting(false);
    }
  }

  async function addPage(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || addingBusy) return;
    setAddingBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${slug}/prototypes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle.trim(), route: newRoute.trim() }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Gagal menambah halaman");
      setNewTitle("");
      setNewRoute("");
      setAdding(false);
      await load();
      if (d.prototype?.page_key) setActiveKey(d.prototype.page_key);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menambah halaman");
    } finally {
      setAddingBusy(false);
    }
  }

  async function generateOne(pageKey: string) {
    setGenBusy(true);
    setGenStatus("Menyambung ke model…");
    setThinkText("");
    setError(null);
    try {
      const res = await fetch(`/api/projects/${slug}/prototypes/${encodeURIComponent(pageKey)}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instruction: instruction.trim() || undefined, viewport_hint: viewportHint }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? `HTTP ${res.status}`);
      }
      const contentType = res.headers.get("content-type") ?? "";
      if (contentType.includes("text/event-stream") && res.body) {
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        let streamErr = "";
        let chars = 0;
        let thinkLen = 0;
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let idx;
          while ((idx = buf.indexOf("\n\n")) >= 0) {
            const chunk = buf.slice(0, idx).trim();
            buf = buf.slice(idx + 2);
            if (!chunk.startsWith("data:")) continue;
            let ev: Record<string, unknown>;
            try {
              ev = JSON.parse(chunk.slice(5).trim()) as Record<string, unknown>;
            } catch {
              continue;
            }
            if (ev.type === "thinking") {
              const t = String(ev.text ?? "");
              thinkLen += t.length;
              setThinkText((prev) => prev + t);
              setGenStatus(`Model sedang menalar tata letak & token desain… ${thinkLen.toLocaleString("id-ID")} kar`);
            } else if (ev.type === "content") {
              chars += String(ev.text ?? "").length;
              setGenStatus(`Menulis HTML/CSS… ${chars.toLocaleString("id-ID")} karakter`);
            } else if (ev.type === "warn") {
              setGenStatus(String(ev.message ?? "Melanjutkan HTML…"));
            } else if (ev.type === "error") {
              streamErr = String(ev.message ?? "Generate prototype gagal");
            }
          }
        }
        if (streamErr) throw new Error(streamErr);
      }
      setInstruction("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal generate prototype");
    } finally {
      setGenBusy(false);
      setGenStatus("");
    }
  }

  async function removePage(pageKey: string) {
    if (removingKey) return;
    setRemovingKey(pageKey);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${slug}/prototypes/${encodeURIComponent(pageKey)}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? "Gagal menghapus halaman");
      }
      if (activeKey === pageKey) setActiveKey("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menghapus halaman");
    } finally {
      setRemovingKey(null);
    }
  }

  return (
    <div className="h-dvh flex flex-col overflow-hidden">
      <TopNav
        active="workspace"
        rightSlot={
          <Link href={`/projects/${slug}`} className="sc-btn !py-1 !px-2.5 text-[12px]">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            Workspace PRD
          </Link>
        }
      />

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Sidebar pages */}
        <aside className="w-full lg:w-[272px] shrink-0 border-b lg:border-b-0 lg:border-r flex flex-col min-h-0 max-h-[42vh] lg:max-h-none" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-default)" }}>
          <div className="p-4 border-b space-y-2.5 shrink-0" style={{ borderColor: "var(--border-default)" }}>
            <h1 className="font-serif text-[20px] font-medium leading-tight">Prototype Studio</h1>
            <p className="text-[12px]" style={{ color: "var(--ink-secondary)" }}>
              HTML/CSS mandiri terisolasi (<code>sandbox=&quot;&quot;</code>) berbasis token <code>DESIGN.md</code>.
            </p>
            <div className="flex gap-1.5">
              <button type="button" onClick={extractPages} disabled={extracting} className="sc-btn sc-btn-primary !py-1.5 text-[12px] flex-1">
                <Wand2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                {extracting ? "Ekstrak…" : "Ekstrak dari PRD"}
              </button>
              <button type="button" onClick={() => setAdding((v) => !v)} className="sc-btn !py-1.5 !px-2" title="Tambah halaman manual">
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
            {adding && (
              <form onSubmit={addPage} className="space-y-1.5 pt-2">
                <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Nama halaman" className="sc-input !py-1 text-[12px]" required />
                <input value={newRoute} onChange={(e) => setNewRoute(e.target.value)} placeholder="/route (opsional)" className="sc-input !py-1 text-[12px] mono" />
                <button type="submit" disabled={addingBusy} className="sc-btn w-full !py-1 text-[12px]">
                  {addingBusy ? "Menyimpan…" : "Simpan Halaman"}
                </button>
              </form>
            )}
          </div>

          <div className="p-2 space-y-1 flex-1 min-h-0 overflow-y-auto">
            {items.length === 0 ? (
              <p className="p-4 text-[12.5px] text-center" style={{ color: "var(--ink-muted)" }}>
                Klik <strong>Ekstrak dari PRD</strong> untuk mendeteksi daftar halaman otomatis.
              </p>
            ) : (
              items.map((p) => {
                const isActive = active?.page_key === p.page_key;
                return (
                  <div
                    key={p.page_key}
                    onClick={() => setActiveKey(p.page_key)}
                    className="group flex items-start gap-2 px-3 py-2 rounded-ctl cursor-pointer transition-colors"
                    style={{
                      background: isActive ? "var(--bg-surface)" : "transparent",
                      boxShadow: isActive ? "0 0 0 1px var(--border-default)" : "none",
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium truncate">{p.title}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {p.route && <span className="font-mono text-[10.5px] truncate" style={{ color: "var(--ink-muted)" }}>{p.route}</span>}
                        <span className="sc-tag !text-[10px] !py-0" style={{ color: p.version_no > 0 ? "var(--safe-ink)" : "var(--ink-muted)" }}>
                          {p.version_no > 0 ? `v${p.version_no}` : "kosong"}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removePage(p.page_key);
                      }}
                      disabled={removingKey === p.page_key}
                      className="opacity-0 group-hover:opacity-70 hover:!opacity-100 p-1"
                      aria-label="Hapus halaman"
                    >
                      <Trash2 className={`w-3 h-3 ${removingKey === p.page_key ? "animate-pulse" : ""}`} strokeWidth={1.5} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Main preview & iterate bar */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0">
          {error && (
            <div
              className="mx-4 mt-4 px-3.5 py-2.5 rounded-ctl border text-[13px] flex items-start justify-between gap-3 shrink-0"
              style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }}
              role="alert"
            >
              <span>{error}</span>
              <button type="button" onClick={() => setError(null)} className="sc-btn !py-0.5 !px-2 text-[12px] shrink-0">
                Tutup
              </button>
            </div>
          )}
          {!active ? (
            <div className="flex-1 min-h-0 overflow-auto flex items-center justify-center p-8">
              <div className="sc-panel border-dashed p-8 max-w-md text-center space-y-3">
                <h2 className="font-serif text-[22px] font-medium">Belum ada halaman dipilih</h2>
                <p className="text-[13px]" style={{ color: "var(--ink-secondary)" }}>
                  Ekstrak daftar halaman dari PRD aktif atau tambahkan satu halaman secara manual.
                </p>
                <button type="button" onClick={extractPages} disabled={extracting} className="sc-btn sc-btn-primary">
                  Ekstrak Halaman dari PRD
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 min-h-0 flex flex-col">
                <PrototypePreview
                  html={active.html_content}
                  projectSlug={slug}
                  pageKey={active.page_key}
                  title={active.title}
                  versionNo={active.version_no}
                  model={active.model}
                  loading={genBusy}
                  thinking={thinkText}
                  error={error}
                  onRetry={() => generateOne(active.page_key)}
                  onViewportChange={setViewportHint}
                />
              </div>

              <div className="p-3 border-t space-y-2 shrink-0" style={{ background: "var(--bg-surface)", borderColor: "var(--border-default)" }}>
                {genBusy && genStatus && (
                  <p className="font-mono text-[11px]" style={{ color: "var(--ink-muted)" }} role="status" aria-live="polite">
                    {genStatus}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={instruction}
                    onChange={(e) => setInstruction(e.target.value)}
                    placeholder="Instruksi iterasi opsional (mis. kurangi padding header, buat tabel lebih padat)…"
                    className="sc-input flex-1 min-w-[220px]"
                  />
                  <button type="button" onClick={() => generateOne(active.page_key)} disabled={genBusy} className="sc-btn sc-btn-primary">
                    <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {genBusy ? "Menyusun…" : active.version_no > 0 ? "Iterasi Ulang" : "Generate Prototype"}
                  </button>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
