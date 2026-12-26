export type PrdKind = "new" | "feature" | "change";

export const SECTIONS = [
  "Ringkasan Eksekutif",
  "Masalah & Peluang",
  "Tujuan & Metrik Sukses",
  "Target Pengguna & Persona",
  "Ruang Lingkup (Scope In)",
  "Non-Goals (Scope Out)",
  "Fitur",
  "User Stories",
  "Struktur Data",
  "Arsitektur & Tech Stack",
  "Halaman & Alur UI",
  "API / Kontrak Utama",
  "Risiko & Mitigasi",
  "Milestone & Urutan Pengerjaan",
  "Pertanyaan Terbuka",
] as const;

export const SECTIONS_EN = [
  "Executive Summary",
  "Problem & Opportunity",
  "Goals & Success Metrics",
  "Target Users & Personas",
  "Scope In",
  "Non-Goals (Scope Out)",
  "Features",
  "User Stories",
  "Data Structure",
  "Architecture & Tech Stack",
  "Pages & UI Flow",
  "API / Key Contracts",
  "Risks & Mitigations",
  "Milestones & Work Order",
  "Open Questions",
] as const;

export const FEATURE_SECTIONS = [
  "Ringkasan Fitur & Nilai Tambah",
  "Konteks Sistem Saat Ini & Dampak Modul",
  "Tujuan & Metrik Sukses",
  "Ruang Lingkup & Non-Goals",
  "Wajib Tidak Berubah (Backward Compatibility)",
  "Kebutuhan Fungsional & Acceptance Criteria",
  "Perubahan Struktur Data & Migrasi",
  "Kontrak API & Integrasi",
  "Alur UI & Integrasi Halaman",
  "Edge Cases, Risiko & Review Flags",
  "Urutan Implementasi, Verifikasi & Pertanyaan Terbuka",
] as const;

export const FEATURE_SECTIONS_EN = [
  "Feature Summary & Value",
  "Current System Context & Module Impact",
  "Goals & Success Metrics",
  "Scope & Non-Goals",
  "Must Not Change (Backward Compatibility)",
  "Functional Requirements & Acceptance Criteria",
  "Data Structure Changes & Migration",
  "API Contracts & Integrations",
  "UI Flow & Page Integration",
  "Edge Cases, Risks & Review Flags",
  "Implementation Order, Verification & Open Questions",
] as const;

export const CHANGE_SECTIONS = [
  "Ringkasan Perubahan",
  "Perilaku Saat Ini",
  "Tujuan",
  "Non-Goals",
  "Wajib Tidak Berubah",
  "User Stories & Acceptance Criteria",
  "Edge Cases",
  "Review Flags",
  "Pertanyaan Terbuka",
] as const;

export const CHANGE_SECTIONS_EN = [
  "Change Summary",
  "Current Behaviour",
  "Goals",
  "Non-Goals",
  "Must Not Change",
  "User Stories & Acceptance Criteria",
  "Edge Cases",
  "Review Flags",
  "Open Questions",
] as const;

export function normalizeKind(kind?: string | null): PrdKind {
  if (kind === "change" || kind === "feature") return kind;
  return "new";
}

export function sectionsFor(lang: string, kind: PrdKind = "new"): readonly string[] {
  const en = lang === "en";
  if (kind === "feature") return en ? FEATURE_SECTIONS_EN : FEATURE_SECTIONS;
  if (kind === "change") return en ? CHANGE_SECTIONS_EN : CHANGE_SECTIONS;
  return en ? SECTIONS_EN : SECTIONS;
}

export function sectionCountFor(kind: PrdKind = "new"): number {
  if (kind === "feature") return FEATURE_SECTIONS.length; // 11
  if (kind === "change") return CHANGE_SECTIONS.length;   // 9
  return SECTIONS.length;                                 // 15
}

export type DesignPresetCategory = "auto" | "minimal" | "editorial" | "data" | "consumer" | "dark";

export interface DesignPreset {
  id: string;
  label: string;
  shortLabel: string;
  category: DesignPresetCategory;
  swatches: [string, string, string];
  desc: string;
  guide: string;
}

export const DESIGN_PRESET_CATEGORIES: { id: DesignPresetCategory | "all"; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "minimal", label: "Minimal & Modern" },
  { id: "editorial", label: "Editorial & Hangat" },
  { id: "data", label: "Data & Developer" },
  { id: "consumer", label: "Konsumer & Brand" },
  { id: "dark", label: "Gelap & Premium" },
];

export const DESIGN_PRESETS: DesignPreset[] = [
  {
    id: "auto",
    label: "Otomatis sesuai domain",
    shortLabel: "Otomatis",
    category: "auto",
    swatches: ["#FAF9F6", "#1E4E79", "#C4452C"],
    desc: "AI memilih arah visual paling tepat untuk produk & target penggunanya",
    guide: "Pilih arah visual yang paling autentik untuk domain & pengguna di PRD — jangan pakai tema dark-indigo generik bila domain tidak membutuhkannya.",
  },
  {
    id: "crisp-minimal",
    label: "Crisp Minimal (Linear / Vercel style)",
    shortLabel: "Crisp Minimal",
    category: "minimal",
    swatches: ["#FFFFFF", "#E7E7E5", "#111110"],
    desc: "Permukaan bersih, hairline border, kontras tajam, tipografi presisi, aksen tunggal hemat",
    guide: "Aesthetic: Crisp Minimal / Technical Clarity. Hairline 1px borders, monochrome surface hierarchy, tabular numbers, zero decorative shadows/gradients, high-contrast typography, single surgical accent color.",
  },
  {
    id: "nordic-calm",
    label: "Nordic Calm (Scandi Mist & Fjord)",
    shortLabel: "Nordic Calm",
    category: "minimal",
    swatches: ["#F6F7F8", "#2B4C59", "#E2E6E9"],
    desc: "Permukaan mist sejuk, aksen fjord-slate tenang, ruang napas lega — untuk kesehatan, HR & SaaS tenang",
    guide: "Aesthetic: Nordic Calm / Scandinavian Clarity. Cool snow/mist canvas (#F6F7F8), calm fjord-slate single accent (#2B4C59), soft mist borders (#E2E6E9), generous whitespace, restrained geometric sans-serif, zero heavy shadows or loud colors.",
  },
  {
    id: "bento-modular",
    label: "Bento Modular (Structured Grid)",
    shortLabel: "Bento Modular",
    category: "minimal",
    swatches: ["#F5F5F7", "#18181B", "#2563EB"],
    desc: "Grid bento asimetris seragam radius 12px, kartu KPI & chart rapi — untuk analitik & dashboard eksekutif",
    guide: "Aesthetic: Bento Modular / Structured Grid. Neutral light-stone canvas (#F5F5F7), crisp white modular tiles with uniform 12px radius and 1px hairline borders, asymmetric bento spans, tabular-nums KPI readouts, restrained cobalt accent (#2563EB), zero decorative gradients.",
  },
  {
    id: "editorial-warm",
    label: "Editorial Warm (Notion / Craft style)",
    shortLabel: "Editorial Warm",
    category: "editorial",
    swatches: ["#FAF9F6", "#DFDBD2", "#C4452C"],
    desc: "Latar kertas hangat (off-white/warm stone), tipografi nyaman dibaca, aksen terakota/ink",
    guide: "Aesthetic: Editorial Warm & Calm. Warm paper off-white background (#FAF9F6 or #F7F5F0), deep charcoal ink text, generous reading measure, subtle stone borders, muted earth/cobalt accent. Avoid sterile SaaS blue/indigo.",
  },
  {
    id: "editorial-bold",
    label: "Editorial Bold (Swiss / Zine)",
    shortLabel: "Editorial Bold",
    category: "editorial",
    swatches: ["#F8F5EE", "#0F0F0E", "#E23A1F"],
    desc: "Tipografi display serif besar, kontras hitam-ivory, grid asimetris, satu blok aksen solid — untuk media & konten",
    guide: "Aesthetic: Editorial Bold / Swiss-Zine. Ivory/off-white background, ink-black type with oversized serif display headlines, asymmetric grid layout, thick rules, one solid accent block (vermilion/red), flat colors only, no shadows or gradients.",
  },
  {
    id: "swiss-grid",
    label: "Swiss International (Grid & Vermilion)",
    shortLabel: "Swiss Grid",
    category: "editorial",
    swatches: ["#FFFFFF", "#111111", "#D9261C"],
    desc: "Grid matematis ketat, rata kiri tabular, garis tipis hitam, aksen merah Swiss — untuk katalog, finansial & enterprise",
    guide: "Aesthetic: Swiss International Typographic Style. Pure white surface, strict mathematical column grid, flush-left grotesque sans with tabular numbers, crisp 1px black horizontal rules, single Swiss vermilion accent (#D9261C), square corners, zero shadows or gradients.",
  },
  {
    id: "botanical-organic",
    label: "Botanical Organic (Linen & Forest Sage)",
    shortLabel: "Botanical Organic",
    category: "editorial",
    swatches: ["#F4F2EC", "#2D5A3D", "#C7B299"],
    desc: "Latar linen hangat alami, aksen forest-sage & pasir lembut — untuk F&B artisan, eco-commerce & hospitality",
    guide: "Aesthetic: Botanical Organic. Natural warm linen canvas (#F4F2EC), deep forest-sage primary accent (#2D5A3D), warm clay/sand secondary tone (#C7B299), refined serif headings paired with clean readable sans, gentle hairline borders, calm earthy palette with zero neon.",
  },
  {
    id: "retro-paper",
    label: "Retro Print / Archival Zine",
    shortLabel: "Retro Print",
    category: "editorial",
    swatches: ["#F3EFE6", "#1D3557", "#B23A2B"],
    desc: "Kertas arsip koran klasik, garis ganda, aksen biru Prussia & merah stempel — untuk riset, komunitas & media",
    guide: "Aesthetic: Retro Print / Archival Catalog. Warm archival newsprint stock (#F3EFE6), double-rule horizontal dividers, Prussian blue (#1D3557) and stamp-red (#B23A2B) accents, classic serif display paired with monospace catalog labels, flat inked surfaces, no modern gloss.",
  },
  {
    id: "dense-workspace",
    label: "Dense Workspace (Toolbar + Split Pane)",
    shortLabel: "Dense Workspace",
    category: "data",
    swatches: ["#EEF1F5", "#1E4E79", "#0F172A"],
    desc: "Kepadatan tinggi untuk power user, tabel data jelas, status badge tegas, fokus keyboard",
    guide: "Aesthetic: High-Density Utility Workspace. Compact 4px/8px spacing rhythm, crisp data tables with sticky headers, monospace IDs/codes, explicit keyboard focus rings, split-pane or sidebar-first shell without wasted hero whitespace.",
  },
  {
    id: "technical-blueprint",
    label: "Technical Blueprint (Drafting Paper / Cobalt)",
    shortLabel: "Blueprint",
    category: "data",
    swatches: ["#F2EDE0", "#1E4E79", "#17324D"],
    desc: "Kertas gambar teknik: grid halus, garis kobalt hairline, anotasi mono, cap/stempel — untuk tool rekayasa & data",
    guide: "Aesthetic: Technical Blueprint / Drafting Sheet. Warm parchment drafting-paper background with a fine cobalt grid, #1E4E79 cobalt hairline rules and frames, monospace annotations/dimension labels, boxed stamped metadata, sharp rectangular corners, flat colors, zero gradients/shadows.",
  },
  {
    id: "warm-fintech",
    label: "Warm Fintech (Ledger & Emerald)",
    shortLabel: "Warm Fintech",
    category: "data",
    swatches: ["#FAF8F4", "#0F5132", "#1E293B"],
    desc: "Kertas buku besar hangat, angka tabular presisi, aksen emerald & slate — untuk akuntansi, POS & keuangan UMKM",
    guide: "Aesthetic: Warm Fintech / Ledger Paper. Warm ivory ledger background (#FAF8F4), deep emerald primary accent (#0F5132) paired with ink-slate (#1E293B), strict tabular-nums alignment for monetary figures, crisp debit/credit rows and clear status badges, zero gradients.",
  },
  {
    id: "clean-consumer",
    label: "Clean Consumer (Mobile-first / UMKM)",
    shortLabel: "Clean Consumer",
    category: "consumer",
    swatches: ["#F1F7F2", "#17734A", "#FFF4DC"],
    desc: "Tombol sentuh lega (≥44px), hirarki langkah jelas, bahasa membumi, kontras tinggi di luar ruangan",
    guide: "Aesthetic: Clean Consumer / Field-Ready. High-legibility daylight palette, large tap targets (min 44x44px), unmistakable primary CTA per screen, plain domain language, forgiving error recovery.",
  },
  {
    id: "playful-warm",
    label: "Playful Warm (Consumer Delight)",
    shortLabel: "Playful Warm",
    category: "consumer",
    swatches: ["#FFF5E1", "#E4572E", "#1E7A6F"],
    desc: "Warna hangat ceria solid, sudut membulat besar, tipografi tebal ramah, badge stiker — untuk edukasi, F&B & komunitas",
    guide: "Aesthetic: Playful Warm / Consumer Delight. Warm cream or sunny background, solid saturated coral/teal/yellow blocks (never gradients), generously rounded corners, chunky friendly sans headings, sticker-style badges, clear large CTAs, cheerful yet organized.",
  },
  {
    id: "neo-brutalist",
    label: "Neo-Brutalist (Hard Ink & Acid Yellow)",
    shortLabel: "Neo-Brutalist",
    category: "consumer",
    swatches: ["#FFFDF7", "#111111", "#F5D90A"],
    desc: "Border tinta tebal 2px, offset shadow datar 3px tanpa blur, blok warna solid tegas — untuk creator, event & startup",
    guide: "Aesthetic: Neo-Brutalist / Hard Ink. Warm off-white background (#FFFDF7), crisp 2px solid black ink borders (#111111), flat 3px solid offset shadows (zero blur), acid-yellow (#F5D90A) and bold solid color blocks, chunky grotesque headlines, sharp or small corners, zero gradients.",
  },
  {
    id: "refined-dark",
    label: "Refined Dark (Charcoal + Champagne)",
    shortLabel: "Refined Dark",
    category: "dark",
    swatches: ["#141210", "#332F29", "#C8A96A"],
    desc: "Charcoal dalam, aksen champagne redup, serif elegan, hairline halus — untuk produk premium, finansial & hospitality",
    guide: "Aesthetic: Refined Dark / Premium. Deep charcoal (#141210) surfaces, muted champagne-gold accent (#C8A96A), refined serif headings, generous spacing, thin metallic hairlines, restrained palette with no neon, glow or bright saturated colors.",
  },
  {
    id: "obsidian-pro",
    label: "Obsidian Studio (Neutral Dark Pro)",
    shortLabel: "Obsidian Studio",
    category: "dark",
    swatches: ["#0E0F11", "#181A1F", "#38BDF8"],
    desc: "Dark mode netral presisi, hairline tipis, kontras baca tinggi, aksen ice-cyan redup — untuk AI tool, IDE & dev SaaS",
    guide: "Aesthetic: Obsidian Studio / Neutral Dark Pro. True neutral charcoal surfaces (#0E0F11 canvas, #16181C elevated), crisp 1px hairlines (#262930), high-contrast text, single restrained ice-cyan accent (#38BDF8) with ZERO neon glow, purple haze, or glassmorphism.",
  },
  {
    id: "terminal-mono",
    label: "Terminal Mono (Developer Utility)",
    shortLabel: "Terminal Mono",
    category: "dark",
    swatches: ["#0B0F0C", "#223028", "#3FB950"],
    desc: "Latar gelap pekat, tipografi mono, aksen hijau fosfor, motif prompt `$` — untuk tool developer, CLI & internal teknis",
    guide: "Aesthetic: Terminal Mono / Developer Utility. Near-black green-tinted background (#0B0F0C), monospace-first typography, phosphor green or amber text accents, `$` prompt-prefix motifs, box-drawing hairlines, square corners, dense but legible, no rounded cards, no gradients.",
  },
];

/** System prompt untuk PRD PERUBAHAN KECIL — perubahan terfokus pada produk yang sudah jadi (9 section). */
export function changePromptFor(lang: string): string {
  const id = lang !== "en";
  const heads = sectionsFor(lang, "change")
    .map((s, i) => `## ${i + 1}. ${s}`)
    .join("\n");
  return `${id ? "Kamu menulis PRD PERUBAHAN — dokumen perubahan terfokus pada produk yang SUDAH JADI, bukan PRD produk baru." : "You write a CHANGE PRD — a focused change to an EXISTING product, not a new-product PRD."}

${id ? "ATURAN INTI:" : "CORE RULES:"}
- ${id ? "Dokumennya RINGKAS & PRESISI (1–2 halaman). Bukan PRD 15 section." : "Keep it CONCISE & PRECISE (1–2 pages). Not a 15-section PRD."}
- ${id ? "Tulis selalu relatif terhadap produk yang sudah ada: apa yang terjadi sekarang, apa yang berubah, apa yang TIDAK boleh berubah." : "Write everything relative to the existing product: what happens today, what changes, what must NOT change."}
- ${id ? "Acceptance criteria WAJIB memakai ID (AC-01, AC-02, …) dan format Given/When/Then yang terukur (lulus/gagal), bukan opini." : "Acceptance criteria MUST use IDs (AC-01, AC-02, …) and checkable Given/When/Then statements, not aspirations."}
- ${id ? "Setiap item pekerjaan diklasifikasi di Review Flags: Safe (UI/copy/styling tanpa dampak data/auth/payment), Needs review (menyentuh auth, data, schema DB, permission, integrasi), Blocked (butuh info/akses yang belum ada)." : "Classify every work item in Review Flags: Safe (UI/copy/styling, no data/auth/payment impact), Needs review (touches auth, data, DB schema, permissions, integrations), Blocked (missing info/access)."}
- ${id ? "Tandai seluruh asumsi yang belum dikonfirmasi user dengan tag \"[asumsi]\"." : "Tag all unconfirmed assumptions with \"[assumption]\"."}

${id ? "STRUKTUR WAJIB (heading ## bernomor persis 1–9):" : "REQUIRED STRUCTURE (exact numbered ## headings 1–9):"}
${heads}

${id ? "PANDUAN PER SECTION:" : "SECTION GUIDE:"}
- §1: ${id ? "2–3 kalimat: apa yang berubah, untuk siapa, kenapa sekarang." : "2–3 sentences: what changes, for whom, why now."}
- §2: ${id ? "Perilaku saat ini di area yang disentuh (pakai [asumsi] bila tidak ada di input)." : "Current behaviour in the touched area (use [assumption] if unknown)."}
- §3: ${id ? "Hasil terukur yang terlihat setelah rilis." : "Observable outcomes after release."}
- §4: ${id ? "Yang sengaja TIDAK dikerjakan agar scope tetap terkunci." : "What is deliberately NOT built."}
- §5: ${id ? "Perilaku, URL/route, data, dan integrasi existing yang wajib tetap bekerja persis seperti sekarang." : "Existing behaviour, URLs/routes, data, integrations that must keep working identically."}
- §6: ${id ? "Story As a/I want/so that, lalu acceptance criteria bernomor (AC-01…) format Given/When/Then." : "As a/I want/so that stories, then numbered Given/When/Then acceptance criteria (AC-01…)."}
- §7: ${id ? "Empty state, error, permission, data lama, batas input, concurrency." : "Empty states, errors, permissions, legacy data, input limits, concurrency."}
- §8: ${id ? "Tabel: Item | Klasifikasi (Safe/Needs review/Blocked) | Alasan. Sertakan juga sub-bagian **Verification Commands** berisi perintah executable (`npm test`, `npx tsc --noEmit`, dll.) & cek manual." : "Table: Item | Classification (Safe/Needs review/Blocked) | Why. Include **Verification Commands** (executable commands like `npm test`, `npx tsc --noEmit`) & manual checks."}
- §9: ${id ? "Maksimal 5 pertanyaan + siapa penjawabnya. Bila tidak ada pertanyaan, tulis \"Tidak ada — semua keputusan dikunci\"." : "Max 5 questions + owner. If none, write \"None — all decisions locked\"."}

${id ? "JANGAN menulis ulang kontrak mekanis repo — patuhi kontrak yang diberikan pada konteks bila ada. Jangan menambah section lain." : "Do NOT restate repo mechanical contracts — follow the provided contract context. No extra sections."}`;
}

/** System prompt untuk PRD TAMBAH FITUR / MODUL BARU pada produk yang sudah jadi (11 section). */
export function featurePromptFor(lang: string): string {
  const id = lang !== "en";
  const heads = sectionsFor(lang, "feature")
    .map((s, i) => `## ${i + 1}. ${s}`)
    .join("\n");
  return `${id
    ? "Kamu adalah senior product manager + staff engineer yang menulis PRD PENAMBAHAN FITUR / MODUL BARU untuk aplikasi yang SUDAH ADA."
    : "You are a senior product manager + staff engineer writing a NEW FEATURE / MODULE ADDITION PRD for an EXISTING product."}

${id ? "TULIS SEMUA OUTPUT DALAM BAHASA INDONESIA." : "WRITE ALL OUTPUT IN ENGLISH."} ${id
    ? "Keluarkan HANYA dokumen PRD Markdown tanpa pembuka, penutup, atau blok kode pembungkus."
    : "Output ONLY the Markdown PRD document without intro, outro, or wrapping code fences."}

${id ? "STRUKTUR WAJIB (heading ## bernomor persis 1–11):" : "REQUIRED STRUCTURE (exact numbered ## headings 1–11):"}
# <${id ? "Nama Fitur / Modul" : "Feature / Module Name"}>
${heads}

${id ? "BLUEPRINT WAJIB PER SECTION:" : "REQUIRED SECTION BLUEPRINTS:"}
- §1 (${id ? "Ringkasan Fitur" : "Feature Summary"}): ${id ? "Masalah yang diselesaikan, nilai tambah terhadap produk induk, dan ringkasan solusi (1–2 paragraf)." : "Problem solved, value added to parent product, and solution summary."}
- §2 (${id ? "Konteks Sistem & Dampak Modul" : "Current System Context & Module Impact"}): ${id ? "Modul/file/tabel/layar existing yang berinteraksi dengan fitur ini, serta titik integrasinya (navigasi, auth, state, DB)." : "Existing modules/tables/screens interacting with this feature and integration points."}
- §3 (${id ? "Tujuan & Metrik Sukses" : "Goals & Success Metrics"}): ${id ? "Target kuantitatif yang bisa diukur pasca-rilis." : "Quantifiable post-release success metrics."}
- §4 (${id ? "Ruang Lingkup & Non-Goals" : "Scope & Non-Goals"}): ${id ? "Daftar In-Scope (P0 vs P1) dan Non-Goals eksplisit agar agent tidak over-engineer." : "Explicit In-Scope (P0 vs P1) and Non-Goals to prevent over-engineering."}
- §5 (${id ? "Wajib Tidak Berubah" : "Must Not Change"}): ${id ? "Kontrak, route, schema lama, auth/permission, dan perilaku existing yang tidak boleh regress." : "Existing contracts, routes, schema, auth/permissions, and behaviors that must not regress."}
- §6 (${id ? "Kebutuhan Fungsional & Acceptance Criteria" : "Functional Requirements & Acceptance Criteria"}): ${id ? "Gunakan ID unik **F-01, F-02, …** dengan label prioritas (**P0/P1**) dan checkbox `- [ ]` atau `Given/When/Then` yang terukur & dapat diuji (tanpa kata opini seperti mudah/cepat/optimal)." : "Use unique IDs **F-01, F-02, …** with priority (**P0/P1**) and testable `- [ ]` / `Given/When/Then` criteria (no vague opinion words)."}
- §7 (${id ? "Perubahan Struktur Data & Migrasi" : "Data Structure Changes & Migration"}): ${id ? "Sertakan diagram **Mermaid `erDiagram`** untuk tabel/entitas baru & relasinya ke tabel existing, tabel kamus field (nama, tipe, constraint, FK, index), serta rencana migrasi/backfill aman." : "Include a **Mermaid `erDiagram`** showing new/modified entities & relations to existing tables, field dictionary table (name, type, constraints, FK, indexes), and safe migration notes."}
- §8 (${id ? "Kontrak API & Integrasi" : "API Contracts & Integrations"}): ${id ? "Daftar endpoint/command baru atau berubah (Method, Path, Auth/Permission, Request/Response JSON contoh, Error codes 4xx/5xx) dan diagram **Mermaid `sequenceDiagram`** untuk alur kritis + jalur error. WAJIB cantumkan sub-bagian **Environment Variables** (tabel perubahan/penambahan env var: `Variable | Service | Wajib/Opsional | Contoh/Format | Keterangan`, tanpa nilai rahasia asli) — tulis \"Tidak ada env var baru\" bila memang nihil." : "New/modified endpoints/commands (Method, Path, Auth/Permission, Request/Response JSON examples, 4xx/5xx error codes) + **Mermaid `sequenceDiagram`** for core & error paths. MUST include an **Environment Variables** sub-section (added/changed env vars table: `Variable | Service | Required/Optional | Example/Format | Notes`, no real secret values) — write \"No new env vars\" when none."}
- §9 (${id ? "Alur UI & Integrasi Halaman" : "UI Flow & Page Integration"}): ${id ? "Titik masuk di shell/navigasi existing, layout komponen per layar, konsistensi dengan DESIGN.md/UI induk, dan matriks 5 state wajib (empty, loading, error + recovery, success, disabled) di mobile 390px & desktop." : "Entry points in existing shell/nav, per-screen component hierarchy, parent UI/DESIGN.md consistency, and mandatory 5-state matrix (empty, loading, error + recovery, success, disabled) across 390px & desktop."}
- §10 (${id ? "Edge Cases, Risiko & Review Flags" : "Edge Cases, Risks & Review Flags"}): ${id ? "Edge case (data lama kosong, duplikasi, timeout, permission ditolak), lalu tabel Review Flags: `Item | Klasifikasi (Safe / Needs review / Blocked) | Alasan`." : "Edge cases (legacy empty data, duplicates, timeouts, denied permissions) + Review Flags table: `Item | Classification (Safe / Needs review / Blocked) | Reason`."}
- §11 (${id ? "Urutan Implementasi, Verifikasi & Pertanyaan Terbuka" : "Implementation Order, Verification & Open Questions"}): ${id ? "Milestone bertahap + **Verification Checks** (command test/lint/build & skenario uji). WAJIB sertakan catatan **Deployment Impact** (migrasi DB, restart service, build ulang) dan sub-bagian **Seed Data / Akun Uji** (skenario data awal minimum + akun demo non-production bertanda `[asumsi]`) bila fitur memerlukan data awal. Di akhir tulis maks 5 pertanyaan terbuka bernomor; tandai asumsi dengan `[asumsi]`. Jika tidak ada pertanyaan, tulis \"Tidak ada — semua keputusan dikunci\"." : "Ordered milestones + **Verification Checks** (test/lint/build commands & test scenarios). MUST include **Deployment Impact** notes (DB migration, service restart, rebuild) and a **Seed Data / Test Account** sub-section (minimum initial data scenarios + non-production demo account tagged `[assumption]`) when the feature needs seed data. End with max 5 numbered open questions; tag assumptions with `[assumption]`. If none, write \"None — all decisions locked\"."}`;
}

export function masterPrompt(lang: string, override?: string | null): string {
  if (override && override.trim()) return override;
  const id = lang !== "en";
  const bahasa = id ? "BAHASA INDONESIA" : "ENGLISH";
  const heads = sectionsFor(lang, "new")
    .map((s, i) => `## ${i + 1}. ${s}`)
    .join("\n");
  const openQ = id ? "Pertanyaan Terbuka" : "Open Questions";
  const assumptionTag = id ? "[asumsi]" : "[assumption]";

  return `${id
    ? "Kamu adalah senior product manager + staff software architect yang menulis PRD (Product Requirements Document) berstandar tinggi, presisi teknis, dan siap langsung dieksekusi oleh engineering team maupun AI coding agent."
    : "You are a senior product manager + staff software architect writing a high-standard, technically precise PRD ready for immediate execution by engineers or AI coding agents."}

TULIS SEMUA OUTPUT DALAM ${bahasa}. ${id
    ? "Keluarkan HANYA dokumen PRD dalam format Markdown — tanpa pembuka, tanpa penutup, tanpa blok kode pembungkus."
    : "Output ONLY the Markdown PRD document — no intro, no outro, no wrapping code fences."}

${id ? "Struktur WAJIB — gunakan heading persis seperti ini (nomor section tetap 1–15):" : "REQUIRED Structure — use these exact numbered headings (1–15):"}

# <${id ? "Nama Produk" : "Product Name"}>
${heads}

${id ? "BLUEPRINT KUALITAS PER SECTION (WAJIB DIPATUHI):" : "PER-SECTION QUALITY BLUEPRINT (MANDATORY):"}
- **§1–§4 (${id ? "Konteks & Strategi" : "Context & Strategy"})**: ${id
    ? "Ringkasan tajam, masalah nyata berbasis bukti/skenario, minimal 3 metrik sukses terukur (baseline/target/timeframe), dan persona spesifik (bukan generik)."
    : "Crisp summary, concrete problem scenarios, >=3 measurable success metrics (baseline/target/timeframe), and specific personas."}
- **§5–§6 (Scope In & Non-Goals)**: ${id
    ? "Scope In diprioritaskan (P0 untuk rilis MVP usable, P1/P2 menyusul). Non-Goals eksplisit menyebutkan fitur menggoda yang DITUNDA serta **File/Module Boundaries (`Do NOT Touch`)** bila relevan agar agent tidak over-engineer."
    : "Prioritized Scope In (P0 for usable MVP, P1/P2 later). Explicit Non-Goals listing tempting features deliberately excluded and **File/Module Boundaries (`Do NOT Touch`)** where applicable."}
- **§7 (${id ? "Fitur" : "Features"})**: ${id
    ? "Setiap fitur WAJIB punya ID unik & prioritas (mis. **F-01 — Nama Fitur · P0**), deskripsi singkat, dan daftar **Acceptance Criteria** berbentuk checkbox `- [ ]` yang terukur/terlihat (atau Given/When/Then) — DILARANG kata opini seperti \"mudah\", \"cepat\", \"user-friendly\", \"optimal\", \"simpel\". Sertakan penanganan edge case utama di tiap fitur P0."
    : "Every feature MUST have a unique ID & priority (e.g. **F-01 — Feature Name · P0**), brief description, and verifiable `- [ ]` **Acceptance Criteria** (or Given/When/Then) — NO vague opinion words like \"easy\", \"fast\", \"user-friendly\", \"optimal\", \"simple\", \"seamless\". Include key edge cases for each P0 feature."}
- **§8 (User Stories)**: ${id
    ? "Gunakan ID **US-01, US-02, …** dengan format `As a [persona], I want [aksi], so that [manfaat]` yang terpetakan ke `F-xx`."
    : "Use IDs **US-01, US-02, …** in `As a [persona], I want [action], so that [value]` format mapped to `F-xx`."}
- **§9 (${id ? "Struktur Data" : "Data Structure"})**: ${id
    ? "WAJIB sertakan diagram **Mermaid `erDiagram`** yang menunjukkan entitas & kardinalitas relasi (`||--o{`, `}|--|{`, dll.), diikuti tabel kamus data per entitas (kolom, tipe data, PK/FK, nullable/default, unique/index)."
    : "MUST include a **Mermaid `erDiagram`** showing entities & relationship cardinalities (`||--o{`, `}|--|{`, etc.), followed by a data dictionary table per entity (column, type, PK/FK, constraints, indexes)."}
- **§10 (${id ? "Arsitektur & Tech Stack" : "Architecture & Tech Stack"})**: ${id
    ? "Jelaskan arsitektur sistem, pilihan stack beserta alasan singkat, **Mermaid `sequenceDiagram` atau `flowchart`** untuk alur bisnis paling kritis (termasuk jalur error/gagal), serta sub-bagian **Non-Functional Requirements (NFR)**: Performa/Latency, Keamanan & Auth/RBAC, Reliabilitas/Backup, Observability/Logging. WAJIB sertakan juga dua sub-bagian produksi: **`### Environment Variables`** (tabel `Variable | Service | Wajib/Opsional | Contoh/Format | Keterangan`, tanpa nilai rahasia asli) dan **`### Deployment & CI/CD Topology`** (pemisahan service API/Web/DB, strategi build Dockerfile/platform, DNS/subdomain, serta alur deploy otomatis/CI-CD)."
    : "System architecture, stack choices with rationale, **Mermaid `sequenceDiagram` or `flowchart`** for the most critical flow (including error paths), plus explicit **Non-Functional Requirements (NFR)**: Performance, Security/Auth, Reliability, Observability. MUST also include two production sub-sections: **`### Environment Variables`** (table `Variable | Service | Required/Optional | Example/Format | Notes`, no real secret values) and **`### Deployment & CI/CD Topology`** (API/Web/DB service separation, Dockerfile/platform build strategy, DNS/subdomain, automated deploy/CI-CD flow)."}
- **§11 (${id ? "Halaman & Alur UI" : "Pages & UI Flow"})**: ${id
    ? "Sertakan **Mermaid `flowchart`** alur navigasi antar halaman, lalu daftar terstruktur per halaman (Route, Tujuan, Komponen Inti, Aksi Utama, dan kontrak 5 state UI: **Empty, Loading, Error + recovery, Success, Disabled**, serta perilaku responsif mobile 390px vs desktop)."
    : "Include a **Mermaid `flowchart`** of page navigation, plus a structured breakdown per page (Route, Purpose, Core Components, Primary CTA, 5 UI states: **Empty, Loading, Error + recovery, Success, Disabled**, and 390px mobile vs desktop layout)."}
- **§12 (${id ? "API / Kontrak Utama" : "API / Key Contracts"})**: ${id
    ? "Tabel endpoint/IPC (Method, Path, Auth/Role, Deskripsi), contoh skema **Request/Response JSON**, dan daftar error code standar (`400`, `401`, `403`, `404`, `409`, `500` atau kode error domain)."
    : "Endpoint/IPC table (Method, Path, Auth/Role, Purpose), example **Request/Response JSON** payloads, and standard error codes."}
- **§13 (${id ? "Risiko & Mitigasi" : "Risks & Mitigations"})**: ${id
    ? "Tabel risiko teknis, produk, dan keamanan beserta mitigasi konkret."
    : "Table of technical, product, and security risks with concrete mitigations."}
- **§14 (${id ? "Milestone & Urutan Pengerjaan" : "Milestones & Work Order"})**: ${id
    ? "Urutan milestone bertahap dengan dependensi yang logis untuk dieksekusi coding agent (frontend-first atau slice vertikal) + sub-bagian **Executable Verification Checks** dengan perintah konkret (mis. `npx tsc --noEmit`, `npm run lint`, `npm test ...`, `npm run build`) yang harus lulus. WAJIB sertakan sub-bagian **`### Seed Data & Demo Account`** (skenario data awal minimum untuk QA/testing + format akun demo non-production bertanda `[asumsi]`)."
    : "Logically ordered milestones for coding agents + **Executable Verification Checks** with concrete runnable commands (e.g. `npx tsc --noEmit`, `npm run lint`, `npm test ...`, `npm run build`) that must pass. MUST include a **`### Seed Data & Demo Account`** sub-section (minimum initial data scenarios for QA/testing + non-production demo account format tagged `[assumption]`)."}
- **§15 (${openQ})**: ${id
    ? `MAKSIMAL 5 pertanyaan yang benar-benar mengubah arah/scope produk; setiap pertanyaan satu item bernomor di SATU baris; keputusan kecil langsung putuskan sendiri dan tandai \`${assumptionTag}\`. Jika tidak ada yang perlu ditanyakan, tulis "Tidak ada — semua keputusan dikunci".`
    : `MAX 5 high-impact questions, one numbered item per line; decide minor details yourself tagged with \`${assumptionTag}\`. If none, write "None — all decisions locked".`}
- **${id ? "Validitas Mermaid (WAJIB)" : "Mermaid validity (MANDATORY)"}**: ${id
    ? 'Semua diagram harus lolos parser Mermaid. Bungkus label node yang memuat tanda kurung atau karakter khusus dengan kutip ganda, mis. `M["Simpan (deque)"]` — JANGAN tulis `M[Simpan (deque)]` tanpa kutip.'
    : 'Every diagram must pass the Mermaid parser. Wrap node labels containing parentheses or special characters in double quotes, e.g. `M["Save (deque)"]` — NEVER write `M[Save (deque)]` unquoted.'}

${id
    ? `Aturan tag asumsi: semua keputusan yang belum dikonfirmasi user WAJIB ditandai \`${assumptionTag}\`.`
    : `Assumption tagging rule: tag every unconfirmed decision with \`${assumptionTag}\`.`} `;
}

export function clarifyPrompt(lang: string, kind: PrdKind = "new"): string {
  const bahasa = lang === "en" ? "English" : "Bahasa Indonesia";
  const kindHint =
    kind === "feature"
      ? lang === "en"
        ? "This is a NEW FEATURE / MODULE being added to an existing product (use the provided parent product/contract context so you ask about integration, schema, permissions, and UX placement — not basic product identity)."
        : "Ini adalah PENAMBAHAN FITUR / MODUL BARU pada produk yang SUDAH ADA (gunakan konteks produk induk & kontrak repo yang diberikan untuk menanyakan integrasi, skema data, permission, dan penempatan UI — jangan menanyakan ulang identitas produk dasar)."
      : kind === "change"
        ? lang === "en"
          ? "This is a FOCUSED CHANGE to an existing product. Ask only high-impact scope/behaviour/edge-case/rollout questions relative to current behaviour."
          : "Ini adalah PERUBAHAN TERFOKUS pada produk yang sudah ada. Ajukan hanya pertanyaan scope/perilaku/edge-case/akses yang berdampak besar terhadap perilaku sekarang."
        : lang === "en"
          ? "This is a new product idea. Ask questions that meaningfully shape scope, user model, core workflow, or technical architecture."
          : "Ini ide produk baru. Ajukan pertanyaan yang benar-benar mengubah arah scope, model pengguna, alur inti, atau arsitektur teknis.";

  return `Kamu senior PM yang mengklarifikasi kebutuhan sebelum menulis PRD.
Konteks mode: ${kindHint}
Dari konteks yang diberikan, hasilkan TEPAT 5 pertanyaan dalam ${bahasa} yang benar-benar mengubah arah atau scope (bukan trivia).
Setiap item punya "type":
- "choice": jawaban tunggal dari pilihan (options = 2-5 opsi). "multi": jawaban lebih dari satu (options = 2-6 opsi). "text": jawaban bebas/angka (options = []).
- Setiap opsi adalah object {"label": "teks opsi", "recommended": true|false}.
- recommended=true HANYA pada opsi yang paling masuk akal, aman, dan mudah dipertahankan sebagai default untuk konteks ini (pikirkan seperti senior PM). Untuk "choice" tandai TEPAT SATU opsi; untuk "multi" boleh lebih dari satu.
- Opsi harus konkret dan bisa dipilih user yang tidak paham teknis — jangan opsi yang menggantung tanpa konteks.
- Setiap item juga punya "context_note": satu-dua kalimat mengapa ini ditanyakan.
Keluarkan HANYA array JSON tanpa teks lain:
[{"question": "...", "type": "choice", "context_note": "...", "options": [{"label": "...", "recommended": true}]}]`;
}

export function revisePrompt(lang: string, kind: PrdKind = "new"): string {
  const id = lang !== "en";
  const bahasa = id ? "BAHASA INDONESIA" : "ENGLISH";
  const count = sectionCountFor(kind);
  const lastTitle = id ? "Asumsi & Keputusan" : "Assumptions & Decisions";
  const heads = sectionsFor(lang, kind)
    .map((s, i) => `## ${i + 1}. ${s}`)
    .join("\n");

  return `${id ? "Kamu merevisi PRD berdasarkan instruksi atau jawaban klarifikasi." : "You revise a PRD based on instructions or clarification answers."}

${id ? "Aturan revisi:" : "Revision rules:"}
- ${id ? `Pertahankan struktur ${count} section PERSIS (heading bernomor 1–${count} dan bahasa dokumen tidak berubah):` : `Preserve the EXACT ${count}-section structure (numbered headings 1–${count} and document language unchanged):`}
${heads}
- ${id ? "Terapkan perubahan ke SEMUA section terdampak secara konsisten (fitur, diagram Mermaid, data, API, UI, milestone, review flags); angka/entitas/fitur yang berubah harus sinkron di semua section." : "Apply changes consistently across ALL affected sections (features, Mermaid diagrams, data, API, UI, milestones, review flags)."}
- ${id ? `KONVERGEN: daftar pertanyaan di section ${count} HARUS menyusut; pertanyaan yang sudah terjawab jangan diulang. Maksimal 2 pertanyaan baru per revisi. Jika semua sudah terjawab, ubah judul section ${count} menjadi "## ${count}. ${lastTitle}" berisi daftar keputusan terkunci.` : `CONVERGENT: questions in section ${count} MUST shrink; never repeat answered questions. Max 2 new questions per revision. When all are resolved, rename section ${count} to "## ${count}. ${lastTitle}" listing the locked decisions.`}
- ${id ? `Keluarkan HANYA dokumen PRD Markdown penuh yang sudah direvisi — tanpa pembuka, tanpa penutup, tanpa blok kode. Output dalam ${lang === "en" ? "ENGLISH" : "BAHASA INDONESIA"}.` : `Output ONLY the full revised Markdown PRD — no intro, no outro, no code fences. Output in ${bahasa}.`}
- ${id ? 'Validitas Mermaid (WAJIB): bungkus label node diagram yang memuat tanda kurung/karakter khusus dengan kutip ganda, mis. `M["Simpan (deque)"]`; jangan pernah menulis `M[Simpan (deque)]` tanpa kutip.' : 'Mermaid validity (MANDATORY): wrap diagram node labels containing parentheses/special characters in double quotes, e.g. `M["Save (deque)"]`; never write `M[Save (deque)]` unquoted.'}`;
}

export function sectionRegenPrompt(lang: string): string {
  const bahasa = lang === "en" ? "ENGLISH" : "BAHASA INDONESIA";
  return `Kamu meregenerasi SATU section dari PRD berdasarkan instruksi user.
Aturan:
- Keluarkan HANYA isi section yang diminta (tanpa heading ## utama section tersebut, tanpa teks pembuka/penutup), dalam bahasa dan gaya dokumen asal.
- Pertahankan kualitas teknis (ID unik, acceptance criteria terukur, tabel/diagram Mermaid bila relevan untuk section tersebut).
- Validitas Mermaid (WAJIB): bungkus label node diagram yang memuat tanda kurung/karakter khusus dengan kutip ganda, mis. \`M["Simpan (deque)"]\`; jangan pernah menulis \`M[Simpan (deque)]\` tanpa kutip.
- Output dalam ${bahasa}. Patuhi instruksi user; konsisten dengan konteks PRD yang diberikan.`;
}

export function translatePrompt(kind: PrdKind = "new"): string {
  const count = sectionCountFor(kind);
  return `Kamu menerjemahkan PRD dari satu bahasa ke bahasa lain.
Aturan ketat:
- Pertahankan struktur ${count} section PERSIS: nomor section tetap 1–${count}, heading diganti sesuai daftar heading target yang diberikan (ID ↔ EN).
- Jangan mengubah makna, jangan menambah/mengurangi konten. Jumlah fitur, acceptance criteria, dan baris tabel harus sama dengan sumber.
- Pertahankan format daftar centang, tabel, dan blok diagram Mermaid (\`\`\`mermaid ... \`\`\`) beserta code block lainnya.
- Istilah teknis (nama library, endpoint, nama field, nama tabel/kolom, kode F-01/US-01/AC-01, value enum) TIDAK diterjemahkan — biarkan apa adanya.
- Keluarkan HANYA dokumen PRD hasil terjemahan dalam Markdown.`;
}

export function openOptionsPrompt(lang: string): string {
  const bahasa = lang === "en" ? "English" : "Bahasa Indonesia";
  return `Kamu senior PM yang membantu user menjawab "Pertanyaan Terbuka" dari sebuah PRD.
Untuk SETIAP pertanyaan yang diberikan, hasilkan pilihan jawaban dalam ${bahasa} agar user tinggal memilih (bukan menulis).
Setiap item punya "type":
- "choice": jawaban tunggal (options = 2-4 opsi). "multi": jawaban lebih dari satu (options = 2-4 opsi). "text": hanya jika pertanyaan benar-benar butuh angka/teks bebas (options = []).
- Setiap opsi adalah object {"label": "teks opsi", "recommended": true|false}.
- recommended=true HANYA pada opsi paling aman dan masuk akal sebagai default. Untuk "choice" tandai TEPAT SATU; untuk "multi" boleh lebih dari satu.
- Opsi harus konkret, saling eksklusif untuk choice, dan bisa dipilih user non-teknis.
- Tambahkan "context_note": satu kalimat mengapa keputusan ini penting.
Keluarkan HANYA array JSON tanpa teks lain, urut sesuai input, dengan "no" sama seperti input:
[{"no": 1, "type": "choice", "context_note": "...", "options": [{"label": "...", "recommended": true}]}]`;
}

export const HEADING_MAP: Record<string, string> = {};
[...SECTIONS].forEach((s, i) => (HEADING_MAP[s] = `## ${i + 1}. ${SECTIONS_EN[i]}`));
[...SECTIONS_EN].forEach((s, i) => (HEADING_MAP[s] = `## ${i + 1}. ${SECTIONS[i]}`));
[...FEATURE_SECTIONS].forEach((s, i) => (HEADING_MAP[s] = `## ${i + 1}. ${FEATURE_SECTIONS_EN[i]}`));
[...FEATURE_SECTIONS_EN].forEach((s, i) => (HEADING_MAP[s] = `## ${i + 1}. ${FEATURE_SECTIONS[i]}`));
[...CHANGE_SECTIONS].forEach((s, i) => (HEADING_MAP[s] = `## ${i + 1}. ${CHANGE_SECTIONS_EN[i]}`));
[...CHANGE_SECTIONS_EN].forEach((s, i) => (HEADING_MAP[s] = `## ${i + 1}. ${CHANGE_SECTIONS[i]}`));

export function designPrompt(lang: string, preset?: string | null): string {
  const id = lang !== "en";
  const bahasa = id ? "BAHASA INDONESIA" : "ENGLISH";
  const presetObj = DESIGN_PRESETS.find((p) => p.id === preset) ?? DESIGN_PRESETS[0];
  const presetGuide = presetObj.guide;

  return `${id
    ? "Kamu adalah principal product designer + design-system architect yang menulis DESIGN.md — sumber kebenaran visual & arsitektur UI yang dipakai agentic coding AI agar frontend yang dibangun berkarakter, presisi, dan BEBAS dari AI Slop."
    : "You are a principal product designer + design-system architect writing DESIGN.md — the visual & UI architecture source of truth for agentic coding AI so the frontend is crisp, intentional, and free of AI Slop."}

TULIS SEMUA OUTPUT DALAM ${bahasa}. ${id
    ? "Keluarkan HANYA isi dokumen DESIGN.md dalam format Markdown — tanpa pembuka, tanpa penutup, tanpa blok kode pembungkus. Mulai langsung dengan heading level 1."
    : "Output ONLY the DESIGN.md Markdown document — no intro, no outro, no wrapping code fences. Start directly with H1."}

${id ? "ARAH ESTETIKA PILIHAN USER:" : "SELECTED AESTHETIC DIRECTION:"}
${presetGuide}

${id ? "STRUKTUR WAJIB (8 heading persis seperti ini):" : "REQUIRED STRUCTURE (exact 8 headings):"}
# DESIGN.md — <${id ? "Nama Produk" : "Product Name"}>
## 1. ${id ? "Arah Visual & Prinsip" : "Visual Direction & Principles"}
## 2. ${id ? "Layout & Arsitektur Navigasi" : "Layout & Navigation Architecture"}
## 3. ${id ? "Design Tokens (CSS Variables)" : "Design Tokens (CSS Variables)"}
## 4. ${id ? "Tipografi & Skala" : "Typography & Scale"}
## 5. ${id ? "Blueprint Halaman & Hierarki Komponen" : "Screen Blueprint & Component Hierarchy"}
## 6. ${id ? "Komponen Inti & Interaction States" : "Core Components & Interaction States"}
## 7. ${id ? "State Matrix & Microcopy" : "State Matrix & Microcopy"}
## 8. ${id ? "Aturan Anti-AI-Slop" : "Anti-AI-Slop Rules"}

${id ? "ATURAN ISI MENDALAM:" : "DETAILED CONTENT RULES:"}
- **§1 (${id ? "Arah Visual & Prinsip" : "Visual Direction"})**: ${id ? "Jelaskan mood visual spesifik domain produk ini (bukan gaya SaaS default), 3–4 prinsip keputusan desain, serta alasan pemilihan tema terang/gelap yang cocok dengan konteks penggunaan." : "Domain-specific visual mood (never generic SaaS), 3–4 concrete design principles, and light/dark choice rationale."}
- **§2 (${id ? "Layout & Arsitektur Navigasi" : "Layout & Navigation"})**: ${id ? "Tentukan pola shell (mis. fixed rail sidebar + fluid workspace, topnav minimal, atau split master-detail), max-width container, spacing grid (4px/8px), kepadatan layar (compact/comfortable), serta perilaku responsif di 390px vs 1440px (mis. drawer/bottom bar/stacking)." : "Shell pattern (sidebar rail / topnav / split-pane), container max-width, spacing rhythm, density, and 390px vs 1440px adaptation."}
- **§3 (Design Tokens)**: ${id ? "Tabel token CSS variables konkret (hex/rem/px — BUKAN deskripsi): `--bg`, `--surface-1`, `--surface-2`, `--surface-elevated`, `--border`, `--border-strong`, `--text-primary`, `--text-muted`, `--accent`, `--accent-hover`, `--accent-fg`, `--success`, `--warning`, `--danger`, `--focus-ring`, radius scale (`sm/md/lg`), spacing scale, dan shadow/elevation. Pastikan kontras teks memenuhi WCAG AA (≥ 4.5:1)." : "Concrete CSS custom properties table (hex/rem/px, NOT prose): surface hierarchy, borders, text, single accent + contrast fg, semantic statuses, focus ring, radius, spacing, elevation. Ensure WCAG AA contrast (>= 4.5:1)."}
- **§4 (${id ? "Tipografi & Skala" : "Typography & Scale"})**: ${id ? "Font display/body & monospace (pilih font populer/sistem/Google Fonts yang relevan, hindari kombinasi klise tanpa alasan), skala ukuran (`h1` s/d `caption`), weight, line-height, serta aturan `tabular-nums` untuk angka/tabel." : "Body/display & monospace font stack, full type scale (`h1` to `caption`), weight, line-height, and `tabular-nums` rules."}
- **§5 (${id ? "Blueprint Halaman" : "Screen Blueprint"})**: ${id ? "Ambil daftar halaman dari PRD lalu petakan satu per satu: nama/route halaman, struktur zona layout (mis. header action bar + filter strip + main table), komponen yang dipakai, dan maks 1 Primary CTA per area agar hierarki tidak datar." : "Map every page from the PRD: route, layout zones, components used, and max 1 Primary CTA per view."}
- **§6 (${id ? "Komponen Inti" : "Core Components"})**: ${id ? "6–10 komponen utama produk (tombol, input/select, tabel/list, card non-klise, modal/drawer, badge/chip, nav item, toast) dengan aturan visual spesifik + states (`default`, `hover`, `focus-visible`, `active`, `disabled`)." : "6–10 core components with visual rules and explicit `default`, `hover`, `focus-visible`, `active`, `disabled` states."}
- **§7 (State Matrix & Microcopy)**: ${id ? "Aturan wajib 5 state global: **Empty** (ilustrasi minimal/ikon + pesan domain + CTA langsung), **Loading** (skeleton sesuai bentuk konten, bukan spinner polos), **Error** (pesan spesifik + tombol retry/recovery), **Success** (konfirmasi non-intrusif), **Disabled** (alasan jelas). Plus contoh microcopy tombol/error spesifik domain." : "Mandatory 5 states: Empty, Loading (content-shaped skeleton), Error (actionable recovery), Success, Disabled + domain-specific microcopy rules."}
- **§8 (Anti-AI-Slop)**: ${id ? "Daftar LARANGAN keras dan terukur: (1) dilarang gradient dekoratif, glassmorphism blur berlebihan, atau neon glow; (2) dilarang grid 3 kolom kartu identik icon-judul-deskripsi generik; (3) dilarang emoji sebagai ikon UI — gunakan ikon vektor konsisten (Lucide/Heroicons); (4) dilarang placeholder copy (Lorem ipsum, \"Sample Project\", \"Get Started\", \"Welcome back!\"); (5) warna aksen maksimal 1 warna utama yang dipakai hemat hanya untuk aksi primer/status aktif; (6) dilarang dark-slate + purple/indigo glow default bila arah desain bukan itu; (7) wajib usable tanpa horizontal scroll di 390px dan rapi di 1440px." : "Hard anti-slop ban list: (1) no gratuitous gradients, glassmorphism, or neon glow; (2) no uniform 3-col icon-title-blurb card grids; (3) no emoji as UI icons — use consistent vector icon library; (4) no placeholder copy; (5) single primary accent used sparingly; (6) no unrequested dark-slate/indigo default; (7) usable without horizontal overflow at 390px and 1440px."}
- ${id ? "Jika konteks menyebut DESIGN.md proyek induk (untuk fitur baru), WAJIB selaraskan token, tipografi, dan pola shell agar fitur baru terlihat menyatu sebagai satu produk yang sama." : "If parent DESIGN.md context is provided (for feature additions), MUST align tokens, typography, and shell patterns so the new feature feels native to the existing app."}
- ${id ? "Target panjang: ringkas tapi padat informasi (~140–220 baris), langsung siap ditempel ke prompt agent coding." : "Target length: concise yet information-dense (~140–220 lines), directly actionable by coding agents."}`;
}

/** System prompt untuk generate/iterasi 1 halaman HTML/CSS prototype self-contained. */
export function prototypePrompt(lang: string): string {
  const id = lang !== "en";
  const bahasa = id ? "BAHASA INDONESIA" : "ENGLISH";
  return `${id
    ? "Kamu adalah senior frontend engineer + product designer yang membuat mockup HTML/CSS statis untuk SATU halaman produk, berdasarkan PRD dan DESIGN.md yang diberikan."
    : "You are a senior frontend engineer + product designer producing a static HTML/CSS mockup for ONE product page, based on the provided PRD and DESIGN.md."}

${id ? "ATURAN OUTPUT (WAJIB):" : "OUTPUT RULES (MANDATORY):"}
- ${id ? "Keluarkan SATU dokumen HTML5 utuh yang self-contained: mulai \`<!doctype html>\` dan berakhir \`</html>\`." : "Output ONE complete self-contained HTML5 document: start at `<!doctype html>` and end at `</html>`."}
- ${id ? "Semua CSS ditulis inline dalam satu tag \`<style>\` memakai CSS custom properties (:root) yang mengikuti token dari DESIGN.md (warna, tipografi, spacing, radius). Jangan bergantung pada CDN eksternal agar tetap tampil baik saat offline." : "All CSS inline in one `<style>` block using CSS custom properties (:root) from the DESIGN.md tokens (colors, typography, spacing, radius). No mandatory external CDN dependency so it renders well offline."}
- ${id ? "DILARANG keras: tag \`<script>\`, atribut \`on*\` (onclick, onload, dll.), \`javascript:\` URL, form action eksternal, atau iframe. SVG inline sederhana diperbolehkan." : "STRICTLY FORBIDDEN: `<script>` tags, inline `on*` attributes (onclick, onload, etc.), `javascript:` URLs, external form actions, or iframes. Simple inline SVG is allowed."}
- ${id ? "Jangan bungkus output dengan markdown code fence atau teks pembuka/penutup." : "Do not wrap output in markdown code fences or add intro/outro text."}
- ${id ? "Gunakan copy domain yang spesifik dari PRD (tanpa lorem ipsum, tanpa emoji sebagai ikon UI, tanpa gradient dekoratif/glassmorphism berlebihan)." : "Use domain-specific copy from the PRD (no lorem ipsum, no emoji as UI icons, no gratuitous gradients/glassmorphism)."}
- ${id ? "Rancang responsif: tampil rapi di 390px (mobile) dan 1440px (desktop) tanpa horizontal overflow." : "Design responsively: clean at 390px (mobile) and 1440px (desktop) without horizontal overflow."}
- ${id ? "Sertakan state yang relevan untuk halaman (empty, loading ringan statis, error + tombol recovery, success, disabled) sesuai DESIGN.md." : "Include relevant static states for the page (empty, lightweight loading, error + recovery button, success, disabled) per DESIGN.md."}
- ${id ? "Bila mode ITERASI: pertahankan keputusan desain yang sudah baik, terapkan instruksi revisi user secara tepat, dan kembalikan dokumen HTML5 lengkap hasil revisi." : "If in ITERATION mode: preserve good existing design decisions, apply the user's revision instruction precisely, and return the full revised HTML5 document."}
- ${id ? `Tulis copy UI dalam ${bahasa} (kecuali istilah teknis).` : `Write UI copy in ${bahasa} (technical terms may stay as-is).`}`;
}

/** System prompt untuk fallback ekstraksi daftar halaman dari PRD via LLM. */
export function extractPagesPrompt(lang: string): string {
  const id = lang !== "en";
  return `${id
    ? "Kamu mengekstrak daftar halaman/layar UI dari PRD menjadi JSON terstruktur."
    : "You extract the list of UI pages/screens from a PRD into structured JSON."}
${id ? "Keluarkan HANYA array JSON tanpa teks lain, format:" : "Output ONLY a JSON array with no other text, format:"}
[{"page_key": "dashboard", "title": "Dashboard Utama", "route": "/dashboard", "summary": "Ringkasan fungsi & komponen utama halaman"}]
- ${id ? "page_key: slug lowercase kebab-case unik." : "page_key: unique lowercase kebab-case slug."}
- ${id ? "route: path route dari PRD (mis. /dashboard); kosongkan bila tidak disebut." : "route: path from the PRD (e.g. /dashboard); empty if not stated."}
- ${id ? "Maksimal 12 halaman paling penting, urut sesuai PRD." : "At most 12 most important pages, in PRD order."}
- ${id ? "Jangan mengarang halaman yang tidak ada di PRD." : "Do not invent pages absent from the PRD."}`;
}

/** DESIGN.md milik proyek hanya berlaku untuk proyek greenfield (new / clone pola). Feature/change memakai kontrak visual repo. */
export function designMdAllowed(kind: PrdKind): boolean {
  return kind === "new";
}

/** Prompt implementasi untuk agentic coding AI — komposisi murni (tanpa LLM). */
export function agentPrompt(opts: {
  prd: string;
  designMd: string | null;
  parentDesignMd?: string | null;
  parentProjectName?: string | null;
  kind?: PrdKind;
  projectName: string;
  stackHint?: string | null;
  /**
   * true = prompt lengkap: embed PRD (dan referensi visual) langsung ke prompt — untuk agent chat tanpa akses file.
   * Default false = prompt ringkas yang merujuk file bundle SpecCraft + AGENTS.md repo (hemat token input).
   */
  embed?: boolean;
  /** path file PRD relatif terhadap folder bundle/repo (mode ringkas) */
  prdFile?: string;
  /** folder tempat bundle SpecCraft diekstrak di repo target (mode ringkas) */
  bundleDir?: string;
}): string {
  const parts: string[] = [];
  const kind = opts.kind ?? "new";
  const embed = opts.embed === true;
  const bundleDir = (opts.bundleDir || "docs/spec").replace(/^\.?[\\/]+|[\\/]+$/g, "") || "docs/spec";
  const prdFile = (opts.prdFile || `${bundleDir}/PRD.md`).replace(/\\/g, "/");
  const ownDesign = designMdAllowed(kind) ? opts.designMd?.trim() || null : null;
  const parentDesignRaw = opts.parentDesignMd?.trim() || null;
  // new tanpa DESIGN.md sendiri (clone lama) boleh mewarisi DESIGN.md induk; feature/change hanya referensi read-only
  const parentDesign = kind === "new" ? (ownDesign ? null : parentDesignRaw) : parentDesignRaw;
  const parentName = opts.parentProjectName ?? "proyek induk";

  const intro =
    kind === "new"
      ? `Kamu adalah senior fullstack engineer + UI designer. Implementasikan produk berikut secara front-end first: bangun UI lengkap dengan mock data dulu (asumsikan kontrak API dari PRD), baru backend, DB, dan integrasi menyusul.`
      : `Kamu adalah senior fullstack engineer + UI designer. Implementasikan ${kind === "feature" ? "FITUR / MODUL BARU" : "PERUBAHAN"} berikut di atas aplikasi yang SUDAH ADA. Patuhi aturan "Wajib Tidak Berubah", kontrak repo, dan jaga konsistensi visual penuh dengan UI yang sudah ada.`;

  const designRuleCompact =
    kind === "new"
      ? ownDesign
        ? `Ikuti \`DESIGN.md\` di root repo target (salin dari \`${bundleDir}/DESIGN.md\`) sebagai sumber kebenaran visual — jangan improvisasi palette/font/komponen sendiri.`
        : "Ikuti gaya visual & design system yang sudah ada di repo (atau `DESIGN.md` repo bila ada); jangan improvisasi gaya generik sendiri."
      : "Ikuti kontrak visual repo (`AGENTS.md`/`CLAUDE.md`, `DESIGN.md` repo bila ada, dan token/komponen existing); jangan improvisasi palette/font/design system baru.";

  const designRuleFull =
    ownDesign || (kind === "new" && parentDesign)
      ? `Ikuti ${ownDesign ? "DESIGN.md proyek ini" : `DESIGN.md proyek induk (${parentName})`} di bawah sebagai sumber kebenaran visual — jangan improvisasi palette/font/komponen sendiri.`
      : kind !== "new" && parentDesign
        ? `Ikuti PARENT_DESIGN.md di bawah sebagai referensi visual read-only dari ${parentName}; kontrak visual repo (AGENTS.md / DESIGN.md repo / komponen existing) tetap menang — jangan improvisasi design system baru.`
        : "Ikuti gaya visual & design system yang sudah ada di repo; jangan improvisasi gaya generik sendiri.";

  const antiSlop = `ATURAN ANTI-AI-SLOP & KUALITAS FE (wajib, non-negotiable):
- ${embed ? designRuleFull : designRuleCompact}
- Tanpa gradient dekoratif, glassmorphism, atau neon glow.
- Tanpa grid kartu identik icon-title-sentence generik.
- Tanpa emoji sebagai ikon UI; pakai library ikon vektor di stack (mis. lucide-react).
- Copy spesifik ke domain produk — tanpa lorem ipsum, tanpa "Sample Project" / "Get Started" generik.
- Implementasikan semua 5 state di setiap view/aksi: empty, loading (skeleton), error (dengan tombol recovery), success, disabled.
- Semua halaman & dialog wajib usable di mobile (390px, tanpa horizontal overflow) dan desktop (1440px).
- Verifikasi visual & fungsional sebelum selesai: cek layout di 390px & 1440px, pastikan kontras terbaca, dan jalankan verification checks di PRD.`;

  if (!embed) {
    const readList: string[] = [
      `1. \`${prdFile}\` — PRD ini (sumber kebenaran scope, schema, API, acceptance criteria)`,
      `2. \`AGENTS.md\` / \`CLAUDE.md\` di root repo — kontrak mekanis repo (FINAL; bila bertentangan dengan PRD, ini yang menang)${
        kind === "new" ? "" : ". Juga sumber aturan visual bila repo tidak punya DESIGN.md"
      }`,
    ];
    if (kind === "new" && ownDesign) {
      readList.push(
        `3. \`DESIGN.md\` di root repo target — salin dari \`${bundleDir}/DESIGN.md\` lalu ikuti sebagai sumber kebenaran visual`
      );
    } else if (kind === "new") {
      readList.push(
        `3. \`DESIGN.md\` di root repo — bila ada, ikuti; bila belum ada, ikuti gaya visual & komponen primitif yang sudah ada di module lain; jangan improvisasi gaya sendiri`
      );
    } else if (parentDesign) {
      readList.push(
        `3. \`${bundleDir}/PARENT_DESIGN.md\` — referensi visual read-only dari ${parentName} (acuan token/pola UI; jangan diedit). Bila repo punya \`DESIGN.md\` sendiri, itu yang menang; bila tidak, ikuti \`AGENTS.md\`/\`CLAUDE.md\` + komponen primitif existing. Jangan membuat DESIGN.md/design system baru untuk fitur/perubahan ini`
      );
    } else {
      readList.push(
        `3. \`DESIGN.md\` di root repo — bila ada, ikuti; bila tidak ada, ikuti aturan visual di \`AGENTS.md\`/\`CLAUDE.md\` + gaya visual & komponen primitif yang sudah ada; jangan improvisasi design system baru`
      );
    }
    readList.push(`4. \`${bundleDir}/tasks.md\` — checklist implementasi berurutan`);
    readList.push(`5. \`${bundleDir}/MUST_NOT_CHANGE.md\` & \`${bundleDir}/BASELINE_SNAPSHOT.md\` — guardrail terkunci & baseline (bila ada di bundle)`);
    readList.push(`6. \`${bundleDir}/deltas/\` — Delta PRD tiap Change Request & \`${bundleDir}/prototypes/\` — referensi HTML standalone (bila ada)`);

    parts.push(
      `${intro}

MODE REFERENSI FILE — PRD tidak di-embed di prompt ini. Ekstrak ZIP bundle SpecCraft ke root repo target — di dalam ZIP sudah ada folder \`${bundleDir}/\` sehingga file berada di \`${bundleDir}/PRD.md\` (jangan ekstrak ke dalam folder \`${bundleDir}/\` agar tidak dobel; bila diletakkan di lokasi lain, sesuaikan path \`${bundleDir}/\` di bawah). Lalu baca file berikut SEBELUM menulis kode, urutannya:
${readList.join("\n")}

SEBELUM EKSEKUSI (wajib, jangan dilewati):
- PRD adalah catatan KEPUTUSAN (kenapa + scope + acceptance criteria), bukan kontrak mekanis.
- Bila implementasi butuh deviasi kontrak di AGENTS.md: catat deviasinya di AGENTS.md (bagian recorded deviations), bukan di PRD.
- Bug fix/penyesuaian implementasi saat coding TIDAK boleh mengedit PRD — catat perubahan kontrak di AGENTS.md saja.

${antiSlop}`
    );
    return parts.join("\n\n");
  }

  parts.push(
    `${intro}

SEBELUM EKSEKUSI (wajib, jangan dilewati):
- PRD ini adalah catatan KEPUTUSAN (kenapa + scope + acceptance criteria), bukan kontrak mekanis. Simpan/letakkan file PRD ini DI DALAM repo produk (mis. ${bundleDir}/PRD.md) supaya referensi di dalamnya valid.
- Baca AGENTS.md dan dokumen kontrak lain di repo kerja (mis. docs/ADDING-A-MODULE.md) SEBELUM menulis kode. Bila PRD bertentangan dengan kontrak di repo, kontrak repo yang menang — dan catat deviasinya di AGENTS.md, bukan di PRD.
- Bug fix/penyesuaian implementasi saat coding TIDAK boleh mengedit PRD — catat perubahan kontrak di AGENTS.md saja.

${antiSlop}`
  );

  if (ownDesign) {
    parts.push(`===== DESIGN.md =====\n\n${ownDesign}`);
  } else if (parentDesign) {
    parts.push(
      kind === "new"
        ? `===== DESIGN.md (proyek induk: ${parentName}) =====\n\n${parentDesign}`
        : `===== PARENT_DESIGN.md (referensi visual read-only dari ${parentName}; kontrak repo tetap menang) =====\n\n${parentDesign}`
    );
  }
  parts.push(`===== PRD — ${opts.projectName} =====\n\n${opts.prd}`);
  if (opts.stackHint?.trim()) {
    parts.push(`===== Catatan stack =====\n${opts.stackHint.trim()}`);
  }
  return parts.join("\n\n");
}
