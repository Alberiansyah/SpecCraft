"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, Copy, Check, Printer, FileArchive, FileText, CheckCircle2 } from "lucide-react";
import { TopNav } from "@/components/AppShell";

export default function ExportDeskPage() {
  const { slug } = useParams<{ slug: string }>();
  const [projectName, setProjectName] = useState("");
  const [versionNo, setVersionNo] = useState<number | null>(null);
  const [hasDesign, setHasDesign] = useState(false);
  const [changeCount, setChangeCount] = useState(0);
  const [protoCount, setProtoCount] = useState(0);
  const [mncCount, setMncCount] = useState(0);
  const [agentPromptText, setAgentPromptText] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/projects/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        setProjectName(d.project.name);
        setVersionNo(d.latest_prd?.version_no ?? null);
        setHasDesign(Boolean(d.project.design_md));
        setChangeCount(d.project.change_count ?? 0);
        setProtoCount(d.project.prototype_count ?? 0);
        setMncCount((d.project.must_not_change ?? []).length);
      });

    fetch(`/api/projects/${slug}/agent-prompt?mode=raw`)
      .then((r) => (r.ok ? r.text() : ""))
      .then((txt) => setAgentPromptText(txt))
      .catch(() => {});
  }, [slug]);

  async function copyPrompt() {
    await navigator.clipboard.writeText(agentPromptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const checklist = [
    { file: "PRD.md", desc: versionNo ? `Spesifikasi utama v${versionNo} + frontmatter` : "Belum digenerate", ready: Boolean(versionNo) },
    { file: "tasks.md", desc: "Checklist implementasi deterministik berurutan", ready: Boolean(versionNo) },
    { file: "AGENT_PROMPT.txt", desc: "Prompt frontend-first + aturan anti-AI-slop", ready: Boolean(agentPromptText) },
    { file: "DESIGN.md", desc: "Tokens CSS, tipografi, states & aturan visual", ready: hasDesign },
    { file: "MUST_NOT_CHANGE.md", desc: `${mncCount} batasan terkunci`, ready: mncCount > 0 },
    { file: "deltas/CR-*.md", desc: `${changeCount} dokumen Delta PRD & prompt inkremental`, ready: changeCount > 0 },
    { file: "prototypes/*.html", desc: `${protoCount} file HTML/CSS standalone`, ready: protoCount > 0 },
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
            <button type="button" onClick={() => window.print()} className="sc-btn">
              <Printer className="w-3.5 h-3.5" strokeWidth={1.5} />
              Cetak / PDF
            </button>
            <a href={`/api/projects/${slug}/export?mode=commit&filename=PRD`} className="sc-btn">
              <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
              PRD.md
            </a>
            {hasDesign && (
              <a href={`/api/projects/${slug}/design?download=1`} className="sc-btn">
                <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                DESIGN.md
              </a>
            )}
            <a href={`/api/projects/${slug}/export?mode=tasks`} className="sc-btn">
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
              tasks.md
            </a>
            <a href={`/api/projects/${slug}/export?mode=zip`} className="sc-btn sc-btn-primary">
              <FileArchive className="w-3.5 h-3.5" strokeWidth={1.5} />
              Download .ZIP Bundle
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-5">
          {/* Bundle Checklist */}
          <div className="sc-panel p-5 space-y-3 self-start">
            <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Isi Paket .ZIP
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
            <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-default)" }}>
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider" style={{ color: "var(--ink-secondary)" }}>
                  Master Agent Prompt
                </p>
                <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  Siap tempel ke Cursor, Claude Code, atau Google Antigravity
                </p>
              </div>
              <button type="button" onClick={copyPrompt} disabled={!agentPromptText} className="sc-btn sc-btn-primary !py-1.5 text-[12px]">
                {copied ? <Check className="w-3.5 h-3.5" strokeWidth={1.75} /> : <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />}
                {copied ? "Tersalin" : "Copy Prompt"}
              </button>
            </div>
            <pre
              className="p-5 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap break-words overflow-auto"
              style={{ maxHeight: "64vh", color: "var(--ink-primary)", background: "var(--code-bg)" }}
            >
              {agentPromptText || "Generate PRD terlebih dahulu untuk menyusun Master Agent Prompt otomatis."}
            </pre>
          </div>
        </div>
      </main>
    </div>
  );
}
