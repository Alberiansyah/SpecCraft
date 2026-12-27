"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, LayoutGrid, Plus, GitBranch, BookTemplate, Settings, Sun, Moon, CornerDownLeft } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export interface CommandAction {
  id: string;
  label: string;
  hint?: string;
  group?: string;
  onSelect: () => void;
}

export default function CommandPalette({
  open,
  onClose,
  extraActions = [],
}: {
  open: boolean;
  onClose: () => void;
  extraActions?: CommandAction[];
}) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const actions = useMemo<CommandAction[]>(() => {
    const base: CommandAction[] = [
      { id: "new-greenfield", label: "Proyek Baru (0→1)", hint: "Ide / template", group: "Buat", onSelect: () => router.push("/projects/new?mode=new") },
      { id: "new-delta", label: "Tambah Fitur di App Existing (1→N)", hint: "Snapshot / Delta", group: "Buat", onSelect: () => router.push("/projects/new?mode=delta") },
      { id: "nav-dash", label: "Buka Workspace", hint: "/", group: "Navigasi", onSelect: () => router.push("/") },
      { id: "nav-tpl", label: "Jelajahi Template PRD", hint: "/templates", group: "Navigasi", onSelect: () => router.push("/templates") },
      { id: "nav-set", label: "Pengaturan LLM & Prompt", hint: "/settings", group: "Navigasi", onSelect: () => router.push("/settings") },
      { id: "toggle-theme", label: theme === "dark" ? "Aktifkan Mode Kertas Terang" : "Aktifkan Mode Graphite Gelap", group: "Tampilan", onSelect: toggleTheme },
    ];
    return [...extraActions, ...base];
  }, [extraActions, router, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || (a.hint ?? "").toLowerCase().includes(q) || (a.group ?? "").toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIdx((i) => (filtered.length === 0 ? 0 : Math.min(i, filtered.length - 1)));
  }, [filtered.length]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-cmd-idx="${activeIdx}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [open, activeIdx]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filtered.length === 0) return;
        setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filtered.length === 0) return;
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === "Enter" && filtered[activeIdx]) {
        e.preventDefault();
        filtered[activeIdx].onSelect();
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, activeIdx, onClose]);

  if (!open) return null;

  const iconFor = (id: string) => {
    if (id.includes("delta")) return <GitBranch className="w-3.5 h-3.5" strokeWidth={1.5} />;
    if (id.includes("new")) return <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />;
    if (id.includes("tpl")) return <BookTemplate className="w-3.5 h-3.5" strokeWidth={1.5} />;
    if (id.includes("set")) return <Settings className="w-3.5 h-3.5" strokeWidth={1.5} />;
    if (id.includes("theme")) return theme === "dark" ? <Sun className="w-3.5 h-3.5" strokeWidth={1.5} /> : <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />;
    return <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.5} />;
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center pt-[14vh] px-4"
      style={{ background: "rgba(23, 22, 20, 0.35)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="w-full max-w-lg overflow-hidden shadow-popover"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-strong)",
          borderRadius: 12,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-3.5 py-3 border-b" style={{ borderColor: "var(--border-default)" }}>
          <Search className="w-4 h-4 shrink-0" style={{ color: "var(--ink-muted)" }} strokeWidth={1.5} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="Ketik perintah atau ganti halaman…"
            className="flex-1 bg-transparent text-[13.5px] outline-none"
            style={{ color: "var(--ink-primary)" }}
          />
          <span className="sc-tag !text-[10px]">ESC</span>
        </div>
        <div ref={listRef} className="max-h-72 overflow-y-auto py-1.5">
          {filtered.length === 0 ? (
            <p className="px-4 py-6 text-center text-[13px]" style={{ color: "var(--ink-muted)" }}>
              Tidak ada perintah yang cocok.
            </p>
          ) : (
            filtered.map((a, idx) => (
              <button
                key={a.id}
                data-cmd-idx={idx}
                type="button"
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => {
                  a.onSelect();
                  onClose();
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-[13px] transition-colors"
                style={{
                  background: idx === activeIdx ? "var(--bg-subtle)" : "transparent",
                  color: "var(--ink-primary)",
                }}
              >
                <span style={{ color: "var(--ink-muted)" }}>{iconFor(a.id)}</span>
                <span className="flex-1 truncate font-medium">{a.label}</span>
                {a.hint && (
                  <span className="font-mono text-[11px] truncate max-w-[140px]" style={{ color: "var(--ink-muted)" }}>
                    {a.hint}
                  </span>
                )}
                {idx === activeIdx && <CornerDownLeft className="w-3 h-3 shrink-0" style={{ color: "var(--ink-muted)" }} strokeWidth={1.5} />}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
