"use client";

import { memo, useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp, Eye, EyeOff, Search, Sparkles, X } from "lucide-react";
import { DESIGN_PRESETS, DESIGN_PRESET_CATEGORIES, type DesignPresetCategory } from "@/lib/prompts";
import { Frame, MONO, SERIF } from "./DesignPresetFrame";
import { renderExtraPresetPreview } from "./DesignPresetPreviewsExtra";
import { renderPack2PresetPreview } from "./DesignPresetPreviewsPack2";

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

function NeoBrutalistPreview() {
  return (
    <Frame bg="#FFFDF7" style={{ padding: 9, color: "#111111" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 7, fontWeight: 800, background: "#F5D90A", border: "1.5px solid #111111", padding: "1.5px 5px", boxShadow: "2px 2px 0 #111111" }}>
          LIVE NOW
        </span>
        <span style={{ fontSize: 6.5, fontFamily: MONO, fontWeight: 700 }}>VOL.08</span>
      </div>
      <div style={{ marginTop: 8, background: "#FFFFFF", border: "2px solid #111111", boxShadow: "3px 3px 0 #111111", padding: "7px 8px" }}>
        <div style={{ fontSize: 12.5, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.02em" }}>
          SHIP FAST.
          <br />
          NO FLUFF.
        </div>
        <div style={{ display: "flex", gap: 5, marginTop: 7 }}>
          <span style={{ background: "#111111", color: "#FFFDF7", fontSize: 7, fontWeight: 700, padding: "3px 7px", border: "1.5px solid #111111" }}>
            BUAT SPEC →
          </span>
          <span style={{ background: "#FF6B4A", color: "#111111", fontSize: 7, fontWeight: 700, padding: "3px 6px", border: "1.5px solid #111111" }}>
            DEMO
          </span>
        </div>
      </div>
    </Frame>
  );
}

function NordicCalmPreview() {
  return (
    <Frame bg="#F6F7F8" style={{ padding: "10px 11px", color: "#1F2933" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 7.5, fontWeight: 600, color: "#2B4C59", letterSpacing: "0.02em" }}>Fjord HR</span>
        <span style={{ fontSize: 6.5, color: "#7B8794" }}>Tim · Cuti</span>
      </div>
      <div style={{ background: "#FFFFFF", border: "1px solid #E2E6E9", borderRadius: 8, padding: "9px 10px", marginTop: 8 }}>
        <div style={{ fontSize: 11.5, fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.2 }}>
          Minggu ini tenang &amp; terjadwal.
        </div>
        <div style={{ display: "flex", gap: 5, marginTop: 8 }}>
          <div style={{ flex: 1, background: "#EEF2F4", borderRadius: 6, padding: "4px 6px" }}>
            <div style={{ fontSize: 6, color: "#616E7C" }}>Hadir</div>
            <div style={{ fontSize: 9.5, fontWeight: 600, color: "#2B4C59" }}>96%</div>
          </div>
          <div style={{ flex: 1, background: "#EEF2F4", borderRadius: 6, padding: "4px 6px" }}>
            <div style={{ fontSize: 6, color: "#616E7C" }}>Cuti aktif</div>
            <div style={{ fontSize: 9.5, fontWeight: 600, color: "#2B4C59" }}>2</div>
          </div>
          <span style={{ alignSelf: "center", background: "#2B4C59", color: "#FFFFFF", fontSize: 7, fontWeight: 500, padding: "4px 8px", borderRadius: 6 }}>
            Ajukan
          </span>
        </div>
      </div>
    </Frame>
  );
}

function BentoModularPreview() {
  return (
    <Frame bg="#F5F5F7" style={{ padding: 8, color: "#18181B" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gridTemplateRows: "1fr 1fr", gap: 5, height: "100%" }}>
        <div style={{ gridRow: "1 / 3", background: "#FFFFFF", border: "1px solid #E4E4E7", borderRadius: 8, padding: "7px 8px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 6.5, color: "#71717A" }}>Pendapatan</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>Rp42,8jt</div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 34 }}>
            {[38, 60, 48, 82, 66, 95].map((h, i) => (
              <i key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 2, background: i === 5 ? "#2563EB" : "#E4E4E7", display: "block" }} />
            ))}
          </div>
        </div>
        <div style={{ background: "#18181B", color: "#FFFFFF", borderRadius: 8, padding: "6px 7px" }}>
          <div style={{ fontSize: 6, color: "#A1A1AA" }}>Konversi</div>
          <div style={{ fontSize: 12, fontWeight: 700, fontVariantNumeric: "tabular-nums", marginTop: 1 }}>6.4%</div>
        </div>
        <div style={{ background: "#FFFFFF", border: "1px solid #E4E4E7", borderRadius: 8, padding: "6px 7px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: 6, color: "#71717A" }}>Order aktif</div>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#2563EB", fontVariantNumeric: "tabular-nums" }}>128 →</div>
        </div>
      </div>
    </Frame>
  );
}

function SwissGridPreview() {
  return (
    <Frame bg="#FFFFFF" style={{ padding: "8px 10px", color: "#111111" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontSize: 6.5, letterSpacing: "0.08em" }}>
        <span>INDEX / 01</span>
        <span style={{ color: "#D9261C", fontWeight: 700 }}>■ AKTIF</span>
      </div>
      <div style={{ height: 1, background: "#111111", margin: "5px 0 6px" }} />
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 8 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 0.96, letterSpacing: "-0.03em" }}>
            Sistem
            <br />
            Inventaris
          </div>
          <div style={{ fontSize: 6.5, color: "#525252", marginTop: 5 }}>Grid presisi, angka rata kiri.</div>
        </div>
        <div style={{ borderLeft: "1px solid #111111", paddingLeft: 6, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 700 }}>048</div>
            <div style={{ fontSize: 6, color: "#525252" }}>Modul inti</div>
          </div>
          <span style={{ background: "#D9261C", color: "#FFFFFF", fontSize: 6.5, fontWeight: 700, padding: "2.5px 5px", display: "inline-block", textAlign: "center" }}>
            BUKA
          </span>
        </div>
      </div>
      <div style={{ height: 1, background: "#111111", marginTop: 8 }} />
    </Frame>
  );
}

function BotanicalOrganicPreview() {
  return (
    <Frame bg="#F4F2EC" style={{ padding: "9px 10px", color: "#233228" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 6.5, letterSpacing: "0.1em", textTransform: "uppercase", color: "#5B6B5F" }}>
        <span>Kebun &amp; Rasa</span>
        <span>Menu</span>
      </div>
      <div style={{ height: 1, background: "#D8D1C2", margin: "5px 0 6px" }} />
      <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: SERIF, fontSize: 13.5, fontWeight: 500, lineHeight: 1.12 }}>
            Bahan lokal, musim ini.
          </div>
          <div style={{ fontSize: 6.8, color: "#5B6B5F", marginTop: 4, lineHeight: 1.4 }}>
            Palet linen &amp; sage hangat untuk F&amp;B artisan.
          </div>
          <span style={{ display: "inline-block", marginTop: 6, background: "#2D5A3D", color: "#F4F2EC", fontSize: 7, fontWeight: 500, padding: "3px 8px", borderRadius: 99 }}>
            Pesan Meja
          </span>
        </div>
        <div style={{ width: 46, borderRadius: "18px 18px 4px 4px", background: "#C7B299", border: "1px solid #B39B7E", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 6 }}>
          <i style={{ width: 16, height: 22, borderRadius: 10, background: "#2D5A3D", opacity: 0.85, display: "block" }} />
        </div>
      </div>
    </Frame>
  );
}

function WarmFintechPreview() {
  return (
    <Frame bg="#FAF8F4" style={{ padding: "8px 10px", color: "#1E293B" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 6.5, fontFamily: MONO, color: "#64748B" }}>
        <span>KAS HARIAN</span>
        <span style={{ color: "#0F5132", fontWeight: 600 }}>● SEIMBANG</span>
      </div>
      <div style={{ marginTop: 5, background: "#FFFFFF", border: "1px solid #DFDAD0", borderRadius: 6, padding: "6px 8px" }}>
        <div style={{ fontSize: 6.5, color: "#64748B" }}>Saldo Bersih</div>
        <div style={{ fontSize: 13.5, fontWeight: 700, fontVariantNumeric: "tabular-nums", color: "#0F5132", letterSpacing: "-0.02em" }}>
          Rp18.450.000
        </div>
      </div>
      <div style={{ marginTop: 5, fontFamily: MONO, fontSize: 6.5 }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "2.5px 2px", borderBottom: "1px solid #EAE5DC" }}>
          <span>Penjualan QRIS</span>
          <span style={{ color: "#0F5132" }}>+1.240.000</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "2.5px 2px" }}>
          <span>Belanja bahan</span>
          <span style={{ color: "#992024" }}>−320.000</span>
        </div>
      </div>
    </Frame>
  );
}

function ObsidianProPreview() {
  return (
    <Frame bg="#0E0F11" style={{ padding: "9px 10px", color: "#E4E6EB" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        <i style={{ width: 6, height: 6, borderRadius: 99, background: "#38BDF8", display: "block" }} />
        <span style={{ fontSize: 7.5, fontWeight: 600 }}>Obsidian Workbench</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 6, color: "#8B929E" }}>v3.0</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "0.7fr 1.3fr", gap: 5, marginTop: 7, height: 76 }}>
        <div style={{ background: "#16181C", border: "1px solid #262930", borderRadius: 5, padding: 5, fontSize: 6, color: "#8B929E", display: "flex", flexDirection: "column", gap: 3 }}>
          <span style={{ color: "#E4E6EB", background: "#22252B", padding: "2px 4px", borderRadius: 3 }}>Overview</span>
          <span style={{ padding: "1px 4px" }}>Pipelines</span>
          <span style={{ padding: "1px 4px" }}>Logs</span>
        </div>
        <div style={{ background: "#16181C", border: "1px solid #262930", borderRadius: 5, padding: 6 }}>
          <div style={{ fontSize: 7, fontWeight: 600 }}>Deploy #412</div>
          <div style={{ fontSize: 6, color: "#8B929E", marginTop: 1 }}>Build selesai · 1.8s</div>
          <div style={{ height: 4, background: "#262930", borderRadius: 2, marginTop: 8, overflow: "hidden" }}>
            <div style={{ width: "78%", height: "100%", background: "#38BDF8" }} />
          </div>
          <div style={{ display: "inline-block", marginTop: 8, fontFamily: MONO, fontSize: 6, color: "#38BDF8", border: "1px solid #1E4963", padding: "1.5px 5px", borderRadius: 3 }}>
            READY
          </div>
        </div>
      </div>
    </Frame>
  );
}

function RetroPaperPreview() {
  return (
    <Frame bg="#F3EFE6" style={{ padding: "8px 10px", color: "#1D2A38" }}>
      <div style={{ borderTop: "2px solid #1D3557", borderBottom: "1px solid #1D3557", padding: "2px 0", display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 6, letterSpacing: "0.08em", color: "#1D3557" }}>
        <span>ARSIP · NO.12</span>
        <span style={{ color: "#B23A2B", fontWeight: 700 }}>TERVERIFIKASI</span>
      </div>
      <div style={{ fontFamily: SERIF, fontSize: 14, fontWeight: 600, lineHeight: 1.08, marginTop: 7, color: "#1D3557" }}>
        Catatan Riset &amp; Katalog Produk
      </div>
      <div style={{ fontSize: 6.8, color: "#4A5568", marginTop: 4, lineHeight: 1.4 }}>
        Tipografi arsip klasik, garis ganda, stempel indeks.
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
        <span style={{ border: "1px solid #B23A2B", color: "#B23A2B", fontFamily: MONO, fontSize: 6, padding: "2px 5px", letterSpacing: "0.06em" }}>
          STAMP 2026
        </span>
        <span style={{ fontFamily: MONO, fontSize: 6, color: "#1D3557" }}>HAL. 01—08</span>
      </div>
    </Frame>
  );
}

/** Pratinjau mini-UI live untuk setiap arah visual DESIGN.md. */
export const PresetPreview = memo(function PresetPreview({ id }: { id: string }) {
  switch (id) {
    case "crisp-minimal":
      return <CrispMinimalPreview />;
    case "nordic-calm":
      return <NordicCalmPreview />;
    case "bento-modular":
      return <BentoModularPreview />;
    case "editorial-warm":
      return <EditorialWarmPreview />;
    case "editorial-bold":
      return <EditorialBoldPreview />;
    case "swiss-grid":
      return <SwissGridPreview />;
    case "botanical-organic":
      return <BotanicalOrganicPreview />;
    case "retro-paper":
      return <RetroPaperPreview />;
    case "dense-workspace":
      return <DenseWorkspacePreview />;
    case "technical-blueprint":
      return <TechnicalBlueprintPreview />;
    case "warm-fintech":
      return <WarmFintechPreview />;
    case "clean-consumer":
      return <CleanConsumerPreview />;
    case "playful-warm":
      return <PlayfulWarmPreview />;
    case "neo-brutalist":
      return <NeoBrutalistPreview />;
    case "refined-dark":
      return <RefinedDarkPreview />;
    case "obsidian-pro":
      return <ObsidianProPreview />;
    case "terminal-mono":
      return <TerminalMonoPreview />;
    default: {
      const extra = renderExtraPresetPreview(id) ?? renderPack2PresetPreview(id);
      if (extra) return extra;
      return <AutoPreview />;
    }
  }
});

/** Galeri kartu berisi pratinjau nyata tiap arah visual — mendukung mode sembunyikan/tampilkan, filter kategori & pencarian. */
export const DesignPresetGallery = memo(function DesignPresetGallery({
  value,
  onChange,
  collapsible = false,
  defaultOpen = true,
}: {
  value: string;
  onChange: (id: string) => void;
  collapsible?: boolean;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(collapsible ? defaultOpen : true);
  const [category, setCategory] = useState<"all" | DesignPresetCategory>("all");
  const [tone, setTone] = useState<"all" | "light" | "dark">("all");
  const [query, setQuery] = useState("");

  const activePreset = useMemo(
    () => DESIGN_PRESETS.find((p) => p.id === value) ?? DESIGN_PRESETS[0],
    [value]
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return DESIGN_PRESETS.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (tone !== "all" && p.tone !== tone) return false;
      if (!normalizedQuery) return true;
      return (
        p.label.toLowerCase().includes(normalizedQuery) ||
        p.shortLabel.toLowerCase().includes(normalizedQuery) ||
        p.desc.toLowerCase().includes(normalizedQuery) ||
        p.id.toLowerCase().includes(normalizedQuery) ||
        p.guide.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [category, tone, normalizedQuery]);

  const counts = useMemo(() => {
    const base = tone === "all" ? DESIGN_PRESETS : DESIGN_PRESETS.filter((p) => p.tone === tone);
    const map: Record<string, number> = { all: base.length };
    for (const p of base) {
      map[p.category] = (map[p.category] ?? 0) + 1;
    }
    return map;
  }, [tone]);

  return (
    <div className="space-y-3">
      {collapsible && (
        <div
          className="rounded-panel p-3 flex flex-wrap items-center justify-between gap-3 transition-colors"
          style={{
            background: "var(--bg-subtle)",
            border: "1px solid var(--border-default)",
          }}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div
              className="flex items-center shrink-0 rounded-[5px] overflow-hidden"
              style={{ border: "1px solid var(--border-strong)" }}
              aria-hidden
            >
              {activePreset.swatches.map((hex, i) => (
                <span key={`${hex}-${i}`} className="block w-4 h-7" style={{ background: hex }} />
              ))}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[13px] font-medium truncate" style={{ color: "var(--ink-primary)" }}>
                  {activePreset.label}
                </span>
                <span className="sc-tag !text-[10px]" style={{ background: "var(--bg-surface)" }}>
                  Terpilih
                </span>
              </div>
              <p className="text-[11.5px] truncate mt-0.5" style={{ color: "var(--ink-muted)" }}>
                {activePreset.desc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="sc-btn !py-1.5 !px-3 text-[12px] shrink-0"
            style={
              open
                ? undefined
                : {
                    background: "var(--bg-surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--ink-primary)",
                  }
            }
          >
            {open ? (
              <>
                <EyeOff className="w-3.5 h-3.5" strokeWidth={1.6} />
                Sembunyikan Preview
                <ChevronUp className="w-3.5 h-3.5 opacity-70" strokeWidth={1.6} />
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" strokeWidth={1.6} />
                Tampilkan Preview ({DESIGN_PRESETS.length})
                <ChevronDown className="w-3.5 h-3.5 opacity-70" strokeWidth={1.6} />
              </>
            )}
          </button>
        </div>
      )}

      {open && (
        <div className="space-y-2.5">
          {/* Search Input + Tone Filter + Counter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
                style={{ color: "var(--ink-muted)" }}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Cari ${DESIGN_PRESETS.length} arah visual (mis. glass, mobile, ai, retro, fintech)…`}
                aria-label="Cari template arah visual DESIGN.md"
                className="w-full h-8 pl-8 pr-7 rounded-tag text-[12px] outline-none transition-colors"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-default)",
                  color: "var(--ink-primary)",
                }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded hover:opacity-80"
                  style={{ color: "var(--ink-muted)" }}
                >
                  <X className="w-3 h-3" strokeWidth={1.75} />
                </button>
              )}
            </div>
            <div className="sc-seg shrink-0" role="group" aria-label="Filter tema terang atau gelap">
              {([
                ["all", "Semua"],
                ["light", "Terang"],
                ["dark", "Gelap"],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={tone === id ? "on" : ""}
                  onClick={() => setTone(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            {(normalizedQuery || category !== "all" || tone !== "all") && (
              <span className="font-mono text-[11px] shrink-0" style={{ color: "var(--ink-muted)" }}>
                Menampilkan {filtered.length} / {DESIGN_PRESETS.length}
              </span>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter kategori arah visual">
            {DESIGN_PRESET_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              const n = counts[cat.id] ?? 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-tag text-[11.5px] font-medium border transition-colors"
                  style={{
                    background: active ? "var(--ink-primary)" : "var(--bg-surface)",
                    borderColor: active ? "var(--ink-primary)" : "var(--border-default)",
                    color: active ? "var(--bg-canvas)" : "var(--ink-secondary)",
                  }}
                >
                  <span>{cat.label}</span>
                  <span
                    className="font-mono text-[10px]"
                    style={{ opacity: active ? 0.78 : 0.65 }}
                  >
                    {n}
                  </span>
                </button>
              );
            })}
          </div>

          {filtered.length === 0 ? (
            <div
              className="rounded-panel p-6 text-center space-y-2"
              style={{
                background: "var(--bg-subtle)",
                border: "1px dashed var(--border-strong)",
              }}
            >
              <p className="text-[12.5px] font-medium" style={{ color: "var(--ink-primary)" }}>
                {query
                  ? `Tidak ada template yang cocok dengan pencarian “${query}”.`
                  : "Tidak ada template untuk kombinasi kategori & tema ini."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {query && (
                  <button type="button" onClick={() => setQuery("")} className="sc-btn !py-1 !px-2.5 text-[11.5px]">
                    Hapus pencarian
                  </button>
                )}
                {tone !== "all" && (
                  <button type="button" onClick={() => setTone("all")} className="sc-btn !py-1 !px-2.5 text-[11.5px]">
                    Reset tema
                  </button>
                )}
                {category !== "all" && (
                  <button
                    type="button"
                    onClick={() => {
                      setCategory("all");
                      setTone("all");
                    }}
                    className="sc-btn !py-1 !px-2.5 text-[11.5px]"
                  >
                    Tampilkan semua ({DESIGN_PRESETS.length})
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className={collapsible ? "max-h-[540px] overflow-y-auto pr-1" : undefined}>
              <div
                role="radiogroup"
                aria-label="Pilih arah visual DESIGN.md"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
              >
                {filtered.map((p) => {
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
                            className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 px-1.5 h-5 rounded-full font-mono text-[9.5px] font-semibold"
                            style={{ background: "var(--accent-primary)", color: "var(--on-accent)" }}
                          >
                            <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                            Dipilih
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-medium leading-snug truncate">{p.label}</span>
                          <span className="flex items-center shrink-0 gap-0.5" aria-hidden>
                            {p.swatches.map((hex, i) => (
                              <i
                                key={`${hex}-${i}`}
                                className="block w-2.5 h-2.5 rounded-full"
                                style={{ background: hex, border: "1px solid rgba(0,0,0,0.14)" }}
                              />
                            ))}
                          </span>
                        </div>
                        <p className="text-[11.5px] mt-0.5 leading-snug line-clamp-2" style={{ color: "var(--ink-muted)" }}>
                          {p.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});
