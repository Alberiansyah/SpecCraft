"use client";

import { memo, useState } from "react";
import { Lock, Plus, Trash2, AlertTriangle, CheckCircle2, XCircle, Sparkles, ArrowUpRight, Copy, Check, Loader2 } from "lucide-react";
import { RiskStamp } from "@/components/RiskStamp";
import type { PreflightResult } from "@/lib/preflight";

export interface ValidationItem {
  check_key: string;
  status: "pass" | "warning" | "fail";
  detail: Record<string, unknown>;
}

export interface PrdMetrics {
  testabilityRatio: number;
  ambiguityIndex: number;
  nonGoalCoverage: boolean;
  executableChecksCount: number;
  readinessCoverage?: number;
  qualityScore: number;
}

const CHECK_LABEL: Record<string, string> = {
  sections_complete: "Kelengkapan 15 section",
  feature_checks: "Kelengkapan 11 section fitur",
  change_checks: "Kelengkapan 9 section delta",
  criteria_present: "Acceptance criteria terukur",
  no_empty_sections: "Tidak ada section kosong",
  diagrams_present: "Diagram Mermaid",
  req_ids_present: "ID Requirement (F/REQ/US)",
  ui_states_present: "UI States (empty/loading/error)",
  questions_max5: "Pertanyaan terbuka ≤ 5",
  opinion_words: "Tanpa kata opini kabur",
  source_leakage: "Bebas bocor proyek sumber",
  env_vars_present: "Environment Variables",
  deployment_topology_present: "Deployment & CI/CD",
  seed_data_present: "Seed Data & Akun Demo",
};

function sectionHintFor(checkKey: string, kind: "new" | "feature" | "change"): string | undefined {
  if (kind === "feature") {
    switch (checkKey) {
      case "criteria_present":
      case "req_ids_present":
      case "opinion_words":
        return "sec-6";
      case "diagrams_present":
        return "sec-7";
      case "env_vars_present":
        return "sec-8";
      case "ui_states_present":
        return "sec-9";
      case "deployment_topology_present":
      case "seed_data_present":
      case "questions_max5":
        return "sec-11";
      default:
        return undefined;
    }
  }
  if (kind === "change") {
    switch (checkKey) {
      case "criteria_present":
      case "opinion_words":
        return "sec-6";
      case "questions_max5":
        return "sec-9";
      default:
        return undefined;
    }
  }
  switch (checkKey) {
    case "source_leakage":
      return "sec-1";
    case "criteria_present":
    case "req_ids_present":
    case "opinion_words":
      return "sec-7";
    case "diagrams_present":
      return "sec-9";
    case "env_vars_present":
    case "deployment_topology_present":
      return "sec-10";
    case "ui_states_present":
      return "sec-11";
    case "seed_data_present":
      return "sec-14";
    case "questions_max5":
      return "sec-15";
    default:
      return undefined;
  }
}

function formatValidationDetail(detail: Record<string, unknown> | undefined): string {
  if (!detail) return "";
  const parts: string[] = [];
  if (Array.isArray(detail.missing) && detail.missing.length) {
    parts.push(`Kurang: ${detail.missing.slice(0, 4).join(", ")}${detail.missing.length > 4 ? "…" : ""}`);
  }
  if (Array.isArray(detail.empty) && detail.empty.length) {
    parts.push(`Kosong: ${detail.empty.slice(0, 3).join(", ")}`);
  }
  if (Array.isArray(detail.found) && detail.found.length) {
    parts.push(`Ditemukan: ${detail.found.slice(0, 4).join(", ")}`);
  }
  if (typeof detail.count === "number" && typeof detail.max === "number") {
    parts.push(`${detail.count}/${detail.max}`);
  }
  if (typeof detail.message === "string" && detail.message.trim()) {
    parts.push(detail.message.trim());
  }
  return parts.join(" · ");
}

const InspectorRail = memo(function InspectorRail({
  mode,
  prdKind = "new",
  validations,
  metrics,
  preflight,
  preflightBusy,
  onRunPreflight,
  onJumpSection,
  mustNotChange,
  onAddMnc,
  onRemoveMnc,
  onCopyAgentPrompt,
  crRiskLevel,
  crRiskReason,
  crImpactedFiles,
}: {
  mode: "master" | "delta";
  prdKind?: "new" | "feature" | "change";
  validations: ValidationItem[];
  metrics: PrdMetrics | null;
  preflight: PreflightResult | null;
  preflightBusy?: boolean;
  onRunPreflight: () => void;
  onJumpSection: (anchorId: string) => void;
  mustNotChange: string[];
  onAddMnc: (item: string) => void;
  onRemoveMnc: (idx: number) => void;
  onCopyAgentPrompt: () => Promise<boolean>;
  crRiskLevel?: string;
  crRiskReason?: string;
  crImpactedFiles?: { id: string; file_path: string; change_type: string; note: string }[];
}) {
  const [newRule, setNewRule] = useState("");
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copyingPrompt, setCopyingPrompt] = useState(false);

  const score = metrics?.qualityScore ?? 0;
  const scoreColor = score >= 80 ? "var(--safe-ink)" : score >= 55 ? "var(--warn-ink)" : "var(--danger-ink)";

  return (
    <aside
      className="w-full xl:w-[304px] shrink-0 border-t xl:border-t-0 xl:border-l overflow-y-auto p-4 space-y-5 no-print"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-default)" }}
    >
      {/* Delta Risk Gate (when viewing CR) */}
      {mode === "delta" && crRiskLevel && (
        <section className="space-y-2 pb-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
          <p className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
            Risk Gate Classification
          </p>
          <RiskStamp level={crRiskLevel} reason={crRiskReason} />
          {crRiskReason && (
            <p className="text-[12.5px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              {crRiskReason}
            </p>
          )}
        </section>
      )}

      {/* Pinned Must Not Change Rail (ALWAYS visible for Delta, also editable in Master) */}
      <section
        className="pl-3 space-y-2.5 pb-4 border-b"
        style={{ borderLeft: "3px solid var(--danger-ink)", borderBottomColor: "var(--border-subtle)" }}
      >
        <div className="flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" style={{ color: "var(--danger-ink)" }} strokeWidth={1.6} />
          <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider" style={{ color: "var(--danger-ink)" }}>
            Must Not Change
          </p>
        </div>
        {mustNotChange.length === 0 ? (
          <p className="text-[12px]" style={{ color: "var(--ink-muted)" }}>
            Belum ada aturan terkunci. Tambahkan route, tabel DB, atau kontrak yang dilarang rusak saat iterasi.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {mustNotChange.map((rule, idx) => (
              <li
                key={`${idx}-${rule}`}
                className="flex items-start gap-2 px-2 py-1.5 rounded-tag border text-[12px] font-mono leading-snug"
                style={{ background: "var(--danger-soft)", borderColor: "var(--border-default)", color: "var(--ink-primary)" }}
              >
                <span className="flex-1 break-words">{rule}</span>
                <button
                  type="button"
                  onClick={() => onRemoveMnc(idx)}
                  className="opacity-60 hover:opacity-100 shrink-0 mt-0.5"
                  aria-label="Hapus aturan"
                >
                  <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newRule.trim()) return;
            onAddMnc(newRule.trim());
            setNewRule("");
          }}
          className="flex gap-1.5"
        >
          <input
            value={newRule}
            onChange={(e) => setNewRule(e.target.value)}
            placeholder="Tambah batasan aman…"
            className="sc-input !py-1 !px-2 text-[12px] font-mono"
          />
          <button type="submit" className="sc-btn !px-2 !py-1" aria-label="Tambah Must Not Change">
            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </form>
      </section>

      {/* Impacted files when in Delta mode */}
      {mode === "delta" && crImpactedFiles && crImpactedFiles.length > 0 && (
        <section className="space-y-2 pb-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
          <p className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
            Files Likely to Change ({crImpactedFiles.length})
          </p>
          <ul className="space-y-1.5">
            {crImpactedFiles.map((f) => (
              <li key={f.id} className="px-2.5 py-1.5 rounded-tag border text-[11.5px]" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-subtle)" }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono truncate font-medium" style={{ color: "var(--ink-primary)" }}>
                    {f.file_path}
                  </span>
                  <span className="sc-tag !text-[9.5px] !py-0">{f.change_type}</span>
                </div>
                {f.note && (
                  <p className="text-[11px] mt-0.5" style={{ color: "var(--ink-secondary)" }}>
                    {f.note}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Quality Score + Click-to-Jump Validation */}
      {mode === "master" && (
        <>
          <section className="space-y-3 pb-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
            <div className="flex items-baseline justify-between">
              <p className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                Quality Score
              </p>
              <span className="font-mono text-[22px] font-semibold tabular-nums" style={{ color: scoreColor }}>
                {metrics ? `${score}` : "—"}
                <span className="text-[12px] font-normal" style={{ color: "var(--ink-muted)" }}>
                  /100
                </span>
              </span>
            </div>
            {metrics && (
              <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                <div className="px-2 py-1.5 rounded-tag border" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-subtle)" }}>
                  <div style={{ color: "var(--ink-muted)" }}>Testability</div>
                  <div className="font-semibold" style={{ color: "var(--ink-primary)" }}>{metrics.testabilityRatio}%</div>
                </div>
                <div className="px-2 py-1.5 rounded-tag border" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-subtle)" }}>
                  <div style={{ color: "var(--ink-muted)" }}>Ambiguity</div>
                  <div className="font-semibold" style={{ color: "var(--ink-primary)" }}>{metrics.ambiguityIndex}</div>
                </div>
                <div className="px-2 py-1.5 rounded-tag border" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-subtle)" }}>
                  <div style={{ color: "var(--ink-muted)" }}>Readiness</div>
                  <div className="font-semibold" style={{ color: "var(--ink-primary)" }}>{metrics.readinessCoverage ?? 0}%</div>
                </div>
                <div className="px-2 py-1.5 rounded-tag border" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-subtle)" }}>
                  <div style={{ color: "var(--ink-muted)" }}>Verif. Cmd</div>
                  <div className="font-semibold" style={{ color: "var(--ink-primary)" }}>{metrics.executableChecksCount}</div>
                </div>
              </div>
            )}

            {validations.length > 0 && (
              <ul className="space-y-1">
                {validations.map((v) => {
                  const label = CHECK_LABEL[v.check_key] ?? v.check_key;
                  const sectionHint = sectionHintFor(v.check_key, prdKind);
                  const icon =
                    v.status === "pass" ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--safe-ink)" }} strokeWidth={1.75} />
                    ) : v.status === "fail" ? (
                      <XCircle className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--danger-ink)" }} strokeWidth={1.75} />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--warn-ink)" }} strokeWidth={1.75} />
                    );
                  const canJump = Boolean(sectionHint);
                  const detailText = v.status === "pass" ? "" : formatValidationDetail(v.detail);
                  return (
                    <li key={v.check_key}>
                      <button
                        type="button"
                        onClick={() => sectionHint && onJumpSection(sectionHint)}
                        className={`w-full flex items-start gap-2 px-2 py-1 rounded-tag text-left text-[12px] transition-colors ${canJump ? "hover:bg-subtle cursor-pointer" : "cursor-default"}`}
                        style={{ color: "var(--ink-secondary)" }}
                        title={canJump ? "Klik untuk lompat ke section terkait" : undefined}
                      >
                        <span className="mt-0.5 shrink-0">{icon}</span>
                        <span className="flex-1 min-w-0">
                          <span className="block truncate">{label}</span>
                          {detailText && (
                            <span className="block font-mono text-[10px] leading-snug mt-0.5" style={{ color: v.status === "fail" ? "var(--danger-ink)" : "var(--warn-ink)" }}>
                              {detailText}
                            </span>
                          )}
                        </span>
                        {canJump && <ArrowUpRight className="w-3 h-3 opacity-40 shrink-0 mt-0.5" strokeWidth={1.5} />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Pre-Flight Contradiction Check */}
          <section className="space-y-2.5 pb-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                Pre-Flight Check
              </p>
              <button type="button" onClick={onRunPreflight} disabled={preflightBusy} className="sc-btn !py-1 !px-2 text-[11.5px]">
                <Sparkles className="w-3 h-3" strokeWidth={1.5} />
                {preflightBusy ? "Cek…" : "Jalankan"}
              </button>
            </div>
            {!preflight ? (
              <p className="text-[12px]" style={{ color: "var(--ink-muted)" }}>
                Audit silang oleh AI untuk mendeteksi konflik antara tabel DB, API, UI, dan acceptance criteria.
              </p>
            ) : (
              <div className="space-y-2">
                <RiskStamp
                  level={preflight.verdict === "ready" ? "safe" : preflight.verdict === "blocked" ? "blocked" : "needs_review"}
                />
                <p className="text-[12px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  {preflight.summary}
                </p>
                {preflight.issues.length > 0 && (
                  <ul className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                    {preflight.issues.map((iss, i) => (
                      <li key={i} className="p-2 rounded-tag border text-[11.5px]" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-default)" }}>
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <span className="font-mono font-medium" style={{ color: "var(--ink-primary)" }}>
                            {iss.area}
                          </span>
                          <span
                            className="font-mono text-[10px] uppercase"
                            style={{ color: iss.severity === "high" ? "var(--danger-ink)" : iss.severity === "medium" ? "var(--warn-ink)" : "var(--ink-muted)" }}
                          >
                            {iss.severity}
                          </span>
                        </div>
                        <p style={{ color: "var(--ink-secondary)" }}>{iss.finding}</p>
                        {iss.suggestion && (
                          <p className="mt-1 font-mono text-[10.5px]" style={{ color: "var(--safe-ink)" }}>
                            → {iss.suggestion}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </>
      )}

      {/* Quick copy Agent Prompt */}
      <button
        type="button"
        disabled={copyingPrompt}
        onClick={async () => {
          if (copyingPrompt) return;
          setCopyingPrompt(true);
          try {
            const ok = await onCopyAgentPrompt();
            if (ok) {
              setCopiedPrompt(true);
              setTimeout(() => setCopiedPrompt(false), 1800);
            }
          } finally {
            setCopyingPrompt(false);
          }
        }}
        className="sc-btn sc-btn-primary w-full"
      >
        {copyingPrompt ? <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} /> : copiedPrompt ? <Check className="w-3.5 h-3.5" strokeWidth={1.75} /> : <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />}
        {copyingPrompt ? "Menyalin…" : copiedPrompt ? "Prompt Tersalin" : mode === "delta" ? "Copy Delta Prompt" : "Copy Agent Prompt (ringkas)"}
      </button>
    </aside>
  );
});

export default InspectorRail;
