# DESIGN.md — SpecCraft AI
## Editorial Technical Blueprint Design System (Anti-AI-Slop Manifesto)

> **Filosofi Inti:** SpecCraft AI adalah **meja gambar digital untuk arsitek produk**, bukan landing page AI generik penuh gradien ungu. Tampilan harus terasa *tenang, tajam, taktil seperti kertas drafting bersih*, cepat dioperasikan dengan keyboard, dan membuat dokumen teknis yang panjang terasa **nyaman dibaca & membanggakan untuk dikirim ke klien**.

---

## 1. Anti-AI-Slop Manifesto (Aturan Keras: DO vs DON'T)

AI *coding agent* dan generator UI sering jatuh ke pola visual yang membosankan dan mudah dikenali sebagai *"AI Slop"*. Aturan berikut **wajib dipatuhi** di setiap halaman dan komponen.

| ❌ DILARANG (Ciri AI Slop) | ✅ WAJIB DIPAKAI (SpecCraft Standard) |
| :--- | :--- |
| Gradien ungu → biru → pink, neon glow, atau orb kabur di background | Warna datar (*solid tactile surfaces*) dengan kontras bersih & tekstur titik/grid kertas 3% *opsional* hanya di area kanvas |
| Glassmorphism buram berlapis-lapis (`backdrop-blur` di setiap card) | Border hairline `1px` tajam (`#E6E3DC` light / `#2A2926` dark) tanpa shadow berat |
| Hero tengah generik: *"Unleash the Power of AI 🚀"* + 3 kartu fitur sejajar dengan ikon bulat berwarna | **Asymmetric Editorial Hero** + pratinjau *interaktif nyata* (tab toggle **Bikin Baru 0→1** vs **Tambah Fitur 1→N** lengkap dengan diff `Must Not Change`) |
| Emoji berserakan di tombol, menu, judul, atau status badge | Ikon garis tipis konsisten (**Lucide**, `stroke-width: 1.5`) + label teks tajam |
| Semua teks memakai font `Inter` ukuran seragam & tracking default | Pairing tipografi editorial: **Newsreader** (display/judul PRD) + **Plus Jakarta Sans** (UI tajam) + **JetBrains Mono** (ID task, route, risiko, schema, diff) |
| Spinner berputar besar / teks *"AI is thinking..."* berkedip | **Calm Progressive Streaming**: baris skeleton proporsional + cursor tipis `|` + indikator tahap nyata (*"Memetakan tabel yang terdampak…"*) |
| Rounded sudut raksasa (`rounded-3xl`) di setiap panel workspace | Radius disiplin & arsitektural: `4px` (badge/tag), `6px` (input/button), `8px` (panel/editor), `12px` (modal/popover saja) |
| Empty state menyedihkan (*"Belum ada proyek"*) dengan ilustrasi kartun | Empty state yang **langsung bisa dipakai**: kartu *quick-start* 1 klik (POS UMKM, SaaS Dashboard, atau *Paste PRD Lama*) |
| Teks tombol kaku hasil terjemahan mesin (*"Kirimkan Permintaan Anda"*) | Bahasa Indonesia kasual-profesional, singkat & kata kerja jelas (*"Lanjut ke Klarifikasi"*, *"Kunci Scope"*, *"Cek Risiko"*, *"Gabungkan ke Master"*) |

---

## 2. Sistem Warna & Design Tokens (Light-First + Graphite Dark)

### 2.1 Mode Terang — *Warm Drafting Paper* (Default)
Kenapa *light-first* krem hangat? Karena pengguna membaca & mengedit PRD panjang; putih murni `#FFFFFF` membuat mata cepat lelah, sementara krem tipis `#FAF9F6` memberi karakter editorial yang mahal dan nyaman.

```css
:root {
  /* Surfaces */
  --bg-canvas:        #FAF9F6; /* Kertas drafting hangat — background utama */
  --bg-surface:       #FFFFFF; /* Panel editor, dialog, sheet */
  --bg-subtle:        #F2F0EA; /* Sidebar, header tabel, code block ringan */
  --bg-hover:         #EAE7DF; /* Hover state item list & tombol ghost */

  /* Borders (Architectural Hairlines) */
  --border-subtle:    #ECE9E2;
  --border-default:   #DFDBD2;
  --border-strong:    #C7C1B5;

  /* Ink (Text Hierarchy) */
  --ink-primary:      #171614; /* Kontras > 16:1 terhadap canvas */
  --ink-secondary:    #4D4A44; /* Body text sekunder & deskripsi */
  --ink-muted:        #7A766E; /* Label, meta, placeholder (cek WCAG AA!) */
  --ink-inverse:      #FAF9F6;

  /* Brand & Single Signal Accent — Draftsman Vermilion */
  --accent-primary:   #C4452C; /* Primary CTA, active stepper, focus bar */
  --accent-hover:     #A63721;
  --accent-soft:      #F9EAE6; /* Tint tipis untuk state aktif */

  /* Functional Semantic Colors (Tinted Archival Inks) */
  --info-ink:         #1E4E79; /* Blueprint Cobalt — Mode Delta, Link, Info */
  --info-soft:        #E8F0F7;

  --safe-ink:         #256044; /* Archival Sage — SAFE risk, Shipped, Done */
  --safe-soft:        #E7F2EC;

  --warn-ink:         #8F5F00; /* Amber Ochre — NEEDS_REVIEW, Out of Sync */
  --warn-soft:        #FBF3E0;

  --danger-ink:       #992024; /* Crimson Seal — BLOCKED, Must Not Change */
  --danger-soft:      #FBEAEA;
}
```

### 2.2 Mode Gelap — *True Drafting Graphite* (Tanpa Tint Biru)
```css
[data-theme="dark"] {
  --bg-canvas:        #121210;
  --bg-surface:       #1A1917;
  --bg-subtle:        #22211E;
  --bg-hover:         #2B2A26;

  --border-subtle:    #252420;
  --border-default:   #32302B;
  --border-strong:    #48453E;

  --ink-primary:      #F2F0EA;
  --ink-secondary:    #B9B5AC;
  --ink-muted:        #848078;
  --ink-inverse:      #121210;

  --accent-primary:   #DF6349;
  --accent-hover:     #EC7A62;
  --accent-soft:      #2F1D19;

  --info-ink:         #7BB0DE;
  --info-soft:        #192734;

  --safe-ink:         #74BA96;
  --safe-soft:        #182921;

  --warn-ink:         #E5B85C;
  --warn-soft:        #2C2515;

  --danger-ink:       #E88286;
  --danger-soft:      #2E1A1B;
}
```

> **Aturan Proporsi Warna (60-30-10):** 85%+ layar harus berupa *canvas/surface/ink netral*. Warna Vermilion `#C4452C` **hanya** untuk 1 aksi utama per layar & penanda aktif. Warna semantik (Sage/Amber/Crimson/Cobalt) **hanya** muncul di badge risiko, diff lines, dan `Must Not Change` seal.

---

## 3. Tipografi & Skala Baca Nyaman

### 3.1 Font Pairing
- **Editorial Display (`--font-serif`):** `Newsreader` (Google Fonts, optical sizing) — dipakai di headline Landing Page, judul proyek di header dokumen, dan H1 pratinjau PRD. Memberi wibawa *dokumen arsitektur/publikasi premium*.
- **UI & Body (`--font-sans`):** `Plus Jakarta Sans` — sangat jernih untuk Bahasa Indonesia, ramah dibaca di ukuran `13px–15px` untuk navigasi, form, tabel, dan isi editor.
- **Technical Mono (`--font-mono`):** `JetBrains Mono` — dipakai khusus untuk ID (`PRD-01`, `CR-004`, `T-12`), path file (`app/checkout/page.tsx`), badge risiko (`NEEDS_REVIEW`), route API, SQL, dan Mermaid code.

### 3.2 Skala Tipografi
| Role | Font | Size / Line-height | Weight | Tracking |
| :--- | :--- | :--- | :--- | :--- |
| Hero Headline | `Newsreader` | `clamp(2.5rem, 5vw, 4rem)` / `1.06` | `500` | `-0.025em` |
| Page Title | `Newsreader` | `28px` / `1.2` | `500` | `-0.015em` |
| PRD Preview H1 | `Newsreader` | `26px` / `1.25` | `600` | `-0.01em` |
| Section Heading | `Plus Jakarta Sans` | `16px` / `1.35` | `600` | `-0.01em` |
| Body / Prose PRD | `Plus Jakarta Sans` | `14.5px` / `1.7` | `400` | `0` |
| UI Control / Table | `Plus Jakarta Sans` | `13px` / `1.45` | `500` | `0` |
| Micro Label / Mono Tag | `JetBrains Mono` | `11.5px` / `1.2` | `500` | `0.02em` |

**Aturan Lebar Baca:** Konten prose PRD (mode preview/share) wajib dibatasi `max-width: 68ch` agar mata nyaman memindai dari kiri ke kanan tanpa terlalu melebar di monitor ultrawide.

---

## 4. Grid, Spacing, Elevation & Motion

- **Base Grid:** Kelipatan `4px` (`4, 8, 12, 16, 20, 24, 32, 48, 64, 96`).
- **Layout Frame Workspace:**
  - Top Bar: tinggi tetap `48px`, `border-b` 1px, sticky.
  - Left Stepper Rail: `236px` (bisa di-collapse ke icon rail `52px` untuk layar laptop 13").
  - Center Editor / Document: fleksibel (`min-w-[420px]`).
  - Right Inspector / Contextual Rail: `300px` (khusus Mode Delta: menampilkan **`Must Not Change`**, Risk Gate, & Impacted Files; di Mode Greenfield: AI Refine Drawer / Outline).
- **Elevation (Hampir Datar):**
  - Panel biasa: `border: 1px solid var(--border-default)`, **tanpa shadow**.
  - Popover / Command Palette / Modal saja: `0 12px 32px -8px rgba(23, 22, 20, 0.12)` + border `1px`.
- **Motion System (Cepat & Disiplin):**
  - Easing standar: `cubic-bezier(0.22, 1, 0.36, 1)`.
  - Hover/Focus/Toggle: `120ms`.
  - Drawer / Tab Indicator / Accordion: `180ms–220ms`.
  - Wajib hormati `@media (prefers-reduced-motion: reduce)`.
  - **Tanpa** animasi melayang terus-menerus, partikel, atau confetti norak (cukup subtle ink check-mark saat task selesai atau Merge ke Master berhasil).

---

## 5. Komponen Inti & Anatomi Visual

### 5.1 Dual-Mode Selector Pill (Ciri Khas SpecCraft)
Di atas dashboard & tombol `+ Proyek Baru`, tampilkan *segmented switch* tegas:
- **Tab 1 — `Bikin Baru` (`0→1`)**: aksen Vermilion halus saat aktif, sublabel *"Mulai dari ide atau template"*.
- **Tab 2 — `Tambah Fitur` (`1→N`)**: aksen Blueprint Cobalt saat aktif, sublabel *"Lanjut dari app existing / upload snapshot"*.

### 5.2 Risk Gate Stamp (Khusus Mode Delta PRD)
Bukan badge bulat warna neon, melainkan **stempel teknis mono** dengan border 1px & indikator titik `6px`:
- `● SAFE` — Archival Sage (`--safe-soft` bg, `--safe-ink` teks): *"UI/copy saja · aman dieksekusi"*
- `● NEEDS_REVIEW` — Amber Ochre (`--warn-soft`, `--warn-ink`): *"Menyentuh Auth / DB / Payment"*
- `● BLOCKED` — Crimson Seal (`--danger-soft`, `--danger-ink`): *"2 pertanyaan belum terjawab"*

### 5.3 Pinned `Must Not Change` Rail
Panel kanan berdesain tegas dengan garis kiri vertikal `3px` berwarna Crimson Seal (`--danger-ink`):
- Menampilkan daftar hal yang **haram dirusak** coding agent (route URL, tabel DB, webhook, perilaku lama).
- Tiap item berupa baris mono ringkas + tombol lock icon (user bisa tambah manual atau centang wajib masuk ke prompt eksekusi).

### 5.4 Out-of-Sync Banner (Non-Blocking & Solutif)
Muncul tepat di atas editor (strip tinggi `36px`, bg `--warn-soft`) saat user mengedit Scope MVP tapi User Flow/Tasks belum diperbarui:
> `⚠ Scope MVP berubah 2 menit lalu · User Flow & Tasks belum sinkron`  `[Sinkronkan Sekarang]` `[Abaikan]`

### 5.5 Streaming Output State (Anti-Gimmick)
Saat AI sedang menulis section:
- Header section menampilkan status monospace tenang: `MENULIS · 142 kata · ±6 dtk` + tombol `[Hentikan]`.
- Teks mengalir langsung ter-format rapi, diikuti caret vertikal tipis `2px` warna Vermilion.
- Setelah selesai, tampil strip halus 1 baris: `✓ Tersimpan v2 · [Bandingkan v1] [Regenerasi]`.

### 5.6 Keyboard-First Command Palette (`Cmd/Ctrl + K`)
Aksi instan tanpa harus mengklik sidebar:
- Lompat ke step/section (`Flow`, `ERD`, `UI Spec`, `Tasks`, `Export`)
- Buat Change Request baru (`Tambah Fitur Delta`)
- Copy `Master Starter Prompt` atau `Delta Prompt`
- Toggle Light / Dark Graphite Mode

---

## 6. Blueprint Layout Tiap Halaman Utama (UX Flow)

> **Catatan Hasil Recon `PRDForge`:** Versi sebelumnya memakai dark-indigo glow (`#0c0c10` + `#6366f1`), emoji sebagai ikon, dan 1 halaman workspace monolitik `1.476 baris` tanpa panduan langkah selanjutnya. Desain v3.0 menggantinya dengan **Guided Stage Stepper**, **Sticky Next-Action Bar**, **Lucide thin icons**, dan **HTML Prototype Viewer terintegrasi**.

### 6.0 Sticky "Next Recommended Action" Bar (Penghilang Rasa Bingung)
Muncul tipis (`40px`, border bawah 1px) tepat di bawah header workspace, otomatis berubah mengikuti kondisi nyata proyek:
- *Belum ada konteks existing (mode `feature`/`change`)* → `Belum ada konteks app lama · [Upload Snapshot / Recon Repo]`
- *Ide siap, belum diklarifikasi* → `Langkah berikutnya: jawab 5 pertanyaan penting · [Mulai Klarifikasi]`
- *PRD ada, masih ada Pertanyaan Terbuka* → `Skor 72/100 · 4 pertanyaan terbuka belum terkunci · [Jawab Sekarang]`
- *PRD siap (`kind: "new"`) tapi `DESIGN.md` / Prototype kosong* → `PRD terkunci · Buat aturan visual & preview halaman · [Susun DESIGN.md]`
- *PRD siap (`feature`/`change`)* → DESIGN.md tidak digenerate (ikuti kontrak visual repo + `PARENT_DESIGN.md` read-only) · `[Buka Prototype Studio]`
- *Ada `feature`/`change` berstatus `Shipped`* → `Perubahan selesai · [Gabungkan ke Master PRD]`

### 6.1 Landing Page (`/`) — Asymmetric Editorial *(rencana aspirational; rute `/` saat ini Dashboard Workspace — lihat 6.2)*
```text
+-----------------------------------------------------------------------+
|  [■] SpecCraft          Alur   Template   Contoh   Harga    [Masuk]   |
+-----------------------------------------------------------------------+
|                                                                       |
|  Bikin aplikasi baru              +---------------------------------+ |
|  atau tambah fitur                | (•) Bikin Baru   ( ) Tambah     | |
|  tanpa bikin PRD ulang.           |---------------------------------| |
|                                   | CR-004 · Tambah QRIS Checkout   | |
|  Ubah ide mentah atau snapshot    | ● NEEDS_REVIEW  (payment, DB)   | |
|  app lama jadi spesifikasi rapi,  |                                 | |
|  batas aman, dan task siap pakai  | MUST NOT CHANGE                 | |
|  untuk Cursor & Claude Code.      | ├ /api/orders/cash (tetap)      | |
|                                   | └ tabel users (jangan diubah)   | |
|  [Mulai Proyek Baru]              |                                 | |
|  Lihat contoh hasil →             | + Tambah kolom payment_method   | |
|                                   +---------------------------------+ |
+-----------------------------------------------------------------------+
|  DUA ALUR, SATU DOKUMEN INDUK                                         |
|  01. Ide → Klarifikasi → PRD → ERD → Task (0→1)                       |
|  02. Upload Snapshot → Cek Risiko → Delta PRD → Merge Master (1→N)    |
+-----------------------------------------------------------------------+
|  PREVIEW INTERAKTIF (Tabbed Paper Viewer: PRD / Flow / UI / Delta)    |
+-----------------------------------------------------------------------+
|  CONTOH TEMPLATE SIAP PAKAI (Grid 3x2 kartu garis tipis + meta)       |
+-----------------------------------------------------------------------+
|  HARGA RINGKAS (Tabel komparasi bersih, tanpa badge "BEST VALUE"norak)|
+-----------------------------------------------------------------------+
```
*Kenapa unggul secara UX:* Pengunjung langsung **melihat dan mengklik hasil asli** (termasuk mode *Tambah Fitur* & stamp `NEEDS_REVIEW` / `Must Not Change`) di layar pertama tanpa scroll mencari penjelasan!

### 6.2 Dashboard Workspace (`/`)
- **Header Ringkas:** Judul *Workspace Proyek*, indikator model aktif mono yang bisa diklik ke `/settings` (mis. `deepseek-v4.1-flash · reasoning: medium`), tombol `Tambah Fitur (1→N)` dan tombol primary `[+ Proyek Baru]` (membuka modal *Pilih Alur Spesifikasi* / Dual-Mode Picker). *(Private app — tanpa counter kredit/billing.)*
- **Search & Filter Horizontal Tipis:** input pencarian nama/ide + `Semua` · `Ide` · `Klarifikasi` · `Draft` · `Final`.
- **Daftar Proyek (Tipe Editorial Row/Grid Bersih):**
  - Judul proyek + badge jenis/mode (`0→1`, `1→N`, atau `CLONE`) + status dot + tag bahasa + badge `DESIGN.MD` (hanya proyek `new` yang punya DESIGN.md) + total ekspor + timestamp update + aksi hapus berkonfirmasi. Empty state menampilkan quick-start `Bikin Aplikasi Baru (0→1)`, `Recon Repo App Lama (1→N)`, dan 3 template cepat.

### 6.3 Modal Dual-Mode Project Picker
Saat user klik `[+ Proyek Baru]`, muncul 2 kartu besar berdampingan:
1. **Bikin Aplikasi Baru (`0→1`)** — *"Ceritakan ide dari nol atau mulai dari template siap pakai."* → Masuk Greenfield Wizard.
2. **Tambah Fitur di App Existing (`1→N`)** — *"Upload/tempel PRD lama, schema DB, atau struktur folder agar fitur baru aman & tidak merusak yang sudah jalan."* → Masuk Delta Snapshot Setup.

### 6.4 Workspace Split-View (`/projects/[slug]`)
- **Left Rail (`~244px` — Guided Stage Stepper):**
  - Identitas proyek + badge jenis (`new` / `feature` / `change` / `clone`) + versi baseline (`v1`).
  - `01 Ide & Konteks` *(termasuk Snapshot Upload / Repo Recon / Contract Import)*
  - `02 Klarifikasi AI` *(5 Q&A ★ rekomendasi; opsional)*
  - `03 PRD & Diff` *(Editor Markdown / Preview / Versi / Translate ID↔EN)*
  - `04 Validasi & Open Q` *(Skor 0–100 + Pre-Flight Check + open questions)*
  - `05 DESIGN.md & UI` *(untuk `kind: "new"`: token anti-slop + 81 preset arah visual (8 kategori × 10 + Otomatis) + generate streaming)*. Untuk `feature`/`change`, tahap `05` tampil sebagai **`Kontrak Visual`** yang menampilkan aturan kontrak visual repo target + referensi `PARENT_DESIGN.md` read-only bila tersedia (tanpa generate `DESIGN.md` baru).
  - `06 Export & Tasks` *(link ke halaman Export)* + link `↗ Prototype Studio` *(`/projects/[slug]/prototype`)*.
  - Sub-daftar **Iterasi Delta (1→N)**: `Tambah Fitur Baru` / `[+ Fitur / CR Baru]` + daftar `CR-001`, `CR-002` dengan dot status risiko.
- **Center Canvas:**
  - **Sticky Next Recommended Action Bar** (1 aksi tegas).
  - Sub-toolbar tipis: toggle `Preview` | `Tulis` | `Split` | `Versi` | `Diff` | `Thinking` (live reasoning stream), indikator auto-save, tombol terjemahan ID↔EN, `[Regenerasi]`, `[Riwayat]`.
  - Editor Markdown bersih (`max-w-[68ch]` di preview) dengan diagram Mermaid `securityLevel: "strict"` ter-render langsung.
- **Right Rail (`304px` — Contextual Inspector):**
  - **Quality Score Ring/Meter Tipis** (0–100 + Testability / Ambiguity / Readiness / Verif. Cmd — tiap warning **bisa diklik untuk lompat ke section!**) dan **Pre-Flight Check** pada mode master.
  - **Pinned `Must Not Change`** selalu tersedia (editable di master; rail terkunci saat view Delta) + pada view Delta: **Risk Gate Stamp** dan daftar **`Files Likely to Change`**.
  - Tombol shortcut **Copy Agent Prompt (ringkas)** / **Copy Delta Prompt**.

### 6.5 Prototype Studio (`/projects/[slug]/prototype`)
- Layout full-height: sidebar daftar halaman (ekstrak dari PRD / tambah manual / hapus) + toolbar preview (`390px` mobile / `Desktop`, `Preview` | `HTML` | `Thinking`, mode `Free Roam` | `Scroll`, version/model tag, fullscreen, Copy, `.html`) + bar instruksi iterasi.
- **Free Roam (default):** kanvas drafting bebas seperti Figma — artboard mengikuti tinggi penuh konten HTML (tanpa scroll di dalam iframe), unit `vh` dinormalisasi ke tinggi device (desktop 800 / mobile 844), drag untuk pan, scroll untuk pan, `Ctrl/⌘ + scroll` untuk zoom, tombol `Fit`/zoom 5–250%; iframe tampilan `sandbox=""`.
- **Scroll:** prototype tetap di-scroll di dalam iframe (`sandbox=""`), bingkai desktop hingga 1280px (1440px saat fullscreen) / mobile 390px.
- **Fullscreen:** overlay memenuhi viewport (Esc untuk tutup) dengan pilihan viewport dan mode kanvas yang sama.
- **Thinking:** tab menampilkan token reasoning live selama generate/iterasi; otomatis kembali ke Preview setelah selesai.

### 6.6 Halaman Export & Handoff (`/projects/[slug]/export`)
Dibuat seperti *packaging desk*:
- Kiri: Checklist isi paket `.ZIP` — `docs/spec/PRD.md` (dengan frontmatter), `docs/spec/tasks.md`, `docs/spec/AGENT_PROMPT.txt` (ringkas default, merujuk `docs/spec/` + `AGENTS.md` repo), `docs/spec/DESIGN.md` (hanya `new`) atau `AGENTS.md repo` + `docs/spec/PARENT_DESIGN.md` (referensi read-only dari produk induk untuk non-new), `docs/spec/MUST_NOT_CHANGE.md`, `docs/spec/deltas/CR-*.md`, `docs/spec/prototypes/*.html`; bundle juga menyertakan `docs/spec/README.md` dan `docs/spec/BASELINE_SNAPSHOT.md` bila ada. Petunjuk: ekstrak ZIP ke root repo target (folder `docs/spec/` sudah ada di dalam ZIP) lalu tempel `docs/spec/AGENT_PROMPT.txt`.
- Kanan: Preview **Agent Prompt** dengan toggle `Ringkas` (default — hemat token input, merujuk file bundle) / `Lengkap` (embed PRD penuh untuk agent chat tanpa akses file), tombol utama `[Download .ZIP Bundle]` dan sekunder `[Copy Prompt]`, `PRD.md`, `DESIGN.md`, `tasks.md`, `Cetak / PDF` (print browser).

---

## 7. Standar Aksesibilitas & Kualitas UX (WAJIB)
- **Kontras:** Minimal `4.5:1` untuk semua teks tubuh, label muted, dan badge (cek khusus warna Amber Ochre & Sage).
- **Focus Ring:** Jelas & tegas (`2px solid var(--accent-primary)`, `outline-offset: 2px`) saat navigasi `Tab`.
- **Responsif:**
  - Desktop `≥ 1280px`: Full 3-column workspace.
  - Laptop `1024–1279px`: Right rail otomatis jadi drawer toggle.
  - Tablet/Mobile `< 1024px`: 1-column + bottom sheet stepper & toggle `Edit/Preview`.
- **Feedback Mikro:** Setiap klik `Copy` berubah jadi `✓ Tersalin` selama `1.8s` (tanpa toast spam menutupi tombol).
- **Perlindungan Data User:** Pindah halaman saat ada perubahan belum tersimpan → auto-save instan sebelum navigasi; hapus proyek / regenerasi besar → konfirmasi ringan atau *version snapshot* otomatis (1 klik Undo).
