"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, Copy, Check, Printer, FileArchive, FileText, CheckCircle2 } from "lucide-react";
import { TopNav } from "@/components/AppShell";

type PromptMode = "compact" | "full";

export default function ExportDeskPage() {
  const { slug } = useParams<{ slug: string }>();
  const [projectName, setProjectName] = useState("");
  const [versionNo, setVersionNo] = useState<number | null>(null);
  const [kind, setKind] = useState<"new" | "feature" | "change">("new");
  const [hasDesign, setHasDesign] = useState(false);
  const [parentDesignAvailable, setParentDesignAvailable] = useState(false);
  const [parentDesignName, setParentDesignName] = useState<string | null>(null);
  const [changeCount, setChangeCount] = useState(0);
  const [protoCount, setProtoCount] = useState(0);
  const [mncCount, setMncCount] = useState(0);
  const [prompts, setPrompts] = useState<{ compact: string; full: string }>({ compact: "", full: "" });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [loadingFull, setLoadingFull] = useState(false);
  const [promptMode, setPromptMode] = useState<PromptMode>("compact");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);

    Promise.all([
      fetch(`/api/projects/${slug}`).then(async (r) => {
        if (!r.ok) {
          const err = await r.json().catch(() => ({}));
          throw new Error(err.error ?? `Gagal memuat proyek (HTTP ${r.status})`);
        }
        return r.json();
      }),
      fetch(`/api/projects/${slug}/agent-prompt?mode=raw`).then((r) => (r.ok ? r.text() : "")).catch(() => ""),
    ])
      .then(([d, compact]) => {
        if (!active) return;
        const projKind: "new" | "feature" | "change" = d.project.design_applicable
          ? "new"
          : d.project.meta?.kind === "change"
            ? "change"
            : "feature";
        setProjectName(d.project.name);
        setVersionNo(d.latest_prd?.version_no ?? null);
        setKind(projKind);
        setHasDesign(Boolean(d.project.design_applicable && d.project.design_md));
        setChangeCount(d.project.change_count ?? 0);
        setProtoCount(d.project.prototype_count ?? 0);
        setMncCount((d.project.must_not_change ?? []).length);
        setPrompts({ compact, full: "" });

        if (projKind !== "new") {
          fetch(`/api/projects/${slug}/design`)
            .then((r) => (r.ok ? r.json() : null))
            .then((dd) => {
              if (!active || !dd) return;
              setParentDesignAvailable(Boolean(dd.parent_design_available));
              setParentDesignName(typeof dd.parent_project_name === "string" ? dd.parent_project_name : null);
            })
            .catch(() => {});
        }
      })
      .catch((e) => {
        if (!active) return;
        setLoadError(e instanceof Error ? e.message : "Gagal memuat halaman export.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  async function switchPromptMode(mode: PromptMode) {
    setPromptMode(mode);
    setActionError(null);
    if (mode === "full" && !prompts.full && !loadingFull) {
      setLoadingFull(true);
      try {
        const res = await fetch(`/api/projects/${slug}/agent-prompt?mode=raw&embed=1`);
        if (!res.ok) throw new Error(`Gagal memuat prompt lengkap (HTTP ${res.status})`);
        const full = await res.text();
        setPrompts((prev) => ({ ...prev, full }));
      } catch (e) {
        setActionError(e instanceof Error ? e.message : "Gagal memuat prompt lengkap.");
      } finally {
        setLoadingFull(false);
      }
    }
  }

  const activePrompt = promptMode === "compact" ? prompts.compact : prompts.full;

  async function copyPrompt() {
    if (!activePrompt) return;
    setActionError(null);
    try {
      await navigator.clipboard.writeText(activePrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setActionError("Tidak bisa menyalin ke clipboard — blok teks lalu tekan Ctrl+C.");
    }
  }

  const bundle = "docs/spec";
  const checklist: { file: string; desc: string; ready: boolean }[] = [
    { file: `${bundle}/PRD.md`, desc: versionNo ? `Spesifikasi utama v${versionNo} + frontmatter` : "Belum digenerate", ready: Boolean(versionNo) },
    { file: `${bundle}/tasks.md`, desc: "Checklist implementasi deterministik berurutan", ready: Boolean(versionNo) },
    { file: `${bundle}/AGENT_PROMPT.txt`, desc: "Prompt ringkas siap tempel (merujuk docs/spec/ + AGENTS.md repo)", ready: Boolean(prompts.compact) },
    kind === "new"
      ? { file: `${bundle}/DESIGN.md`, desc: "Tokens CSS, tipografi, states & aturan visual", ready: hasDesign }
      : {
          file: "AGENTS.md repo",
          desc: "Kontrak mekanis + aturan visual repo target (dirujuk, tidak disalin)",
          ready: true,
        },
    ...(kind !== "new" && parentDesignAvailable
      ? [
          {
            file: `${bundle}/PARENT_DESIGN.md`,
            desc: `Referensi visual read-only dari ${parentDesignName ?? "produk induk"}`,
            ready: true,
          },
        ]
      : []),
    { file: `${bundle}/MUST_NOT_CHANGE.md`, desc: `${mncCount} batasan terkunci`, ready: mncCount > 0 },
    { file: `${bundle}/deltas/CR-*.md`, desc: `${changeCount} dokumen Delta PRD & prompt inkremental`, ready: changeCount > 0 },
    { file: `${bundle}/prototypes/*.html`, desc: `${protoCount} file HTML/CSS standalone`, ready: protoCount > 0 },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav
        active="workspace"
        rightSlot={
          <Link href={`/projects/${slug}`} className="sc-btn !py-1 !px-2.5 text-[12px]">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            Workspace PRD
          </Link>
        }
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b" style={{ borderColor: "var(--border-default)" }}>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--ink-muted)" }}>
              Stage 06 · Packaging Desk
            </p>
            <h1 className="font-serif text-[30px] leading-tight font-medium">
              Export &amp; Agent Handoff
            </h1>
            {projectName && <p className="text-[13.5px] mt-1" style={{ color: "var(--ink-secondary)" }}>{projectName}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <Link
              href={`/projects/${slug}?print=1`}
              className={`sc-btn ${versionNo ? "" : "pointer-events-none opacity-45"}`}
              title={versionNo ? "Buka PRD Preview untuk cetak / simpan PDF" : "Generate PRD terlebih dahulu"}
            >
              <Printer className="w-3.5 h-3.5" strokeWidth={1.5} />
              Cetak / PDF PRD
            </Link>
            <a
              href={`/api/projects/${slug}/export?mode=commit&filename=PRD`}
              aria-disabled={!versionNo}
              className={`sc-btn ${versionNo ? "" : "pointer-events-none opacity-45"}`}
            >
              <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
              PRD.md
            </a>
            {hasDesign && (
              <a href={`/api/projects/${slug}/design?download=1`} className="sc-btn">
                <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                DESIGN.md
              </a>
            )}
            <a
              href={`/api/projects/${slug}/export?mode=tasks`}
              aria-disabled={!versionNo}
              className={`sc-btn ${versionNo ? "" : "pointer-events-none opacity-45"}`}
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
              tasks.md
            </a>
            <a
              href={`/api/projects/${slug}/export?mode=zip`}
              className={`sc-btn sc-btn-primary ${versionNo || hasDesign || changeCount > 0 || protoCount > 0 ? "" : "pointer-events-none opacity-45"}`}
            >
              <FileArchive className="w-3.5 h-3.5" strokeWidth={1.5} />
              Download .ZIP Bundle
            </a>
          </div>
        </div>

        {(loadError || actionError) && (
          <div
            className="px-4 py-2.5 rounded-ctl border text-[13px]"
            style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }}
            role="alert"
          >
            {loadError || actionError}
          </div>
        )}

        {loading ? (
          <div className="sc-panel p-8 text-[13px]" style={{ color: "var(--ink-muted)" }}>
            Memuat paket export…
          </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-5">
          {/* Bundle Checklist */}
          <div className="sc-panel p-5 space-y-3 self-start">
            <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Isi Paket .ZIP
            </p>
            <p className="text-[11.5px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              Ekstrak ZIP ke root repo target (folder <code>docs/spec/</code> sudah ada di dalam ZIP), lalu tempel{" "}
              <code>docs/spec/AGENT_PROMPT.txt</code> ke coding agent.
            </p>
            <ul className="space-y-2">
              {checklist.map((item) => (
                <li key={item.file} className="flex items-start gap-2.5 text-[12.5px]">
                  <CheckCircle2
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: item.ready ? "var(--safe-ink)" : "var(--border-strong)" }}
                    strokeWidth={1.75}
                  />
                  <div className="min-w-0">
                    <p className="font-mono font-medium text-[12px]" style={{ color: item.ready ? "var(--ink-primary)" : "var(--ink-muted)" }}>
                      {item.file}
                    </p>
                    <p className="text-[11.5px]" style={{ color: "var(--ink-muted)" }}>
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Agent Prompt Preview */}
          <div className="sc-panel flex flex-col overflow-hidden min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-default)" }}>
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider" style={{ color: "var(--ink-secondary)" }}>
                  Agent Prompt
                </p>
                <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  {promptMode === "compact"
                    ? "Mode ringkas (default) — merujuk file bundle docs/spec/ + AGENTS.md repo; hemat token input"
                    : "Mode lengkap (embed) — PRD ditulis penuh untuk agent chat tanpa akses file"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="sc-seg" role="group" aria-label="Mode prompt">
                  <button type="button" className={promptMode === "compact" ? "on" : ""} onClick={() => switchPromptMode("compact")}>
                    Ringkas
                  </button>
                  <button type="button" className={promptMode === "full" ? "on" : ""} onClick={() => switchPromptMode("full")}>
                    Lengkap
                  </button>
                </div>
                <button type="button" onClick={copyPrompt} disabled={!activePrompt} className="sc-btn sc-btn-primary !py-1.5 text-[12px]">
                  {copied ? <Check className="w-3.5 h-3.5" strokeWidth={1.75} /> : <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />}
                  {copied ? "Tersalin" : "Copy Prompt"}
                </button>
              </div>
            </div>
            <div className="px-4 py-1.5 border-b flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono" style={{ borderColor: "var(--border-subtle)", color: "var(--ink-muted)" }}>
              <span>{activePrompt ? `${activePrompt.length.toLocaleString("id-ID")} karakter` : "—"}</span>
              <span>{promptMode === "compact" ? "Merujuk: docs/spec/PRD.md · docs/spec/tasks.md · AGENTS.md" : "Embed penuh"}</span>
            </div>
            <pre
              className="p-5 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap break-words overflow-auto"
              style={{ maxHeight: "64vh", color: "var(--ink-primary)", background: "var(--code-bg)" }}
            >
              {loadingFull && promptMode === "full"
                ? "Memuat prompt lengkap…"
                : activePrompt || "Generate PRD terlebih dahulu untuk menyusun Agent Prompt otomatis."}
            </pre>
          </div>
        </div>
        )}
      </main>
    </div>
  );
}
