"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Smartphone,
  Monitor,
  Code2,
  Eye,
  Copy,
  Check,
  Download,
  Maximize2,
  X,
  AlertCircle,
  RotateCcw,
  Minus,
  Plus,
  Move,
} from "lucide-react";

type Viewport = "mobile" | "desktop";
type CanvasMode = "roam" | "scroll";

const FRAME_SIZE: Record<Viewport, { w: number; h: number }> = {
  mobile: { w: 390, h: 844 },
  desktop: { w: 1280, h: 800 },
};
const ZOOM_MIN = 0.05;
const ZOOM_MAX = 2.5;

function clampZoom(z: number) {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
}

/**
 * Ganti satuan `vh` di CSS prototype menjadi px tetap sesuai tinggi viewport
 * perangkat (desktop 800 / mobile 844). Ini mencegah layout berubah/berlipat saat
 * iframe diperbesar setinggi konten penuh (Free Roam menampilkan seluruh halaman).
 */
function normalizeViewportUnits(html: string, viewportHeight: number): string {
  if (!/\d(?:\.\d+)?(?:d|s|l)?vh\b/i.test(html)) return html;
  const toPx = (css: string) =>
    css.replace(/(-?\d*\.?\d+)(?:d|s|l)?vh\b/gi, (_m, n: string) => `${(parseFloat(n) * viewportHeight) / 100}px`);
  return html
    .replace(
      /(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi,
      (_m, open: string, css: string, close: string) => `${open}${toPx(css)}${close}`
    )
    .replace(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/gi, (_m, q: string, css: string) => `style=${q}${toPx(css)}${q}`);
}

/**
 * Area kanvas prototype free roam seperti Figma:
 * - seluruh konten HTML dirender penuh (artboard mengikuti tinggi konten, tanpa scroll dalam),
 * - drag untuk pan, scroll untuk pan, Ctrl/⌘+scroll untuk zoom, Fit = muat seluruh halaman.
 */
function CanvasStage({
  html,
  viewport,
  fullscreen = false,
  title,
}: {
  html: string;
  viewport: Viewport;
  fullscreen?: boolean;
  title?: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef({ x: 0, y: 0, zoom: 1 });
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });
  const panRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const frameW = FRAME_SIZE[viewport].w;
  const baseFrameH = FRAME_SIZE[viewport].h;
  const [contentH, setContentH] = useState(baseFrameH);
  const frameH = contentH;

  const measureRef = useRef<HTMLIFrameElement>(null);
  const roRef = useRef<ResizeObserver | null>(null);
  const userAdjustedRef = useRef(false);

  useEffect(() => {
    setContentH(FRAME_SIZE[viewport].h);
    userAdjustedRef.current = false;
  }, [viewport, html]);

  const readHeight = useCallback(() => {
    const doc = measureRef.current?.contentDocument;
    if (!doc) return;
    const h = Math.max(
      FRAME_SIZE[viewport].h,
      doc.documentElement?.scrollHeight ?? 0,
      doc.body?.scrollHeight ?? 0
    );
    setContentH((prev) => (Math.abs(prev - h) > 1 ? h : prev));
  }, [viewport]);

  const onMeasureLoad = useCallback(() => {
    readHeight();
    const doc = measureRef.current?.contentDocument;
    roRef.current?.disconnect();
    roRef.current = null;
    if (doc && typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => readHeight());
      ro.observe(doc.documentElement);
      if (doc.body) ro.observe(doc.body);
      roRef.current = ro;
    }
  }, [readHeight]);

  useEffect(
    () => () => {
      roRef.current?.disconnect();
      roRef.current = null;
    },
    []
  );

  const applyView = useCallback((next: { x: number; y: number; zoom: number }) => {
    viewRef.current = next;
    setView(next);
  }, []);

  const fitView = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pad = fullscreen ? 32 : 24;
    const availW = Math.max(1, rect.width - pad * 2);
    const availH = Math.max(1, rect.height - pad * 2);
    const zoom = clampZoom(Math.min(1, availW / frameW, availH / frameH));
    applyView({
      x: (rect.width - frameW * zoom) / 2,
      y: (rect.height - frameH * zoom) / 2,
      zoom,
    });
  }, [applyView, frameW, frameH, fullscreen]);

  // Saat mount / ganti viewport / konten berubah / buka fullscreen:
  // pas-kan seluruh artboard ke tengah — tetapi jangan timpa zoom/pan manual user saat ResizeObserver update.
  useEffect(() => {
    if (userAdjustedRef.current) return;
    const id = requestAnimationFrame(() => fitView());
    return () => cancelAnimationFrame(id);
  }, [fitView]);

  // Wheel: scroll = pan bebas; Ctrl/⌘ + scroll = zoom ke arah kursor.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.("[data-canvas-controls]")) return;
      e.preventDefault();
      userAdjustedRef.current = true;
      const cur = viewRef.current;
      if (e.ctrlKey || e.metaKey) {
        const rect = el.getBoundingClientRect();
        const factor = Math.exp(-e.deltaY * 0.0015);
        const zoom = clampZoom(cur.zoom * factor);
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        applyView({
          x: px - ((px - cur.x) * zoom) / cur.zoom,
          y: py - ((py - cur.y) * zoom) / cur.zoom,
          zoom,
        });
      } else {
        applyView({ x: cur.x - e.deltaX, y: cur.y - e.deltaY, zoom: cur.zoom });
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [applyView]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (panRef.current) return;
    if (e.button !== 0 && e.button !== 1) return;
    const el = e.currentTarget;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {}
    panRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: viewRef.current.x,
      originY: viewRef.current.y,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = panRef.current;
    if (!p || p.pointerId !== e.pointerId) return;
    userAdjustedRef.current = true;
    applyView({
      ...viewRef.current,
      x: p.originX + (e.clientX - p.startX),
      y: p.originY + (e.clientY - p.startY),
    });
  };

  const endPan = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = panRef.current;
    if (!p || p.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    panRef.current = null;
  };

  const zoomBy = (factor: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cur = viewRef.current;
    const zoom = clampZoom(cur.zoom * factor);
    const px = rect.width / 2;
    const py = rect.height / 2;
    applyView({
      x: px - ((px - cur.x) * zoom) / cur.zoom,
      y: py - ((py - cur.y) * zoom) / cur.zoom,
      zoom,
    });
  };

  return (
    <div
      ref={stageRef}
      className="relative flex-1 min-h-0 w-full overflow-hidden drafting-grid select-none"
      style={{
        background: "var(--bg-canvas)",
        touchAction: "none",
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPan}
      onPointerCancel={endPan}
      role="region"
      aria-label="Canvas prototype free roam — drag untuk geser, Ctrl atau Command + scroll untuk zoom"
    >
      <div
        className="absolute left-0 top-0 will-change-transform"
        style={{
          width: frameW,
          height: frameH,
          transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.zoom})`,
          transformOrigin: "0 0",
        }}
      >
        <div
          className="relative h-full w-full rounded-panel overflow-hidden shadow-popover"
          style={{ outline: "1px solid var(--border-strong)", outlineOffset: "-1px", background: "#FFFFFF" }}
        >
          <iframe
            title={`Prototype ${title ?? "page"}`}
            srcDoc={html}
            sandbox=""
            scrolling="no"
            draggable={false}
            className="block h-full w-full border-0 bg-white"
          />
          {/* Overlay agar drag bisa dimulai dari mana saja di atas artboard. */}
          <div className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing" aria-hidden="true" />
        </div>
      </div>

      {/* Iframe ukur tersembunyi: baca tinggi konten penuh. Iframe tampilan tetap
          sandbox="" (script diblokir); yang ini hanya parsing layout tanpa allow-scripts. */}
      <iframe
        key={viewport}
        ref={measureRef}
        title="Pengukur tinggi konten prototype"
        aria-hidden="true"
        tabIndex={-1}
        sandbox="allow-same-origin"
        srcDoc={html}
        scrolling="no"
        onLoad={onMeasureLoad}
        className="pointer-events-none"
        style={{
          position: "fixed",
          left: -99999,
          top: 0,
          width: frameW,
          height: baseFrameH,
          border: 0,
          visibility: "hidden",
        }}
      />

      <div
        data-canvas-controls
        className="pointer-events-none absolute bottom-3 left-3 z-20 hidden sm:block font-mono text-[10.5px]"
        style={{ color: "var(--ink-muted)" }}
      >
        Drag untuk geser · Ctrl/⌘ + scroll untuk zoom
      </div>

      <div
        data-canvas-controls
        className="absolute bottom-3 right-3 z-20 flex items-center gap-1 rounded-ctl border px-1 py-1 shadow-popover"
        style={{ background: "var(--bg-surface)", borderColor: "var(--border-default)" }}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerMove={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => zoomBy(1 / 1.2)}
          className="sc-btn !p-1 !border-0"
          aria-label="Zoom out"
          title="Zoom out"
        >
          <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
        <span className="w-12 text-center font-mono text-[11px] tabular-nums" style={{ color: "var(--ink-secondary)" }}>
          {Math.round(view.zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => zoomBy(1.2)}
          className="sc-btn !p-1 !border-0"
          aria-label="Zoom in"
          title="Zoom in"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
        <span className="h-4 w-px" style={{ background: "var(--border-default)" }} />
        <button type="button" onClick={fitView} className="sc-btn !py-1 !px-2 text-[11px]" title="Paskan seluruh halaman ke canvas">
          Fit
        </button>
      </div>
    </div>
  );
}

function ScrollStage({
  html,
  viewport,
  fullscreen = false,
  title,
}: {
  html: string;
  viewport: Viewport;
  fullscreen?: boolean;
  title?: string;
}) {
  const frameW = FRAME_SIZE[viewport].w;
  return (
    <div className="drafting-grid flex flex-1 min-h-0 w-full overflow-auto p-4 sm:p-6">
      <div
        className="mx-auto rounded-panel overflow-hidden border flex shrink-0"
        style={{
          width: viewport === "mobile" ? 390 : "100%",
          maxWidth: fullscreen ? 1440 : frameW,
          height: "100%",
          minHeight: 420,
          borderColor: "var(--border-strong)",
          background: "#FFFFFF",
        }}
      >
        <iframe
          title={`${fullscreen ? "Fullscreen " : ""}Prototype ${title ?? "page"} (mode scroll)`}
          srcDoc={html}
          sandbox=""
          className="block w-full h-full border-0 bg-white"
        />
      </div>
    </div>
  );
}

export default function PrototypePreview({
  html,
  projectSlug,
  pageKey,
  title,
  versionNo,
  model,
  loading,
  thinking,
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
  thinking?: string;
  error?: string | null;
  onRetry?: () => void;
  onViewportChange?: (viewport: "mobile" | "desktop") => void;
}) {
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [view, setView] = useState<"preview" | "code" | "think">("preview");
  const [canvasMode, setCanvasMode] = useState<CanvasMode>("roam");
  const [copied, setCopied] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const wasLoading = useRef(false);
  const thinkRef = useRef<HTMLPreElement>(null);
  const docHtml = useMemo(
    () => normalizeViewportUnits(html, FRAME_SIZE[viewport].h),
    [html, viewport]
  );

  // Generate/iterasi dimulai → tampilkan tab Thinking (proses menalar model live).
  // Setelah selesai, kembali ke Preview supaya hasil HTML baru langsung terlihat.
  useEffect(() => {
    if (loading && !wasLoading.current) {
      wasLoading.current = true;
      setView("think");
    } else if (!loading && wasLoading.current) {
      wasLoading.current = false;
      setView((v) => (v === "think" ? "preview" : v));
    }
  }, [loading]);

  useEffect(() => {
    if (view === "think" && thinkRef.current) thinkRef.current.scrollTop = thinkRef.current.scrollHeight;
  }, [thinking, view]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  const hasHtml = Boolean(html?.trim());
  const downloadHref = `/api/projects/${encodeURIComponent(projectSlug)}/prototypes/${encodeURIComponent(pageKey)}/download`;

  const setVp = (v: Viewport) => {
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

  const canvasModeToggle = (
    <div className="sc-seg" role="group" aria-label="Mode canvas">
      <button
        type="button"
        className={canvasMode === "roam" ? "on" : ""}
        onClick={() => setCanvasMode("roam")}
        title="Kanvas bebas: seluruh halaman tampil, drag untuk geser"
      >
        <Move className="w-3.5 h-3.5" strokeWidth={1.5} />
        Free Roam
      </button>
      <button
        type="button"
        className={canvasMode === "scroll" ? "on" : ""}
        onClick={() => setCanvasMode("scroll")}
        title="Mode scroll: prototype di-scroll di dalam iframe"
      >
        Scroll
      </button>
    </div>
  );

  return (
    <>
      <div className="flex flex-1 flex-col min-w-0 min-h-0">
        {/* Toolbar */}
        <div
          className="flex flex-wrap items-center gap-2 px-3 py-2 border-b shrink-0"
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
            <button type="button" className={view === "think" ? "on" : ""} onClick={() => setView("think")}>
              Thinking
            </button>
          </div>
          {canvasModeToggle}

          <div className="flex items-center gap-1.5 ml-auto">
            {versionNo ? <span className="sc-tag">v{versionNo}</span> : null}
            {model ? (
              <span className="hidden lg:inline-block sc-tag truncate max-w-[170px]" title={model}>
                {model}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              disabled={!hasHtml}
              className="sc-btn !py-1 !px-2 text-[12px]"
              title="Fullscreen"
            >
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
            className="flex flex-wrap items-center gap-2 px-3 py-2 text-[12.5px] border-b shrink-0"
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

        {view === "think" ? (
          <pre
            ref={thinkRef}
            className="flex-1 min-h-0 w-full p-4 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap break-words overflow-auto"
            style={{ background: "var(--code-bg)", color: "var(--ink-secondary)" }}
          >
            {thinking ||
              (loading
                ? "Menunggu token reasoning dari model…"
                : "Belum ada token reasoning. Tab ini menampilkan proses berpikir model selama generate prototype.")}
          </pre>
        ) : loading && !hasHtml ? (
          <div className="flex-1 min-h-0 overflow-auto p-6 space-y-3" aria-busy="true">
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
          <div className="flex-1 min-h-0 flex items-center justify-center px-6 text-center text-[13px]" style={{ color: "var(--ink-muted)" }}>
            <span>
              Belum ada HTML prototype untuk halaman ini. Klik <strong>Generate Prototype</strong> di bawah.
            </span>
          </div>
        ) : view === "preview" ? (
          canvasMode === "roam" ? (
            <CanvasStage html={docHtml} viewport={viewport} title={title} />
          ) : (
            <ScrollStage html={html} viewport={viewport} title={title} />
          )
        ) : (
          <pre
            className="flex-1 min-h-0 w-full p-4 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap break-all overflow-auto"
            style={{ background: "var(--code-bg)", color: "var(--ink-primary)" }}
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
              {canvasModeToggle}
              <button type="button" onClick={() => setFullscreen(false)} className="sc-btn !py-1 text-[12px]">
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                Tutup (Esc)
              </button>
            </div>
          </div>
          {canvasMode === "roam" ? (
            <CanvasStage html={docHtml} viewport={viewport} fullscreen title={title} />
          ) : (
            <ScrollStage html={html} viewport={viewport} fullscreen title={title} />
          )}
        </div>
      )}
    </>
  );
}
