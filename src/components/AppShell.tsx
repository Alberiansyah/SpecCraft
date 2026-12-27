"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Command, LayoutGrid, BookTemplate, Settings, Sun, Moon, Plus, LogOut } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import CommandPalette, { type CommandAction } from "./CommandPalette";
import { useRouter } from "next/navigation";

export function BrandMark() {
  return (
    <svg width={22} height={22} viewBox="0 0 22 22" className="shrink-0" aria-hidden="true">
      <rect x="0.75" y="0.75" width="20.5" height="20.5" rx="5.5" fill="var(--ink-primary)" />
      <g
        stroke="var(--ink-inverse)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M 8.4 5.5 L 6.2 5.5 L 6.2 16.5 L 8.4 16.5" />
        <path d="M 13.6 5.5 L 15.8 5.5 L 15.8 16.5 L 13.6 16.5" />
      </g>
      <line
        x1="9.3"
        y1="11"
        x2="12.7"
        y2="11"
        stroke="var(--accent-primary)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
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
  const router = useRouter();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        // Jangan rebut focus bila modal lain sedang terbuka
        const hasOtherModal = document.querySelector('[aria-modal="true"]:not([aria-label="Command Palette"])');
        if (hasOtherModal) return;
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
        className="sticky top-0 z-30 h-12 shrink-0 flex items-center px-4 sm:px-6 border-b no-print"
        style={{ background: "var(--bg-surface)", borderColor: "var(--border-default)" }}
      >
        <div className="flex items-center gap-6 min-w-0 flex-1">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <BrandMark />
            <span
              className="font-serif text-[17px] font-medium tracking-tight relative top-[2px]"
              style={{ color: "var(--ink-primary)" }}
            >
              SpecCraft
            </span>
          </Link>

          <nav className="flex sm:hidden items-center gap-0.5" aria-label="Navigasi mobile">
            <Link
              href="/"
              className="p-1.5 rounded-ctl"
              aria-label="Workspace"
              style={{
                color: active === "dashboard" ? "var(--ink-primary)" : "var(--ink-secondary)",
                background: active === "dashboard" ? "var(--bg-subtle)" : "transparent",
              }}
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={1.5} />
            </Link>
            <Link
              href="/templates"
              className="p-1.5 rounded-ctl"
              aria-label="Template PRD"
              style={{
                color: active === "templates" ? "var(--ink-primary)" : "var(--ink-secondary)",
                background: active === "templates" ? "var(--bg-subtle)" : "transparent",
              }}
            >
              <BookTemplate className="w-4 h-4" strokeWidth={1.5} />
            </Link>
            <Link
              href="/settings"
              className="p-1.5 rounded-ctl"
              aria-label="Pengaturan"
              style={{
                color: active === "settings" ? "var(--ink-primary)" : "var(--ink-secondary)",
                background: active === "settings" ? "var(--bg-subtle)" : "transparent",
              }}
            >
              <Settings className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </nav>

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
          <button
            type="button"
            onClick={async () => {
              try {
                await fetch("/api/logout", { method: "POST" });
              } catch {
                // tetap arahkan ke /login; middleware akan membersihkan state
              }
              router.push("/login");
              router.refresh();
            }}
            className="sc-btn sc-btn-ghost !px-2 !py-1.5"
            aria-label="Keluar dari workspace"
            title="Keluar"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} />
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
