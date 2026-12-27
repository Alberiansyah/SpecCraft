"use client";

import type { ReactNode } from "react";
import { Frame, MONO, SERIF } from "./DesignPresetFrame";

// ── MINIMAL & SPATIAL (+5) ──────────────────────────────────────────────────

function LiquidGlassPreview() {
  return (
    <Frame
      bg="#EDF2FA"
      style={{
        padding: 9,
        color: "#0F172A",
        backgroundImage:
          "radial-gradient(circle at 18% 18%, rgba(147,197,253,0.45), transparent 55%), radial-gradient(circle at 86% 82%, rgba(196,181,253,0.38), transparent 52%)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "3px 7px",
          borderRadius: 99,
          background: "rgba(255,255,255,0.68)",
          border: "1px solid rgba(255,255,255,0.92)",
          boxShadow: "0 2px 10px rgba(15,23,42,0.06)",
        }}
      >
        <span style={{ fontSize: 7, fontWeight: 600 }}>GlassOS</span>
        <span style={{ fontSize: 6.2, color: "#475569" }}>Umum · Visual</span>
      </div>
      <div
        style={{
          marginTop: 9,
          borderRadius: 12,
          padding: "8px 9px",
          background: "rgba(255,255,255,0.72)",
          border: "1px solid rgba(255,255,255,0.95)",
          boxShadow: "0 6px 18px rgba(15,23,42,0.07), inset 0 1px 0 rgba(255,255,255,1)",
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.15 }}>
          Transparan, tetap jernih.
        </div>
        <div style={{ fontSize: 6.6, color: "#475569", marginTop: 2 }}>
          Specular rim 1px &amp; panel buram tipis.
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 7 }}>
          <span
            style={{
              background: "#0071E3",
              color: "#FFFFFF",
              fontSize: 7,
              fontWeight: 600,
              padding: "3px 9px",
              borderRadius: 99,
            }}
          >
            Aktifkan
          </span>
          <span
            style={{
              background: "rgba(255,255,255,0.65)",
              border: "1px solid rgba(15,23,42,0.1)",
              color: "#0F172A",
              fontSize: 6.8,
              padding: "2.5px 7px",
              borderRadius: 99,
            }}
          >
            Detail
          </span>
        </div>
      </div>
    </Frame>
  );
}

function SpatialCanvasPreview() {
  return (
    <Frame
      bg="#DDE4EE"
      style={{
        padding: 8,
        color: "#0F172A",
        backgroundImage:
          "radial-gradient(circle at 50% 0%, rgba(255,255,255,0.65), transparent 60%)",
      }}
    >
      <div style={{ position: "relative", height: 78, marginTop: 2 }}>
        <div
          style={{
            position: "absolute",
            inset: "4px 12px 12px 12px",
            borderRadius: 12,
            background: "rgba(248,250,252,0.52)",
            border: "1px solid rgba(255,255,255,0.7)",
          }}
        />
        <div
          style={{
            position: "relative",
            height: 66,
            borderRadius: 12,
            background: "rgba(248,250,252,0.88)",
            border: "1px solid rgba(255,255,255,0.96)",
            boxShadow: "0 10px 24px rgba(30,41,59,0.12)",
            padding: "7px 9px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 7.5, fontWeight: 600 }}>Spatial Deck</span>
            <span style={{ width: 6, height: 6, borderRadius: 99, background: "#2563EB", display: "block" }} />
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {["Canvas", "Notes", "Live"].map((t, i) => (
              <span
                key={t}
                style={{
                  flex: 1,
                  textAlign: "center",
                  fontSize: 6.4,
                  fontWeight: 600,
                  padding: "4px 0",
                  borderRadius: 7,
                  background: i === 0 ? "#2563EB" : "#E8EEF5",
                  color: i === 0 ? "#FFFFFF" : "#334155",
                }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div
        style={{
          margin: "0 auto",
          width: 112,
          height: 16,
          borderRadius: 99,
          background: "rgba(255,255,255,0.78)",
          border: "1px solid rgba(255,255,255,0.95)",
          boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
        }}
      >
        <i style={{ width: 6, height: 6, borderRadius: 99, background: "#2563EB", display: "block" }} />
        <i style={{ width: 6, height: 6, borderRadius: 99, background: "#94A3B8", display: "block" }} />
        <i style={{ width: 6, height: 6, borderRadius: 99, background: "#94A3B8", display: "block" }} />
        <i style={{ width: 6, height: 6, borderRadius: 99, background: "#94A3B8", display: "block" }} />
      </div>
    </Frame>
  );
}

function AiCanvasPreview() {
  return (
    <Frame bg="#FAFAFA" style={{ padding: "9px 10px", color: "#18181B" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        <span style={{ width: 6, height: 6, borderRadius: 99, background: "#18181B", display: "block" }} />
        <span style={{ fontSize: 7.2, fontWeight: 600 }}>Assistant</span>
        <span
          style={{
            marginLeft: "auto",
            fontFamily: MONO,
            fontSize: 6,
            color: "#52525B",
            background: "#F4F4F5",
            border: "1px solid #E4E4E7",
            padding: "1.5px 4px",
            borderRadius: 4,
          }}
        >
          streaming
        </span>
      </div>
      <div style={{ marginTop: 9, fontSize: 8.2, lineHeight: 1.45, color: "#27272A" }}>
        Ringkasan riset selesai dengan{" "}
        <span
          style={{
            fontFamily: MONO,
            fontSize: 6.2,
            background: "#F4F4F5",
            border: "1px solid #E4E4E7",
            padding: "0.5px 3px",
            borderRadius: 3,
          }}
        >
          1
        </span>{" "}
        sumber utama &amp;{" "}
        <span
          style={{
            fontFamily: MONO,
            fontSize: 6.2,
            background: "#F4F4F5",
            border: "1px solid #E4E4E7",
            padding: "0.5px 3px",
            borderRadius: 3,
          }}
        >
          2
        </span>{" "}
        keputusan produk.
      </div>
      <div
        style={{
          marginTop: 18,
          background: "#FFFFFF",
          border: "1px solid #E4E4E7",
          borderRadius: 12,
          padding: "5px 6px 5px 9px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 1px 4px rgba(0,0,0,0.03)",
        }}
      >
        <span style={{ fontSize: 7, color: "#71717A" }}>Tulis instruksi atau @file…</span>
        <span
          style={{
            width: 17,
            height: 17,
            borderRadius: 99,
            background: "#18181B",
            color: "#FFFFFF",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 8.5,
            fontWeight: 700,
          }}
        >
          ↑
        </span>
      </div>
    </Frame>
  );
}

function SoftPorcelainPreview() {
  return (
    <Frame bg="#F9F8F6" style={{ padding: 9, color: "#1C1917" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 8, fontWeight: 700, letterSpacing: "-0.02em" }}>Calenda</span>
        <span
          style={{
            fontSize: 6.2,
            background: "#EFECE6",
            padding: "2px 6px",
            borderRadius: 99,
            color: "#57534E",
          }}
        >
          30 min · Zoom
        </span>
      </div>
      <div
        style={{
          marginTop: 7,
          background: "#FFFFFF",
          border: "1px solid #EAE6DF",
          borderRadius: 9,
          padding: "7px 8px",
        }}
      >
        <div style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: "-0.015em" }}>Pilih jadwal sesi</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 4, marginTop: 6 }}>
          {["09:00", "10:30", "14:00"].map((slot, i) => (
            <span
              key={slot}
              style={{
                textAlign: "center",
                fontFamily: MONO,
                fontSize: 6.5,
                padding: "3.5px 0",
                borderRadius: 5,
                border: `1px solid ${i === 1 ? "#3730A3" : "#EAE6DF"}`,
                background: i === 1 ? "#3730A3" : "#F9F8F6",
                color: i === 1 ? "#FFFFFF" : "#44403C",
                fontWeight: i === 1 ? 600 : 500,
              }}
            >
              {slot}
            </span>
          ))}
        </div>
        <div style={{ fontSize: 6.4, color: "#78716C", marginTop: 6 }}>Konfirmasi instan · Asia/Jakarta</div>
      </div>
    </Frame>
  );
}

function MonoSwissAirPreview() {
  return (
    <Frame bg="#FFFFFF" style={{ padding: "9px 10px", color: "#000000" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontSize: 6.2 }}>
        <span>NO. 05</span>
        <span style={{ border: "1px solid #000000", borderRadius: 99, padding: "1px 5px" }}>EDITION</span>
      </div>
      <div style={{ borderTop: "1px dotted #000000", margin: "5px 0 7px", opacity: 0.45 }} />
      <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 0.96 }}>
        Form follows
        <br />
        silence.
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
        <span style={{ fontSize: 6.5, color: "#525252" }}>Murni hitam-putih</span>
        <span
          style={{
            background: "#000000",
            color: "#FFFFFF",
            fontSize: 6.8,
            fontWeight: 600,
            padding: "3.5px 9px",
            borderRadius: 99,
          }}
        >
          Explore →
        </span>
      </div>
    </Frame>
  );
}

// ── EDITORIAL & CRAFT (+3) ──────────────────────────────────────────────────

function JapandiZenPreview() {
  return (
    <Frame bg="#F5F1E8" style={{ padding: "11px 12px", color: "#2C2925" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 6.5, letterSpacing: "0.18em", textTransform: "uppercase", color: "#787066" }}>
          Kura Living
        </span>
        <i style={{ width: 6, height: 6, borderRadius: 99, background: "#8C4A32", display: "block" }} />
      </div>
      <div style={{ fontFamily: SERIF, fontSize: 14.5, fontWeight: 400, lineHeight: 1.15, marginTop: 13 }}>
        Hening &amp; proporsional.
      </div>
      <div style={{ height: 1, background: "#DDD5C7", margin: "9px 0 7px" }} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 6.6, color: "#6E655B" }}>Kertas washi · tinta sumi</span>
        <span style={{ fontSize: 6.8, color: "#8C4A32", fontWeight: 600, letterSpacing: "0.06em" }}>
          LIHAT →
        </span>
      </div>
    </Frame>
  );
}

function LuxuryMaisonPreview() {
  return (
    <Frame bg="#FAF7F2" style={{ padding: "9px 11px", color: "#2B211B" }}>
      <div
        style={{
          textAlign: "center",
          fontSize: 6.5,
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          color: "#9A7B4F",
          fontWeight: 600,
        }}
      >
        Atelier Noir
      </div>
      <div style={{ height: 1, background: "#E5DAC8", margin: "5px auto 9px", width: "78%" }} />
      <div
        style={{
          textAlign: "center",
          fontFamily: SERIF,
          fontSize: 15,
          fontWeight: 500,
          lineHeight: 1.12,
          letterSpacing: "-0.01em",
        }}
      >
        Koleksi Musim Gugur
      </div>
      <div style={{ textAlign: "center", fontSize: 6.5, color: "#766558", marginTop: 4, letterSpacing: "0.08em", textTransform: "uppercase" }}>
        Ivory · Espresso · Brass
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 9 }}>
        <span
          style={{
            border: "1px solid #9A7B4F",
            color: "#2B211B",
            fontSize: 6.5,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            padding: "3px 10px",
            borderRadius: 2,
          }}
        >
          Private View
        </span>
      </div>
    </Frame>
  );
}

function TerracottaCraftPreview() {
  return (
    <Frame bg="#F7EFE6" style={{ padding: "9px 10px", color: "#2D3A3A" }}>
      <div style={{ display: "flex", gap: 9, alignItems: "center", height: "100%" }}>
        <div
          style={{
            width: 58,
            height: 92,
            borderRadius: "29px 29px 4px 4px",
            background: "#C85A32",
            border: "1px solid #A84420",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-end",
            paddingBottom: 9,
            color: "#F7EFE6",
          }}
        >
          <span style={{ fontFamily: SERIF, fontSize: 12, fontStyle: "italic" }}>Sol</span>
          <span style={{ fontFamily: MONO, fontSize: 5.5, opacity: 0.85, letterSpacing: "0.08em" }}>EST. 26</span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 6, letterSpacing: "0.14em", textTransform: "uppercase", color: "#8C543A" }}>
            Villa &amp; Stay
          </div>
          <div style={{ fontFamily: SERIF, fontSize: 13.5, fontWeight: 500, lineHeight: 1.1, marginTop: 3 }}>
            Pagi hangat di tepi tebing.
          </div>
          <div style={{ fontSize: 6.5, color: "#526060", marginTop: 4 }}>
            Kartu arch &amp; terakota.
          </div>
          <span
            style={{
              display: "inline-block",
              marginTop: 7,
              background: "#2D3A3A",
              color: "#F7EFE6",
              fontSize: 6.8,
              fontWeight: 600,
              padding: "3px 8px",
              borderRadius: 99,
            }}
          >
            Reservasi
          </span>
        </div>
      </div>
    </Frame>
  );
}

// ── DATA & DEVELOPER (+5) ───────────────────────────────────────────────────

function StripeFintechPreview() {
  return (
    <Frame bg="#F6F9FC" style={{ padding: "8px 10px", color: "#0A2540" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 7.5, fontWeight: 700, letterSpacing: "-0.02em" }}>Treasury</span>
        <span
          style={{
            background: "#635BFF",
            color: "#FFFFFF",
            fontSize: 6.2,
            fontWeight: 600,
            padding: "2px 6px",
            borderRadius: 4,
          }}
        >
          Transfer
        </span>
      </div>
      <div
        style={{
          marginTop: 7,
          background: "#FFFFFF",
          border: "1px solid #E3E8EE",
          borderRadius: 7,
          padding: "7px 8px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontSize: 6.2, color: "#697386" }}>Volume bersih</span>
          <span style={{ fontFamily: MONO, fontSize: 6.2, color: "#059669", fontWeight: 600 }}>+14.2%</span>
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          $128,450
        </div>
        <svg viewBox="0 0 180 28" style={{ width: "100%", height: 22, marginTop: 4 }} preserveAspectRatio="none">
          <polyline
            fill="none"
            stroke="#635BFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points="0,24 28,20 56,22 86,12 118,15 148,7 180,4"
          />
          <circle cx="180" cy="4" r="3" fill="#635BFF" />
        </svg>
      </div>
    </Frame>
  );
}

function BiTelemetryPreview() {
  return (
    <Frame bg="#F8FAFC" style={{ padding: "8px 9px", color: "#0F172A" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span style={{ fontSize: 7.2, fontWeight: 700 }}>API Health</span>
        <span
          style={{
            marginLeft: "auto",
            fontFamily: MONO,
            fontSize: 5.8,
            background: "#DCFCE7",
            color: "#166534",
            padding: "1.5px 4.5px",
            borderRadius: 99,
            fontWeight: 700,
          }}
        >
          99.98% SLA
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, marginTop: 6 }}>
        <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 5, padding: "4px 6px" }}>
          <div style={{ fontSize: 5.8, color: "#64748B", fontFamily: MONO }}>p95 LATENCY</div>
          <div style={{ fontSize: 11, fontWeight: 700, fontFamily: MONO, color: "#0284C7" }}>42ms</div>
        </div>
        <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 5, padding: "4px 6px" }}>
          <div style={{ fontSize: 5.8, color: "#64748B", fontFamily: MONO }}>REQ / MIN</div>
          <div style={{ fontSize: 11, fontWeight: 700, fontFamily: MONO }}>18.4k</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 2, marginTop: 7 }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <i
            key={i}
            style={{
              flex: 1,
              height: 16,
              borderRadius: 1.5,
              background: i === 14 ? "#F59E0B" : i > 20 ? "#0284C7" : "#22C55E",
              opacity: i % 3 === 0 ? 0.72 : 0.95,
              display: "block",
            }}
          />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 5.5, color: "#64748B", marginTop: 3 }}>
        <span>24h lalu</span>
        <span>uptime matrix</span>
        <span>kini</span>
      </div>
    </Frame>
  );
}

function ClinicalPrecisionPreview() {
  return (
    <Frame bg="#F4F9F9" style={{ padding: "8px 10px", color: "#0F4C5C" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: 3,
              background: "#0D9488",
              color: "#FFFFFF",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 8,
              fontWeight: 700,
            }}
          >
            +
          </span>
          <span style={{ fontSize: 7.5, fontWeight: 700 }}>Klinik Pulse</span>
        </div>
        <span style={{ fontFamily: MONO, fontSize: 6, color: "#0D9488", fontWeight: 600 }}>STABIL</span>
      </div>
      <div
        style={{
          marginTop: 7,
          background: "#FFFFFF",
          border: "1px solid #D5E4E4",
          borderRadius: 8,
          padding: "7px 8px",
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
          <div>
            <div style={{ fontSize: 6, color: "#5C7C82" }}>Detak Jantung</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
              72 <span style={{ fontSize: 6.5, fontWeight: 500, color: "#5C7C82" }}>bpm</span>
            </div>
          </div>
          <div style={{ borderLeft: "1px solid #E3EFEF", paddingLeft: 6 }}>
            <div style={{ fontSize: 6, color: "#5C7C82" }}>SpO2</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, fontVariantNumeric: "tabular-nums", color: "#0D9488" }}>
              99%
            </div>
          </div>
        </div>
        <div style={{ height: 4, background: "#E6F2F2", borderRadius: 99, marginTop: 8, overflow: "hidden" }}>
          <div style={{ width: "86%", height: "100%", background: "#0D9488", borderRadius: 99 }} />
        </div>
      </div>
    </Frame>
  );
}

function IndustrialSpecPreview() {
  return (
    <Frame bg="#ECECE8" style={{ padding: 8, color: "#1A1A1A", fontFamily: MONO }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", border: "1px solid #CFCFC9", height: "100%" }}>
        <div
          style={{
            borderRight: "1px solid #CFCFC9",
            padding: 7,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: 6, letterSpacing: "0.08em", color: "#575752" }}>UNIT / R-04</span>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 99,
              border: "1.5px solid #1A1A1A",
              margin: "0 auto",
              position: "relative",
              background: "#F5F5F2",
            }}
          >
            <i
              style={{
                position: "absolute",
                width: 2,
                height: 15,
                background: "#E85D04",
                left: "50%",
                top: 6,
                transformOrigin: "bottom center",
                transform: "translateX(-50%) rotate(35deg)",
                display: "block",
              }}
            />
          </div>
          <span style={{ fontSize: 6, textAlign: "center" }}>GAIN 68%</span>
        </div>
        <div style={{ padding: 7, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 6 }}>TEMP</span>
            <i style={{ width: 6, height: 6, borderRadius: 99, background: "#E85D04", display: "block" }} />
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.04em" }}>24.5°</div>
          <div style={{ display: "flex", gap: 3 }}>
            <span style={{ flex: 1, height: 10, background: "#1A1A1A", borderRadius: 2 }} />
            <span style={{ flex: 1, height: 10, background: "#E85D04", borderRadius: 2 }} />
            <span style={{ flex: 1, height: 10, background: "#CFCFC9", borderRadius: 2 }} />
          </div>
        </div>
      </div>
    </Frame>
  );
}

function KanbanStudioPreview() {
  return (
    <Frame bg="#FBFBFC" style={{ padding: "7px 8px", color: "#111827" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 7.2, fontWeight: 700 }}>Sprint 12</span>
        <span
          style={{
            fontFamily: MONO,
            fontSize: 5.8,
            color: "#4B5563",
            background: "#FFFFFF",
            border: "1px solid #E5E7EB",
            padding: "1px 4px",
            borderRadius: 3,
          }}
        >
          ⌘K Cari
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 }}>
        {[
          {
            col: "PROSES",
            dot: "#4F46E5",
            items: [
              ["ENG-41", "Webhook retry"],
              ["ENG-44", "Audit filter"],
            ],
          },
          {
            col: "REVIEW",
            dot: "#16A34A",
            items: [["ENG-38", "Token refresh"]],
          },
        ].map((g) => (
          <div key={g.col} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 3, fontFamily: MONO, fontSize: 5.6, color: "#6B7280" }}>
              <i style={{ width: 5, height: 5, borderRadius: 99, background: g.dot, display: "block" }} />
              <span>{g.col}</span>
            </div>
            {g.items.map(([id, title]) => (
              <div
                key={id}
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #E5E7EB",
                  borderRadius: 5,
                  padding: "4.5px 6px",
                }}
              >
                <div style={{ fontFamily: MONO, fontSize: 5.4, color: "#6B7280" }}>{id}</div>
                <div style={{ fontSize: 6.8, fontWeight: 600, marginTop: 1 }}>{title}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Frame>
  );
}

// ── KONSUMER & BRAND (+5) ───────────────────────────────────────────────────

function DopaminePopPreview() {
  return (
    <Frame bg="#FFF7FA" style={{ padding: 8, color: "#1A1026" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span
          style={{
            background: "#6C2BD9",
            color: "#FFFFFF",
            fontSize: 6.2,
            fontWeight: 800,
            padding: "2px 6px",
            borderRadius: 99,
            transform: "rotate(-2deg)",
          }}
        >
          TRENDING
        </span>
        <span
          style={{
            background: "#FF2E7E",
            color: "#FFFFFF",
            fontSize: 6,
            fontWeight: 800,
            padding: "2px 5px",
            borderRadius: 99,
          }}
        >
          #01
        </span>
      </div>
      <div
        style={{
          fontSize: 16,
          fontWeight: 900,
          letterSpacing: "-0.04em",
          lineHeight: 0.96,
          marginTop: 8,
          color: "#1A1026",
        }}
      >
        Drop baru,
        <br />
        <span style={{ color: "#FF2E7E" }}>langsung gas.</span>
      </div>
      <div style={{ display: "flex", gap: 5, marginTop: 10 }}>
        <span
          style={{
            background: "#FF2E7E",
            color: "#FFFFFF",
            fontSize: 7.2,
            fontWeight: 800,
            padding: "4px 11px",
            borderRadius: 99,
          }}
        >
          Ikutan
        </span>
        <span
          style={{
            background: "#FFFFFF",
            border: "1.5px solid #6C2BD9",
            color: "#6C2BD9",
            fontSize: 7,
            fontWeight: 700,
            padding: "3.5px 9px",
            borderRadius: 99,
          }}
        >
          Simpan
        </span>
      </div>
    </Frame>
  );
}

function GamifiedQuestPreview() {
  return (
    <Frame bg="#F7FBFF" style={{ padding: 9, color: "#1E293B" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span
          style={{
            background: "#FFF3DC",
            color: "#B45309",
            border: "1px solid #FDE68A",
            fontSize: 6.4,
            fontWeight: 800,
            padding: "2px 6px",
            borderRadius: 99,
          }}
        >
          STREAK 14H
        </span>
        <span style={{ fontFamily: MONO, fontSize: 6.5, fontWeight: 700, color: "#FF9600" }}>+120 XP</span>
      </div>
      <div style={{ height: 8, background: "#E2E8F0", borderRadius: 99, marginTop: 7, overflow: "hidden" }}>
        <div style={{ width: "74%", height: "100%", background: "#58CC02", borderRadius: 99 }} />
      </div>
      <div
        style={{
          marginTop: 9,
          background: "#FFFFFF",
          border: "1.5px solid #CBD5E1",
          borderBottom: "4px solid #CBD5E1",
          borderRadius: 10,
          padding: "6px 8px",
        }}
      >
        <div style={{ fontSize: 8.5, fontWeight: 800 }}>Misi Harian · Level 7</div>
        <div
          style={{
            marginTop: 6,
            background: "#58CC02",
            borderBottom: "3px solid #46A302",
            color: "#FFFFFF",
            fontSize: 7.5,
            fontWeight: 800,
            textAlign: "center",
            padding: "4px 0",
            borderRadius: 8,
            letterSpacing: "0.03em",
          }}
        >
          LANJUTKAN
        </div>
      </div>
    </Frame>
  );
}

function PastelAuraPreview() {
  return (
    <Frame
      bg="#FBF8FF"
      style={{
        padding: 9,
        color: "#2D2235",
        backgroundImage:
          "radial-gradient(circle at 12% 15%, rgba(233,216,253,0.85), transparent 55%), radial-gradient(circle at 92% 85%, rgba(255,143,163,0.42), transparent 55%)",
      }}
    >
      <div
        style={{
          background: "rgba(255,255,255,0.92)",
          border: "1px solid #EDE9FE",
          borderRadius: 13,
          height: "100%",
          padding: "9px 10px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 6.5, fontWeight: 700, color: "#7C3AED", letterSpacing: "0.06em" }}>
            Jurnal Pagi
          </span>
          <span
            style={{
              background: "#FFE4EA",
              color: "#9D174D",
              fontSize: 6,
              fontWeight: 600,
              padding: "1.5px 6px",
              borderRadius: 99,
            }}
          >
            Tenang
          </span>
        </div>
        <div>
          <div style={{ fontFamily: SERIF, fontSize: 13.5, fontWeight: 500, lineHeight: 1.15 }}>
            Tarik napas, mulai pelan.
          </div>
          <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
            <span style={{ flex: 1, height: 6, borderRadius: 99, background: "#E9D8FD" }} />
            <span style={{ flex: 0.7, height: 6, borderRadius: 99, background: "#FFD6E0" }} />
          </div>
        </div>
      </div>
    </Frame>
  );
}

function CommerceEditorialPreview() {
  return (
    <Frame bg="#FFFFFF" style={{ padding: 8, color: "#111111" }}>
      <div style={{ display: "grid", gridTemplateColumns: "0.92fr 1.08fr", gap: 8, height: "100%" }}>
        <div
          style={{
            background: "#F4F3EF",
            borderRadius: 4,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div style={{ width: 28, height: 48, background: "#D6D3CB", borderRadius: "6px 6px 2px 2px" }} />
          <span style={{ position: "absolute", top: 5, left: 5, fontFamily: MONO, fontSize: 5.5, color: "#525252" }}>
            NEW
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "2px 0" }}>
          <div>
            <div style={{ fontSize: 8.5, fontWeight: 600, lineHeight: 1.15 }}>Canvas Tote 02</div>
            <div style={{ fontFamily: MONO, fontSize: 8, fontWeight: 600, marginTop: 2 }}>Rp389.000</div>
            <div style={{ display: "flex", gap: 3, marginTop: 7 }}>
              {["S", "M", "L"].map((sz, i) => (
                <span
                  key={sz}
                  style={{
                    width: 17,
                    height: 15,
                    fontSize: 6.2,
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px solid #111111",
                    background: i === 1 ? "#111111" : "#FFFFFF",
                    color: i === 1 ? "#FFFFFF" : "#111111",
                  }}
                >
                  {sz}
                </span>
              ))}
            </div>
          </div>
          <span
            style={{
              background: "#111111",
              color: "#FFFFFF",
              fontSize: 6.6,
              fontWeight: 600,
              textAlign: "center",
              padding: "4.5px 0",
              letterSpacing: "0.06em",
            }}
          >
            + KERANJANG
          </span>
        </div>
      </div>
    </Frame>
  );
}

function BentoCreatorPreview() {
  return (
    <Frame bg="#F4F4F0" style={{ padding: 7, color: "#18181B" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gridTemplateRows: "1fr 1fr", gap: 5, height: "100%" }}>
        <div
          style={{
            gridRow: "1 / 3",
            background: "#FFFFFF",
            borderRadius: 11,
            padding: "8px 9px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <span
              style={{
                width: 20,
                height: 20,
                borderRadius: 99,
                background: "#18181B",
                color: "#FFFFFF",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 8.5,
                fontWeight: 700,
              }}
            >
              A
            </span>
            <div style={{ fontSize: 10.5, fontWeight: 700, marginTop: 6, letterSpacing: "-0.02em" }}>Ardi Desain</div>
            <div style={{ fontSize: 6.4, color: "#71717A" }}>Product &amp; UI Systems</div>
          </div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              background: "#DCFCE7",
              color: "#15803D",
              fontSize: 6,
              fontWeight: 700,
              padding: "2px 6px",
              borderRadius: 99,
              width: "fit-content",
            }}
          >
            <i style={{ width: 5, height: 5, borderRadius: 99, background: "#16A34A", display: "block" }} />
            Open work
          </span>
        </div>
        <div style={{ background: "#18181B", color: "#FFFFFF", borderRadius: 11, padding: "7px 8px" }}>
          <div style={{ fontSize: 5.8, color: "#A1A1AA" }}>Followers</div>
          <div style={{ fontSize: 12, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>28.4K</div>
        </div>
        <div
          style={{
            background: "#16A34A",
            color: "#FFFFFF",
            borderRadius: 11,
            padding: "7px 8px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div style={{ fontSize: 6, opacity: 0.9 }}>Case Study</div>
          <div style={{ fontSize: 9.5, fontWeight: 700 }}>12 Karya →</div>
        </div>
      </div>
    </Frame>
  );
}

// ── GELAP & FUTURISTIK (+6) ─────────────────────────────────────────────────

function RaycastDarkPreview() {
  return (
    <Frame bg="#111113" style={{ padding: 9, color: "#F4F4F5" }}>
      <div
        style={{
          background: "#1C1C21",
          border: "1px solid rgba(255,255,255,0.10)",
          borderTopColor: "rgba(255,255,255,0.22)",
          borderRadius: 9,
          padding: "7px 8px",
          height: "100%",
          boxShadow: "0 10px 24px rgba(0,0,0,0.45)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 5, borderBottom: "1px solid #2A2A32", paddingBottom: 5 }}>
          <i style={{ width: 6, height: 6, borderRadius: 2, background: "#FF6363", display: "block" }} />
          <span style={{ fontSize: 7.2, color: "#A1A1AA" }}>Cari perintah…</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 5.8, background: "#2A2A32", padding: "1px 4px", borderRadius: 3 }}>
            ⌘K
          </span>
        </div>
        {[
          ["Deploy Produksi", "↵", true],
          ["Buka Log API", "⌘L", false],
          ["Salin Token", "⌘C", false],
        ].map(([label, key, active]) => (
          <div
            key={label as string}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "3.5px 5px",
              borderRadius: 5,
              marginTop: 3,
              background: active ? "rgba(255,99,99,0.16)" : "transparent",
              color: active ? "#FFFFFF" : "#A1A1AA",
              fontSize: 6.8,
            }}
          >
            <span>{label as string}</span>
            <span style={{ fontFamily: MONO, fontSize: 5.6, color: active ? "#FF6363" : "#71717A" }}>{key as string}</span>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function AuroraDarkPreview() {
  return (
    <Frame
      bg="#09090B"
      style={{
        padding: "10px 11px",
        color: "#FAFAFA",
        backgroundImage:
          "radial-gradient(ellipse 85% 58% at 50% -10%, rgba(139,92,246,0.42), transparent 68%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 7, fontWeight: 600, letterSpacing: "-0.01em" }}>Vortex AI</span>
        <span
          style={{
            fontFamily: MONO,
            fontSize: 5.6,
            color: "#DDD6FE",
            border: "1px solid rgba(139,92,246,0.45)",
            background: "rgba(139,92,246,0.14)",
            padding: "1px 5px",
            borderRadius: 99,
          }}
        >
          v2.4
        </span>
      </div>
      <div style={{ fontSize: 13.5, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.08, marginTop: 12 }}>
        Bangun lebih cepat,
        <br />
        <span style={{ color: "#C4B5FD" }}>skala global.</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 11 }}>
        <span style={{ background: "#8B5CF6", color: "#FFFFFF", fontSize: 6.8, fontWeight: 600, padding: "3.5px 9px", borderRadius: 6 }}>
          Mulai Deploy
        </span>
        <span
          style={{
            border: "1px solid rgba(255,255,255,0.14)",
            background: "#18181B",
            color: "#E4E4E7",
            fontSize: 6.8,
            padding: "3.5px 8px",
            borderRadius: 6,
          }}
        >
          Docs
        </span>
      </div>
    </Frame>
  );
}

function OledPitchPreview() {
  return (
    <Frame bg="#000000" style={{ padding: 9, color: "#FFFFFF" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: MONO, fontSize: 6.2, color: "#A3A3A3" }}>PACE / LIVE</span>
        <span style={{ background: "#D9F99D", color: "#000000", fontSize: 5.8, fontWeight: 800, padding: "1.5px 5px", borderRadius: 99 }}>
          ACTIVE
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 5, marginTop: 9 }}>
        <div style={{ background: "#141414", border: "1px solid #262626", borderRadius: 8, padding: "7px 8px" }}>
          <div style={{ fontSize: 6, color: "#A3A3A3" }}>Jarak Tempuh</div>
          <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", color: "#D9F99D" }}>
            12.4
            <span style={{ fontSize: 7, color: "#FFFFFF", marginLeft: 2 }}>km</span>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 5.8, color: "#A3A3A3", marginTop: 2 }}>04:32 /km</div>
        </div>
        <div style={{ background: "#141414", border: "1px solid #262626", borderRadius: 8, padding: "7px 8px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ fontSize: 6, color: "#A3A3A3" }}>Kalori</div>
          <div style={{ fontSize: 13, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>640</div>
        </div>
      </div>
      <div style={{ height: 4, background: "#1F1F1F", borderRadius: 99, marginTop: 9, overflow: "hidden" }}>
        <div style={{ width: "82%", height: "100%", background: "#D9F99D" }} />
      </div>
    </Frame>
  );
}

function CyberHudPreview() {
  return (
    <Frame
      bg="#070B14"
      style={{
        padding: 9,
        color: "#E2E8F0",
        fontFamily: MONO,
        backgroundImage:
          "linear-gradient(rgba(0,240,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.08) 1px, transparent 1px)",
        backgroundSize: "12px 12px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 6 }}>
        <span style={{ color: "#00F0FF", fontWeight: 700 }}>{"// SYS.SEC_09"}</span>
        <span style={{ color: "#FF2E88", fontWeight: 700 }}>ALERT: 01</span>
      </div>
      <div
        style={{
          marginTop: 7,
          background: "rgba(15,23,42,0.92)",
          border: "1px solid rgba(0,240,255,0.45)",
          padding: "7px 8px",
          position: "relative",
        }}
      >
        <i style={{ position: "absolute", top: -1, left: -1, width: 6, height: 6, borderTop: "2px solid #00F0FF", borderLeft: "2px solid #00F0FF" }} />
        <i style={{ position: "absolute", bottom: -1, right: -1, width: 6, height: 6, borderBottom: "2px solid #00F0FF", borderRight: "2px solid #00F0FF" }} />
        <div style={{ fontSize: 6, color: "#94A3B8" }}>NODE INTEGRITY</div>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#00F0FF", marginTop: 1 }}>99.4%</div>
        <div style={{ display: "flex", gap: 3, marginTop: 6 }}>
          {[80, 55, 92, 70, 96, 62, 88].map((h, i) => (
            <i key={i} style={{ flex: 1, height: 14, background: "#1E293B", position: "relative", display: "block" }}>
              <i
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: `${h}%`,
                  background: i === 5 ? "#FF2E88" : "#00F0FF",
                  display: "block",
                }}
              />
            </i>
          ))}
        </div>
      </div>
    </Frame>
  );
}

function EmeraldVaultPreview() {
  return (
    <Frame bg="#090D0B" style={{ padding: "8px 10px", color: "#ECFDF5" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontSize: 6 }}>
        <span style={{ color: "#6EE7B7" }}>VAULT / IDX</span>
        <span style={{ color: "#10B981", fontWeight: 700 }}>+4.82%</span>
      </div>
      <div
        style={{
          marginTop: 6,
          background: "#121A16",
          border: "1px solid #1E2C25",
          borderRadius: 7,
          padding: "7px 8px",
        }}
      >
        <div style={{ fontSize: 6, color: "#86A698" }}>Total Aset</div>
        <div style={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
          Rp248,5jt
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 22, marginTop: 5 }}>
          {[32, 48, 42, 66, 58, 76, 92, 85].map((h, i) => (
            <i
              key={i}
              style={{
                flex: 1,
                height: `${h}%`,
                borderRadius: 1.5,
                background: i === 2 ? "#EF4444" : "#10B981",
                opacity: i === 6 ? 1 : 0.72,
                display: "block",
              }}
            />
          ))}
        </div>
      </div>
    </Frame>
  );
}

function AmberStudioPreview() {
  return (
    <Frame bg="#12100E" style={{ padding: "9px 10px", color: "#F5EFE6" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 7.2, fontWeight: 600 }}>Reel Studio</span>
        <span style={{ fontFamily: MONO, fontSize: 6.2, color: "#F59E0B" }}>01:42:08</span>
      </div>
      <div
        style={{
          marginTop: 8,
          background: "#1E1A16",
          border: "1px solid #302922",
          borderRadius: 7,
          padding: "8px 7px",
          display: "flex",
          alignItems: "center",
          gap: 2.5,
          height: 44,
        }}
      >
        {[24, 52, 78, 36, 92, 66, 44, 88, 70, 30, 62, 95, 58, 40, 74, 48, 82, 34].map((h, i) => (
          <i
            key={i}
            style={{
              flex: 1,
              height: `${h}%`,
              borderRadius: 1.5,
              background: i < 11 ? "#F59E0B" : "#4A3F33",
              display: "block",
            }}
          />
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
        <span style={{ fontFamily: MONO, fontSize: 6, color: "#A89B8B" }}>CH-01 · 48kHz</span>
        <span
          style={{
            background: "#F59E0B",
            color: "#12100E",
            fontSize: 6.5,
            fontWeight: 700,
            padding: "2.5px 8px",
            borderRadius: 4,
          }}
        >
          EXPORT
        </span>
      </div>
    </Frame>
  );
}

// ── TAKTIL & RETRO-HYPE (+8) ────────────────────────────────────────────────

function TeenageSynthPreview() {
  return (
    <Frame bg="#E6E6E2" style={{ padding: 8, color: "#141414", fontFamily: MONO }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 6.2 }}>
        <span style={{ fontWeight: 700 }}>OP-LAB 01</span>
        <span style={{ color: "#FF4F00", fontWeight: 700 }}>● REC</span>
      </div>
      <div
        style={{
          marginTop: 6,
          background: "#D8D8D2",
          border: "1px solid #B8B8B0",
          borderRadius: 5,
          padding: 7,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 6,
        }}
      >
        <div style={{ display: "flex", gap: 6 }}>
          {["#FF4F00", "#141414"].map((c, idx) => (
            <div
              key={c}
              style={{
                width: 28,
                height: 28,
                borderRadius: 99,
                background: c,
                position: "relative",
                border: "1.5px solid #141414",
              }}
            >
              <i
                style={{
                  position: "absolute",
                  width: 2.5,
                  height: 8,
                  background: "#FFFFFF",
                  top: 3,
                  left: "50%",
                  transform: `translateX(-50%) rotate(${idx === 0 ? -28 : 42}deg)`,
                  transformOrigin: "bottom center",
                  display: "block",
                }}
              />
            </div>
          ))}
        </div>
        <div style={{ flex: 1, background: "#141414", color: "#E6E6E2", padding: "5px 6px", borderRadius: 3 }}>
          <div style={{ fontSize: 5.5, color: "#FF4F00" }}>BPM</div>
          <div style={{ fontSize: 12, fontWeight: 700 }}>124</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 3, marginTop: 7 }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <i
            key={i}
            style={{
              flex: 1,
              height: 15,
              borderRadius: 2,
              background: i === 2 || i === 6 ? "#FF4F00" : i % 2 === 0 ? "#FFFFFF" : "#141414",
              border: "1px solid #141414",
              display: "block",
            }}
          />
        ))}
      </div>
    </Frame>
  );
}

function ClayTactilePreview() {
  return (
    <Frame bg="#EEF2FF" style={{ padding: 9, color: "#1E1B4B" }}>
      <div
        style={{
          height: "100%",
          borderRadius: 18,
          background: "#FFFFFF",
          padding: "9px 10px",
          boxShadow:
            "6px 8px 16px rgba(79,70,229,0.14), inset -2px -3px 6px rgba(199,210,254,0.6), inset 2px 2px 5px rgba(255,255,255,0.95)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <span
            style={{
              display: "inline-block",
              background: "#E0E7FF",
              color: "#4338CA",
              fontSize: 6.2,
              fontWeight: 700,
              padding: "2px 7px",
              borderRadius: 99,
            }}
          >
            3D Clay
          </span>
          <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: "-0.02em", marginTop: 5, lineHeight: 1.1 }}>
            Empuk &amp; ramah sentuh.
          </div>
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          <span
            style={{
              background: "#4F46E5",
              color: "#FFFFFF",
              fontSize: 7,
              fontWeight: 700,
              padding: "5px 11px",
              borderRadius: 99,
              boxShadow: "0 4px 10px rgba(79,70,229,0.3), inset 0 2px 2px rgba(255,255,255,0.28)",
            }}
          >
            Coba Gratis
          </span>
          <span
            style={{
              background: "#F5F7FF",
              color: "#4338CA",
              fontSize: 7,
              fontWeight: 700,
              padding: "5px 9px",
              borderRadius: 99,
              boxShadow: "inset 0 -2px 3px rgba(199,210,254,0.5)",
            }}
          >
            Tur
          </span>
        </div>
      </div>
    </Frame>
  );
}

function RetroOsPreview() {
  return (
    <Frame bg="#D8D6CE" style={{ padding: 8, color: "#111111" }}>
      <div
        style={{
          height: "100%",
          background: "#FFFFFF",
          border: "1.5px solid #111111",
          boxShadow: "3px 3px 0 #111111",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            height: 17,
            borderBottom: "1.5px solid #111111",
            display: "flex",
            alignItems: "center",
            padding: "0 5px",
            gap: 4,
            backgroundImage: "repeating-linear-gradient(0deg, #FFFFFF 0px, #FFFFFF 2px, #D8D6CE 2px, #D8D6CE 3px)",
          }}
        >
          <span style={{ width: 8, height: 8, background: "#FFFFFF", border: "1px solid #111111", display: "block" }} />
          <span
            style={{
              margin: "0 auto",
              background: "#FFFFFF",
              padding: "0 5px",
              fontFamily: MONO,
              fontSize: 6.2,
              fontWeight: 700,
            }}
          >
            SPEC.TXT
          </span>
          <span style={{ width: 8, height: 8, background: "#FFFFFF", border: "1px solid #111111", display: "block" }} />
        </div>
        <div style={{ padding: "8px 9px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ fontSize: 10, fontWeight: 700, lineHeight: 1.15 }}>Halo dari tahun 1998.</div>
          <div style={{ display: "flex", gap: 5 }}>
            <span
              style={{
                background: "#1D4ED8",
                color: "#FFFFFF",
                fontFamily: MONO,
                fontSize: 6.5,
                fontWeight: 700,
                padding: "3px 8px",
                border: "1px solid #111111",
              }}
            >
              OK
            </span>
            <span
              style={{
                background: "#FFFFFF",
                color: "#111111",
                fontFamily: MONO,
                fontSize: 6.5,
                padding: "3px 7px",
                border: "1px solid #111111",
              }}
            >
              Batal
            </span>
          </div>
        </div>
      </div>
    </Frame>
  );
}

function Y2kChromePreview() {
  return (
    <Frame
      bg="#E8ECF2"
      style={{
        padding: 9,
        color: "#111827",
        backgroundImage: "linear-gradient(135deg, #F8FAFC 0%, #D9E0EA 52%, #EEF2F7 100%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: MONO, fontSize: 6.2, fontWeight: 700, letterSpacing: "0.08em" }}>
          ✦ CHROME.00
        </span>
        <span
          style={{
            background: "#2563EB",
            color: "#FFFFFF",
            fontSize: 5.8,
            fontWeight: 700,
            padding: "1.5px 6px",
            borderRadius: 99,
          }}
        >
          BETA
        </span>
      </div>
      <div
        style={{
          marginTop: 7,
          borderRadius: 10,
          border: "1px solid #94A3B8",
          background: "linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 100%)",
          padding: "8px 9px",
          boxShadow: "inset 0 1px 0 #FFFFFF",
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 0.98 }}>
          FUTURE
          <br />
          SILVER
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 7 }}>
          <span style={{ fontFamily: MONO, fontSize: 6, color: "#475569" }}>+ Y2K REVIVAL +</span>
          <span style={{ width: 12, height: 12, borderRadius: 99, border: "1.5px solid #2563EB", display: "block" }} />
        </div>
      </div>
    </Frame>
  );
}

function RisographZinePreview() {
  return (
    <Frame bg="#F9F6EE" style={{ padding: 9, color: "#1D3FE0" }}>
      <div style={{ position: "relative", height: "100%" }}>
        <div
          style={{
            position: "absolute",
            right: 2,
            top: 4,
            width: 58,
            height: 58,
            borderRadius: 99,
            background: "#FF48B0",
            opacity: 0.85,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 22,
            top: 18,
            width: 44,
            height: 44,
            background: "#1D3FE0",
            opacity: 0.88,
            mixBlendMode: "multiply",
          }}
        />
        <div style={{ position: "relative", zIndex: 1 }}>
          <span style={{ fontFamily: MONO, fontSize: 6, fontWeight: 700, letterSpacing: "0.08em", color: "#FF48B0" }}>
            RISO · ED.07
          </span>
          <div style={{ fontSize: 16, fontWeight: 900, lineHeight: 0.96, letterSpacing: "-0.03em", marginTop: 6, color: "#1D3FE0" }}>
            Indie
            <br />
            Overprint
            <br />
            Zine.
          </div>
          <span
            style={{
              display: "inline-block",
              marginTop: 9,
              background: "#1D3FE0",
              color: "#F9F6EE",
              fontFamily: MONO,
              fontSize: 6.2,
              fontWeight: 700,
              padding: "3px 7px",
            }}
          >
            BACA ISU →
          </span>
        </div>
      </div>
    </Frame>
  );
}

function BauhausGeoPreview() {
  return (
    <Frame bg="#F6F3EA" style={{ padding: 8, color: "#111111" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", border: "1.5px solid #111111", height: "100%" }}>
        <div style={{ borderRight: "1.5px solid #111111", padding: 7, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <span style={{ fontFamily: MONO, fontSize: 5.8, fontWeight: 700 }}>BAUHAUS / 26</span>
          <div style={{ fontSize: 13.5, fontWeight: 800, lineHeight: 0.98, letterSpacing: "-0.03em" }}>
            Bentuk
            <br />
            &amp; Fungsi.
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateRows: "1fr 1fr" }}>
          <div style={{ borderBottom: "1.5px solid #111111", display: "grid", gridTemplateColumns: "1fr 1fr" }}>
            <div style={{ background: "#D62828", borderRight: "1.5px solid #111111" }} />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i style={{ width: 22, height: 22, borderRadius: 99, background: "#1D4E89", display: "block" }} />
            </div>
          </div>
          <div style={{ background: "#F2B705", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontFamily: MONO, fontSize: 6.5, fontWeight: 700 }}>GRID 1:2</span>
          </div>
        </div>
      </div>
    </Frame>
  );
}

function PixelArcadePreview() {
  return (
    <Frame bg="#151421" style={{ padding: 9, color: "#F1F5F9", fontFamily: MONO }}>
      <div
        style={{
          height: "100%",
          background: "#252338",
          border: "2px solid #4ADE80",
          boxShadow: "3px 3px 0 #0B0A12",
          padding: "7px 8px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 6.2 }}>
          <span style={{ color: "#4ADE80", fontWeight: 700 }}>LVL 09</span>
          <span style={{ color: "#FACC15", fontWeight: 700 }}>940 PTS</span>
        </div>
        <div>
          <div style={{ fontSize: 6, color: "#94A3B8", marginBottom: 3 }}>HP / ENERGY</div>
          <div style={{ display: "flex", gap: 2 }}>
            {Array.from({ length: 10 }).map((_, i) => (
              <i key={i} style={{ flex: 1, height: 8, background: i < 8 ? "#4ADE80" : "#151421", display: "block" }} />
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          <span
            style={{
              background: "#4ADE80",
              color: "#151421",
              fontSize: 6.5,
              fontWeight: 700,
              padding: "3px 8px",
            }}
          >
            PLAY
          </span>
          <span
            style={{
              border: "1.5px solid #FACC15",
              color: "#FACC15",
              fontSize: 6.5,
              fontWeight: 700,
              padding: "2px 6px",
            }}
          >
            SHOP
          </span>
        </div>
      </div>
    </Frame>
  );
}

function KineticPosterPreview() {
  return (
    <Frame bg="#101010" style={{ padding: "8px 0 0 0", color: "#F4F4F0", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ padding: "0 10px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontSize: 5.8, color: "#A3A3A3" }}>
          <span>(001) STUDIO</span>
          <span style={{ color: "#C6FF00" }}>LIVE 2026</span>
        </div>
        <div style={{ fontSize: 19, fontWeight: 900, letterSpacing: "-0.05em", lineHeight: 0.9, marginTop: 6 }}>
          MAKE IT
          <br />
          <span style={{ color: "#C6FF00" }}>LOUD.</span>
        </div>
        <span
          style={{
            display: "inline-block",
            marginTop: 7,
            background: "#C6FF00",
            color: "#101010",
            fontSize: 6.5,
            fontWeight: 800,
            padding: "2.5px 9px",
            borderRadius: 99,
          }}
        >
          LAUNCH →
        </span>
      </div>
      <div
        style={{
          background: "#C6FF00",
          color: "#101010",
          fontFamily: MONO,
          fontSize: 6,
          fontWeight: 700,
          letterSpacing: "0.08em",
          padding: "3px 8px",
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        SHIP FAST · BREAK LIMITS · NEW DROP · SHIP FAST
      </div>
    </Frame>
  );
}

export function renderExtraPresetPreview(id: string): ReactNode | null {
  switch (id) {
    // Minimal & Spatial
    case "liquid-glass":
      return <LiquidGlassPreview />;
    case "spatial-canvas":
      return <SpatialCanvasPreview />;
    case "ai-canvas":
      return <AiCanvasPreview />;
    case "soft-porcelain":
      return <SoftPorcelainPreview />;
    case "mono-swiss-air":
      return <MonoSwissAirPreview />;
    // Editorial & Craft
    case "japandi-zen":
      return <JapandiZenPreview />;
    case "luxury-maison":
      return <LuxuryMaisonPreview />;
    case "terracotta-craft":
      return <TerracottaCraftPreview />;
    // Data & Developer
    case "stripe-fintech":
      return <StripeFintechPreview />;
    case "bi-telemetry":
      return <BiTelemetryPreview />;
    case "clinical-precision":
      return <ClinicalPrecisionPreview />;
    case "industrial-spec":
      return <IndustrialSpecPreview />;
    case "kanban-studio":
      return <KanbanStudioPreview />;
    // Konsumer & Brand
    case "dopamine-pop":
      return <DopaminePopPreview />;
    case "gamified-quest":
      return <GamifiedQuestPreview />;
    case "pastel-aura":
      return <PastelAuraPreview />;
    case "commerce-editorial":
      return <CommerceEditorialPreview />;
    case "bento-creator":
      return <BentoCreatorPreview />;
    // Gelap & Futuristik
    case "raycast-dark":
      return <RaycastDarkPreview />;
    case "aurora-dark":
      return <AuroraDarkPreview />;
    case "oled-pitch":
      return <OledPitchPreview />;
    case "cyber-hud":
      return <CyberHudPreview />;
    case "emerald-vault":
      return <EmeraldVaultPreview />;
    case "amber-studio":
      return <AmberStudioPreview />;
    // Taktil & Retro-Hype
    case "teenage-synth":
      return <TeenageSynthPreview />;
    case "clay-tactile":
      return <ClayTactilePreview />;
    case "retro-os":
      return <RetroOsPreview />;
    case "y2k-chrome":
      return <Y2kChromePreview />;
    case "risograph-zine":
      return <RisographZinePreview />;
    case "bauhaus-geo":
      return <BauhausGeoPreview />;
    case "pixel-arcade":
      return <PixelArcadePreview />;
    case "kinetic-poster":
      return <KineticPosterPreview />;
    default:
      return null;
  }
}
