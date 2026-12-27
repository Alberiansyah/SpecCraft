"use client";

import { useDeferredValue, useEffect, useRef, useState } from "react";
import { GitMerge, Play, Trash2, CheckCircle2, Square } from "lucide-react";
import MarkdownPreview from "@/components/MarkdownPreview";
import { RiskStamp } from "@/components/RiskStamp";

export interface ChangeRequestFull {
  id: string;
  cr_code: string;
  title: string;
  request_prompt: string;
  current_behavior: string;
  delta_prd_markdown: string;
  must_not_change: string[];
  rollout_plan: { steps?: string[]; rollback?: string } | null;
  risk_level: string;
  risk_reason: string;
  status: string;
  merged_version_no: number | null;
  impacted_files: { id: string; file_path: string; change_type: string; note: string }[];
  open_questions: { id: string; question: string; owner_name: string; answer: string; is_resolved: boolean }[];
}

export default function DeltaView({
  cr,
  streaming,
  streamBuffer,
  thinking,
  onGenerate,
  onStop,
  onMerge,
  onDelete,
  onResolveQuestion,
  merging,
}: {
  cr: ChangeRequestFull;
  streaming: boolean;
  streamBuffer: string;
  thinking: string;
  onGenerate: () => void;
  onStop: () => void;
  onMerge: () => void;
  onDelete: () => void;
  onResolveQuestion: (qId: string, answer: string, resolved: boolean) => void;
  merging: boolean;
}) {
  const [view, setView] = useState<"preview" | "raw" | "think">("preview");
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const wasStreaming = useRef(false);
  const contentSwitched = useRef(false);
  const thinkRef = useRef<HTMLPreElement>(null);
  const isMerged = cr.status === "merged_to_baseline";
  const deferredBuffer = useDeferredValue(streamBuffer);
  const rawContent = streaming ? deferredBuffer : cr.delta_prd_markdown;
  // Sembunyikan blok metadata mentah ```delta-meta saat streaming preview agar tampilan tetap bersih
  const content =
    streaming && view === "preview"
      ? rawContent.replace(/```delta-meta[\s\S]*$/i, "").trimEnd()
      : rawContent;
  const unresolvedCount = cr.open_questions.filter((q) => !q.is_resolved).length;
  const hasAnsweredQuestions = cr.open_questions.some((q) => (q.answer ?? "").trim().length > 0);

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const q of cr.open_questions) next[q.id] = q.answer ?? "";
    setAnswerDrafts(next);
  }, [cr.id, cr.open_questions]);

  // Saat generate dimulai: tampilkan tab Thinking (proses menalar model live).
  // Begitu token konten pertama masuk: pindah ke Preview bila user masih di Thinking.
  useEffect(() => {
    if (streaming) {
      if (!wasStreaming.current) {
        wasStreaming.current = true;
        contentSwitched.current = false;
        setView("think");
      } else if (!contentSwitched.current && streamBuffer.trim()) {
        contentSwitched.current = true;
        setView((v) => (v === "think" ? "preview" : v));
      }
    } else if (wasStreaming.current) {
      wasStreaming.current = false;
      setView((v) => (v === "think" && cr.delta_prd_markdown ? "preview" : v));
    }
  }, [streaming, streamBuffer, cr.delta_prd_markdown]);

  useEffect(() => {
    if (view === "think" && thinkRef.current) thinkRef.current.scrollTop = thinkRef.current.scrollHeight;
  }, [thinking, view]);

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Header CR */}
      <div className="px-6 py-5 border-b" style={{ borderColor: "var(--border-default)", background: "var(--bg-surface)" }}>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="sc-tag" style={{ background: "var(--info-soft)", color: "var(--info-ink)" }}>
            {cr.cr_code}
          </span>
          <RiskStamp level={cr.risk_level} reason={cr.risk_reason} />
          <span className="sc-tag uppercase">{cr.status.replace(/_/g, " ")}</span>
          {cr.merged_version_no ? (
            <span className="sc-tag" style={{ background: "var(--safe-soft)", color: "var(--safe-ink)" }}>
              Merged → v{cr.merged_version_no}
            </span>
          ) : null}
        </div>
        <h2 className="font-serif text-[24px] font-medium leading-tight">{cr.title}</h2>
        <p className="text-[13px] mt-1 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          {cr.request_prompt}
        </p>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          {streaming ? (
            <button type="button" onClick={onStop} className="sc-btn sc-btn-danger !py-1.5 text-[12.5px]">
              <Square className="w-3 h-3" strokeWidth={2} />
              Hentikan
            </button>
          ) : (
            <button
              type="button"
              onClick={onGenerate}
              disabled={isMerged}
              className="sc-btn sc-btn-info !py-1.5 text-[12.5px]"
              title={isMerged ? "CR sudah digabung ke Master PRD dan terkunci" : undefined}
            >
              <Play className="w-3.5 h-3.5" strokeWidth={1.75} />
              {cr.delta_prd_markdown ? "Generate Ulang Delta PRD" : "Generate Delta PRD"}
            </button>
          )}

          <button
            type="button"
            onClick={onMerge}
            disabled={merging || streaming || !cr.delta_prd_markdown || cr.status === "merged_to_baseline"}
            className="sc-btn !py-1.5 text-[12.5px]"
          >
            <GitMerge className="w-3.5 h-3.5" style={{ color: "var(--safe-ink)" }} strokeWidth={1.75} />
            {cr.status === "merged_to_baseline"
              ? "Sudah Digabung ke Master"
              : merging
                ? "Menggabungkan…"
                : "Gabungkan ke Master PRD"}
          </button>

          <div className="sc-seg ml-auto">
            <button type="button" className={view === "preview" ? "on" : ""} onClick={() => setView("preview")}>
              Preview
            </button>
            <button type="button" className={view === "raw" ? "on" : ""} onClick={() => setView("raw")}>
              Markdown
            </button>
            <button type="button" className={view === "think" ? "on" : ""} onClick={() => setView("think")}>
              Thinking
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Hapus ${cr.cr_code} — "${cr.title}" secara permanen?`)) onDelete();
            }}
            disabled={streaming || isMerged}
            className="sc-btn sc-btn-ghost !p-1.5"
            title={isMerged ? "CR yang sudah digabung tidak bisa dihapus" : "Hapus Change Request"}
            aria-label="Hapus Change Request"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Open questions inline tracker */}
      {cr.open_questions.length > 0 && (
        <div className="px-6 py-3.5 border-b space-y-2" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-default)" }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: unresolvedCount > 0 ? "var(--warn-ink)" : "var(--safe-ink)" }}>
              Pertanyaan Terbuka Delta ({unresolvedCount} belum selesai)
            </p>
            {!isMerged && !streaming && hasAnsweredQuestions && (
              <button
                type="button"
                onClick={onGenerate}
                className="sc-btn sc-btn-info !py-0.5 !px-2 text-[11px]"
              >
                <Play className="w-2.5 h-2.5" strokeWidth={2} />
                Terapkan Jawaban &amp; Generate Ulang
              </button>
            )}
          </div>
          <div className="space-y-2">
            {cr.open_questions.map((q) => {
              const draft = answerDrafts[q.id] ?? "";
              const dirty = draft.trim() !== (q.answer ?? "").trim();
              return (
                <div key={q.id} className="space-y-1">
                  <div className="flex items-start gap-2 text-[12.5px]">
                    <button
                      type="button"
                      onClick={() => onResolveQuestion(q.id, draft, !q.is_resolved)}
                      className="mt-0.5 shrink-0"
                      style={{ color: q.is_resolved ? "var(--safe-ink)" : "var(--ink-muted)" }}
                      aria-label="Tandai selesai"
                    >
                      <CheckCircle2 className="w-4 h-4" strokeWidth={q.is_resolved ? 2 : 1.5} />
                    </button>
                    <span className={q.is_resolved ? "line-through opacity-60" : ""}>{q.question}</span>
                  </div>
                  <div className="pl-6 flex items-center gap-2">
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setAnswerDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && draft.trim()) {
                          onResolveQuestion(q.id, draft.trim(), true);
                        }
                      }}
                      placeholder="Tulis jawaban untuk diterapkan saat generate ulang…"
                      className="sc-input !py-1 !px-2 text-[12px] flex-1"
                    />
                    <button
                      type="button"
                      disabled={!dirty && q.is_resolved}
                      onClick={() => onResolveQuestion(q.id, draft.trim(), draft.trim().length > 0 || q.is_resolved)}
                      className="sc-btn !py-1 !px-2.5 text-[11.5px] shrink-0"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto" style={{ background: "var(--bg-canvas)" }}>
        {view === "think" ? (
          <pre
            ref={thinkRef}
            className="p-6 font-mono text-[12px] leading-relaxed whitespace-pre-wrap"
            style={{ color: "var(--ink-secondary)" }}
          >
            {thinking ||
              (streaming
                ? "Menunggu token reasoning dari model…"
                : "Belum ada token reasoning. Tab ini menampilkan proses berpikir model selama generate Delta PRD.")}
          </pre>
        ) : view === "preview" ? (
          <MarkdownPreview
            content={content}
            streaming={streaming}
            emptyMessage="Belum ada Delta PRD untuk Change Request ini. Klik Generate Delta PRD di atas."
          />
        ) : (
          <pre
            className="p-6 font-mono text-[12px] leading-relaxed whitespace-pre-wrap break-words"
            style={{ color: "var(--ink-primary)" }}
          >
            {content || "(kosong)"}
          </pre>
        )}
      </div>
    </div>
  );
}
