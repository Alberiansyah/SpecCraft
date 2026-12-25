"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  GitBranch,
  Copy,
  Trash2,
  ArrowUpRight,
  Layers,
  FilePlus2,
  X,
  BookTemplate,
} from "lucide-react";
import { TopNav } from "@/components/AppShell";
import { KindTag, StatusDot } from "@/components/RiskStamp";
import type { PrdTemplate } from "@/lib/templates";

interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  status: string;
  output_language: string;
  updated_at: number;
  idea_snippet: string;
  source_project_id: string | null;
  kind?: "new" | "feature" | "change";
  has_design_md?: boolean;
  export_count_paste?: number;
  export_count_commit?: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [templates, setTemplates] = useState<PrdTemplate[]>([]);
  const [modelBadge, setModelBadge] = useState<string>("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.setting?.model) {
          const eff = d.setting.reasoning_effort ? ` · ${d.setting.reasoning_effort}` : "";
          setModelBadge(`${d.setting.model}${eff}`);
        }
      })
      .catch(() => {});

    fetch("/api/templates")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setTemplates(d?.items ?? []))
      .catch(() => {});
  }, []);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (status) params.set("status", status);
      const res = await fetch(`/api/projects?${params}`);
      const data = await res.json().catch(() => ({ items: [] }));
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setItems(data.items ?? []);
      setError("");
    } catch {
      setError("Gagal memuat daftar proyek — periksa koneksi ke server lokal lalu muat ulang halaman.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(load, 180);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, status]);

  async function deleteProject(slug: string) {
    if (deletingSlug) return;
    setDeletingSlug(slug);
    setError("");
    try {
      const res = await fetch(`/api/projects/${slug}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? `HTTP ${res.status}`);
      }
      setItems((prev) => prev.filter((p) => p.slug !== slug));
      setConfirmDel(null);
    } catch (e) {
      setError(`Gagal menghapus proyek: ${e instanceof Error ? e.message : "kesalahan jaringan"}`);
    } finally {
      setDeletingSlug(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav
        active="dashboard"
        rightSlot={
          modelBadge ? (
            <Link
              href="/settings"
              className="hidden lg:inline-flex items-center sc-tag truncate max-w-[230px]"
              title={`Model aktif: ${modelBadge}`}
            >
              {modelBadge}
            </Link>
          ) : null
        }
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Editorial header */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b mb-6" style={{ borderColor: "var(--border-default)" }}>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--ink-muted)" }}>
              Studio Spesifikasi Produk
            </p>
            <h1 className="font-serif text-[32px] leading-tight font-medium tracking-tight">
              Workspace Proyek
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => router.push("/projects/new?mode=delta")} className="sc-btn">
              <GitBranch className="w-3.5 h-3.5" style={{ color: "var(--info-ink)" }} strokeWidth={1.5} />
              Tambah Fitur (1→N)
            </button>
            <button type="button" onClick={() => setPickerOpen(true)} className="sc-btn sc-btn-primary">
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
              Proyek Baru
            </button>
          </div>
        </div>

        {/* Search & filters */}
        <div className="flex flex-wrap items-center gap-2.5 mb-6">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--ink-muted)" }}
              strokeWidth={1.5}
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nama proyek atau ringkasan ide…"
              className="sc-input !pl-9"
            />
          </div>
          <div className="sc-seg overflow-x-auto max-w-full" role="tablist" aria-label="Filter status">
            {[
              { id: "", label: "Semua" },
              { id: "ide", label: "Ide" },
              { id: "klarifikasi", label: "Klarifikasi" },
              { id: "draft", label: "Draft" },
              { id: "final", label: "Final" },
            ].map((s) => (
              <button key={s.id} type="button" className={status === s.id ? "on" : ""} onClick={() => setStatus(s.id)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {error && (
          <div
            className="flex items-center justify-between gap-3 mb-4 px-3.5 py-2.5 rounded-ctl border text-[13px]"
            style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }}
            role="alert"
          >
            <span>{error}</span>
            <button type="button" onClick={load} className="sc-btn !py-1 !px-2.5 text-[12px] shrink-0">
              Coba Lagi
            </button>
          </div>
        )}
        {loading ? (
          <div className="space-y-2.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[88px] rounded-panel animate-pulse" style={{ background: "var(--bg-subtle)" }} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="space-y-6">
            <div className="sc-panel border-dashed p-7">
              <h2 className="font-serif text-[21px] font-medium mb-1">
                {q || status ? "Tidak ada proyek yang cocok" : "Mulai dari ide baru atau aplikasi yang sudah jalan"}
              </h2>
              <p className="text-[13.5px] mb-5 max-w-xl" style={{ color: "var(--ink-secondary)" }}>
                {q || status
                  ? "Coba ubah kata kunci pencarian atau pilih filter status lain."
                  : "Buat PRD 15 section dari nol, atau upload snapshot PRD/skema DB aplikasi lama untuk menyusun Delta PRD dengan guardrail Must Not Change."}
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => router.push("/projects/new?mode=new")} className="sc-btn sc-btn-primary">
                  <FilePlus2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Bikin Aplikasi Baru (0→1)
                </button>
                <button type="button" onClick={() => router.push("/projects/new?mode=delta")} className="sc-btn sc-btn-info">
                  <GitBranch className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Recon Repo App Lama (1→N)
                </button>
              </div>
            </div>

            {!q && !status && templates.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                    Mulai Cepat dari Template
                  </p>
                  <Link href="/templates" className="text-[12.5px] hover:underline" style={{ color: "var(--accent-primary)" }}>
                    Lihat semua ({templates.length}) →
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {templates.slice(0, 3).map((tpl) => (
                    <Link
                      key={tpl.id}
                      href={`/projects/new?mode=new&template=${tpl.id}`}
                      className="sc-panel p-4 flex flex-col gap-2 transition-colors hover:border-line-strong"
                    >
                      <span className="sc-tag self-start">{tpl.category}</span>
                      <h3 className="font-medium text-[14px]" style={{ color: "var(--ink-primary)" }}>
                        {tpl.title}
                      </h3>
                      <p className="text-[12.5px] leading-relaxed line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                        {tpl.summary}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="sc-panel divide-y overflow-hidden" style={{ borderColor: "var(--border-default)" }}>
            {items.map((p) => {
              const exportsTotal = (p.export_count_paste ?? 0) + (p.export_count_commit ?? 0);
              const isConfirming = confirmDel === p.slug;
              return (
                <div
                  key={p.id}
                  className="flex items-start sm:items-center gap-4 px-5 py-4 transition-colors"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <Link href={`/projects/${p.slug}`} className="min-w-0 flex-1 group">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <KindTag kind={p.kind} isClone={Boolean(p.source_project_id) && p.kind === "new"} />
                      <StatusDot status={p.status} />
                      <span className="sc-tag">{p.output_language.toUpperCase()}</span>
                      {p.has_design_md && (
                        <span className="sc-tag" style={{ background: "var(--safe-soft)", color: "var(--safe-ink)" }}>
                          DESIGN.MD
                        </span>
                      )}
                      {exportsTotal > 0 && (
                        <span className="sc-tag tabular-nums" title="Total ekspor">
                          <ArrowUpRight className="w-3 h-3" strokeWidth={1.5} />
                          {exportsTotal}
                        </span>
                      )}
                    </div>
                    <h2 className="font-serif text-[19px] font-medium leading-snug truncate group-hover:underline decoration-1 underline-offset-4">
                      {p.name}
                    </h2>
                    <p className="text-[13px] truncate mt-0.5" style={{ color: "var(--ink-secondary)" }}>
                      {p.idea_snippet}
                    </p>
                  </Link>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline font-mono text-[11px] tabular-nums" style={{ color: "var(--ink-muted)" }}>
                      {new Date(p.updated_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => deleteProject(p.slug)} disabled={deletingSlug === p.slug} className="sc-btn sc-btn-danger !py-1 !px-2 text-[12px]">
                          {deletingSlug === p.slug ? "Menghapus…" : "Hapus"}
                        </button>
                        <button type="button" onClick={() => setConfirmDel(null)} disabled={deletingSlug === p.slug} className="sc-btn !py-1 !px-2 text-[12px]">
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDel(p.slug)}
                        className="sc-btn sc-btn-ghost !p-1.5"
                        aria-label={`Hapus ${p.name}`}
                        title="Hapus proyek"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Dual-Mode Project Picker Modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(23, 22, 20, 0.38)" }}
          onClick={() => setPickerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Pilih mode proyek baru"
        >
          <div
            className="w-full max-w-2xl overflow-hidden shadow-popover"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-strong)", borderRadius: 12 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--border-default)" }}>
              <div>
                <h2 className="font-serif text-[21px] font-medium">Pilih Alur Spesifikasi</h2>
                <p className="text-[12.5px]" style={{ color: "var(--ink-muted)" }}>
                  Mau bikin produk baru dari nol, atau iterasi fitur di aplikasi yang sudah jadi?
                </p>
              </div>
              <button type="button" onClick={() => setPickerOpen(false)} className="sc-btn sc-btn-ghost !p-1.5">
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-5">
              <button
                type="button"
                onClick={() => router.push("/projects/new?mode=new")}
                className="sc-panel p-5 text-left transition-colors hover:border-accent flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="sc-tag" style={{ background: "var(--accent-soft)", color: "var(--accent-primary)" }}>
                    0→1 BARU
                  </span>
                  <FilePlus2 className="w-4 h-4" style={{ color: "var(--accent-primary)" }} strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-serif text-[18px] font-medium">Bikin Aplikasi Baru</h3>
                  <p className="text-[12.5px] mt-1 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    Ceritakan ide mentah → 5 klarifikasi AI → PRD 15 section → DESIGN.md → HTML prototype & tasks.md.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => router.push("/projects/new?mode=delta")}
                className="sc-panel p-5 text-left transition-colors hover:border-info-ink flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="sc-tag" style={{ background: "var(--info-soft)", color: "var(--info-ink)" }}>
                    1→N DELTA
                  </span>
                  <GitBranch className="w-4 h-4" style={{ color: "var(--info-ink)" }} strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-serif text-[18px] font-medium">Tambah Fitur di App Existing</h3>
                  <p className="text-[12.5px] mt-1 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    Arahkan ke path repo lokal atau URL Git → AI Recon 2-pass otomatis, impor kontrak, Risk Gate &amp; Must Not Change.
                  </p>
                </div>
              </button>
            </div>

            <div className="px-5 py-3 border-t flex flex-wrap items-center justify-between gap-2" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-subtle)" }}>
              <button
                type="button"
                onClick={() => router.push("/projects/new?mode=clone")}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium hover:underline"
                style={{ color: "var(--ink-secondary)" }}
              >
                <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                Clone pola dari proyek lain
              </button>
              <Link
                href="/templates"
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium hover:underline"
                style={{ color: "var(--ink-secondary)" }}
              >
                <BookTemplate className="w-3.5 h-3.5" strokeWidth={1.5} />
                Mulai dari template siap pakai
              </Link>
              <span className="inline-flex items-center gap-1 font-mono text-[11px]" style={{ color: "var(--ink-muted)" }}>
                <Layers className="w-3 h-3" strokeWidth={1.5} />
                SQLite Lokal
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
