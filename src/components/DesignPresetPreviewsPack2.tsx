"use client";

import type { ReactNode } from "react";
import { Frame, MONO, SERIF } from "./DesignPresetFrame";

// ── MINIMAL & SPATIAL (+2 → 10) ─────────────────────────────────────────────

function ArcBrowserPreview() {
  return (
    <Frame bg="#EEF0F8" style={{ padding: 6, color: "#1E293B" }}>
      <div style={{ display: "grid", gridTemplateColumns: "0.42fr 1fr", gap: 6, height: "100%" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "3px 2px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 3.5 }}>
            <span style={{ fontSize: 6.2, fontWeight: 700, color: "#4338CA", paddingLeft: 2 }}>Space · Kerja</span>
            <span style={{ fontSize: 6, background: "#FFFFFF", borderRadius: 5, padding: "2.5px 4px", fontWeight: 600 }}>Inbox</span>
            <span style={{ fontSize: 6, color: "#64748B", padding: "1px 4px" }}>Roadmap</span>
            <span style={{ fontSize: 6, color: "#64748B", padding: "1px 4px" }}>Docs</span>
          </div>
          <div style={{ display: "flex", gap: 4, paddingLeft: 3 }}>
            <i style={{ width: 6, height: 6, borderRadius: 99, background: "#4338CA", display: "block" }} />
            <i style={{ width: 6, height: 6, borderRadius: 99, background: "#CBD5E1", display: "block" }} />
            <i style={{ width: 6, height: 6, borderRadius: 99, background: "#CBD5E1", display: "block" }} />
          </div>
        </div>
        <div style={{ background: "#FFFFFF", borderRadius: 9, border: "1px solid #E2E6F2", padding: "8px 9px" }}>
          <div style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: "-0.02em" }}>Pagi, Tim Produk</div>
          <div style={{ fontSize: 6.4, color: "#64748B", marginTop: 2 }}>3 tugas prioritas siap review.</div>
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ height: 14, borderRadius: 5, background: "#F4F5FB", border: "1px solid #E6E9F5" }} />
            <div style={{ height: 14, borderRadius: 5, background: "#F4F5FB", border: "1px solid #E6E9F5" }} />
          </div>
        </div>
      </div>
    </Frame>
  );
}

function PaperGlassPreview() {
  return (
    <Frame bg="#F4F1EA" style={{ padding: 9, color: "#292524" }}>
      <div
        style={{
          height: "100%",
          borderRadius: 11,
          background: "rgba(255,255,255,0.84)",
          border: "1px solid #E5DFD3",
          padding: "9px 10px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxShadow: "0 4px 14px rgba(41,37,36,0.05)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 6, color: "#78716C" }}>
          <span>CATATAN / 08</span>
          <span style={{ color: "#B45309", fontWeight: 700 }}>TERSIMPAN</span>
        </div>
        <div>
          <div style={{ fontFamily: SERIF, fontSize: 13.5, fontWeight: 500, lineHeight: 1.15 }}>
            Ringkasan riset kuartal.
          </div>
          <div style={{ fontSize: 6.5, color: "#78716C", marginTop: 3 }}>Matte glass hangat di atas kertas batu.</div>
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          <span style={{ background: "#B45309", color: "#FFFFFF", fontSize: 6.8, fontWeight: 600, padding: "2.5px 8px", borderRadius: 6 }}>
            Buka
          </span>
          <span style={{ background: "#F5F2EB", border: "1px solid #E5DFD3", fontSize: 6.6, padding: "2.5px 7px", borderRadius: 6 }}>
            Bagikan
          </span>
        </div>
      </div>
    </Frame>
  );
}

// ── EDITORIAL & CRAFT (+2 → 10) ─────────────────────────────────────────────

function MuseumGalleryPreview() {
  return (
    <Frame bg="#F5F4F0" style={{ padding: 9, color: "#171717" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 5.8, color: "#6E6A63" }}>
        <span>EXHIBITION 2026</span>
        <span>FIG. 04</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 10, marginTop: 8, alignItems: "center" }}>
        <div style={{ background: "#FFFFFF", border: "1px solid #E4E2DC", padding: 7, display: "flex", alignItems: "center", justifyContent: "center", height: 74 }}>
          <div style={{ width: 32, height: 42, background: "#171717" }} />
        </div>
        <div>
          <div style={{ fontFamily: SERIF, fontSize: 13, lineHeight: 1.1, fontWeight: 500 }}>Ruang &amp; Bentuk Diam</div>
          <div style={{ height: 1, background: "#D6D3CB", margin: "7px 0" }} />
          <div style={{ fontFamily: MONO, fontSize: 5.8, color: "#6E6A63" }}>GALERI UTARA · LT. 2</div>
        </div>
      </div>
    </Frame>
  );
}

function MatchaAtelierPreview() {
  return (
    <Frame bg="#F4F5EE" style={{ padding: 9, color: "#2C352A" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: SERIF, fontSize: 9, fontWeight: 600, color: "#3F5E3A" }}>Uji Atelier</span>
        <span style={{ fontSize: 6, color: "#8B6F47", fontFamily: MONO }}>KYOTO</span>
      </div>
      <div style={{ height: 1, background: "#DFE3D3", margin: "5px 0 7px" }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 0.72fr", gap: 7, alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: SERIF, fontSize: 13, lineHeight: 1.12 }}>Matcha Latte Musim Semi</div>
          <div style={{ fontSize: 6.4, color: "#656D60", marginTop: 3 }}>Susu oat hangat · ceremonial grade.</div>
          <span style={{ display: "inline-block", marginTop: 6, background: "#3F5E3A", color: "#F4F5EE", fontSize: 6.6, fontWeight: 600, padding: "3px 8px", borderRadius: 99 }}>
            Pesan · 48k
          </span>
        </div>
        <div style={{ background: "#E2E8D5", border: "1px solid #C8D1B8", borderRadius: 12, height: 68, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <i style={{ width: 26, height: 26, borderRadius: 99, background: "#3F5E3A", opacity: 0.85, display: "block" }} />
        </div>
      </div>
    </Frame>
  );
}

// ── DATA & DEVELOPER (+2 → 10) ──────────────────────────────────────────────

function GeoCommandPreview() {
  return (
    <Frame bg="#F1F5F9" style={{ padding: 7, color: "#0F172A", position: "relative" }}>
      <svg viewBox="0 0 240 120" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <path d="M0 32 H240 M0 74 H240 M60 0 V120 M160 0 V120" stroke="#DCE5EE" strokeWidth="1.2" />
        <path d="M24 88 C72 86, 86 28, 152 38 C184 44, 198 64, 218 28" fill="none" stroke="#0EA5E9" strokeWidth="2.5" strokeDasharray="4 3" />
        <circle cx="24" cy="88" r="4.5" fill="#0F172A" />
        <circle cx="152" cy="38" r="5" fill="#0EA5E9" />
        <circle cx="218" cy="28" r="4.5" fill="#10B981" />
      </svg>
      <div style={{ position: "relative", background: "#FFFFFF", border: "1px solid #CBD5E1", borderRadius: 7, padding: "5px 7px", width: 126, boxShadow: "0 2px 8px rgba(15,23,42,0.06)" }}>
        <div style={{ fontFamily: MONO, fontSize: 5.5, color: "#64748B" }}>ARMADA #14</div>
        <div style={{ fontSize: 9, fontWeight: 700, marginTop: 1 }}>ETA 12 menit</div>
        <span style={{ display: "inline-block", marginTop: 3, fontFamily: MONO, fontSize: 5.5, background: "#E0F2FE", color: "#0369A1", padding: "1px 4px", borderRadius: 99 }}>
          ON ROUTE
        </span>
      </div>
    </Frame>
  );
}

function SqlWorkbenchPreview() {
  return (
    <Frame bg="#F8F9FA" style={{ color: "#18181B", fontFamily: MONO }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 7px", background: "#FFFFFF", borderBottom: "1px solid #E4E4E7" }}>
        <span style={{ fontSize: 6.2, fontWeight: 700 }}>query.sql</span>
        <span style={{ fontSize: 5.8, background: "#059669", color: "#FFFFFF", padding: "1.5px 6px", borderRadius: 3, fontWeight: 700 }}>
          RUN
        </span>
      </div>
      <div style={{ padding: "5px 7px", fontSize: 6.2, background: "#FFFFFF", borderBottom: "1px solid #E4E4E7", color: "#3F3F46", lineHeight: 1.5 }}>
        <span style={{ color: "#059669", fontWeight: 700 }}>SELECT</span> id, total <span style={{ color: "#059669", fontWeight: 700 }}>FROM</span> orders;
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1fr", fontSize: 5.8, background: "#F4F4F5", borderBottom: "1px solid #E4E4E7", padding: "2.5px 7px", color: "#71717A" }}>
        <span>id</span>
        <span style={{ textAlign: "right" }}>total</span>
      </div>
      {[["ord_101", "240.000"], ["ord_102", "85.500"], ["ord_103", "1.120.000"]].map(([a, b]) => (
        <div key={a} style={{ display: "grid", gridTemplateColumns: "0.9fr 1fr", fontSize: 6, borderBottom: "1px solid #ECECEF", padding: "3px 7px" }}>
          <span>{a}</span>
          <span style={{ textAlign: "right", fontWeight: 600 }}>{b}</span>
        </div>
      ))}
    </Frame>
  );
}

// ── KONSUMER & BRAND (+2 → 10) ──────────────────────────────────────────────

function KawaiiSoftPreview() {
  return (
    <Frame bg="#FFF6F9" style={{ padding: 9, color: "#3B1E2E" }}>
      <div style={{ height: "100%", background: "#FFFFFF", border: "1.5px solid #FCE7F3", borderRadius: 16, padding: "8px 10px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 6.2, fontWeight: 700, background: "#FEF3C7", color: "#B45309", padding: "2px 6px", borderRadius: 99 }}>Mood Hari Ini</span>
          <i style={{ width: 9, height: 9, borderRadius: 99, background: "#EC4899", display: "block" }} />
        </div>
        <div style={{ fontSize: 12.5, fontWeight: 800, lineHeight: 1.12, letterSpacing: "-0.02em" }}>
          Catat hal kecil yang bikin senang.
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          <span style={{ background: "#EC4899", color: "#FFFFFF", fontSize: 7, fontWeight: 700, padding: "4px 10px", borderRadius: 99 }}>
            Tulis Baru
          </span>
          <span style={{ background: "#FCE7F3", color: "#9D174D", fontSize: 6.8, fontWeight: 700, padding: "4px 8px", borderRadius: 99 }}>
            Kalender
          </span>
        </div>
      </div>
    </Frame>
  );
}

function OutdoorTrailPreview() {
  return (
    <Frame bg="#F3F4EE" style={{ padding: 8, color: "#1B4332", position: "relative" }}>
      <svg viewBox="0 0 240 120" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.4 }}>
        <ellipse cx="185" cy="30" rx="52" ry="26" fill="none" stroke="#95A59A" strokeWidth="1" />
        <ellipse cx="185" cy="30" rx="34" ry="16" fill="none" stroke="#95A59A" strokeWidth="1" />
        <ellipse cx="30" cy="105" rx="60" ry="30" fill="none" stroke="#95A59A" strokeWidth="1" />
      </svg>
      <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 6 }}>
          <span style={{ fontWeight: 700 }}>JALUR Rinjani-N</span>
          <span style={{ color: "#E76F51", fontWeight: 700 }}>+420m</span>
        </div>
        <div>
          <div style={{ fontSize: 13.5, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.06 }}>Puncak Savana</div>
          <div style={{ fontFamily: MONO, fontSize: 6.5, color: "#40594B", marginTop: 2 }}>8.2 km · Sedang</div>
        </div>
        <span style={{ width: "fit-content", background: "#E76F51", color: "#FFFFFF", fontSize: 6.8, fontWeight: 700, padding: "3.5px 9px", borderRadius: 6 }}>
          Mulai Tracking
        </span>
      </div>
    </Frame>
  );
}

// ── GELAP & FUTURISTIK (+1 → 10) ────────────────────────────────────────────

function MidnightCarbonPreview() {
  return (
    <Frame bg="#0D0E10" style={{ padding: 9, color: "#F4F4F5" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 6 }}>
        <span style={{ color: "#A1A1AA" }}>COCKPIT / GT</span>
        <span style={{ color: "#E11D48", fontWeight: 700 }}>● PEAK</span>
      </div>
      <div style={{ marginTop: 7, background: "#191B1F", border: "1px solid #2A2E35", borderRadius: 6, padding: "7px 8px" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, letterSpacing: "-0.03em" }}>8,420</span>
          <span style={{ fontFamily: MONO, fontSize: 6, color: "#E11D48" }}>RPM</span>
        </div>
        <div style={{ display: "flex", gap: 2, marginTop: 6 }}>
          {Array.from({ length: 14 }).map((_, i) => (
            <i key={i} style={{ flex: 1, height: 10, background: i > 9 ? "#E11D48" : i > 6 ? "#F4F4F5" : "#3F3F46", display: "block" }} />
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 5.5, color: "#71717A", marginTop: 4 }}>
          <span>LAP 04</span>
          <span>1:41.209</span>
        </div>
      </div>
    </Frame>
  );
}

// ── TAKTIL & RETRO-HYPE (+2 → 10) ───────────────────────────────────────────

function HalftoneComicPreview() {
  return (
    <Frame
      bg="#FFFBEB"
      style={{
        padding: 8,
        color: "#111111",
        backgroundImage: "radial-gradient(rgba(37,99,235,0.18) 1px, transparent 1px)",
        backgroundSize: "7px 7px",
      }}
    >
      <div style={{ height: "100%", background: "#FFFFFF", border: "2px solid #111111", boxShadow: "3px 3px 0 #111111", padding: "7px 8px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <span style={{ width: "fit-content", background: "#2563EB", color: "#FFFFFF", fontSize: 6, fontWeight: 800, padding: "1.5px 6px", border: "1.5px solid #111111" }}>
          ISU #12
        </span>
        <div style={{ fontSize: 13.5, fontWeight: 900, lineHeight: 1.0, letterSpacing: "-0.02em" }}>
          CERITA BARU,
          <br />
          LEBIH SERU!
        </div>
        <span style={{ width: "fit-content", background: "#FBBF24", border: "1.5px solid #111111", fontSize: 6.5, fontWeight: 800, padding: "2px 7px" }}>
          BACA →
        </span>
      </div>
    </Frame>
  );
}

function BlueprintDarkPreview() {
  return (
    <Frame
      bg="#0B2545"
      style={{
        padding: 9,
        color: "#E0F2FE",
        fontFamily: MONO,
        backgroundImage:
          "linear-gradient(rgba(224,242,254,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(224,242,254,0.12) 1px, transparent 1px)",
        backgroundSize: "10px 10px",
      }}
    >
      <div style={{ border: "1px solid #E0F2FE", height: "100%", padding: 7, display: "flex", flexDirection: "column", justifyContent: "space-between", background: "rgba(19,60,104,0.55)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 5.8 }}>
          <span>CYANOTYPE-A4</span>
          <span>1:50</span>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <div style={{ flex: 1, height: 34, border: "1px solid #E0F2FE", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 6.5 }}>
            1280 × 800
          </div>
          <div style={{ width: 22, height: 34, border: "1px dashed #93C5FD" }} />
        </div>
        <div style={{ fontSize: 5.6, borderTop: "1px solid rgba(224,242,254,0.5)", paddingTop: 3, display: "flex", justifyContent: "space-between" }}>
          <span>REV. 03</span>
          <span>SHEET 01/04</span>
        </div>
      </div>
    </Frame>
  );
}

// ── MOBILE & APP UX (10) ────────────────────────────────────────────────────

function IosNativeSheetPreview() {
  return (
    <Frame bg="#F2F2F7" style={{ padding: 9, color: "#000000" }}>
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 6 }}>Pengaturan</div>
      <div style={{ background: "#FFFFFF", borderRadius: 9, overflow: "hidden", border: "1px solid #E5E5EA" }}>
        {[["Notifikasi", "Aktif"], ["Privasi", "Ketat"], ["Tampilan", "Terang"]].map(([k, v], i) => (
          <div
            key={k}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "5px 8px",
              fontSize: 7.2,
              borderBottom: i < 2 ? "1px solid #E5E5EA" : "none",
            }}
          >
            <span style={{ fontWeight: 500 }}>{k}</span>
            <span style={{ color: i === 0 ? "#007AFF" : "#8E8E93", fontSize: 6.8 }}>{v} ›</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 7, background: "#007AFF", color: "#FFFFFF", textAlign: "center", fontSize: 7.2, fontWeight: 600, padding: "4px 0", borderRadius: 8 }}>
        Simpan Perubahan
      </div>
    </Frame>
  );
}

function MaterialExpressivePreview() {
  return (
    <Frame bg="#F3F6EE" style={{ padding: 8, color: "#1C2B1E", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ background: "#DCE8D1", borderRadius: 12, padding: "7px 9px" }}>
        <div style={{ fontSize: 6.2, color: "#2F6B3C", fontWeight: 700 }}>Ringkasan Hari Ini</div>
        <div style={{ fontSize: 12, fontWeight: 700, marginTop: 1 }}>6.420 langkah</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#FFFFFF", borderRadius: 99, padding: "4px 6px", border: "1px solid #DDE5D6" }}>
        <span style={{ background: "#DCE8D1", color: "#1C2B1E", fontSize: 6.2, fontWeight: 700, padding: "3px 9px", borderRadius: 99 }}>Beranda</span>
        <span style={{ fontSize: 6.2, color: "#5C6B5E", padding: "0 5px" }}>Rencana</span>
        <span style={{ background: "#2F6B3C", color: "#FFFFFF", fontSize: 6.5, fontWeight: 700, padding: "3px 8px", borderRadius: 10 }}>+ Catat</span>
      </div>
    </Frame>
  );
}

function SuperappHubPreview() {
  return (
    <Frame bg="#F5F7FA" style={{ padding: 8, color: "#0F172A" }}>
      <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 10, padding: "5px 8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 5.5, color: "#64748B" }}>Saldo Dompet</div>
          <div style={{ fontSize: 10, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>Rp450.000</div>
        </div>
        <span style={{ background: "#00AA13", color: "#FFFFFF", fontSize: 6.2, fontWeight: 700, padding: "3px 7px", borderRadius: 99 }}>
          Top Up
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5, marginTop: 8 }}>
        {["Kirim", "Makan", "Tagih", "Lain"].map((label, i) => (
          <div key={label} style={{ background: "#FFFFFF", borderRadius: 8, padding: "6px 2px", textAlign: "center", border: "1px solid #E8EDF3" }}>
            <i style={{ width: 14, height: 14, borderRadius: 5, background: i === 0 ? "#00AA13" : i === 1 ? "#F97316" : i === 2 ? "#0284C7" : "#64748B", margin: "0 auto 3px", display: "block" }} />
            <div style={{ fontSize: 5.8, fontWeight: 600 }}>{label}</div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function NeobankCardPreview() {
  return (
    <Frame bg="#0B0E13" style={{ padding: 9, color: "#F8FAFC" }}>
      <div style={{ background: "#161B24", border: "1px solid #2A3242", borderRadius: 10, padding: "7px 9px" }}>
        <div style={{ fontSize: 5.8, color: "#94A3B8" }}>Total Saldo</div>
        <div style={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>$8,920.40</div>
        <div style={{ fontFamily: MONO, fontSize: 5.6, color: "#34D399", marginTop: 1 }}>•••• 4829 · METAL</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, gap: 4 }}>
        {["Kirim", "Isi", "Beku", "Lain"].map((t, i) => (
          <div key={t} style={{ flex: 1, textAlign: "center" }}>
            <span style={{ width: 20, height: 20, borderRadius: 99, background: i === 0 ? "#34D399" : "#1E2532", color: i === 0 ? "#0B0E13" : "#E2E8F0", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 7, fontWeight: 700 }}>
              {t[0]}
            </span>
            <div style={{ fontSize: 5.6, color: "#94A3B8", marginTop: 2 }}>{t}</div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function TravelAiryPreview() {
  return (
    <Frame bg="#FFFFFF" style={{ padding: 8, color: "#111111" }}>
      <div style={{ border: "1px solid #E5E7EB", borderRadius: 99, padding: "4px 9px", fontSize: 6.4, fontWeight: 600, display: "flex", justifyContent: "space-between", boxShadow: "0 2px 6px rgba(0,0,0,0.04)" }}>
        <span>Ubud · 2 Malam</span>
        <span style={{ color: "#FF385C" }}>Cari</span>
      </div>
      <div style={{ marginTop: 7, display: "grid", gridTemplateColumns: "0.95fr 1.05fr", gap: 7, alignItems: "center" }}>
        <div style={{ height: 64, borderRadius: 9, background: "#F7F7F7", border: "1px solid #EFEFEF", position: "relative" }}>
          <span style={{ position: "absolute", top: 4, left: 4, background: "#FFFFFF", fontSize: 5.5, fontWeight: 700, padding: "1px 4px", borderRadius: 99 }}>★ 4.9</span>
        </div>
        <div>
          <div style={{ fontSize: 8.5, fontWeight: 700, lineHeight: 1.15 }}>Villa Bambu Sawah</div>
          <div style={{ fontSize: 6.2, color: "#71717A", marginTop: 2 }}>Kolam privat · sarapan</div>
          <div style={{ fontSize: 8.2, fontWeight: 700, marginTop: 5 }}>Rp890k <span style={{ fontWeight: 400, fontSize: 6, color: "#71717A" }}>/malam</span></div>
          <span style={{ display: "inline-block", marginTop: 4, background: "#FF385C", color: "#FFFFFF", fontSize: 6.2, fontWeight: 700, padding: "2.5px 7px", borderRadius: 6 }}>
            Pesan
          </span>
        </div>
      </div>
    </Frame>
  );
}

function AudioStagePreview() {
  return (
    <Frame bg="#111215" style={{ padding: 9, color: "#F8FAFC" }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <div style={{ width: 42, height: 42, borderRadius: 8, background: "#1D1F24", border: "1px solid #2E3139", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <i style={{ width: 18, height: 18, borderRadius: 99, border: "3px solid #FB7185", display: "block" }} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 8.8, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Senja di Kota</div>
          <div style={{ fontSize: 6.2, color: "#94A3B8" }}>Podcast Desain · Ep. 12</div>
        </div>
      </div>
      <div style={{ height: 3, background: "#2A2D35", borderRadius: 99, marginTop: 12, overflow: "hidden" }}>
        <div style={{ width: "58%", height: "100%", background: "#FB7185" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 5.5, color: "#94A3B8", marginTop: 3 }}>
        <span>02:14</span>
        <span>04:38</span>
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 6 }}>
        <span style={{ background: "#FB7185", color: "#111215", fontSize: 6.8, fontWeight: 800, padding: "3px 12px", borderRadius: 99 }}>
          PAUSE
        </span>
      </div>
    </Frame>
  );
}

function MapOverlayAppPreview() {
  return (
    <Frame bg="#E8EEF2" style={{ position: "relative", color: "#0F172A" }}>
      <svg viewBox="0 0 240 120" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <path d="M0 24 H240 M45 0 V120 M190 0 V120" stroke="#D5DFE6" strokeWidth="1.2" />
        <path d="M52 50 Q120 12 186 44" fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
        <circle cx="52" cy="50" r="4.5" fill="#2563EB" />
        <circle cx="186" cy="44" r="4.5" fill="#0F172A" />
      </svg>
      <div style={{ position: "absolute", left: 6, right: 6, bottom: 0, background: "#FFFFFF", borderRadius: "12px 12px 0 0", padding: "5px 9px 7px", boxShadow: "0 -4px 14px rgba(15,23,42,0.08)" }}>
        <div style={{ width: 22, height: 3, borderRadius: 99, background: "#CBD5E1", margin: "0 auto 5px" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 8.5, fontWeight: 700 }}>Kurir · 5 mnt</div>
            <div style={{ fontSize: 6, color: "#64748B" }}>Menuju Jl. Sudirman</div>
          </div>
          <span style={{ background: "#2563EB", color: "#FFFFFF", fontSize: 6.5, fontWeight: 700, padding: "4px 9px", borderRadius: 8 }}>
            Lacak
          </span>
        </div>
      </div>
    </Frame>
  );
}

function SocialStreamPreview() {
  return (
    <Frame bg="#FFFFFF" style={{ padding: "8px 10px", color: "#0F172A" }}>
      <div style={{ display: "flex", gap: 7 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <i style={{ width: 16, height: 16, borderRadius: 99, background: "#0F172A", display: "block" }} />
          <i style={{ width: 1.5, flex: 1, background: "#E4E4E7", marginTop: 3, display: "block" }} />
        </div>
        <div style={{ flex: 1, paddingBottom: 7, borderBottom: "1px solid #F1F5F9" }}>
          <div style={{ fontSize: 7.2, fontWeight: 700 }}>nadia.ui <span style={{ fontWeight: 400, color: "#71717A" }}>· 2m</span></div>
          <div style={{ fontSize: 7.4, lineHeight: 1.4, marginTop: 2 }}>Baru rilis grid responsif baru, navigasi terasa jauh lebih ringan.</div>
          <div style={{ display: "flex", gap: 8, fontFamily: MONO, fontSize: 5.8, color: "#64748B", marginTop: 4 }}>
            <span>12 reply</span>
            <span>84 like</span>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 7, marginTop: 6, alignItems: "center" }}>
        <i style={{ width: 14, height: 14, borderRadius: 99, background: "#CBD5E1", display: "block" }} />
        <span style={{ fontSize: 6.8, color: "#71717A" }}>Tulis balasan…</span>
      </div>
    </Frame>
  );
}

function EwalletSplitPreview() {
  return (
    <Frame bg="#F4F7FB" style={{ padding: 9, color: "#0F172A" }}>
      <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 11, padding: "8px 9px" }}>
        <div style={{ fontSize: 6, color: "#64748B" }}>Dompet Utama</div>
        <div style={{ fontSize: 13.5, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>Rp1.820.500</div>
        <div style={{ display: "flex", gap: 5, marginTop: 7 }}>
          <span style={{ flex: 1.2, background: "#0284C7", color: "#FFFFFF", fontSize: 6.8, fontWeight: 700, textAlign: "center", padding: "4px 0", borderRadius: 8 }}>
            Scan QRIS
          </span>
          <span style={{ flex: 1, background: "#E0F2FE", color: "#0369A1", fontSize: 6.8, fontWeight: 700, textAlign: "center", padding: "4px 0", borderRadius: 8 }}>
            Split Bill
          </span>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 6.4, marginTop: 7, padding: "0 2px" }}>
        <span style={{ color: "#475569" }}>Kopi Bareng</span>
        <span style={{ fontFamily: MONO, color: "#059669", fontWeight: 700 }}>+Rp45.000</span>
      </div>
    </Frame>
  );
}

function WellnessRingsPreview() {
  return (
    <Frame bg="#0F1115" style={{ padding: 9, color: "#F1F5F9" }}>
      <div style={{ height: "100%", background: "#1B1E26", border: "1px solid #282D38", borderRadius: 12, padding: "8px 10px", display: "flex", alignItems: "center", gap: 10 }}>
        <svg viewBox="0 0 64 64" style={{ width: 58, height: 58, shrink: 0 } as React.CSSProperties}>
          <circle cx="32" cy="32" r="24" fill="none" stroke="#283138" strokeWidth="6" />
          <circle cx="32" cy="32" r="24" fill="none" stroke="#2DD4BF" strokeWidth="6" strokeDasharray="124 150" strokeLinecap="round" transform="rotate(-90 32 32)" />
          <circle cx="32" cy="32" r="15" fill="none" stroke="#362A30" strokeWidth="5.5" />
          <circle cx="32" cy="32" r="15" fill="none" stroke="#FB7185" strokeWidth="5.5" strokeDasharray="68 95" strokeLinecap="round" transform="rotate(-90 32 32)" />
        </svg>
        <div>
          <div style={{ fontFamily: MONO, fontSize: 5.8, color: "#94A3B8" }}>READINESS</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#2DD4BF", lineHeight: 1.05 }}>88</div>
          <div style={{ fontSize: 6.2, color: "#CBD5E1", marginTop: 3 }}>Tidur · 7j 42m</div>
          <div style={{ fontSize: 6, color: "#FB7185" }}>Aktif · 82%</div>
        </div>
      </div>
    </Frame>
  );
}

// ── AI & FLAGSHIP WEB (10) ──────────────────────────────────────────────────

function AgentWorkbenchPreview() {
  return (
    <Frame bg="#F8F8F7" style={{ padding: 6, color: "#1C1917" }}>
      <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 5, height: "100%" }}>
        <div style={{ padding: "5px 4px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ background: "#FFFFFF", border: "1px solid #E5E5E1", borderRadius: 6, padding: "4px 5px", fontSize: 6.2, lineHeight: 1.35 }}>
            Buatkan ringkasan KPI minggu ini.
          </div>
          <div style={{ fontSize: 5.8, color: "#B45309", fontFamily: MONO }}>● Artifact ready</div>
        </div>
        <div style={{ background: "#FFFFFF", border: "1px solid #E5E5E1", borderRadius: 7, padding: "5px 6px", display: "flex", flexDirection: "column", gap: 5 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 5.8, borderBottom: "1px solid #ECECE8", paddingBottom: 3 }}>
            <b>Report.md</b>
            <span style={{ color: "#D97706", fontWeight: 700 }}>Preview</span>
          </div>
          <div style={{ height: 6, width: "70%", background: "#E5E5E1", borderRadius: 2 }} />
          <div style={{ height: 22, background: "#FEF3C7", border: "1px solid #FDE68A", borderRadius: 4 }} />
          <div style={{ height: 6, width: "85%", background: "#F3F2EE", borderRadius: 2 }} />
        </div>
      </div>
    </Frame>
  );
}

function WorkflowNodesPreview() {
  return (
    <Frame
      bg="#F8FAFC"
      style={{
        padding: 8,
        color: "#0F172A",
        backgroundImage: "radial-gradient(#CBD5E1 0.9px, transparent 0.9px)",
        backgroundSize: "10px 10px",
      }}
    >
      <div style={{ position: "relative", height: "100%" }}>
        <svg viewBox="0 0 220 100" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <path d="M68 32 C98 32, 98 66, 128 66" fill="none" stroke="#6366F1" strokeWidth="2" />
        </svg>
        <div style={{ position: "absolute", left: 4, top: 14, width: 66, background: "#FFFFFF", border: "1.5px solid #6366F1", borderRadius: 7, overflow: "hidden" }}>
          <div style={{ height: 3, background: "#6366F1" }} />
          <div style={{ padding: "4px 5px", fontSize: 6.2, fontWeight: 700 }}>Webhook</div>
        </div>
        <div style={{ position: "absolute", right: 6, bottom: 14, width: 78, background: "#FFFFFF", border: "1px solid #CBD5E1", borderRadius: 7, overflow: "hidden" }}>
          <div style={{ height: 3, background: "#10B981" }} />
          <div style={{ padding: "4px 5px", fontSize: 6.2, fontWeight: 700 }}>AI Summary</div>
        </div>
      </div>
    </Frame>
  );
}

function MintDocsPreview() {
  return (
    <Frame bg="#FFFFFF" style={{ color: "#0F172A" }}>
      <div style={{ display: "grid", gridTemplateColumns: "0.42fr 1fr", height: "100%" }}>
        <div style={{ background: "#F8FAFC", borderRight: "1px solid #E2E8F0", padding: "7px 6px", fontSize: 6, display: "flex", flexDirection: "column", gap: 3 }}>
          <span style={{ fontWeight: 700, color: "#0D9488" }}>Quickstart</span>
          <span style={{ color: "#64748B" }}>Auth</span>
          <span style={{ color: "#64748B" }}>Endpoints</span>
          <span style={{ color: "#64748B" }}>Webhooks</span>
        </div>
        <div style={{ padding: "7px 8px" }}>
          <span style={{ fontFamily: MONO, fontSize: 5.5, color: "#0D9488", background: "#CCFBF1", padding: "1px 4px", borderRadius: 3, fontWeight: 700 }}>
            POST /v1/spec
          </span>
          <div style={{ fontSize: 9.5, fontWeight: 700, marginTop: 4 }}>Create Specification</div>
          <div style={{ marginTop: 6, background: "#0F172A", color: "#E2E8F0", borderRadius: 6, padding: "5px 6px", fontFamily: MONO, fontSize: 5.6, lineHeight: 1.5 }}>
            curl -X POST api.dev/v1
            <br />
            <span style={{ color: "#2DD4BF" }}>&quot;status&quot;: &quot;ok&quot;</span>
          </div>
        </div>
      </div>
    </Frame>
  );
}

function SpotlightLaunchPreview() {
  return (
    <Frame bg="#0A0A0C" style={{ padding: "10px 11px", color: "#FAFAFA", textAlign: "center" }}>
      <span style={{ display: "inline-block", fontFamily: MONO, fontSize: 5.5, color: "#C7D2FE", border: "1px solid rgba(99,102,241,0.45)", padding: "1.5px 6px", borderRadius: 99 }}>
        NEW · V4 RELEASE
      </span>
      <div style={{ fontSize: 13.5, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.08, marginTop: 7 }}>
        Rancang produk
        <br />
        tanpa gesekan.
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 5, marginTop: 8 }}>
        <span style={{ background: "#6366F1", color: "#FFFFFF", fontSize: 6.5, fontWeight: 600, padding: "3px 9px", borderRadius: 99 }}>Mulai</span>
        <span style={{ border: "1px solid #27272A", color: "#D4D4D8", fontSize: 6.5, padding: "3px 8px", borderRadius: 99 }}>Demo</span>
      </div>
      <div style={{ margin: "10px auto 0", width: "86%", height: 22, background: "#16161A", border: "1px solid #27272A", borderBottom: "none", borderRadius: "6px 6px 0 0" }} />
    </Frame>
  );
}

function PlaygroundSplitPreview() {
  return (
    <Frame bg="#0F1117" style={{ padding: 7, color: "#E2E8F0", fontFamily: MONO }}>
      <div style={{ display: "grid", gridTemplateColumns: "0.95fr 1.05fr", gap: 5, height: "100%" }}>
        <div style={{ background: "#181B24", border: "1px solid #262B38", borderRadius: 6, padding: 6, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ fontSize: 5.8, color: "#94A3B8" }}>PARAM</div>
          <div style={{ background: "#0F1117", border: "1px solid #262B38", borderRadius: 4, padding: "3px 4px", fontSize: 5.6 }}>limit: 20</div>
          <span style={{ background: "#22C55E", color: "#052E16", textAlign: "center", fontSize: 6, fontWeight: 700, padding: "3px 0", borderRadius: 4 }}>SEND</span>
        </div>
        <div style={{ background: "#181B24", border: "1px solid #262B38", borderRadius: 6, padding: 6 }}>
          <span style={{ fontSize: 5.5, color: "#22C55E", fontWeight: 700 }}>200 OK · 84ms</span>
          <div style={{ fontSize: 5.6, color: "#94A3B8", marginTop: 5, lineHeight: 1.55 }}>
            {"{"}
            <br />
            &nbsp;&nbsp;<span style={{ color: "#38BDF8" }}>&quot;ok&quot;</span>: true,
            <br />
            &nbsp;&nbsp;<span style={{ color: "#38BDF8" }}>&quot;items&quot;</span>: 20
            <br />
            {"}"}
          </div>
        </div>
      </div>
    </Frame>
  );
}

function CollabWhiteboardPreview() {
  return (
    <Frame
      bg="#F9FAFB"
      style={{
        padding: 8,
        color: "#0F172A",
        position: "relative",
        backgroundImage: "radial-gradient(#D1D5DB 0.85px, transparent 0.85px)",
        backgroundSize: "10px 10px",
      }}
    >
      <div style={{ position: "absolute", left: 14, top: 18, width: 64, height: 50, background: "#FEF08A", border: "1px solid #EAB308", borderRadius: 6, padding: 5, fontSize: 6.2, fontWeight: 600 }}>
        Ide Fitur Baru
      </div>
      <div style={{ position: "absolute", right: 16, top: 28, width: 68, height: 42, background: "#DBEAFE", border: "1px solid #60A5FA", borderRadius: 6, padding: 5, fontSize: 6.2, fontWeight: 600 }}>
        Alur Checkout
      </div>
      <span style={{ position: "absolute", left: 66, top: 58, background: "#2563EB", color: "#FFFFFF", fontSize: 5.5, fontWeight: 700, padding: "1.5px 5px", borderRadius: 99 }}>
        Rina
      </span>
      <span style={{ position: "absolute", right: 48, top: 16, background: "#EF4444", color: "#FFFFFF", fontSize: 5.5, fontWeight: 700, padding: "1.5px 5px", borderRadius: 99 }}>
        Budi
      </span>
      <div style={{ position: "absolute", bottom: 7, left: "50%", transform: "translateX(-50%)", background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: 99, padding: "3px 10px", fontSize: 6, fontWeight: 600, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        Select · Note · Text
      </div>
    </Frame>
  );
}

function KnowledgeGraphPreview() {
  return (
    <Frame bg="#131316" style={{ padding: 8, color: "#E4E4E7", position: "relative" }}>
      <svg viewBox="0 0 220 110" style={{ width: "100%", height: "100%" }}>
        <line x1="58" y1="36" x2="118" y2="52" stroke="#3F3F46" strokeWidth="1.2" />
        <line x1="118" y1="52" x2="176" y2="30" stroke="#A78BFA" strokeWidth="1.4" />
        <line x1="118" y1="52" x2="160" y2="82" stroke="#3F3F46" strokeWidth="1.2" />
        <line x1="58" y1="36" x2="48" y2="84" stroke="#3F3F46" strokeWidth="1.2" />
        <circle cx="58" cy="36" r="5" fill="#71717A" />
        <circle cx="118" cy="52" r="8" fill="#A78BFA" />
        <circle cx="176" cy="30" r="5" fill="#DDD6FE" />
        <circle cx="160" cy="82" r="4.5" fill="#71717A" />
        <circle cx="48" cy="84" r="4.5" fill="#71717A" />
      </svg>
      <span style={{ position: "absolute", left: 8, top: 7, fontFamily: MONO, fontSize: 5.8, color: "#A78BFA", background: "#1E1E24", border: "1px solid #2B2B34", padding: "1.5px 5px", borderRadius: 4 }}>
        [[Arsitektur]]
      </span>
    </Frame>
  );
}

function PricingBentoPreview() {
  return (
    <Frame bg="#FFFFFF" style={{ padding: 8, color: "#18181B" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, height: "100%" }}>
        <div style={{ background: "#F8FAFC", border: "1px solid #E4E4E7", borderRadius: 8, padding: "7px 8px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 6.5, color: "#71717A" }}>Starter</div>
            <div style={{ fontSize: 12, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>Rp99k</div>
          </div>
          <span style={{ border: "1px solid #D4D4D8", textAlign: "center", fontSize: 6, fontWeight: 600, padding: "3px 0", borderRadius: 5 }}>Pilih</span>
        </div>
        <div style={{ background: "#FFFFFF", border: "1.5px solid #18181B", borderRadius: 8, padding: "7px 8px", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative" }}>
          <span style={{ position: "absolute", top: -6, right: 6, background: "#18181B", color: "#FFFFFF", fontSize: 5.2, fontWeight: 700, padding: "1px 5px", borderRadius: 99 }}>PRO</span>
          <div>
            <div style={{ fontSize: 6.5, fontWeight: 600 }}>Studio</div>
            <div style={{ fontSize: 12, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>Rp249k</div>
          </div>
          <span style={{ background: "#18181B", color: "#FFFFFF", textAlign: "center", fontSize: 6, fontWeight: 600, padding: "3px 0", borderRadius: 5 }}>Mulai</span>
        </div>
      </div>
    </Frame>
  );
}

function ChangelogFeedPreview() {
  return (
    <Frame bg="#FCFCFA" style={{ padding: "8px 9px", color: "#1C1917" }}>
      {[
        ["v3.2", "Batch Prototype", "NEW"],
        ["v3.1", "50 Preset Visual", "UPDATE"],
        ["v3.0", "Delta Merge Gate", "CORE"],
      ].map(([ver, title, tag], i) => (
        <div key={ver} style={{ display: "grid", gridTemplateColumns: "34px 1fr", gap: 6, marginBottom: i < 2 ? 7 : 0 }}>
          <span style={{ fontFamily: MONO, fontSize: 6, color: "#78716C", paddingTop: 2 }}>{ver}</span>
          <div style={{ borderLeft: "1.5px solid #E5E3DC", paddingLeft: 7 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ fontSize: 7.4, fontWeight: 600 }}>{title}</span>
              <span style={{ fontFamily: MONO, fontSize: 5, background: i === 0 ? "#CCFBF1" : "#F3F2EE", color: i === 0 ? "#0F766E" : "#57534E", padding: "1px 3.5px", borderRadius: 3, fontWeight: 700 }}>
                {tag}
              </span>
            </div>
            <div style={{ fontSize: 5.8, color: "#78716C", marginTop: 1 }}>Rilis stabil tersedia hari ini.</div>
          </div>
        </div>
      ))}
    </Frame>
  );
}

function MultimodalVoicePreview() {
  return (
    <Frame bg="#0B0D12" style={{ padding: 9, color: "#F1F5F9", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ position: "relative", width: 54, height: 54, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 4 }}>
        <i style={{ position: "absolute", inset: 0, borderRadius: 99, border: "1px solid rgba(56,189,248,0.28)", display: "block" }} />
        <i style={{ position: "absolute", inset: 8, borderRadius: 99, border: "1.5px solid rgba(56,189,248,0.55)", display: "block" }} />
        <i style={{ width: 20, height: 20, borderRadius: 99, background: "#38BDF8", display: "block" }} />
      </div>
      <div style={{ fontSize: 6.4, color: "#CBD5E1" }}>Mendengarkan…</div>
      <div style={{ background: "#151923", border: "1px solid #262E3F", borderRadius: 99, padding: "3px 10px", display: "flex", gap: 10, fontSize: 5.8, fontFamily: MONO }}>
        <span style={{ color: "#38BDF8" }}>MIC</span>
        <span style={{ color: "#94A3B8" }}>CAM</span>
        <span style={{ color: "#FB7185" }}>END</span>
      </div>
    </Frame>
  );
}

export function renderPack2PresetPreview(id: string): ReactNode | null {
  switch (id) {
    // Minimal & Spatial
    case "arc-browser":
      return <ArcBrowserPreview />;
    case "paper-glass":
      return <PaperGlassPreview />;
    // Editorial & Craft
    case "museum-gallery":
      return <MuseumGalleryPreview />;
    case "matcha-atelier":
      return <MatchaAtelierPreview />;
    // Data & Developer
    case "geo-command":
      return <GeoCommandPreview />;
    case "sql-workbench":
      return <SqlWorkbenchPreview />;
    // Konsumer & Brand
    case "kawaii-soft":
      return <KawaiiSoftPreview />;
    case "outdoor-trail":
      return <OutdoorTrailPreview />;
    // Gelap & Futuristik
    case "midnight-carbon":
      return <MidnightCarbonPreview />;
    // Taktil & Retro-Hype
    case "halftone-comic":
      return <HalftoneComicPreview />;
    case "blueprint-dark":
      return <BlueprintDarkPreview />;
    // Mobile & App UX
    case "ios-native-sheet":
      return <IosNativeSheetPreview />;
    case "material-expressive":
      return <MaterialExpressivePreview />;
    case "superapp-hub":
      return <SuperappHubPreview />;
    case "neobank-card":
      return <NeobankCardPreview />;
    case "travel-airy":
      return <TravelAiryPreview />;
    case "audio-stage":
      return <AudioStagePreview />;
    case "map-overlay-app":
      return <MapOverlayAppPreview />;
    case "social-stream":
      return <SocialStreamPreview />;
    case "ewallet-split":
      return <EwalletSplitPreview />;
    case "wellness-rings":
      return <WellnessRingsPreview />;
    // AI & Flagship Web
    case "agent-workbench":
      return <AgentWorkbenchPreview />;
    case "workflow-nodes":
      return <WorkflowNodesPreview />;
    case "mint-docs":
      return <MintDocsPreview />;
    case "spotlight-launch":
      return <SpotlightLaunchPreview />;
    case "playground-split":
      return <PlaygroundSplitPreview />;
    case "collab-whiteboard":
      return <CollabWhiteboardPreview />;
    case "knowledge-graph":
      return <KnowledgeGraphPreview />;
    case "pricing-bento":
      return <PricingBentoPreview />;
    case "changelog-feed":
      return <ChangelogFeedPreview />;
    case "multimodal-voice":
      return <MultimodalVoicePreview />;
    default:
      return null;
  }
}
