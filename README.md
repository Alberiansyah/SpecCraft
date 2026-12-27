# SpecCraft AI v3.0

Aplikasi privat single-user untuk menyusun **PRD, DESIGN.md, dan prototype HTML** yang siap dipakai *agentic coding AI* — baik untuk aplikasi baru (greenfield) maupun penambahan fitur / perubahan di aplikasi yang sudah berjalan (brownfield, Delta PRD `1→N`).

---

## Fitur Utama

### Greenfield (`new`, `clone`)
- Tulis ide atau pakai **19 template siap pakai** → **Klarifikasi AI** (5 pertanyaan keputusan dengan rekomendasi ★) → **Generate PRD** (streaming + tab **Thinking** live, auto-continue sampai 15 section lengkap) → **DESIGN.md** (khusus greenfield/clone) → **Prototype Studio** (HTML/CSS self-contained per halaman) → **Export / Agent Prompt**.
- Mode `clone`: turunkan proyek baru dari **PRD selesai** yang sudah ada atau langsung dari **folder lokal / URL Git repo** (untuk rombak total / pindah stack), dengan badge `CLONE` terpisah. Clone Pola selalu menghasilkan proyek greenfield (`kind: "new"`); `DESIGN.md` sumber hanya disalin bila sumber memang `new`, dan preset visual sumber diwarisi bila tidak diganti.

### Brownfield Delta PRD (`feature`, `change`, Change Request `CR-xxx`)
- Sumber konteks: **Recon repo lokal/Git aman 2-pass** (rekomendasi; `.env*`, `*.pem`, `*.key`, `id_rsa*`, `*credentials*`, `*secret*` diblokir) atau **Snapshot upload/paste** (dengan masking secret otomatis).
- **Risk Gate**: `SAFE` / `NEEDS_REVIEW` / `BLOCKED` (guardrail deterministik + LLM), plus rail **Must Not Change** yang dikunci dan **Pre-Flight Contradiction Check** sebelum generate.
- Generate **Delta PRD** (streaming dengan dukungan batal `req.signal`), jawab pertanyaan terbuka per CR, lalu **Merge Delta** idempoten (`409` jika sudah digabung) kembali ke Master PRD.
- **DESIGN.md tidak digenerate** untuk `feature`/`change`: kontrak visual mengikuti repo target (`AGENTS.md`/`CLAUDE.md`, `DESIGN.md` repo bila ada, komponen existing). Jika produk induk punya `DESIGN.md`, file itu disertakan sebagai **`PARENT_DESIGN.md`** referensi visual read-only (bukan `DESIGN.md` baru).
- Impor kontrak repo otomatis/manual (mis. `AGENTS.md`) dan sumber URL Git didukung (di-clone ke cache lokal).

### Workspace Proyek
- **Konteks & Klarifikasi**: tidak me-reset tab aktif saat data direfresh (`loadAll`), status `draft`/`final` tidak diturunkan saat menyimpan jawaban klarifikasi.
- **PRD editor**: Preview · Tulis · Split · Versi (restore + sinkron bahasa) · Diff · Thinking (live reasoning stream `reasoning_content`/`reasoning`/`thinking`); autosave otomatis (`make_version: false` agar tidak menumpuk versi tiap 3,5 detik) memperbarui validasi & Quality Score secara live; terjemahan ID ↔ EN; regenerasi per section via dropdown heading kanonik.
- **Inspector Rail**: Quality Score (Testability, Ambiguity, Readiness, Verif. Cmd), jump-link validasi yang otomatis menyesuaikan nomor section per jenis PRD (`new` 15 / `feature` 11 / `change` 9), Pre-Flight Check, pinned `Must Not Change`, dan **Copy Agent Prompt** (default **ringkas**, merujuk bundle `docs/spec/` + `AGENTS.md` repo; mode **Lengkap**/embed tersedia di halaman Export; format inkremental + `Files Likely to Change` di mode Delta).
- **DESIGN.md (khusus `new`/`clone`)**: **81 preset arah visual** (8 kategori × 10 gaya + Otomatis, filter tema terang/gelap & pencarian) dengan **DesignPresetPreview** (galeri pratinjau nyata, pilihan langsung tersimpan), **prompt revisi langsung** (`mode: "revise"` tanpa menghapus keputusan baik yang ada), dan **Arahan UI Terkunci** (`meta.designNotes`) agar aturan visual tetap menempel saat ganti model/tema atau regenerate; generate streaming (8 section) dengan tab **Thinking** live, preview/edit/simpan, validasi anti-AI-slop. Proyek `feature`/`change` tidak men-generate DESIGN.md; UI menampilkan kontrak visual repo + `PARENT_DESIGN.md` read-only bila tersedia. Saat generate prototype, `DESIGN.md` (atau `PARENT_DESIGN.md` read-only) + `meta.designNotes`, lalu preset visual terpilih, menang atas deskripsi visual di PRD.
- **Prototype Studio**: ekstrak daftar halaman dari PRD, tombol 1-klik **Generate Semua** (otomatis menyusun seluruh halaman kosong berurutan, **Regenerate Semua**, tombol **Stop**, dan **Ulangi Gagal**; tiap halaman langsung tersimpan & tampil begitu selesai), urutan prompt dioptimalkan dengan prefix statis (`DESIGN.md` + `PRD`) untuk **Prompt Caching** provider tanpa mengurangi detail desain; generate/iterasi HTML via instruksi dengan **status progress SSE real-time** (`thinking` / jumlah karakter / auto-continue) dan tab **Thinking** live; preview dalam `<iframe sandbox="">` (tanpa script) dengan viewport mobile **390×844** dan desktop **1280×800**; mode **Free Roam** (auto-height mengikuti seluruh konten tanpa scroll internal, drag pan, Ctrl/⌘+scroll zoom, Fit) dan **Scroll** (scroll di dalam iframe), fullscreen memenuhi viewport; unit `vh` dinormalisasi ke tinggi device agar layout tidak berlipat; salin/unduh HTML.
- **Export**: Markdown (`PRD.md`), `DESIGN.md` (hanya `new`), `PARENT_DESIGN.md` (referensi read-only proyek induk untuk non-new), `tasks.md`, `.ZIP` bundle (`docs/spec/README.md`, `docs/spec/PRD.md`, `docs/spec/tasks.md`, `docs/spec/AGENT_PROMPT.txt`, `docs/spec/DESIGN.md`/`docs/spec/PARENT_DESIGN.md`, `docs/spec/MUST_NOT_CHANGE.md`, `docs/spec/BASELINE_SNAPSHOT.md` bila ada, `docs/spec/deltas/`, `docs/spec/prototypes/` — ekstrak ZIP ke root repo target), **Cetak / PDF** via print browser, dan **Agent Prompt** default **Ringkas** (merujuk `docs/spec/` + `AGENTS.md` repo) dengan toggle **Lengkap** (`embed=1`/`mode=full`) siap tempel ke coding agent.

---

## Stack

| Lapisan | Teknologi |
| --- | --- |
| Framework | Next.js 14 App Router, React 18, TypeScript 5 |
| Styling | Tailwind CSS 3.4, font `Newsreader` · `Plus Jakarta Sans` · `JetBrains Mono` |
| Database | SQLite lokal (`data/forge.db`, WAL) via `better-sqlite3` + Drizzle ORM (`drizzle-kit push`) |
| Auth | Password tunggal (`APP_PASSWORD`) + cookie `forge_session` (HMAC-SHA256) |
| LLM | Gateway OpenAI-compatible; API key disimpan terenkripsi AES-256-GCM di DB |

Panduan visual & anti-AI-slop: lihat [`DESIGN.md`](./DESIGN.md). Aturan arsitektur & keamanan: lihat [`AGENTS.md`](./AGENTS.md).

---

## Menjalankan Lokal

Prasyarat: Node.js + npm (disarankan Node 20 LTS).

```bash
npm install
npm run setup   # buat .env.local, cek better-sqlite3, terapkan skema DB
npm run dev     # http://localhost:3000
```

`npm run setup` idempoten dan otomatis dijalankan ulang oleh `predev` / `prestart`:

1. Membuat `.env.local` dari template dengan `ENCRYPTION_KEY` acak dan `APP_PASSWORD=admin` bila belum ada.
2. Memverifikasi native binding `better-sqlite3` (rebuild otomatis bila gagal).
3. Menerapkan skema database via `drizzle-kit push`.

Login memakai `APP_PASSWORD`. Konfigurasi LLM (base URL, API key, model) bisa diisi lewat env atau halaman **Settings**. Tombol **Test Koneksi** di Settings menguji nilai form yang sedang terlihat (base URL, API key, model, reasoning effort) tanpa perlu menyimpan dulu, menampilkan model yang benar-benar diuji, dan menolak base URL tidak valid dengan `422`.

### Environment Variables

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `ENCRYPTION_KEY` | Ya | Kunci enkripsi API key LLM & HMAC cookie sesi. Dibuat otomatis oleh `npm run setup`. |
| `APP_PASSWORD` | Ya | Password login single-user. |
| `LLM_BASE_URL` | Opsional | Base URL gateway OpenAI-compatible (default `http://localhost:20128/v1`). |
| `LLM_API_KEY` | Opsional | API key gateway; bisa juga diisi lewat Settings (tersimpan terenkripsi). |
| `LLM_MODEL` | Opsional | Model default; bisa diubah di Settings. |

`.env.local` tidak ikut commit.

### Scripts

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Dev server (menjalankan `setup` dulu). |
| `npm run build` / `npm start` | Build & jalankan produksi. |
| `npm run lint` | `next lint`. |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm run setup` | Setup env, native module, dan skema DB. |

---

## Struktur Proyek

```text
src/
  app/
    page.tsx                    Dashboard proyek
    icon.svg                    Ikon aplikasi
    login/                      Halaman login (auto-redirect ke `/` jika sudah login)
    templates/                  Daftar template PRD
    settings/                   Pengaturan LLM & preferensi
    projects/new/               Form intake (new · clone PRD/repo · delta feature/change)
    projects/[slug]/            Workspace proyek (Konteks → Klarifikasi → PRD → Validasi → Design → Delta)
      export/                   Export PRD.md / DESIGN.md / tasks.md / .ZIP / Agent Prompt (Ringkas default / Lengkap)
      prototype/                Prototype Studio (SSE progress + tab Thinking; Free Roam auto-height / Scroll / fullscreen)
    api/
      projects/...              REST + SSE: generate, revise, design, prototype, changes (batched), versions, preflight, dll.
      recon/                    Probe & pick-folder untuk repo lokal
      settings/, llm-models/, templates/, login/, logout/
  components/                   AppShell, DesignPresetPreview, MarkdownPreview, PrototypePreview, RiskStamp, workspace/*
  lib/                          db (schema Drizzle), llm, prompts, sse, generator, validate, recon, delta, prototype, crypto
docs/                           Dokumen desain (DESIGN.md salinan identik) & draft awal pembangunan di-ignore
data/                           SQLite lokal + cache clone repo (gitignored)
scripts/setup.mjs               Setup idempoten
```

---

## Keamanan & Data

- Semua route terlindungi middleware cookie `forge_session` (kecuali `/login`, `/api/login`, dan aset statis; bila `APP_PASSWORD` kosong middleware membuka akses untuk dev).
- Riwayat versi PRD tidak pernah dihapus; pemulihan versi selalu membuat versi baru dalam transaksi DB.
- Konteks repo/snapshot dari luar dibungkus penanda `<untrusted_repo_context>` / `<repo_contract_data>` agar tidak diperlakukan sebagai instruksi.
- Markdown dirender dengan HTML di-escape dan Mermaid `securityLevel: "strict"`.
- Prototype HTML dirender di dalam `<iframe sandbox="">` tanpa `allow-scripts` / `allow-same-origin`. Iframe pengukur tinggi tersembunyi (offscreen, khusus membaca `scrollHeight` untuk Free Roam) memakai `sandbox="allow-same-origin"` tanpa `allow-scripts`; iframe yang terlihat tetap `sandbox=""`.
- Semua data (DB, cache repo, `.env.local`) tersimpan lokal di mesin ini dan sudah di-ignore oleh Git.

---

## Verifikasi

```bash
npx tsc --noEmit
npm run lint
npm run build
```
