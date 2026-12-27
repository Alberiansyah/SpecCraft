"use client";

import { useEffect, useState } from "react";
import { X, Star, Pencil } from "lucide-react";

export interface QuestionModalItem {
  key: number;
  question: string;
  context_note: string | null;
  type: "choice" | "multi" | "text";
  options: { label: string; recommended: boolean }[];
  answer: string | null;
}

export function isQuestionAnswered(item: QuestionModalItem): boolean {
  return Boolean(item.answer && item.answer.trim());
}

export default function QuestionModal({
  open,
  title,
  subtitle,
  items,
  loading,
  error,
  saving,
  submitLabel,
  onClose,
  onChangeAnswer,
  onSubmit,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  items: QuestionModalItem[] | null;
  loading?: boolean;
  error?: string;
  saving?: boolean;
  submitLabel: string;
  onClose: () => void;
  onChangeAnswer: (key: number, value: string) => void;
  onSubmit: () => void;
}) {
  const [otherDraft, setOtherDraft] = useState<Record<number, string>>({});
  const [otherActive, setOtherActive] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!open) {
      setOtherDraft({});
      setOtherActive({});
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(23, 22, 20, 0.38)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-2xl max-h-[86vh] flex flex-col overflow-hidden shadow-popover"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-strong)",
          borderRadius: 12,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b" style={{ borderColor: "var(--border-default)" }}>
          <div className="min-w-0">
            <h2 className="font-serif text-[20px] font-medium" style={{ color: "var(--ink-primary)" }}>
              {title}
            </h2>
            {subtitle && (
              <p className="text-[12.5px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
                {subtitle}
              </p>
            )}
          </div>
          <button type="button" onClick={onClose} className="sc-btn sc-btn-ghost !p-1.5" aria-label="Tutup">
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {loading ? (
            <div className="space-y-3 py-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 rounded-panel animate-pulse" style={{ background: "var(--bg-subtle)" }} />
              ))}
            </div>
          ) : error ? (
            <div
              className="p-3 rounded-ctl border text-[13px]"
              style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }}
            >
              {error}
            </div>
          ) : !items || items.length === 0 ? (
            <p className="text-[13px] py-6 text-center" style={{ color: "var(--ink-muted)" }}>
              Tidak ada pertanyaan yang perlu dijawab.
            </p>
          ) : (
            items.map((item, idx) => {
              const multiVals = item.type === "multi"
                ? (item.answer ?? "").split(/\s*,\s*/).filter(Boolean)
                : [];
              const customOpen = otherActive[item.key] ?? false;

              return (
                <div key={item.key} className="pb-4 border-b last:border-b-0" style={{ borderColor: "var(--border-subtle)" }}>
                  <div className="flex items-start gap-2.5 mb-2">
                    <span className="sc-tag mt-0.5 shrink-0">Q{idx + 1}</span>
                    <div>
                      <p className="text-[13.5px] font-medium leading-snug" style={{ color: "var(--ink-primary)" }}>
                        {item.question}
                      </p>
                      {item.context_note && (
                        <p className="text-[12px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
                          {item.context_note}
                        </p>
                      )}
                    </div>
                  </div>

                  {item.type === "text" || item.options.length === 0 ? (
                    <textarea
                      rows={2}
                      value={item.answer ?? ""}
                      onChange={(e) => onChangeAnswer(item.key, e.target.value)}
                      placeholder="Tulis jawabanmu (biarkan kosong bila ingin diberi tanda [asumsi])…"
                      className="sc-input mt-1"
                    />
                  ) : (
                    <div className="space-y-1.5 mt-2 pl-9">
                      {item.options.map((opt) => {
                        const selected =
                          item.type === "multi"
                            ? multiVals.includes(opt.label)
                            : !customOpen && item.answer === opt.label;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => {
                              if (item.type === "multi") {
                                const next = multiVals.includes(opt.label)
                                  ? multiVals.filter((v) => v !== opt.label)
                                  : [...multiVals, opt.label];
                                onChangeAnswer(item.key, next.join(", "));
                              } else {
                                setOtherActive((prev) => ({ ...prev, [item.key]: false }));
                                onChangeAnswer(item.key, opt.label);
                              }
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-left text-[13px] rounded-ctl border transition-colors"
                            style={{
                              background: selected ? "var(--accent-soft)" : "var(--bg-surface)",
                              borderColor: selected ? "var(--accent-primary)" : "var(--border-default)",
                              color: "var(--ink-primary)",
                            }}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border shrink-0 flex items-center justify-center"
                              style={{
                                borderColor: selected ? "var(--accent-primary)" : "var(--border-strong)",
                                borderRadius: item.type === "multi" ? 3 : 999,
                                background: selected ? "var(--accent-primary)" : "transparent",
                              }}
                            >
                              {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </span>
                            <span className="flex-1">{opt.label}</span>
                            {opt.recommended && (
                              <span
                                className="inline-flex items-center gap-1 font-mono text-[10.5px] px-1.5 py-0.5 rounded-tag"
                                style={{ background: "var(--safe-soft)", color: "var(--safe-ink)" }}
                              >
                                <Star className="w-2.5 h-2.5" strokeWidth={2} />
                                rekomendasi
                              </span>
                            )}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => {
                          const nextOpen = !customOpen;
                          setOtherActive((prev) => ({ ...prev, [item.key]: nextOpen }));
                          const draftVal = (otherDraft[item.key] ?? "").trim();
                          if (item.type === "multi") {
                            const base = multiVals.filter((x) => item.options.some((o) => o.label === x));
                            onChangeAnswer(
                              item.key,
                              nextOpen && draftVal ? [...base, draftVal].join(", ") : base.join(", ")
                            );
                          } else if (nextOpen && draftVal) {
                            onChangeAnswer(item.key, draftVal);
                          } else if (!nextOpen && draftVal && item.answer === draftVal) {
                            onChangeAnswer(item.key, "");
                          }
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-[12.5px] rounded-ctl border border-dashed transition-colors"
                        style={{
                          borderColor: customOpen ? "var(--accent-primary)" : "var(--border-strong)",
                          color: "var(--ink-secondary)",
                        }}
                      >
                        <Pencil className="w-3 h-3" strokeWidth={1.5} />
                        Lainnya — tulis sendiri
                      </button>

                      {customOpen && (
                        <input
                          value={otherDraft[item.key] ?? ""}
                          onChange={(e) => {
                            const v = e.target.value;
                            setOtherDraft((prev) => ({ ...prev, [item.key]: v }));
                            if (item.type === "multi") {
                              const base = multiVals.filter((x) => item.options.some((o) => o.label === x));
                              onChangeAnswer(item.key, v.trim() ? [...base, v.trim()].join(", ") : base.join(", "));
                            } else {
                              onChangeAnswer(item.key, v);
                            }
                          }}
                          placeholder="Tulis pilihanmu sendiri…"
                          className="sc-input mt-1"
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-3 border-t" style={{ borderColor: "var(--border-default)", background: "var(--bg-subtle)" }}>
          <span className="font-mono text-[11.5px]" style={{ color: "var(--ink-muted)" }}>
            {items ? `${items.filter(isQuestionAnswered).length}/${items.length} terjawab · kosong → [asumsi]` : ""}
          </span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="sc-btn">
              Tutup
            </button>
            <button
              type="button"
              onClick={onSubmit}
              disabled={saving || loading || !items?.length}
              className="sc-btn sc-btn-primary"
            >
              {saving ? "Menyimpan…" : submitLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
