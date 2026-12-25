"use client";

import type { CSSProperties, ReactNode } from "react";
import { Check, Sparkles } from "lucide-react";
import { DESIGN_PRESETS } from "@/lib/prompts";

const SERIF = "var(--font-serif), Georgia, serif";
const SANS = "var(--font-sans), ui-sans-serif, system-ui, sans-serif";
const MONO = "var(--font-mono), ui-monospace, Consolas, monospace";

function Frame({
  bg,
  children,
  style,
}: {
  bg: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden
      className="relative w-full h-[124px] overflow-hidden select-none pointer-events-none"
      style={{ background: bg, fontFamily: SANS, ...style }}
    >
      {children}
    </div>
  );
}

function AutoPreview() {
  return (
    <Frame bg="#FAF9F6" style={{ padding: 10 }}>
      <div
        className="w-full h-full rounded-[6px] flex flex-col items-center justify-center gap-1.5"
        style={{ border: "1px dashed var(--border-strong)", background: "var(--bg-surface)" }}
      >
        <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} style={{ color: "var(--accent-primary)" }} />
        <span className="text-[9px] font-medium" style={{ color: "var(--ink-secondary)" }}>
          AI memilih arah paling autentik
        </span>
        <span className="flex items-center gap-1">
          <i className="block w-2 h-2" style={{ background: "#1E4E79" }} />
          <i className="block w-2 h-2" style={{ background: "#C4452C" }} />
          <i className="block w-2 h-2" style={{ background: "#256044" }} />
          <i className="block w-2 h-2" style={{ background: "#121210" }} />
        </span>
      </div>
    </Frame>
  );
}

function CrispMinimalPreview() {
  return (
    <Frame bg="#FFFFFF" style={{ padding: "9px 10px", color: "#0A0A0A" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <i style={{ width: 10, height: 10, background: "#111110", borderRadius: 2.5, display: "block" }} />
          <b style={{ fontSize: 8.5, fontWeight: 600, letterSpacing: "-0.01em" }}>Proyek</b>
        </div>
        <span style={{ fontSize: 7, color: "#71717A" }}>Ringkasan · Aktivitas</span>
      </div>
      <div style={{ height: 1, background: "#EBEBEA", margin: "6px 0" }} />
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 8 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "-0.025em", lineHeight: 1.1 }}>Ringkasan proyek</div>
          <div style={{ fontSize: 7, color: "#71717A", marginTop: 2 }}>Presisi, tanpa ornamen</div>
        </div>
        <span
          style={{
            background: "#111110",
            color: "#FFFFFF",
            fontSize: 7.5,
            fontWeight: 500,
            padding: "3px 7px",
            borderRadius: 4,
            whiteSpace: "nowrap",
          }}
        >
          Proyek baru
        </span>
      </div>
      <div style={{ display: "flex", gap: 4, marginTop: 7 }}>
        {[
          ["128", "aktif"],
          ["24", "draft"],
          ["9", "final"],
        ].map(([n, l]) => (
          <div
            key={l}
            style={{ flex: 1, border: "1px solid #E7E7E5", borderRadius: 4, padding: "3px 5px", background: "#FFFFFF" }}
          >
            <div style={{ fontSize: 9, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{n}</div>
            <div style={{ fontSize: 6.5, color: "#71717A" }}>{l}</div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function EditorialWarmPreview() {
  return (
    <Frame bg="#FAF9F6" style={{ padding: "9px 11px", color: "#211E1A" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 6.5,
          color: "#6B6459",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          fontFamily: MONO,
        }}
      >
        <span>Catatan · Edisi 01</span>
        <span style={{ color: "#C4452C" }}>Draft</span>
      </div>
      <div style={{ height: 1, background: "#DFDBD2", margin: "6px 0" }} />
      <div style={{ fontFamily: SERIF, fontSize: 14.5, fontWeight: 500, lineHeight: 1.15, letterSpacing: "-0.01em" }}>
        Menulis spesifikasi, tenang.
      </div>
      <p style={{ fontSize: 7.5, lineHeight: 1.5, color: "#6B6459", margin: "4px 0 7px" }}>
        Halaman lapang, huruf nyaman dibaca lama, satu aksen terakota penanda keputusan.
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ background: "#C4452C", color: "#FFFFFF", fontSize: 7.5, fontWeight: 600, padding: "3.5px 9px", borderRadius: 4 }}>
          Mulai menulis
        </span>
        <span style={{ fontSize: 7.5, color: "#6B6459" }}>Baca contoh →</span>
      </div>
    </Frame>
  );
}

function DenseWorkspacePreview() {
  const rows: [string, string, string][] = [
    ["#0421", "Kasir Kopi Rina", "FINAL"],
    ["#0398", "Delta QRIS", "SAFE"],
    ["#0364", "Portal Event", "DRAFT"],
  ];
  const statusColor = (s: string) => (s === "FINAL" ? "#256044" : s === "SAFE" ? "#1E4E79" : "#8F5F00");
  return (
    <Frame bg="#EEF1F5" style={{ color: "#0F172A" }}>
      <div
        style={{
          background: "#FFFFFF",
          height: 20,
          borderBottom: "1px solid #CBD2DC",
          display: "flex",
          alignItems: "center",
          padding: "0 7px",
          gap: 5,
        }}
      >
        <b style={{ fontSize: 7.5 }}>Data Proyek</b>
        <span style={{ fontSize: 6.5, color: "#64748B" }}>Workspace / Semua</span>
        <span style={{ marginLeft: "auto", fontSize: 6.5, background: "#1E4E79", color: "#FFFFFF", padding: "2px 5px", borderRadius: 2 }}>
          + Baru
        </span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 1.4fr 0.8fr",
          fontSize: 6.5,
          color: "#64748B",
          padding: "3px 7px",
          background: "#F8FAFC",
          borderBottom: "1px solid #DDE3EC",
          fontFamily: MONO,
          letterSpacing: "0.02em",
        }}
      >
        <span>ID</span>
        <span>NAMA</span>
        <span style={{ textAlign: "right" }}>STATUS</span>
      </div>
      {rows.map(([id, nm, st]) => (
        <div
          key={id}
          style={{
            display: "grid",
            gridTemplateColumns: "1.1fr 1.4fr 0.8fr",
            padding: "4px 7px",
            fontSize: 7,
            borderBottom: "1px solid #E8EDF4",
            alignItems: "center",
          }}
        >
          <span style={{ fontFamily: MONO, fontSize: 6.5, color: "#64748B" }}>{id}</span>
          <span style={{ fontWeight: 500 }}>{nm}</span>
          <span style={{ textAlign: "right", fontFamily: MONO, fontSize: 6, color: statusColor(st) }}>● {st}</span>
        </div>
      ))}
    </Frame>
  );
}

function CleanConsumerPreview() {
  return (
    <Frame bg="#F1F7F2" style={{ padding: 9, color: "#12261C" }}>
      <div
        style={{
          background: "#FFFFFF",
          border: "1px solid #D7E7DA",
          borderRadius: 12,
          padding: "8px 10px",
          height: "100%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              background: "#17734A",
              color: "#FFFFFF",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 7.5,
              fontWeight: 700,
            }}
          >
            R
          </span>
          <div>
            <div style={{ fontSize: 7, color: "#5C6B62", lineHeight: 1 }}>Selamat pagi,</div>
            <b style={{ fontSize: 10.5, lineHeight: 1.2, display: "block" }}>Rina</b>
          </div>
          <span
            style={{
              marginLeft: "auto",
              fontSize: 7,
              background: "#E3F1E6",
              color: "#17734A",
              fontWeight: 600,
              padding: "2.5px 6px",
              borderRadius: 99,
            }}
          >
            Buka
          </span>
        </div>
        <div style={{ display: "flex", gap: 5, marginTop: 8 }}>
          <div style={{ flex: 1, borderRadius: 10, background: "#17734A", color: "#FFFFFF", padding: "7px 8px" }}>
            <div style={{ fontSize: 10, fontWeight: 700, lineHeight: 1.1 }}>Tambah Pesanan</div>
            <div style={{ fontSize: 6.5, opacity: 0.85, marginTop: 2 }}>Tombol besar, sekali sentuh</div>
          </div>
          <div style={{ width: 52, borderRadius: 10, background: "#FFF4DC", border: "1px solid #F1DCB4", padding: "6px 7px" }}>
            <div style={{ fontSize: 12, fontWeight: 700 }}>24</div>
            <div style={{ fontSize: 6.5, color: "#7A6234" }}>antrean</div>
          </div>
        </div>
      </div>
    </Frame>
  );
}

function TechnicalBlueprintPreview() {
  return (
    <Frame
      bg="#F2EDE0"
      style={{
        padding: 9,
        color: "#17324D",
        fontFamily: MONO,
        backgroundColor: "#F2EDE0",
        backgroundImage:
          "linear-gradient(rgba(30,78,121,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(30,78,121,0.10) 1px, transparent 1px)",
        backgroundSize: "9px 9px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 7, letterSpacing: "0.08em", fontWeight: 600 }}>GAMBAR KERJA — MODUL 03</span>
        <span style={{ fontSize: 6, border: "1px solid #1E4E79", padding: "1.5px 4px", letterSpacing: "0.08em", transform: "rotate(-2deg)", background: "rgba(242,237,224,0.85)" }}>
          REV 02
        </span>
      </div>
      <div style={{ position: "relative", marginTop: 14 }}>
        <div style={{ position: "absolute", left: 34, right: 34, top: 13, height: 1, background: "#1E4E79", opacity: 0.6 }} />
        <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
          {[
            ["INPUT", "form"],
            ["PROSES", "validasi"],
            ["OUTPUT", "laporan"],
          ].map(([a, b]) => (
            <div key={a} style={{ width: 70, background: "rgba(255,255,255,0.74)", border: "1px solid #1E4E79", padding: "4px 5px" }}>
              <div style={{ fontSize: 6.5, fontWeight: 700, letterSpacing: "0.06em", color: "#1E4E79" }}>{a}</div>
              <div style={{ fontSize: 6.5, color: "#4A6178", marginTop: 1 }}>{b}</div>
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          marginTop: 12,
          fontSize: 6.5,
          color: "#4A6178",
          display: "flex",
          justifyContent: "space-between",
          borderTop: "1px solid rgba(30,78,121,0.45)",
          paddingTop: 3,
        }}
      >
        <span>SKALA 1:1</span>
        <span>Satuan: px · hairline 1px</span>
        <span>HAL 1/1</span>
      </div>
    </Frame>
  );
}

function EditorialBoldPreview() {
  return (
    <Frame bg="#F8F5EE" style={{ padding: "9px 11px", color: "#0F0F0E" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: MONO,
          fontSize: 6.5,
          letterSpacing: "0.12em",
        }}
      >
        <span>EDISI 04 — PRD</span>
        <i style={{ width: 7, height: 7, background: "#E23A1F", display: "block" }} />
      </div>
      <div style={{ height: 3, background: "#0F0F0E", margin: "5px 0 7px" }} />
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: SERIF, fontSize: 19, fontWeight: 600, lineHeight: 0.98, letterSpacing: "-0.02em" }}>
            Spesifikasi,
            <br />
            dikunci.
          </div>
          <div style={{ height: 1, background: "#0F0F0E", width: 46, marginTop: 8 }} />
          <div style={{ fontSize: 7, marginTop: 5, color: "#57534A" }}>Display serif besar, grid asimetris, satu blok aksen.</div>
        </div>
        <div
          style={{
            width: 44,
            background: "#0F0F0E",
            color: "#F8F5EE",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 5,
          }}
        >
          <span style={{ fontFamily: MONO, fontSize: 6 }}>01</span>
          <span style={{ fontFamily: SERIF, fontSize: 15, lineHeight: 1 }}>Aa</span>
        </div>
      </div>
    </Frame>
  );
}

function RefinedDarkPreview() {
  return (
    <Frame bg="#141210" style={{ padding: "9px 11px", color: "#EFE9DC" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: SERIF,
          fontSize: 7.5,
          letterSpacing: "0.22em",
          color: "#C8A96A",
        }}
      >
        <span>MAISON</span>
        <span style={{ letterSpacing: "0.1em", color: "#A79E8C", fontSize: 6.5 }}>Koleksi</span>
      </div>
      <div style={{ height: 1, background: "#332F29", margin: "6px 0 8px" }} />
      <div style={{ fontFamily: SERIF, fontSize: 15.5, fontWeight: 500, lineHeight: 1.12 }}>Ruang yang tenang untuk keputusan besar.</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
        <span
          style={{
            border: "1px solid #C8A96A",
            color: "#C8A96A",
            fontSize: 7.5,
            padding: "3.5px 9px",
            borderRadius: 2,
            letterSpacing: "0.04em",
          }}
        >
          Lihat detail
        </span>
        <span style={{ fontSize: 7.5, color: "#A79E8C" }}>01 — 02 — 03</span>
      </div>
    </Frame>
  );
}

function PlayfulWarmPreview() {
  return (
    <Frame bg="#FFF5E1" style={{ padding: 9, color: "#2B1D10" }}>
      <div
        style={{
          background: "#FFFFFF",
          border: "1px solid #F1DCB4",
          borderRadius: 14,
          height: "100%",
          padding: "8px 10px",
          position: "relative",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 6,
            right: 8,
            background: "#E4572E",
            color: "#FFFFFF",
            fontSize: 6.5,
            fontWeight: 700,
            padding: "2px 6px",
            borderRadius: 99,
            transform: "rotate(3deg)",
          }}
        >
          BARU!
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              background: "#FFD873",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 8,
              fontWeight: 800,
              color: "#7A4A12",
            }}
          >
            S
          </span>
          <b style={{ fontSize: 11.5, letterSpacing: "-0.01em" }}>Halo, Rina!</b>
        </div>
        <div style={{ fontSize: 7.5, color: "#7A6234", marginTop: 2 }}>Belajar hari ini, satu langkah lagi.</div>
        <div style={{ display: "flex", gap: 5, marginTop: 7 }}>
          <span style={{ background: "#1E7A6F", color: "#FFFFFF", fontSize: 8.5, fontWeight: 700, padding: "5px 11px", borderRadius: 99 }}>
            Mulai belajar
          </span>
          <span style={{ background: "#FFE3B3", color: "#7A4A12", fontSize: 8, fontWeight: 600, padding: "5px 9px", borderRadius: 99 }}>
            Lihat progres
          </span>
        </div>
      </div>
    </Frame>
  );
}

function TerminalMonoPreview() {
  return (
    <Frame bg="#0B0F0C" style={{ padding: "9px 11px", color: "#B7F0C0", fontFamily: MONO }}>
      <div style={{ fontSize: 7.5, color: "#6F8A76" }}>speccraft — zsh</div>
      <div style={{ height: 1, background: "#223028", margin: "5px 0 6px" }} />
      <div style={{ fontSize: 8, lineHeight: 1.65 }}>
        <div>
          <span style={{ color: "#3FB950" }}>$</span> speccraft init --kind new
        </div>
        <div style={{ color: "#6F8A76" }}>&gt; 15 section ................ ok</div>
        <div style={{ color: "#6F8A76" }}>
          &gt; design.md ................. <span style={{ color: "#3FB950" }}>ok</span>
        </div>
        <div>
          <span style={{ color: "#3FB950" }}>$</span>{" "}
          <span style={{ display: "inline-block", width: 5, height: 9, background: "#3FB950", verticalAlign: "-1px", marginLeft: 1 }} />
        </div>
      </div>
    </Frame>
  );
}

/** Pratinjau mini-UI live untuk setiap arah visual DESIGN.md. */
export function PresetPreview({ id }: { id: string }) {
  switch (id) {
    case "crisp-minimal":
      return <CrispMinimalPreview />;
    case "editorial-warm":
      return <EditorialWarmPreview />;
    case "dense-workspace":
      return <DenseWorkspacePreview />;
    case "clean-consumer":
      return <CleanConsumerPreview />;
    case "technical-blueprint":
      return <TechnicalBlueprintPreview />;
    case "editorial-bold":
      return <EditorialBoldPreview />;
    case "refined-dark":
      return <RefinedDarkPreview />;
    case "playful-warm":
      return <PlayfulWarmPreview />;
    case "terminal-mono":
      return <TerminalMonoPreview />;
    default:
      return <AutoPreview />;
  }
}

/** Galeri kartu berisi pratinjau nyata tiap arah visual, bisa dipilih. */
export function DesignPresetGallery({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Pilih arah visual DESIGN.md" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {DESIGN_PRESETS.map((p) => {
        const selected = value === p.id;
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(p.id)}
            className="text-left rounded-panel p-2.5 transition-colors flex flex-col gap-2"
            style={{
              background: "var(--bg-surface)",
              border: `1px solid ${selected ? "var(--accent-primary)" : "var(--border-default)"}`,
              boxShadow: selected ? "0 0 0 2px var(--accent-soft)" : "none",
            }}
          >
            <div
              className="relative rounded-[6px] overflow-hidden"
              style={{ border: "1px solid var(--border-subtle)" }}
            >
              <PresetPreview id={p.id} />
              {selected && (
                <span
                  className="absolute top-1.5 right-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full"
                  style={{ background: "var(--accent-primary)", color: "var(--on-accent)" }}
                >
                  <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] font-medium leading-snug">{p.label}</div>
              <p className="text-[11.5px] mt-0.5 leading-snug" style={{ color: "var(--ink-muted)" }}>
                {p.desc}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
