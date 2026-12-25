"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Command, LayoutGrid, BookTemplate, Settings, Sun, Moon, Plus } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import CommandPalette, { type CommandAction } from "./CommandPalette";

export function BrandMark() {
  return (
    <span
      className="inline-flex items-center justify-center w-6 h-6 shrink-0"
      style={{
        background: "var(--ink-primary)",
        color: "var(--ink-inverse)",
        borderRadius: 4,
      }}
      aria-hidden
    >
      <span className="w-2 h-2" style={{ background: "var(--accent-primary)", borderRadius: 1 }} />
    </span>
  );
}

export function TopNav({
  active,
  rightSlot,
  extraCommands = [],
}: {
  active?: "dashboard" | "templates" | "settings" | "workspace";
  rightSlot?: React.ReactNode;
  extraCommands?: CommandAction[];
}) {
  const { theme, toggleTheme } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header
        className="sticky top-0 z-30 h-12 flex items-center px-4 sm:px-6 border-b no-print"
        style={{ background: "var(--bg-surface)", borderColor: "var(--border-default)" }}
      >
        <div className="flex items-center gap-6 min-w-0 flex-1">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <BrandMark />
            <span className="font-serif text-[17px] font-medium tracking-tight" style={{ color: "var(--ink-primary)" }}>
              SpecCraft
            </span>
          </Link>

          <nav className="hidden sm:flex items-center gap-1" aria-label="Navigasi utama">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[13px] font-medium rounded-ctl transition-colors"
              style={{
                color: active === "dashboard" ? "var(--ink-primary)" : "var(--ink-secondary)",
                background: active === "dashboard" ? "var(--bg-subtle)" : "transparent",
              }}
            >
              <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.5} />
              Workspace
            </Link>
            <Link
              href="/templates"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[13px] font-medium rounded-ctl transition-colors"
              style={{
                color: active === "templates" ? "var(--ink-primary)" : "var(--ink-secondary)",
                background: active === "templates" ? "var(--bg-subtle)" : "transparent",
              }}
            >
              <BookTemplate className="w-3.5 h-3.5" strokeWidth={1.5} />
              Template
            </Link>
            <Link
              href="/settings"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[13px] font-medium rounded-ctl transition-colors"
              style={{
                color: active === "settings" ? "var(--ink-primary)" : "var(--ink-secondary)",
                background: active === "settings" ? "var(--bg-subtle)" : "transparent",
              }}
            >
              <Settings className="w-3.5 h-3.5" strokeWidth={1.5} />
              Pengaturan
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {rightSlot}
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden md:inline-flex items-center gap-1.5 px-2 py-1 text-[12px] font-mono rounded-ctl border transition-colors"
            style={{
              background: "var(--bg-subtle)",
              borderColor: "var(--border-default)",
              color: "var(--ink-muted)",
            }}
            title="Command Palette (Ctrl/Cmd + K)"
          >
            <Command className="w-3 h-3" strokeWidth={1.5} />
            <span>K</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="sc-btn sc-btn-ghost !px-2 !py-1.5"
            aria-label={theme === "dark" ? "Ganti ke mode kertas terang" : "Ganti ke mode graphite gelap"}
            title={theme === "dark" ? "Warm Drafting Paper (Light)" : "True Graphite (Dark)"}
          >
            {theme === "dark" ? <Sun className="w-4 h-4" strokeWidth={1.5} /> : <Moon className="w-4 h-4" strokeWidth={1.5} />}
          </button>
          {active !== "workspace" && (
            <Link href="/projects/new" className="sc-btn sc-btn-primary text-[12.5px]">
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Proyek Baru</span>
            </Link>
          )}
        </div>
      </header>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} extraActions={extraCommands} />
    </>
  );
}
