"use client";

import { useEffect, useState } from "react";
import { Smartphone, Monitor, Code2, Eye, Copy, Check, Download, Maximize2, X, AlertCircle, RotateCcw } from "lucide-react";

export default function PrototypePreview({
  html,
  projectSlug,
  pageKey,
  title,
  versionNo,
  model,
  loading,
  error,
  onRetry,
  onViewportChange,
}: {
  html: string;
  projectSlug: string;
  pageKey: string;
  title?: string;
  versionNo?: number;
  model?: string | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onViewportChange?: (viewport: "mobile" | "desktop") => void;
}) {
  const [viewport, setViewport] = useState<"mobile" | "desktop">("desktop");
  const [view, setView] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  const frameWidth = viewport === "mobile" ? 390 : 1280;
  const hasHtml = Boolean(html?.trim());
  const downloadHref = `/api/projects/${encodeURIComponent(projectSlug)}/prototypes/${encodeURIComponent(pageKey)}/download`;

  const setVp = (v: "mobile" | "desktop") => {
    setViewport(v);
    onViewportChange?.(v);
  };

  async function copyHtml() {
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  return (
    <>
      <div className="flex flex-col min-w-0">
        {/* Toolbar */}
        <div
          className="flex flex-wrap items-center gap-2 px-3 py-2 border-b"
          style={{ borderColor: "var(--border-default)", background: "var(--bg-subtle)" }}
        >
          <div className="sc-seg" role="group" aria-label="Viewport preview">
            <button type="button" className={viewport === "mobile" ? "on" : ""} onClick={() => setVp("mobile")}>
              <Smartphone className="w-3.5 h-3.5" strokeWidth={1.5} />
              390px
            </button>
            <button type="button" className={viewport === "desktop" ? "on" : ""} onClick={() => setVp("desktop")}>
              <Monitor className="w-3.5 h-3.5" strokeWidth={1.5} />
              Desktop
            </button>
          </div>
          <div className="sc-seg" role="group" aria-label="Mode tampilan">
            <button type="button" className={view === "preview" ? "on" : ""} onClick={() => setView("preview")}>
              <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
              Preview
            </button>
            <button type="button" className={view === "code" ? "on" : ""} onClick={() => setView("code")}>
              <Code2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              HTML
            </button>
          </div>

          <div className="flex items-center gap-1.5 ml-auto">
            {versionNo ? <span className="sc-tag">v{versionNo}</span> : null}
            {model ? (
              <span className="hidden lg:inline-block sc-tag truncate max-w-[170px]" title={model}>
                {model}
              </span>
            ) : null}
            <button type="button" onClick={() => setFullscreen(true)} disabled={!hasHtml} className="sc-btn !py-1 !px-2 text-[12px]" title="Fullscreen">
              <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
            <button type="button" onClick={copyHtml} disabled={!hasHtml} className="sc-btn !py-1 !px-2.5 text-[12px]">
              {copied ? <Check className="w-3.5 h-3.5" strokeWidth={1.75} /> : <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />}
              {copied ? "Tersalin" : "Copy"}
            </button>
            <a
              href={downloadHref}
              download
              className={`sc-btn !py-1 !px-2.5 text-[12px] ${hasHtml ? "" : "pointer-events-none opacity-45"}`}
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
              .html
            </a>
          </div>
        </div>

        {error && (
          <div
            className="flex flex-wrap items-center gap-2 px-3 py-2 text-[12.5px] border-b"
            style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }}
            role="alert"
          >
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span className="min-w-0 break-words flex-1">{error}</span>
            {onRetry && (
              <button type="button" onClick={onRetry} disabled={loading} className="sc-btn !py-1 text-[12px]">
                <RotateCcw className="w-3 h-3" strokeWidth={1.5} />
                Coba Lagi
              </button>
            )}
          </div>
        )}

        {loading && !hasHtml ? (
          <div className="p-6 space-y-3" aria-busy="true">
            <p className="font-mono text-[11.5px]" style={{ color: "var(--ink-muted)" }}>
              MENYUSUN HTML/CSS PROTOTYPE…
            </p>
            <div className="h-12 rounded-ctl animate-pulse" style={{ background: "var(--bg-subtle)" }} />
            <div className="h-48 rounded-ctl animate-pulse" style={{ background: "var(--bg-subtle)" }} />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-24 rounded-ctl animate-pulse" style={{ background: "var(--bg-subtle)" }} />
              <div className="h-24 rounded-ctl animate-pulse" style={{ background: "var(--bg-subtle)" }} />
            </div>
          </div>
        ) : !hasHtml ? (
          <div className="py-16 px-6 text-center text-[13px]" style={{ color: "var(--ink-muted)" }}>
            Belum ada HTML prototype untuk halaman ini. Klik <strong>Generate Prototype</strong> di bawah.
          </div>
        ) : view === "preview" ? (
          <div className="drafting-grid overflow-x-auto p-4 sm:p-6">
            <div
              className="mx-auto rounded-panel overflow-hidden border"
              style={{
                width: viewport === "mobile" ? 390 : "100%",
                maxWidth: frameWidth,
                borderColor: "var(--border-strong)",
                background: "#FFFFFF",
              }}
            >
              <iframe
                title={`Prototype ${title ?? pageKey}`}
                srcDoc={html}
                sandbox=""
                className="block w-full border-0 bg-white"
                style={{ height: "62vh", minHeight: 460 }}
              />
            </div>
          </div>
        ) : (
          <pre
            className="p-4 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap break-all overflow-auto"
            style={{ background: "var(--code-bg)", color: "var(--ink-primary)", maxHeight: "64vh" }}
          >
            <code>{html}</code>
          </pre>
        )}
      </div>

      {fullscreen && hasHtml && (
        <div
          className="fixed inset-0 z-50 flex flex-col drafting-grid"
          style={{ background: "var(--bg-canvas)" }}
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen prototype ${title ?? pageKey}`}
        >
          <div
            className="h-12 flex items-center justify-between px-4 border-b shrink-0"
            style={{ background: "var(--bg-surface)", borderColor: "var(--border-default)" }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-serif text-[16px] font-medium truncate">{title ?? pageKey}</span>
              {versionNo ? <span className="sc-tag">v{versionNo}</span> : null}
            </div>
            <div className="flex items-center gap-2">
              <div className="sc-seg">
                <button type="button" className={viewport === "mobile" ? "on" : ""} onClick={() => setVp("mobile")}>
                  390px
                </button>
                <button type="button" className={viewport === "desktop" ? "on" : ""} onClick={() => setVp("desktop")}>
                  Desktop
                </button>
              </div>
              <button type="button" onClick={() => setFullscreen(false)} className="sc-btn !py-1 text-[12px]">
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                Tutup (Esc)
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-6">
            <div
              className="mx-auto rounded-panel overflow-hidden border shadow-popover"
              style={{ width: viewport === "mobile" ? 390 : "100%", maxWidth: 1440, borderColor: "var(--border-strong)", background: "#FFFFFF" }}
            >
              <iframe
                title={`Fullscreen ${title ?? pageKey}`}
                srcDoc={html}
                sandbox=""
                className="block w-full border-0 bg-white"
                style={{ height: "calc(100vh - 104px)", minHeight: 600 }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
