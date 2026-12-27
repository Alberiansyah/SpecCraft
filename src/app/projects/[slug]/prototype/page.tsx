"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Layers, Loader2, PackageCheck, Palette, Plus, RotateCcw, Sparkles, Square, Trash2, Wand2 } from "lucide-react";
import { TopNav } from "@/components/AppShell";
import PrototypePreview from "@/components/PrototypePreview";
import { readSseStream } from "@/lib/sse-client";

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
  const [generatingKey, setGeneratingKey] = useState<string | null>(null);
  const [genStatus, setGenStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [addingBusy, setAddingBusy] = useState(false);
  const [removingKey, setRemovingKey] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newRoute, setNewRoute] = useState("");
  const [thinkText, setThinkText] = useState("");
  const [batch, setBatch] = useState<{
    active: boolean;
    total: number;
    doneCount: number;
    currentKey: string;
    currentTitle: string;
  } | null>(null);
  const [failedPages, setFailedPages] = useState<{ pageKey: string; title: string; error: string }[]>([]);
  const [batchNotice, setBatchNotice] = useState<string | null>(null);
  const genAbortRef = useRef<AbortController | null>(null);
  const batchStopRequestedRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      batchStopRequestedRef.current = true;
      genAbortRef.current?.abort();
    };
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${slug}/prototypes`);
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? `HTTP ${res.status}`);
      const list: ProtoItem[] = d.prototypes ?? d.items ?? [];
      setItems(list);
      setActiveKey((prev) => prev || list[0]?.page_key || "");
    } catch {
      setError("Gagal memuat daftar prototype — periksa koneksi ke server lalu muat ulang halaman.");
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  const active = items.find((x) => x.page_key === activeKey) ?? items[0] ?? null;
  const emptyItems = items.filter((p) => p.version_no === 0);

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

  function stopGeneration() {
    batchStopRequestedRef.current = true;
    genAbortRef.current?.abort();
  }

  async function runSinglePage(
    pageKey: string,
    opts?: { instructionText?: string; prefix?: string }
  ): Promise<{ ok: true; prototype?: ProtoItem | null } | { ok: false; aborted?: boolean; error: string }> {
    genAbortRef.current?.abort();
    const ac = new AbortController();
    genAbortRef.current = ac;
    const prefix = opts?.prefix ? `${opts.prefix} ` : "";
    setGenStatus(`${prefix}Menyambung ke model…`);
    setThinkText("");

    try {
      const res = await fetch(`/api/projects/${slug}/prototypes/${encodeURIComponent(pageKey)}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ac.signal,
        body: JSON.stringify({
          instruction: opts?.instructionText || undefined,
          viewport_hint: viewportHint,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? `HTTP ${res.status}`);
      }
      const parsed: { proto: ProtoItem | null } = { proto: null };
      const contentType = res.headers.get("content-type") ?? "";
      if (contentType.includes("text/event-stream") && res.body) {
        let streamErr = "";
        let gotDone = false;
        let chars = 0;
        let thinkLen = 0;
        await readSseStream(res, (ev) => {
          if (ev.type === "thinking") {
            const t = String(ev.text ?? "");
            thinkLen += t.length;
            setThinkText((prev) => prev + t);
            setGenStatus(`${prefix}Model sedang menalar tata letak & token desain… ${thinkLen.toLocaleString("id-ID")} kar`);
          } else if (ev.type === "content") {
            chars += String(ev.text ?? "").length;
            setGenStatus(`${prefix}Menulis HTML/CSS… ${chars.toLocaleString("id-ID")} karakter`);
          } else if (ev.type === "warn") {
            setGenStatus(`${prefix}${String(ev.message ?? "Melanjutkan HTML…")}`);
          } else if (ev.type === "error") {
            streamErr = String(ev.message ?? "Generate prototype gagal");
          } else if (ev.type === "done") {
            gotDone = true;
            if (ev.prototype && typeof ev.prototype === "object") {
              parsed.proto = ev.prototype as ProtoItem;
            }
          }
        });
        if (streamErr) throw new Error(streamErr);
        if (!gotDone) throw new Error("Koneksi stream terputus sebelum prototype selesai — HTML belum tersimpan. Coba lagi.");
      }
      if (parsed.proto) {
        const saved = parsed.proto;
        setItems((prev) => prev.map((it) => (it.page_key === saved.page_key ? saved : it)));
      }
      return { ok: true, prototype: parsed.proto };
    } catch (e) {
      if ((e as Error)?.name === "AbortError") {
        return { ok: false, aborted: true, error: "Dibatalkan" };
      }
      return { ok: false, error: e instanceof Error ? e.message : "Gagal generate prototype" };
    } finally {
      if (genAbortRef.current === ac) genAbortRef.current = null;
    }
  }

  async function generateOne(pageKey: string) {
    if (genBusy || extracting) return;
    batchStopRequestedRef.current = false;
    setGenBusy(true);
    setGeneratingKey(pageKey);
    setError(null);
    setBatchNotice(null);
    try {
      const res = await runSinglePage(pageKey, { instructionText: instruction.trim() || undefined });
      if (res.ok) {
        setInstruction("");
        setFailedPages((prev) => prev.filter((f) => f.pageKey !== pageKey));
        if (!res.prototype && mountedRef.current) await load();
      } else if (!res.aborted) {
        setError(res.error);
      }
    } finally {
      if (mountedRef.current) {
        setGenBusy(false);
        setGeneratingKey(null);
        setGenStatus("");
      }
    }
  }

  async function generateBatch(targets: ProtoItem[], opts?: { confirmMessage?: string }) {
    if (targets.length === 0 || genBusy || extracting) return;
    if (opts?.confirmMessage && !window.confirm(opts.confirmMessage)) return;

    batchStopRequestedRef.current = false;
    setError(null);
    setFailedPages([]);
    setBatchNotice(null);
    setGenBusy(true);

    const globalInstruction = instruction.trim() || undefined;
    const failures: { pageKey: string; title: string; error: string }[] = [];
    let completed = 0;
    let stopped = false;

    setBatch({
      active: true,
      total: targets.length,
      doneCount: 0,
      currentKey: targets[0].page_key,
      currentTitle: targets[0].title,
    });

    try {
      for (let i = 0; i < targets.length; i++) {
        if (batchStopRequestedRef.current) {
          stopped = true;
          break;
        }
        const target = targets[i];
        setActiveKey(target.page_key);
        setBatch({
          active: true,
          total: targets.length,
          doneCount: completed,
          currentKey: target.page_key,
          currentTitle: target.title,
        });

        const res = await runSinglePage(target.page_key, {
          instructionText: globalInstruction,
          prefix: `[${i + 1}/${targets.length} · ${target.title}]`,
        });

        if ((!res.ok && res.aborted) || batchStopRequestedRef.current) {
          stopped = true;
          break;
        }
        if (!res.ok) {
          failures.push({ pageKey: target.page_key, title: target.title, error: res.error });
          continue;
        }
        completed++;
        setBatch({
          active: true,
          total: targets.length,
          doneCount: completed,
          currentKey: target.page_key,
          currentTitle: target.title,
        });
      }
    } finally {
      if (mountedRef.current) {
        await load();
        setBatch(null);
        setGenBusy(false);
        setGeneratingKey(null);
        setGenStatus("");
        setFailedPages(failures);
        if (stopped) {
          setBatchNotice(`Dihentikan — ${completed}/${targets.length} halaman sudah tersimpan.`);
        } else if (failures.length > 0) {
          setError(`${failures.length} dari ${targets.length} halaman gagal digenerate. Klik "Ulangi ${failures.length} Gagal" untuk mencoba ulang.`);
          if (completed > 0) setBatchNotice(`${completed}/${targets.length} halaman berhasil tersimpan.`);
        } else {
          setInstruction("");
          setBatchNotice(`Selesai — ${completed}/${targets.length} halaman berhasil digenerate.`);
        }
      }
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
          <div className="flex items-center gap-1.5">
            <Link href={`/projects/${slug}`} className="sc-btn !py-1 !px-2.5 text-[12px]">
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
              Workspace PRD
            </Link>
            <Link href={`/projects/${slug}/export`} className="sc-btn sc-btn-primary !py-1 !px-2.5 text-[12px]">
              <PackageCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
              Export
            </Link>
          </div>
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
              <button type="button" onClick={extractPages} disabled={extracting || genBusy} className="sc-btn sc-btn-primary !py-1.5 text-[12px] flex-1">
                <Wand2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                {extracting ? "Ekstrak…" : "Ekstrak dari PRD"}
              </button>
              <button type="button" onClick={() => setAdding((v) => !v)} disabled={genBusy} className="sc-btn !py-1.5 !px-2" title="Tambah halaman manual">
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
            {items.length > 0 && (
              batch?.active ? (
                <div
                  className="rounded-ctl p-2.5 space-y-2 border"
                  style={{ background: "var(--bg-surface)", borderColor: "var(--border-default)" }}
                >
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="font-mono font-medium flex items-center gap-1.5" style={{ color: "var(--ink-primary)" }}>
                      <Loader2 className="w-3 h-3 animate-spin" strokeWidth={1.75} style={{ color: "var(--accent-primary)" }} />
                      {Math.min(batch.doneCount + 1, batch.total)} / {batch.total}
                    </span>
                    <button
                      type="button"
                      onClick={stopGeneration}
                      className="sc-btn !py-0.5 !px-2 text-[11px]"
                      style={{ color: "var(--danger-ink)", borderColor: "var(--danger-ink)" }}
                    >
                      <Square className="w-2.5 h-2.5" strokeWidth={2} />
                      Stop
                    </button>
                  </div>
                  <p className="text-[11px] truncate" style={{ color: "var(--ink-secondary)" }}>
                    {batch.currentTitle}
                  </p>
                  <div className="h-1 rounded-full overflow-hidden" style={{ background: "var(--border-subtle)" }}>
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${Math.round((batch.doneCount / Math.max(1, batch.total)) * 100)}%`,
                        background: "var(--accent-primary)",
                      }}
                    />
                  </div>
                </div>
              ) : emptyItems.length > 0 ? (
                <button
                  type="button"
                  onClick={() => generateBatch(emptyItems)}
                  disabled={genBusy || extracting}
                  className="sc-btn w-full !py-1.5 text-[12px]"
                  style={{ borderColor: "var(--accent-primary)", color: "var(--accent-primary)" }}
                >
                  <Layers className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Generate Semua ({emptyItems.length} kosong)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    generateBatch(items, {
                      confirmMessage: `Regenerasi ulang semua ${items.length} halaman prototype? Versi sebelumnya akan ditimpa.`,
                    })
                  }
                  disabled={genBusy || extracting}
                  className="sc-btn w-full !py-1.5 text-[12px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Regenerate Semua ({items.length})
                </button>
              )
            )}
            {!genBusy && failedPages.length > 0 && (
              <div
                className="rounded-ctl p-2 space-y-1.5 border text-[11px]"
                style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }}
              >
                <p className="font-medium">{failedPages.length} halaman gagal digenerate.</p>
                <button
                  type="button"
                  onClick={() => {
                    const retrySet = new Set(failedPages.map((f) => f.pageKey));
                    const targets = items.filter((it) => retrySet.has(it.page_key));
                    if (targets.length) generateBatch(targets);
                  }}
                  className="sc-btn w-full !py-1 text-[11px]"
                  style={{ background: "var(--bg-surface)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }}
                >
                  <RotateCcw className="w-3 h-3" strokeWidth={1.6} />
                  Ulangi {failedPages.length} Gagal
                </button>
              </div>
            )}
            {!genBusy && batchNotice && (
              <div
                className="rounded-ctl px-2.5 py-1.5 border text-[11px] flex items-start justify-between gap-2"
                style={{ background: "var(--bg-surface)", borderColor: "var(--border-default)", color: "var(--ink-secondary)" }}
                role="status"
              >
                <span>{batchNotice}</span>
                <button type="button" onClick={() => setBatchNotice(null)} className="shrink-0 opacity-70 hover:opacity-100" aria-label="Tutup">
                  ×
                </button>
              </div>
            )}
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
                const isGenerating =
                  (batch?.active && batch.currentKey === p.page_key) ||
                  (!batch?.active && genBusy && generatingKey === p.page_key);
                const failedEntry = failedPages.find((f) => f.pageKey === p.page_key);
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
                        {isGenerating ? (
                          <span className="sc-tag !text-[10px] !py-0 inline-flex items-center gap-1" style={{ color: "var(--accent-primary)" }}>
                            <Loader2 className="w-2.5 h-2.5 animate-spin" strokeWidth={2} />
                            menyusun…
                          </span>
                        ) : failedEntry ? (
                          <span className="sc-tag !text-[10px] !py-0" style={{ color: "var(--danger-ink)" }} title={failedEntry.error}>
                            gagal
                          </span>
                        ) : (
                          <span className="sc-tag !text-[10px] !py-0" style={{ color: p.version_no > 0 ? "var(--safe-ink)" : "var(--ink-muted)" }}>
                            {p.version_no > 0 ? `v${p.version_no}` : "kosong"}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removePage(p.page_key);
                      }}
                      disabled={removingKey === p.page_key || genBusy}
                      className="opacity-0 group-hover:opacity-70 hover:!opacity-100 p-1 disabled:pointer-events-none disabled:opacity-30"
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
          {error && !active && (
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
                  loading={Boolean((batch?.active && batch.currentKey === active.page_key) || (!batch?.active && genBusy && generatingKey === active.page_key))}
                  thinking={(batch?.active && batch.currentKey === active.page_key) || (!batch?.active && generatingKey === active.page_key) ? thinkText : ""}
                  error={error}
                  onRetry={() => generateOne(active.page_key)}
                  onViewportChange={setViewportHint}
                />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!genBusy) generateOne(active.page_key);
                }}
                className="p-3 border-t space-y-2 shrink-0"
                style={{ background: "var(--bg-surface)", borderColor: "var(--border-default)" }}
              >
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
                  {genBusy && (
                    <button
                      type="button"
                      onClick={stopGeneration}
                      className="sc-btn"
                      style={{ color: "var(--danger-ink)", borderColor: "var(--danger-ink)" }}
                    >
                      <Square className="w-3 h-3" strokeWidth={2} />
                      Stop
                    </button>
                  )}
                  <Link
                    href={`/projects/${slug}?stage=design${instruction.trim() ? `&design_note=${encodeURIComponent(instruction.trim())}` : ""}`}
                    className="sc-btn"
                    title="Ubah langsung sumber aturan visual DESIGN.md agar berlaku permanen di semua halaman (tidak reset saat regenerate)"
                  >
                    <Palette className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Ubah di DESIGN.md
                  </Link>
                  <button type="submit" disabled={genBusy} className="sc-btn sc-btn-primary">
                    <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {genBusy ? "Menyusun…" : active.version_no > 0 ? "Iterasi Ulang" : "Generate Prototype"}
                  </button>
                </div>
              </form>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
