"use client";

import { memo } from "react";
import Link from "next/link";
import {
  FileText,
  MessageSquareMore,
  BookOpen,
  ShieldCheck,
  Palette,
  PackageCheck,
  GitBranch,
  Plus,
  ExternalLink,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { KindTag } from "@/components/RiskStamp";

export type WorkspaceStage = "context" | "clarify" | "prd" | "validate" | "design" | "delta";

export interface ChangeRequestSummary {
  id: string;
  cr_code: string;
  title: string;
  risk_level: string;
  status: string;
}

const StageStepperRail = memo(function StageStepperRail({
  slug,
  projectName,
  kind,
  isClone,
  versionNo,
  stage,
  onSelectStage,
  hasContext,
  clarCount,
  clarAnswered,
  hasPrd,
  openQCount,
  hasDesign,
  protoCount,
  changes,
  activeCrId,
  onSelectCr,
  onNewCr,
}: {
  slug: string;
  projectName: string;
  kind: string;
  isClone: boolean;
  versionNo: number | null;
  stage: WorkspaceStage;
  onSelectStage: (s: WorkspaceStage) => void;
  hasContext: boolean;
  clarCount: number;
  clarAnswered: number;
  hasPrd: boolean;
  openQCount: number;
  hasDesign: boolean;
  protoCount: number;
  changes: ChangeRequestSummary[];
  activeCrId: string | null;
  onSelectCr: (id: string) => void;
  onNewCr: () => void;
}) {
  const allSteps: { id: WorkspaceStage; num: string; label: string; meta: string; done: boolean; icon: React.ReactNode }[] = [
    {
      id: "context",
      num: "01",
      label: "Ide & Konteks",
      meta: hasContext ? "Siap" : "Kosong",
      done: hasContext,
      icon: <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
    {
      id: "clarify",
      num: "02",
      label: "Klarifikasi AI",
      meta: clarCount > 0 ? `${clarAnswered}/${clarCount}` : "Opsional",
      done: clarCount > 0 && clarAnswered === clarCount,
      icon: <MessageSquareMore className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
    {
      id: "prd",
      num: "03",
      label: "PRD & Diff",
      meta: versionNo ? `v${versionNo}` : "Belum ada",
      done: hasPrd,
      icon: <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
    {
      id: "validate",
      num: "04",
      label: "Validasi & Open Q",
      meta: openQCount > 0 ? `${openQCount} terbuka` : hasPrd ? "Cek" : "—",
      done: hasPrd && openQCount === 0,
      icon: <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
    {
      id: "design",
      num: "05",
      label: kind === "new" ? "DESIGN.md & UI" : "Kontrak Visual",
      meta:
        kind === "new"
          ? hasDesign
            ? protoCount > 0
              ? `${protoCount} hal`
              : "Token OK"
            : "Belum ada"
          : "Repo",
      done: kind === "new" ? hasDesign : true,
      icon: <Palette className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
  ];

  // Tahap 05 tetap tampil untuk feature/change agar panel Kontrak Visual Repo / PARENT_DESIGN.md bisa diakses.
  const steps = allSteps;

  const riskDot = (level: string) =>
    level === "safe" ? "var(--safe-ink)" : level === "blocked" ? "var(--danger-ink)" : "var(--warn-ink)";

  return (
    <aside
      className="w-full lg:w-[244px] shrink-0 border-b lg:border-b-0 lg:border-r flex flex-col"
      style={{ background: "var(--bg-subtle)", borderColor: "var(--border-default)" }}
    >
      <div className="p-4 border-b" style={{ borderColor: "var(--border-default)" }}>
        <div className="flex items-center gap-1.5 mb-2">
          <KindTag kind={kind} isClone={isClone} />
          {versionNo ? <span className="sc-tag">v{versionNo}</span> : null}
        </div>
        <h2 className="font-serif text-[17px] font-medium leading-snug line-clamp-2" style={{ color: "var(--ink-primary)" }}>
          {projectName}
        </h2>
      </div>

      <nav className="p-2.5 space-y-0.5 flex-1 overflow-y-auto" aria-label="Tahap spesifikasi">
        <p className="px-2 py-1 font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
          Dokumen Induk
        </p>

        {steps.map((st) => {
          const active = stage === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => onSelectStage(st.id)}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-ctl text-left transition-colors"
              style={{
                background: active ? "var(--bg-surface)" : "transparent",
                color: active ? "var(--ink-primary)" : "var(--ink-secondary)",
                boxShadow: active ? "0 0 0 1px var(--border-default)" : "none",
              }}
            >
              <span
                className="font-mono text-[10.5px] w-4 shrink-0"
                style={{ color: active ? "var(--accent-primary)" : "var(--ink-muted)" }}
              >
                {st.num}
              </span>
              <span className="flex-1 min-w-0 truncate text-[12.5px] font-medium">{st.label}</span>
              <span className="font-mono text-[10.5px] shrink-0" style={{ color: "var(--ink-muted)" }}>
                {st.meta}
              </span>
              {st.done ? (
                <CheckCircle2 className="w-3 h-3 shrink-0" style={{ color: "var(--safe-ink)" }} strokeWidth={2} />
              ) : (
                <Circle className="w-2.5 h-2.5 shrink-0 opacity-40" strokeWidth={1.5} />
              )}
            </button>
          );
        })}

        <Link
          href={`/projects/${slug}/prototype`}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-ctl text-left text-[12.5px] font-medium transition-colors hover:bg-hover"
          style={{ color: "var(--ink-secondary)" }}
        >
          <span className="font-mono text-[10.5px] w-4 shrink-0" style={{ color: "var(--ink-muted)" }}>
            ↗
          </span>
          <span className="flex-1 truncate">Prototype Studio</span>
          <ExternalLink className="w-3 h-3 shrink-0 opacity-60" strokeWidth={1.5} />
        </Link>

        <Link
          href={`/projects/${slug}/export`}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-ctl text-left text-[12.5px] font-medium transition-colors hover:bg-hover"
          style={{ color: "var(--ink-secondary)" }}
        >
          <span className="font-mono text-[10.5px] w-4 shrink-0" style={{ color: "var(--ink-muted)" }}>
            06
          </span>
          <span className="flex-1 truncate">Export &amp; Tasks</span>
          <PackageCheck className="w-3.5 h-3.5 shrink-0 opacity-70" strokeWidth={1.5} />
        </Link>

        {/* Iterasi Fitur / Delta PRD */}
        <div className="pt-4 mt-3 border-t" style={{ borderColor: "var(--border-default)" }}>
          <div className="flex items-center justify-between px-2 mb-1">
            <span className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--info-ink)" }}>
              Iterasi Delta (1→N)
            </span>
            <button
              type="button"
              onClick={onNewCr}
              className="p-0.5 rounded hover:bg-hover"
              style={{ color: "var(--info-ink)" }}
              title="Tambah Change Request baru"
              aria-label="Tambah Change Request"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          {changes.length === 0 ? (
            <button
              type="button"
              onClick={onNewCr}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-ctl border border-dashed text-[12px] transition-colors hover:bg-surface"
              style={{ borderColor: "var(--border-strong)", color: "var(--ink-secondary)" }}
            >
              <GitBranch className="w-3.5 h-3.5" style={{ color: "var(--info-ink)" }} strokeWidth={1.5} />
              Tambah Fitur Baru
            </button>
          ) : (
            <div className="space-y-0.5">
              {changes.map((cr) => {
                const active = stage === "delta" && activeCrId === cr.id;
                return (
                  <button
                    key={cr.id}
                    type="button"
                    onClick={() => onSelectCr(cr.id)}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-ctl text-left transition-colors"
                    style={{
                      background: active ? "var(--bg-surface)" : "transparent",
                      color: active ? "var(--ink-primary)" : "var(--ink-secondary)",
                      boxShadow: active ? "0 0 0 1px var(--border-default)" : "none",
                    }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: riskDot(cr.risk_level) }} />
                    <span className="font-mono text-[11px] shrink-0" style={{ color: "var(--info-ink)" }}>
                      {cr.cr_code}
                    </span>
                    <span className="truncate text-[12px] flex-1">{cr.title}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={onNewCr}
                className="w-full flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] rounded-ctl hover:bg-hover"
                style={{ color: "var(--info-ink)" }}
              >
                <Plus className="w-3 h-3" strokeWidth={1.75} />
                Fitur / CR Baru
              </button>
            </div>
          )}
        </div>
      </nav>
    </aside>
  );
});

export default StageStepperRail;
