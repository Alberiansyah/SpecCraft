"use client";

import { ArrowRight, Compass } from "lucide-react";

export default function NextActionBar({
  message,
  actionLabel,
  onAction,
  tone = "neutral",
  disabled,
}: {
  message: string;
  actionLabel: string;
  onAction: () => void;
  tone?: "neutral" | "accent" | "warn" | "info" | "safe";
  disabled?: boolean;
}) {
  const styles =
    tone === "warn"
      ? { bg: "var(--warn-soft)", ink: "var(--warn-ink)", border: "var(--border-default)" }
      : tone === "info"
        ? { bg: "var(--info-soft)", ink: "var(--info-ink)", border: "var(--border-default)" }
        : tone === "safe"
          ? { bg: "var(--safe-soft)", ink: "var(--safe-ink)", border: "var(--border-default)" }
          : tone === "accent"
            ? { bg: "var(--accent-soft)", ink: "var(--accent-primary)", border: "var(--border-default)" }
            : { bg: "var(--bg-subtle)", ink: "var(--ink-secondary)", border: "var(--border-default)" };

  return (
    <div
      className="min-h-[40px] px-4 py-1.5 border-b flex flex-wrap items-center justify-between gap-2 no-print"
      style={{ background: styles.bg, borderColor: styles.border }}
    >
      <div className="flex items-center gap-2 text-[12.5px] font-medium min-w-0" style={{ color: styles.ink }}>
        <Compass className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
        <span className="truncate">{message}</span>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onAction}
        className="sc-btn !py-1 !px-2.5 text-[12px] shrink-0"
        style={{ borderColor: "var(--border-strong)" }}
      >
        {actionLabel}
        <ArrowRight className="w-3 h-3" strokeWidth={1.75} />
      </button>
    </div>
  );
}
