"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "./ThemeProvider";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

let lastMermaidTheme: string | null = null;

export function headingAnchorId(rawHeading: string): string {
  const num = rawHeading.match(/^(\d+)\./);
  const slug = rawHeading
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
  return num ? `sec-${num[1]}` : `h-${slug || "section"}`;
}

function inlineHtml(s: string): string {
  const codeTokens: string[] = [];
  const withPlaceholders = esc(s).replace(/`([^`]+)`/g, (_m, code: string) => {
    const idx = codeTokens.push(`<code>${code}</code>`) - 1;
    return `\u0000CODE${idx}\u0000`;
  });
  const styled = withPlaceholders
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(
      /\[(asumsi|assumption|locked)\]/gi,
      '<mark style="background:var(--warn-soft);color:var(--warn-ink);border:1px solid var(--border-default);border-radius:4px;padding:0 4px;font-family:var(--font-mono),monospace;font-size:0.78em">[$1]</mark>'
    )
    .replace(
      /\b((?:F|US|AC|REQ|CR)-\d{1,3})\b/g,
      '<span style="font-family:var(--font-mono),monospace;font-size:0.78em;background:var(--info-soft);color:var(--info-ink);border:1px solid var(--border-default);border-radius:4px;padding:0 4px">$1</span>'
    )
    .replace(
      /\b(P0|P1|P2)\b/g,
      (_m, p) =>
        `<span style="font-family:var(--font-mono),monospace;font-size:0.74em;font-weight:600;border-radius:4px;padding:1px 5px;border:1px solid ${
          p === "P0" ? "var(--danger-ink)" : p === "P1" ? "var(--warn-ink)" : "var(--border-strong)"
        };background:${
          p === "P0" ? "var(--danger-soft)" : p === "P1" ? "var(--warn-soft)" : "var(--bg-subtle)"
        };color:${p === "P0" ? "var(--danger-ink)" : p === "P1" ? "var(--warn-ink)" : "var(--ink-secondary)"}">${p}</span>`
    );
  return styled.replace(/\u0000CODE(\d+)\u0000/g, (_m, i: string) => codeTokens[Number(i)] ?? "");
}

type Segment = { kind: "html"; html: string } | { kind: "mermaid"; code: string; id: number };

function parseMarkdownSegments(src: string): Segment[] {
  const lines = src.split(/\r?\n/);
  const segments: Segment[] = [];
  let htmlBuf: string[] = [];
  let mermaidSeq = 0;

  const flushHtml = () => {
    if (htmlBuf.length) {
      segments.push({ kind: "html", html: htmlBuf.join("\n") });
      htmlBuf = [];
    }
  };

  let i = 0;
  while (i < lines.length) {
    const t = lines[i].trim();
    if (/^#{1,4}\s/.test(t)) {
      const lvl = Math.min(4, t.match(/^#+/)![0].length);
      const raw = t.replace(/^#+\s*/, "");
      // Emit id="sec-N" hanya untuk heading level 2 agar tidak duplikat dengan ### 1. ...
      const aid =
        lvl === 2
          ? headingAnchorId(raw)
          : `h-${raw
              .toLowerCase()
              .replace(/[^a-z0-9\s-]/g, "")
              .trim()
              .replace(/\s+/g, "-")
              .slice(0, 48) || "section"}`;
      htmlBuf.push(`<h${lvl} id="${esc(aid)}">${inlineHtml(raw)}</h${lvl}>`);
      i++;
      continue;
    }
    if (/^```/.test(t)) {
      const lang = t.slice(3).trim().toLowerCase();
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) code.push(lines[i++]);
      i++;
      if (lang === "mermaid") {
        flushHtml();
        segments.push({ kind: "mermaid", code: code.join("\n"), id: ++mermaidSeq });
      } else {
        htmlBuf.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`);
      }
      continue;
    }
    if (/^---+$/.test(t)) {
      htmlBuf.push(`<hr style="border:0;border-top:1px solid var(--border-default);margin:1.5rem 0"/>`);
      i++;
      continue;
    }
    if (/^>\s?/.test(t)) {
      htmlBuf.push(`<blockquote>${inlineHtml(t.replace(/^>\s?/, ""))}</blockquote>`);
      i++;
      continue;
    }
    if (/^\s*[-*]\s/.test(lines[i])) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s/.test(lines[i])) {
        const c = lines[i].trim().replace(/^[-*]\s+/, "");
        const task = c.match(/^\[([ xX])\]\s*(.*)$/);
        items.push(
          task
            ? `<li class="task"><input type="checkbox" disabled ${task[1] !== " " ? "checked" : ""}><span>${inlineHtml(task[2])}</span></li>`
            : `<li>${inlineHtml(c)}</li>`
        );
        i++;
      }
      htmlBuf.push(`<ul>${items.join("")}</ul>`);
      continue;
    }
    if (/^\s*\d+[.)]\s/.test(lines[i])) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s/.test(lines[i])) {
        const c = lines[i].trim().replace(/^\d+[.)]\s+/, "");
        items.push(`<li>${inlineHtml(c)}</li>`);
        i++;
      }
      htmlBuf.push(`<ol>${items.join("")}</ol>`);
      continue;
    }
    if (/^\s*\|/.test(t) && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|/.test(lines[i + 1])) {
      const head = t.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(lines[i].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
        i++;
      }
      htmlBuf.push(
        `<table><thead><tr>${head.map((h) => `<th>${inlineHtml(h)}</th>`).join("")}</tr></thead><tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${inlineHtml(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table>`
      );
      continue;
    }
    if (!t) {
      i++;
      continue;
    }
    htmlBuf.push(`<p>${inlineHtml(t)}</p>`);
    i++;
  }
  flushHtml();
  return segments;
}

function normalizeMermaidSource(src: string): string {
  const trimmed = src.trim();
  const firstLine = trimmed.split(/\r?\n/, 1)[0]?.trim().toLowerCase() ?? "";
  if (!/^(flowchart|graph)\b/.test(firstLine)) return trimmed;
  const risky = /[()[\]{}<>]/;
  const quote = (label: string) => `"${label.replace(/"/g, "&quot;")}"`;
  return trimmed
    .split(/\r?\n/)
    .map((line) => {
      if (/^\s*%%/.test(line)) return line;
      let out = line.replace(/(\b[A-Za-z][\w-]*)\[([^\[\]\n]+)\]/g, (m, id: string, label: string) => {
        if (label.startsWith('"') && label.endsWith('"')) return m;
        return risky.test(label) ? `${id}[${quote(label)}]` : m;
      });
      out = out.replace(/(\b[A-Za-z][\w-]*)\{([^{}\n]+)\}/g, (m, id: string, label: string) => {
        if (label.startsWith('"') && label.endsWith('"')) return m;
        return risky.test(label) ? `${id}{${quote(label)}}` : m;
      });
      return out;
    })
    .join("\n");
}

function MermaidDiagram({ code, streaming }: { code: string; streaming?: boolean }) {
  const { theme } = useTheme();
  const [svg, setSvg] = useState<string>("");
  const [err, setErr] = useState<string>("");
  const [showRaw, setShowRaw] = useState(false);
  const idRef = useRef(`mmd-${Math.random().toString(36).slice(2, 9)}`);

  useEffect(() => {
    if (streaming || !code.trim()) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        const mTheme = theme === "dark" ? "dark" : "neutral";
        if (lastMermaidTheme !== mTheme) {
          mermaid.initialize({
            startOnLoad: false,
            theme: mTheme,
            securityLevel: "strict",
            suppressErrorRendering: true,
            fontFamily: "Plus Jakarta Sans, ui-sans-serif, sans-serif",
          });
          lastMermaidTheme = mTheme;
        }
        const renderId = `${idRef.current}-${Date.now()}`;
        const res = await mermaid.render(renderId, normalizeMermaidSource(code));
        if (!cancelled) {
          setSvg(res.svg);
          setErr("");
        }
      } catch (e) {
        if (!cancelled) {
          setSvg("");
          const msg = e instanceof Error ? e.message : "Mermaid parse error";
          setErr(msg.split(/\r?\n/)[0]);
        }
      }
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [code, streaming, theme]);

  if (streaming || showRaw || !svg) {
    return (
      <div className="my-4 overflow-hidden rounded-ctl border" style={{ borderColor: "var(--border-default)", background: "var(--code-bg)" }}>
        <div
          className="flex items-center justify-between px-3 py-1.5 border-b font-mono text-[11px]"
          style={{ borderColor: "var(--border-default)", color: "var(--ink-muted)", background: "var(--bg-subtle)" }}
        >
          <span>
            {err ? `Diagram gagal dirender · ${err}` : streaming ? "MERMAID · menunggu output selesai" : "MERMAID · kode"}
          </span>
          {svg && !streaming && (
            <button type="button" onClick={() => setShowRaw(false)} className="hover:underline" style={{ color: "var(--accent-primary)" }}>
              Lihat Diagram
            </button>
          )}
        </div>
        <pre className="!my-0 !border-0 !rounded-none">
          <code>{code}</code>
        </pre>
      </div>
    );
  }

  return (
    <div className="my-4 overflow-hidden rounded-ctl border" style={{ borderColor: "var(--border-default)", background: "var(--bg-surface)" }}>
      <div
        className="flex items-center justify-between px-3 py-1.5 border-b font-mono text-[11px]"
        style={{ borderColor: "var(--border-default)", color: "var(--ink-muted)", background: "var(--bg-subtle)" }}
      >
        <span>DIAGRAM MERMAID</span>
        <button type="button" onClick={() => setShowRaw(true)} className="hover:underline" style={{ color: "var(--ink-secondary)" }}>
          Lihat Kode
        </button>
      </div>
      <div className="p-4 overflow-x-auto flex justify-center" dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  );
}

const MarkdownPreview = memo(function MarkdownPreview({
  content,
  streaming,
  emptyMessage,
}: {
  content: string;
  streaming?: boolean;
  emptyMessage?: string;
}) {
  const segments = useMemo(() => (content.trim() ? parseMarkdownSegments(content) : []), [content]);

  if (!content.trim()) {
    return (
      <div className="py-12 px-6 text-[13.5px]" style={{ color: "var(--ink-muted)" }}>
        {emptyMessage ?? "Belum ada konten."}
      </div>
    );
  }

  return (
    <div className="sc-prose mx-auto px-6 py-7 min-w-0">
      {segments.map((seg, idx) =>
        seg.kind === "html" ? (
          <div key={idx} dangerouslySetInnerHTML={{ __html: seg.html }} />
        ) : (
          <MermaidDiagram key={`${idx}-${seg.id}`} code={seg.code} streaming={streaming} />
        )
      )}
      {streaming && <span className="sc-stream-caret" aria-hidden />}
    </div>
  );
});

export default MarkdownPreview;
