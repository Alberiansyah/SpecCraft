"use client";

export function RiskStamp({ level, reason }: { level: string; reason?: string }) {
  const norm = level === "safe" ? "safe" : level === "blocked" ? "blocked" : "needs_review";
  const cfg =
    norm === "safe"
      ? { label: "SAFE", bg: "var(--safe-soft)", ink: "var(--safe-ink)", dot: "var(--safe-ink)" }
      : norm === "blocked"
        ? { label: "BLOCKED", bg: "var(--danger-soft)", ink: "var(--danger-ink)", dot: "var(--danger-ink)" }
        : { label: "NEEDS_REVIEW", bg: "var(--warn-soft)", ink: "var(--warn-ink)", dot: "var(--warn-ink)" };

  return (
    <span
      title={reason || cfg.label}
      className="inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[11px] font-medium leading-none tracking-wide whitespace-nowrap"
      style={{
        background: cfg.bg,
        color: cfg.ink,
        border: `1px solid ${cfg.ink}`,
        borderRadius: 4,
      }}
    >
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: cfg.dot }} />
      {cfg.label}
    </span>
  );
}

export function KindTag({ kind, isClone }: { kind?: string; isClone?: boolean }) {
  if (isClone) {
    return (
      <span className="sc-tag" title="Hasil clone dari PRD proyek lain">
        CLONE
      </span>
    );
  }
  if (kind === "feature") {
    return (
      <span
        className="sc-tag"
        style={{ background: "var(--info-soft)", color: "var(--info-ink)", borderColor: "var(--border-default)" }}
      >
        1→N FITUR
      </span>
    );
  }
  if (kind === "change") {
    return (
      <span
        className="sc-tag"
        style={{ background: "var(--warn-soft)", color: "var(--warn-ink)", borderColor: "var(--border-default)" }}
      >
        1→N DELTA
      </span>
    );
  }
  return <span className="sc-tag">0→1 BARU</span>;
}

export function StatusDot({ status }: { status: string }) {
  const map: Record<string, { label: string; color: string }> = {
    ide: { label: "Ide", color: "var(--ink-muted)" },
    klarifikasi: { label: "Klarifikasi", color: "var(--warn-ink)" },
    draft: { label: "Draft", color: "var(--info-ink)" },
    final: { label: "Final", color: "var(--safe-ink)" },
  };
  const info = map[status] ?? map.ide;
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium" style={{ color: "var(--ink-secondary)" }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: info.color }} />
      {info.label}
    </span>
  );
}
