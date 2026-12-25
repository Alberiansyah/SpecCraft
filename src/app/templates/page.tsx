"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, GitBranch, Search } from "lucide-react";
import { TopNav } from "@/components/AppShell";
import type { PrdTemplate } from "@/lib/templates";

export default function TemplatesPage() {
  const [items, setItems] = useState<PrdTemplate[]>([]);
  const [cat, setCat] = useState("Semua");
  const [kindFilter, setKindFilter] = useState<"all" | "new" | "feature">("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    fetch("/api/templates")
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .catch(() => {});
  }, []);

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((t) => t.category)))],
    [items]
  );

  const visible = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items.filter((t) => {
      if (cat !== "Semua" && t.category !== cat) return false;
      if (kindFilter !== "all" && t.kind !== kindFilter) return false;
      if (query) {
        return (
          t.title.toLowerCase().includes(query) ||
          t.summary.toLowerCase().includes(query) ||
          t.category.toLowerCase().includes(query) ||
          t.targetUser.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [items, cat, kindFilter, q]);

  const countFor = (c: string) =>
    c === "Semua" ? items.length : items.filter((t) => t.category === c).length;

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav active="templates" />
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b mb-6" style={{ borderColor: "var(--border-default)" }}>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--ink-muted)" }}>
              Cetak Biru Awal · {items.length} Pilihan
            </p>
            <h1 className="font-serif text-[32px] leading-tight font-medium tracking-tight">
              Galeri Template PRD
            </h1>
            <p className="text-[14px] mt-1.5 max-w-2xl" style={{ color: "var(--ink-secondary)" }}>
              Mulai cepat untuk aplikasi baru (0→1) maupun penambahan fitur pada aplikasi existing (1→N). Semua isi tetap bebas diubah sebelum klarifikasi AI.
            </p>
          </div>
          <div className="sc-seg" role="tablist" aria-label="Filter mode template">
            <button type="button" className={kindFilter === "all" ? "on" : ""} onClick={() => setKindFilter("all")}>
              Semua
            </button>
            <button type="button" className={kindFilter === "new" ? "on" : ""} onClick={() => setKindFilter("new")}>
              0→1 Baru
            </button>
            <button type="button" className={kindFilter === "feature" ? "on" : ""} onClick={() => setKindFilter("feature")}>
              1→N Delta
            </button>
          </div>
        </div>

        {/* Search + category pills */}
        <div className="space-y-3 mb-6">
          <div className="relative max-w-md">
            <Search
              className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--ink-muted)" }}
              strokeWidth={1.5}
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari template (mis. laundry, QRIS, booking, CRM)…"
              className="sc-input !pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => {
              const active = cat === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className="sc-btn !py-1 !px-2.5 text-[12px]"
                  style={{
                    background: active ? "var(--ink-primary)" : "var(--bg-surface)",
                    color: active ? "var(--ink-inverse)" : "var(--ink-secondary)",
                    borderColor: active ? "var(--ink-primary)" : "var(--border-default)",
                  }}
                >
                  <span>{c}</span>
                  <span className="font-mono text-[10.5px] opacity-70">{countFor(c)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="sc-panel border-dashed p-10 text-center">
            <p className="text-[14px] font-medium mb-1">Tidak ada template yang cocok</p>
            <p className="text-[13px]" style={{ color: "var(--ink-muted)" }}>
              Coba kata kunci lain atau pilih kategori Semua.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {visible.map((tpl) => {
              const isDelta = tpl.kind === "feature";
              const href = isDelta
                ? `/projects/new?mode=delta&template=${tpl.id}`
                : `/projects/new?mode=new&template=${tpl.id}`;
              return (
                <div key={tpl.id} className="sc-panel p-5 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="sc-tag"
                        style={
                          isDelta
                            ? { background: "var(--info-soft)", color: "var(--info-ink)" }
                            : undefined
                        }
                      >
                        {isDelta ? "1→N DELTA" : "0→1 BARU"}
                      </span>
                      <span className="sc-tag">{tpl.category}</span>
                    </div>
                    <span className="font-mono text-[10.5px] truncate max-w-[180px]" style={{ color: "var(--ink-muted)" }}>
                      {tpl.platform}
                    </span>
                  </div>
                  <div>
                    <h2 className="font-serif text-[20px] font-medium leading-snug">{tpl.title}</h2>
                    <p className="text-[13.5px] mt-1 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                      {tpl.summary}
                    </p>
                  </div>
                  <p
                    className="text-[11.5px] p-3 rounded-ctl border font-mono leading-relaxed line-clamp-3"
                    style={{ background: "var(--bg-subtle)", borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
                  >
                    {tpl.ideaRaw}
                  </p>
                  <div className="flex items-center justify-between gap-2 mt-auto pt-1">
                    <span className="text-[12px] truncate" style={{ color: "var(--ink-muted)" }}>
                      {tpl.targetUser}
                    </span>
                    <Link
                      href={href}
                      className={`sc-btn ${isDelta ? "sc-btn-info" : "sc-btn-primary"} !py-1.5 text-[12.5px] shrink-0`}
                    >
                      {isDelta && <GitBranch className="w-3.5 h-3.5" strokeWidth={1.5} />}
                      Pakai Template
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
