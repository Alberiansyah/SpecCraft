"use client";

import { Suspense, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  FilePlus2,
  GitBranch,
  Copy,
  Upload,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  FileText,
  FolderSearch,
  FolderOpen,
  Link2,
  Loader2,
  CheckCircle2,
  Check,
  Clock,
  Search,
  Sparkles,
  Palette,
} from "lucide-react";
import Link from "next/link";
import { TopNav } from "@/components/AppShell";
import SearchableSelect from "@/components/SearchableSelect";
import { DesignPresetGallery } from "@/components/DesignPresetPreview";
import { KindTag } from "@/components/RiskStamp";
import { DESIGN_PRESETS } from "@/lib/prompts";
import { detectSecrets } from "@/lib/snapshot";
import type { PrdTemplate } from "@/lib/templates";

type IntakeMode = "new" | "delta" | "clone";
type DeltaKind = "feature" | "change";
type DeltaSource = "repo" | "existing" | "snapshot";

interface ExistingProject {
  id: string;
  slug: string;
  name: string;
  status: string;
  output_language: string;
  updated_at?: number;
  idea_snippet?: string;
  kind?: "new" | "feature" | "change";
  is_clone?: boolean;
  has_design_md?: boolean;
  design_preset?: string | null;
  latest_prd_version_no?: number | null;
  latest_prd_language?: string | null;
  latest_prd_trigger?: string | null;
  prd_version_count?: number;
  must_not_change_count?: number;
}

interface ProbeInfo {
  ok: boolean;
  mode: "local" | "git_url";
  repo_path: string;
  inferred_name: string;
  stack: string[];
  files_scanned: number;
  routes_count: number;
  schemas_count: number;
  contract_files: string[];
  has_env_detected?: boolean;
  note?: string;
}

const RECENT_KEY = "sc-recent-repos";

function loadRecentRepos(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x) => typeof x === "string").slice(0, 5) : [];
  } catch {
    return [];
  }
}

function saveRecentRepo(repoPath: string) {
  try {
    const next = [repoPath, ...loadRecentRepos().filter((x) => x !== repoPath)].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {}
}

const PLATFORM_OPTIONS = [
  "Web responsif (desktop + mobile)",
  "Web App / Dashboard Desktop",
  "Mobile App (Android & iOS)",
  "Web + Mobile App (Cross-platform)",
  "Desktop App (Windows / Electron / Tauri)",
  "API / Backend Service / CLI Tool",
  "Browser Extension / Plugin",
  "Lainnya (tulis sendiri)",
];

const STACK_SUGGESTIONS = [
  "Next.js + TypeScript + SQLite (Drizzle)",
  "Next.js + TypeScript + PostgreSQL (Prisma)",
  "Laravel + MySQL + Blade/Inertia",
  "React + Vite + Express/Node API",
  "Flutter (Android & iOS) + REST API",
  "React Native (Expo) + TypeScript",
  "FastAPI (Python) + React",
  "Go (Fiber/Gin) + PostgreSQL",
  "Electron / Tauri + React",
];

const NEW_STARTERS = [
  {
    label: "Kasir Kopi UMKM",
    name: "Kasir Kopi Rina",
    idea: "Aplikasi kasir web responsif untuk kedai kopi kecil. Kasir memilih menu & varian ukuran/gula, menghitung total & kembalian, mencatat pembayaran tunai/QRIS, dan mencetak struk ringkas. Pemilik memantau omzet harian, menu terlaris, dan stok bahan menipis.",
    targetUser: "Kasir & pemilik kedai kopi",
    platform: "Web responsif (desktop + mobile)",
  },
  {
    label: "SaaS Manajemen Proyek",
    name: "AlurKerja Tasks",
    idea: "Workspace manajemen proyek tim kecil berisi board Kanban, daftar tugas dengan tenggat & prioritas, komentar per tugas, dan ringkasan progres mingguan. Mendukung role Admin dan Member dengan filter cepat berdasarkan status dan assignee.",
    targetUser: "PM & tim kecil (5–25 orang)",
    platform: "Web App / Dashboard Desktop",
  },
  {
    label: "Booking Klinik",
    name: "AntreSehat Klinik",
    idea: "Sistem booking jadwal dokter dan antrean pasien untuk klinik pratama. Pasien memilih poli, dokter, dan slot jam lalu menerima nomor antrean; resepsionis mengelola check-in, status panggilan, dan rekap kunjungan harian.",
    targetUser: "Pasien & resepsionis klinik",
    platform: "Web responsif (desktop + mobile)",
  },
  {
    label: "LMS Kursus Online",
    name: "RuangBelajar LMS",
    idea: "Platform kursus online terstruktur berisi katalog kelas, kurikulum video & materi teks, kuis singkat per modul, progres belajar siswa, dan sertifikat selesai. Instruktur dapat membuat modul dan memantau kelulusan peserta.",
    targetUser: "Peserta & instruktur kursus",
    platform: "Web responsif (desktop + mobile)",
  },
];

const DELTA_STARTERS = [
  {
    label: "Tambah Pembayaran QRIS",
    idea: "Tambahkan metode pembayaran QRIS otomatis di halaman checkout dengan pembuatan kode dinamis, polling/webhook status pembayaran, dan batas waktu kedaluwarsa 15 menit.",
    mustNotChange: "Transaksi tunai & riwayat order lama tetap berjalan persis seperti sekarang\nEndpoint /api/orders/cash tidak boleh diubah",
  },
  {
    label: "Export Laporan CSV/PDF",
    idea: "Tambahkan tombol export laporan transaksi ke format CSV dan ringkasan cetak PDF sesuai filter tanggal & status yang sedang aktif di halaman laporan.",
    mustNotChange: "Perhitungan saldo, query list laporan utama, dan hak akses admin tetap utuh",
  },
  {
    label: "Tambah RBAC & Audit Log",
    idea: "Tambahkan pembagian role Admin vs Staff pada aksi sensitif (hapus data & ubah pengaturan) beserta tabel audit log yang mencatat siapa mengubah apa dan kapan.",
    mustNotChange: "Alur login/session existing dan data pengguna lama tetap kompatibel tanpa wajib reset password",
  },
];

function NewProjectInner() {
  const router = useRouter();
  const search = useSearchParams();
  const initialMode = ((): IntakeMode => {
    const m = search.get("mode");
    if (m === "delta" || m === "feature" || m === "change") return "delta";
    if (m === "clone") return "clone";
    return "new";
  })();
  const templateParam = search.get("template") ?? "";

  const [mode, setMode] = useState<IntakeMode>(initialMode);
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);
  const [deltaKind, setDeltaKind] = useState<DeltaKind>("feature");
  // Best Practice default: langsung arahkan ke Path Folder Lokal / Git URL + Auto Recon
  const [deltaSource, setDeltaSource] = useState<DeltaSource>("repo");

  const [name, setName] = useState("");
  const [idea, setIdea] = useState("");
  const [targetUser, setTargetUser] = useState("");
  const [platform, setPlatform] = useState(PLATFORM_OPTIONS[0]);
  const [customPlatform, setCustomPlatform] = useState("");
  const [techStack, setTechStack] = useState("");
  const [customStack, setCustomStack] = useState("");
  const [lang, setLang] = useState<"id" | "en">("id");
  const [designPreset, setDesignPreset] = useState("auto");
  const [importPrd, setImportPrd] = useState("");

  // Repo-first Delta fields (2 metode eksplisit: Pilih Folder Lokal vs Paste Link Repo)
  const [repoInputMethod, setRepoInputMethod] = useState<"folder" | "url">("folder");
  const [repoPath, setRepoPath] = useState("");
  const [pickingFolder, setPickingFolder] = useState(false);
  const [recentRepos, setRecentRepos] = useState<string[]>([]);
  const [probing, setProbing] = useState(false);
  const [probe, setProbe] = useState<ProbeInfo | null>(null);
  const [probeErr, setProbeErr] = useState("");
  const [autoImportContract, setAutoImportContract] = useState(true);
  const [autoRunRecon, setAutoRunRecon] = useState(true);

  // Fallback snapshot fields
  const [existingProjects, setExistingProjects] = useState<ExistingProject[]>([]);
  const [sourceProjectId, setSourceProjectId] = useState("");
  const [snapPrd, setSnapPrd] = useState("");
  const [snapSchema, setSnapSchema] = useState("");
  const [snapPkg, setSnapPkg] = useState("");
  const [snapTree, setSnapTree] = useState("");
  const [mustNotChangeText, setMustNotChangeText] = useState("");
  const [runAiBaseline, setRunAiBaseline] = useState(true);

  // Clone: sumber bisa PRD selesai SpecCraft, atau aplikasi existing di folder lokal / Git repo
  const [cloneSourceMode, setCloneSourceMode] = useState<"prd" | "repo">("prd");
  // Clone menyalin seluruh PRD + DESIGN.md sumber; opsi pola aktif semua untuk kompatibilitas payload API
  const cloneOpts = { structure: true, stack: true, api_patterns: true, criteria_style: true };
  const [adjustments, setAdjustments] = useState("");
  const [cloneSuggestedName, setCloneSuggestedName] = useState("");
  const [cloneSearch, setCloneSearch] = useState("");
  const [clonePreview, setClonePreview] = useState<{
    slug: string;
    loading: boolean;
    error: string;
    versionNo: number | null;
    language: string;
    content: string;
  } | null>(null);

  const [busy, setBusy] = useState(false);
  const [progressLabel, setProgressLabel] = useState("");
  const [error, setError] = useState("");
  const [createdSlug, setCreatedSlug] = useState("");

  useEffect(() => {
    setRecentRepos(loadRecentRepos());
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.setting?.default_output_language === "en") setLang("en");
      })
      .catch(() => {});

    fetch("/api/projects")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setExistingProjects(d?.items ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!templateParam) return;
    fetch("/api/templates")
      .then((r) => r.json())
      .then((d) => {
        const tpl = (d.items as PrdTemplate[] | undefined)?.find((x) => x.id === templateParam);
        if (tpl) {
          setName(tpl.title);
          setIdea(tpl.ideaRaw);
          setTargetUser(tpl.targetUser);
          if (PLATFORM_OPTIONS.includes(tpl.platform)) {
            setPlatform(tpl.platform);
            setCustomPlatform("");
          } else {
            setPlatform("Lainnya (tulis sendiri)");
            setCustomPlatform(tpl.platform);
          }
          if (tpl.kind === "feature") {
            setMode("delta");
            setDeltaKind("feature");
          }
          if (tpl.defaultMustNotChange?.length) {
            setMustNotChangeText(tpl.defaultMustNotChange.join("\n"));
          }
        }
      })
      .catch(() => {});
  }, [templateParam]);

  const combinedSecretInput = useMemo(
    () => (mode === "new" ? importPrd : [snapPrd, snapSchema, snapPkg, snapTree].join("\n")),
    [mode, snapPrd, snapSchema, snapPkg, snapTree, importPrd]
  );
  const deferredSecretInput = useDeferredValue(combinedSecretInput);
  const secretWarnings = useMemo(() => detectSecrets(deferredSecretInput), [deferredSecretInput]);

  // Sumber Clone hanya proyek yang sudah punya PRD selesai (hasil generate / recon)
  const prdProjects = useMemo(
    () => existingProjects.filter((p) => (p.latest_prd_version_no ?? 0) > 0),
    [existingProjects]
  );
  const filteredPrdProjects = useMemo(() => {
    const q = cloneSearch.trim().toLowerCase();
    if (!q) return prdProjects;
    return prdProjects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.idea_snippet ?? "").toLowerCase().includes(q)
    );
  }, [prdProjects, cloneSearch]);
  const cloneSource = useMemo(
    () => prdProjects.find((p) => p.id === sourceProjectId) ?? null,
    [prdProjects, sourceProjectId]
  );

  function selectCloneSource(p: ExistingProject) {
    setSourceProjectId(p.id);
    const suggested = `${p.name} (Clone)`;
    setName((cur) => (!cur.trim() || cur === cloneSuggestedName || cur.startsWith("Fitur — ") ? suggested : cur));
    setCloneSuggestedName(suggested);
    const prdLang = p.latest_prd_language ?? p.output_language;
    setLang(prdLang === "en" ? "en" : "id");
    if (p.design_preset) setDesignPreset(p.design_preset);
    if (clonePreview && clonePreview.slug !== p.slug) setClonePreview(null);
  }

  function switchCloneSourceMode(next: "prd" | "repo") {
    setCloneSourceMode(next);
    setError("");
    setProbeErr("");
    setClonePreview(null);
    if (next === "repo") setDeltaSource("repo");
    // Kosongkan nama yang tadinya auto-suggestion agar sumber baru bisa mengisi ulang
    if (!name.trim() || name === cloneSuggestedName || name.startsWith("Fitur — ")) setName("");
    setCloneSuggestedName("");
  }

  async function toggleClonePreview(p: ExistingProject) {
    if (clonePreview && clonePreview.slug === p.slug && !clonePreview.loading) {
      setClonePreview(null);
      return;
    }
    const langLabel = (p.latest_prd_language ?? p.output_language).toUpperCase();
    setClonePreview({
      slug: p.slug,
      loading: true,
      error: "",
      versionNo: p.latest_prd_version_no ?? null,
      language: langLabel,
      content: "",
    });
    try {
      const res = await fetch(`/api/projects/${p.slug}`);
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d?.latest_prd?.content_md) throw new Error(d?.error ?? "PRD belum tersedia");
      setClonePreview({
        slug: p.slug,
        loading: false,
        error: "",
        versionNo: d.latest_prd.version_no ?? p.latest_prd_version_no ?? null,
        language: String(d.latest_prd.language ?? p.output_language).toUpperCase(),
        content: String(d.latest_prd.content_md ?? ""),
      });
    } catch (e) {
      setClonePreview({
        slug: p.slug,
        loading: false,
        error: e instanceof Error ? e.message : "Gagal memuat PRD",
        versionNo: p.latest_prd_version_no ?? null,
        language: langLabel,
        content: "",
      });
    }
  }

  async function handleFileUpload(file: File | null, target: "prd" | "schema" | "pkg" | "tree" | "import") {
    if (!file) return;
    const text = await file.text();
    if (target === "prd") setSnapPrd(text);
    if (target === "schema") setSnapSchema(text);
    if (target === "pkg") setSnapPkg(text);
    if (target === "tree") setSnapTree(text);
    if (target === "import") setImportPrd(text);
  }

  async function pickLocalFolder() {
    setPickingFolder(true);
    setProbeErr("");
    try {
      const res = await fetch("/api/recon/pick-folder", { method: "POST" });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Gagal membuka dialog folder");
      if (!d.cancelled && d.repo_path) {
        setRepoPath(d.repo_path);
        await runProbe(d.repo_path);
      }
    } catch (e) {
      setProbeErr(e instanceof Error ? e.message : "Gagal memilih folder");
    } finally {
      setPickingFolder(false);
    }
  }

  async function runProbe(targetPath?: string) {
    const p = (targetPath ?? repoPath).trim();
    if (!p) return;
    setProbing(true);
    setProbeErr("");
    setProbe(null);
    try {
      const res = await fetch("/api/recon/probe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo_path: p }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Gagal mengecek repository");
      setProbe(d as ProbeInfo);
      if (d.stack?.length && mode !== "clone") {
        const detected = d.stack.slice(0, 5).join(" + ");
        if (STACK_SUGGESTIONS.includes(detected)) {
          setTechStack(detected);
          setCustomStack("");
        } else {
          setTechStack("__custom__");
          setCustomStack(detected);
        }
      }
      if (d.inferred_name) {
        const inferred = String(d.inferred_name);
        if (mode === "clone") {
          const suggested = `${inferred} (Clone)`;
          setName((cur) => (!cur.trim() || cur === cloneSuggestedName || cur.startsWith("Fitur — ") ? suggested : cur));
          setCloneSuggestedName(suggested);
        } else if (!name.trim() || name.startsWith("Fitur — ")) {
          setName(`Fitur — ${inferred}`);
        }
      }
      saveRecentRepo(p);
      setRecentRepos(loadRecentRepos());
    } catch (e) {
      setProbeErr(e instanceof Error ? e.message : "Gagal memeriksa path repository");
    } finally {
      setProbing(false);
    }
  }

  const resolvedPlatform = (() => {
    const base = platform === "Lainnya (tulis sendiri)" ? customPlatform.trim() : platform;
    const stackVal = techStack === "__custom__" ? customStack.trim() : techStack.trim();
    if (base && stackVal) return `${base} · Stack: ${stackVal}`;
    return base || stackVal || "Web responsif (desktop + mobile)";
  })();

  function goToWorkspace(targetSlug: string) {
    setProgressLabel("Membuka workspace…");
    router.prefetch(`/projects/${targetSlug}`);
    router.push(`/projects/${targetSlug}`);
    // Jaring pengaman: bila navigasi client macet, jangan biarkan tombol terkunci selamanya
    window.setTimeout(() => {
      setBusy(false);
      setProgressLabel("");
    }, 20000);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setProgressLabel("");
    setCreatedSlug("");
    try {
      await runSubmit();
    } catch (err) {
      setBusy(false);
      setProgressLabel("");
      setError(
        err instanceof Error
          ? `Permintaan gagal: ${err.message}`
          : "Permintaan gagal — periksa koneksi ke server lokal lalu coba lagi."
      );
    }
  }

  async function runSubmit() {
    const mncList = mustNotChangeText
      .split(/\r?\n/)
      .map((s) => s.replace(/^[-*]\s*/, "").trim())
      .filter(Boolean);

    if (mode === "new") {
      if (!importPrd.trim() && idea.trim().length < 20) {
        return setError("Ceritakan ide aplikasimu minimal 20 karakter (atau tempel PRD lama untuk diimpor).");
      }
      setBusy(true);
      setProgressLabel("Membuat proyek…");
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || undefined,
          idea_raw: idea.trim(),
          prd_md: importPrd.trim() || undefined,
          output_language: lang,
          meta: { targetUser, platform: resolvedPlatform, designPreset, kind: "new", templateId: templateParam || undefined },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBusy(false);
        setProgressLabel("");
        return setError(data.error ?? "Gagal membuat proyek");
      }
      goToWorkspace(data.slug);
      return;
    }

    if (mode === "clone") {
      // Sumber = aplikasi existing di folder lokal / Git repo (untuk rombak total: pindah stack/bahasa, desain UI ulang)
      if (cloneSourceMode === "repo") {
        const cleanPath = repoPath.trim().replace(/^["']|["']$/g, "");
        if (!cleanPath) {
          return setError("Pilih folder lokal atau tempel URL Git repo yang ingin di-clone terlebih dahulu.");
        }
        setBusy(true);
        setProgressLabel("1/3 Membuat proyek clone dari repo…");
        const createRes = await fetch("/api/projects/clone", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            repo_path: cleanPath,
            name: name.trim() || undefined,
            adjustments: adjustments.trim() || undefined,
            output_language: lang,
            clone_options: cloneOpts,
            meta: { kind: "new", designPreset, targetUser, platform: resolvedPlatform },
          }),
        });
        const created = await createRes.json().catch(() => ({}));
        if (!createRes.ok) {
          setBusy(false);
          setProgressLabel("");
          return setError(created.error ?? "Gagal clone proyek dari repo");
        }

        saveRecentRepo(cleanPath);
        // Prefetch workspace sekarang agar kompilasi halaman tujuan berjalan selama recon
        router.prefetch(`/projects/${created.slug}`);

        if (autoImportContract) {
          setProgressLabel("2/3 Mengimpor kontrak repo (AGENTS.md / docs)…");
          try {
            await fetch(`/api/projects/${created.slug}/import-contract`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ repo_path: cleanPath }),
            });
          } catch {
            // diabaikan — kontrak bisa diimpor ulang dari workspace
          }
        }

        let reconError = "";
        if (autoRunRecon) {
          setProgressLabel("3/3 Menjalankan AI Recon 2-pass (struktur → pilih file → baca)…");
          try {
            const rRes = await fetch(`/api/projects/${created.slug}/recon`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ repo_path: cleanPath }),
            });
            const rData = await rRes.json().catch(() => ({}));
            if (!rRes.ok) {
              reconError = rData.error ?? `Recon gagal (HTTP ${rRes.status})`;
            } else if (Array.isArray(rData.warnings) && rData.warnings.length) {
              reconError = rData.warnings.map(String).join(" ");
            }
          } catch (e) {
            reconError = e instanceof Error ? e.message : "Koneksi ke server terputus";
          }
        }

        if (reconError) {
          setBusy(false);
          setProgressLabel("");
          setCreatedSlug(created.slug);
          return setError(
            `Proyek clone sudah dibuat, tetapi recon otomatis gagal: ${reconError}. Buka workspace proyek untuk menjalankan Recon ulang dari panel Repo.`
          );
        }

        goToWorkspace(created.slug);
        return;
      }

      if (!sourceProjectId) return setError("Pilih PRD selesai yang ingin di-clone terlebih dahulu.");
      if (!cloneSource || !(cloneSource.latest_prd_version_no ?? 0)) {
        return setError("Proyek sumber belum memiliki PRD selesai (hasil generate/recon) untuk di-clone.");
      }
      setBusy(true);
      setProgressLabel("Menyalin PRD & membuat proyek clone…");
      const res = await fetch("/api/projects/clone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_project_id: sourceProjectId,
          name: name.trim() || undefined,
          adjustments: adjustments.trim() || undefined,
          output_language: cloneSource.latest_prd_language ?? cloneSource.output_language,
          clone_options: cloneOpts,
          meta: { kind: "new", designPreset },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBusy(false);
        setProgressLabel("");
        return setError(data.error ?? "Gagal clone proyek");
      }
      goToWorkspace(data.slug);
      return;
    }

    // ── Mode Delta (1→N Existing App) ────────────────────────────────────────
    if (idea.trim().length < 20) {
      return setError("Jelaskan fitur atau perubahan yang diinginkan minimal 20 karakter.");
    }

    if (deltaSource === "existing") {
      if (!sourceProjectId) return setError("Pilih proyek induk yang akan ditambah fiturnya.");
      setBusy(true);
      setProgressLabel("Membuat proyek turunan…");
      const res = await fetch("/api/projects/clone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_project_id: sourceProjectId,
          idea_raw: idea.trim(),
          output_language: lang,
          meta: {
            kind: deltaKind,
            targetUser: targetUser || undefined,
            platform: resolvedPlatform || undefined,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBusy(false);
        setProgressLabel("");
        return setError(data.error ?? "Gagal membuat Delta PRD");
      }
      if (mncList.length) {
        const mncRes = await fetch(`/api/projects/${data.slug}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ must_not_change: mncList }),
        });
        if (!mncRes.ok) {
          setBusy(false);
          setProgressLabel("");
          setCreatedSlug(data.slug);
          return setError("Proyek sudah dibuat, tetapi aturan Must Not Change gagal disimpan — silakan tambahkan ulang di workspace.");
        }
      }
      goToWorkspace(data.slug);
      return;
    }

    if (deltaSource === "repo") {
      const cleanPath = repoPath.trim().replace(/^["']|["']$/g, "");
      if (!cleanPath) {
        return setError("Masukkan path folder lokal (mis. C:\\laragon\\www\\app) atau URL Git repo terlebih dahulu.");
      }

      setBusy(true);
      setProgressLabel("1/3 Membuat proyek Delta…");
      const createRes = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || undefined,
          idea_raw: idea.trim(),
          output_language: lang,
          must_not_change: mncList,
          meta: { targetUser, platform: resolvedPlatform, kind: deltaKind, designPreset },
        }),
      });
      const created = await createRes.json().catch(() => ({}));
      if (!createRes.ok) {
        setBusy(false);
        setProgressLabel("");
        return setError(created.error ?? "Gagal membuat proyek Delta");
      }

      saveRecentRepo(cleanPath);
      // Prefetch workspace sekarang agar kompilasi/loading halaman tujuan berjalan selama recon
      router.prefetch(`/projects/${created.slug}`);

      // Step 2: auto import kontrak (AGENTS.md / CLAUDE.md / docs) — path lokal maupun URL Git
      if (autoImportContract) {
        setProgressLabel("2/3 Mengimpor kontrak repo (AGENTS.md / docs)…");
        try {
          await fetch(`/api/projects/${created.slug}/import-contract`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ repo_path: cleanPath }),
          });
        } catch {
          // diabaikan — kontrak bisa diimpor ulang dari workspace
        }
      }

      // Step 3: auto 2-pass AI Recon
      let reconError = "";
      if (autoRunRecon) {
        setProgressLabel("3/3 Menjalankan AI Recon 2-pass (struktur → pilih file → baca)…");
        try {
          const rRes = await fetch(`/api/projects/${created.slug}/recon`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ repo_path: cleanPath }),
          });
          const rData = await rRes.json().catch(() => ({}));
          if (!rRes.ok) {
            reconError = rData.error ?? `Recon gagal (HTTP ${rRes.status})`;
          } else if (Array.isArray(rData.warnings) && rData.warnings.length) {
            reconError = rData.warnings.map(String).join(" ");
          }
        } catch (e) {
          reconError = e instanceof Error ? e.message : "Koneksi ke server terputus";
        }
      }

      if (reconError) {
        setBusy(false);
        setProgressLabel("");
        setCreatedSlug(created.slug);
        return setError(
          `Proyek sudah dibuat, tetapi recon otomatis gagal: ${reconError}. Buka workspace proyek untuk menjalankan Recon ulang dari panel Repo.`
        );
      }

      goToWorkspace(created.slug);
      return;
    }

    // Fallback: Snapshot Manual
    const snapshots = [
      snapPrd.trim() ? { snapshot_type: "prd_md", file_name: "PRD-lama.md", raw_content: snapPrd.trim() } : null,
      snapSchema.trim() ? { snapshot_type: "db_schema", file_name: "schema.sql", raw_content: snapSchema.trim() } : null,
      snapPkg.trim() ? { snapshot_type: "package_json", file_name: "package.json", raw_content: snapPkg.trim() } : null,
      snapTree.trim() ? { snapshot_type: "folder_tree", file_name: "tree.txt", raw_content: snapTree.trim() } : null,
    ].filter(Boolean);

    setBusy(true);
    setProgressLabel("Membuat proyek & mengekstrak snapshot…");
    const createRes = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim() || undefined,
        idea_raw: idea.trim(),
        output_language: lang,
        must_not_change: mncList,
        meta: { targetUser, platform: resolvedPlatform, kind: deltaKind, designPreset },
      }),
    });
    const created = await createRes.json().catch(() => ({}));
    if (!createRes.ok) {
      setBusy(false);
      setProgressLabel("");
      return setError(created.error ?? "Gagal membuat proyek Delta");
    }

    if (snapshots.length > 0) {
      const sRes = await fetch(`/api/projects/${created.slug}/snapshots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snapshots, run_ai_extract: runAiBaseline }),
      });
      const sData = await sRes.json().catch(() => ({}));
      if (!sRes.ok) {
        setBusy(false);
        setProgressLabel("");
        setCreatedSlug(created.slug);
        return setError(
          `Proyek sudah dibuat, tetapi snapshot gagal diproses: ${sData.error ?? `HTTP ${sRes.status}`}. Buka workspace proyek untuk mencoba lagi.`
        );
      }
      if (typeof sData.ai_error === "string" && sData.ai_error) {
        setBusy(false);
        setProgressLabel("");
        setCreatedSlug(created.slug);
        return setError(
          `Proyek sudah dibuat dan snapshot tersimpan, tetapi ekstraksi AI baseline gagal: ${sData.ai_error}. Buka workspace proyek untuk menjalankan ulang ekstraksi.`
        );
      }
    }

    goToWorkspace(created.slug);
  }

  // Pemilih sumber repo (folder lokal / Git URL) — dipakai bersama mode Delta & Clone
  function renderRepoSourceFields() {
    return (
      <div className="space-y-3.5">
        {/* 2 Metode Eksplisit: Pilih Folder Lokal vs Paste Link Repo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setRepoInputMethod("folder");
              setProbe(null);
              setProbeErr("");
            }}
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-ctl border text-left transition-colors"
            style={{
              background: repoInputMethod === "folder" ? "var(--info-soft)" : "var(--bg-surface)",
              borderColor: repoInputMethod === "folder" ? "var(--info-ink)" : "var(--border-default)",
            }}
          >
            <FolderOpen className="w-4 h-4 shrink-0" style={{ color: repoInputMethod === "folder" ? "var(--info-ink)" : "var(--ink-muted)" }} strokeWidth={1.6} />
            <div className="min-w-0">
              <div className="text-[13px] font-medium" style={{ color: "var(--ink-primary)" }}>
                Pilih Folder Lokal
              </div>
              <div className="text-[11.5px]" style={{ color: "var(--ink-muted)" }}>
                Buka dialog OS &amp; pilih root repo di PC
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setRepoInputMethod("url");
              setProbe(null);
              setProbeErr("");
            }}
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-ctl border text-left transition-colors"
            style={{
              background: repoInputMethod === "url" ? "var(--info-soft)" : "var(--bg-surface)",
              borderColor: repoInputMethod === "url" ? "var(--info-ink)" : "var(--border-default)",
            }}
          >
            <Link2 className="w-4 h-4 shrink-0" style={{ color: repoInputMethod === "url" ? "var(--info-ink)" : "var(--ink-muted)" }} strokeWidth={1.6} />
            <div className="min-w-0">
              <div className="text-[13px] font-medium" style={{ color: "var(--ink-primary)" }}>
                Paste Link Repo (Git)
              </div>
              <div className="text-[11.5px]" style={{ color: "var(--ink-muted)" }}>
                Tempel URL GitHub / GitLab (HTTPS)
              </div>
            </div>
          </button>
        </div>

        {repoInputMethod === "folder" ? (
          <div>
            <label htmlFor="sc-repo-path" className="sc-label">
              Folder Root Repo Lokal <span style={{ color: "var(--info-ink)" }}>*</span>
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={pickLocalFolder}
                disabled={pickingFolder || probing}
                className="sc-btn sc-btn-info shrink-0"
              >
                <FolderOpen className="w-3.5 h-3.5" strokeWidth={1.6} />
                {pickingFolder ? "Membuka…" : "Pilih Folder"}
              </button>
              <input
                id="sc-repo-path"
                value={repoPath}
                onChange={(e) => {
                  setRepoPath(e.target.value);
                  setProbe(null);
                  setProbeErr("");
                }}
                placeholder="C:\laragon\www\nama-app"
                className="sc-input mono flex-1"
              />
              <button
                type="button"
                onClick={() => runProbe()}
                disabled={probing || !repoPath.trim()}
                className="sc-btn shrink-0"
              >
                <FolderSearch className="w-3.5 h-3.5" strokeWidth={1.5} />
                {probing ? "Mengecek…" : "Cek Folder"}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <label htmlFor="sc-repo-url" className="sc-label">
              URL Repository Git <span style={{ color: "var(--info-ink)" }}>*</span>
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="sc-repo-url"
                type="url"
                value={repoPath}
                onChange={(e) => {
                  setRepoPath(e.target.value);
                  setProbe(null);
                  setProbeErr("");
                }}
                placeholder="https://github.com/username/nama-repo.git"
                className="sc-input mono flex-1"
              />
              <button
                type="button"
                onClick={() => runProbe()}
                disabled={probing || !repoPath.trim()}
                className="sc-btn sc-btn-info shrink-0"
              >
                <FolderSearch className="w-3.5 h-3.5" strokeWidth={1.5} />
                {probing ? "Mengecek…" : "Validasi Link"}
              </button>
            </div>
          </div>
        )}

        {/* Recent repos 1-click */}
        {recentRepos.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 font-mono text-[10.5px]" style={{ color: "var(--ink-muted)" }}>
              <Clock className="w-3 h-3" strokeWidth={1.5} />
              Terakhir:
            </span>
            {recentRepos.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRepoInputMethod(/^https?:\/\//i.test(r) ? "url" : "folder");
                  setRepoPath(r);
                  runProbe(r);
                }}
                className="sc-tag hover:border-line-strong cursor-pointer max-w-[320px] truncate"
                title={r}
              >
                {r}
              </button>
            ))}
          </div>
        )}

        {probeErr && (
          <div className="px-3 py-2 rounded-ctl border text-[12.5px]" style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }} role="alert">
            {probeErr}
          </div>
        )}

        {probe && (
          <div
            className="p-4 rounded-ctl border space-y-2.5"
            style={{ background: "var(--safe-soft)", borderColor: "var(--safe-ink)" }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[13px] font-medium" style={{ color: "var(--safe-ink)" }}>
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>
                  {probe.mode === "local" ? `Repo lokal terbaca: ${probe.inferred_name}` : `URL Git valid: ${probe.inferred_name}`}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[10.5px]" style={{ color: "var(--safe-ink)" }}>
                <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                .env* &amp; secret diblokir
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {probe.stack.map((st) => (
                <span key={st} className="sc-tag" style={{ background: "var(--bg-surface)", color: "var(--ink-primary)" }}>
                  {st}
                </span>
              ))}
              {probe.mode === "local" && (
                <>
                  <span className="sc-tag" style={{ background: "var(--bg-surface)" }}>{probe.files_scanned} file</span>
                  <span className="sc-tag" style={{ background: "var(--bg-surface)" }}>{probe.routes_count} route</span>
                  <span className="sc-tag" style={{ background: "var(--bg-surface)" }}>{probe.schemas_count} skema</span>
                </>
              )}
            </div>

            {probe.contract_files.length > 0 && (
              <p className="font-mono text-[11px]" style={{ color: "var(--ink-secondary)" }}>
                Kontrak/docs terdeteksi: {probe.contract_files.join(", ")}
              </p>
            )}
            {probe.note && (
              <p className="text-[12px]" style={{ color: "var(--ink-secondary)" }}>
                {probe.note}
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <label className="flex items-start gap-2 px-3 py-2.5 rounded-ctl border text-[12.5px]" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-subtle)" }}>
            <input type="checkbox" checked={autoImportContract} onChange={(e) => setAutoImportContract(e.target.checked)} className="mt-0.5" style={{ accentColor: "var(--info-ink)" }} />
            <span>
              <strong className="font-medium block">Impor kontrak otomatis</strong>
              <span className="text-[11.5px]" style={{ color: "var(--ink-muted)" }}>
                Baca <code>AGENTS.md</code>, <code>CLAUDE.md</code>, &amp; <code>docs/*</code> jika ada di root repo.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-2 px-3 py-2.5 rounded-ctl border text-[12.5px]" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-subtle)" }}>
            <input type="checkbox" checked={autoRunRecon} onChange={(e) => setAutoRunRecon(e.target.checked)} className="mt-0.5" style={{ accentColor: "var(--info-ink)" }} />
            <span>
              <strong className="font-medium block">AI Recon 2-pass otomatis</strong>
              <span className="text-[11.5px]" style={{ color: "var(--ink-muted)" }}>
                Scan struktur → AI pilih file relevan → susun konteks aktual (blokir <code>.env*</code> &amp; key).
              </span>
            </span>
          </label>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <Link href="/" className="sc-btn sc-btn-ghost !px-2 -ml-2 text-[12.5px]">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            Kembali ke Workspace
          </Link>
          <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }} aria-label="Tahap pembuatan proyek">
            <span style={{ color: "var(--ink-primary)", fontWeight: 600 }}>01 Mode</span>
            <span>→</span>
            <span style={{ color: (mode === "clone" ? Boolean(cloneSource || probe) : idea.trim().length >= 20) ? "var(--safe-ink)" : "var(--ink-primary)" }}>
              02 Sumber &amp; Deskripsi
            </span>
            <span>→</span>
            <span>03 Opsi &amp; Buat</span>
          </div>
        </div>

        <h1 className="font-serif text-[32px] leading-tight font-medium tracking-tight mb-1.5">
          {mode === "new" ? "Bikin Proyek Baru" : mode === "delta" ? "Tambah Fitur / Perubahan (1→N)" : "Clone Pola Arsitektur"}
        </h1>
        <p className="text-[13.5px] mb-6 max-w-[72ch]" style={{ color: "var(--ink-secondary)" }}>
          {mode === "new"
            ? "Ceritakan ide aplikasimu apa adanya. AI akan mengklarifikasi 5 keputusan penting sebelum menulis PRD 15 section lengkap beserta DESIGN.md & prototype."
            : mode === "delta"
              ? "Arahkan langsung ke folder root repo lokal atau URL Git — sistem akan otomatis mendeteksi stack, membaca kontrak repo, dan menjalankan AI Recon 2-pass yang aman."
              : "Pilih sumber clone: PRD yang sudah selesai (disalin menjadi proyek baru), atau folder lokal / repo Git aplikasi existing untuk dirombak total — pindah stack/bahasa, bahasa output, maupun desain UI ulang."}
        </p>

        {/* Visual Mode Switcher Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6" role="tablist" aria-label="Pilih mode pembuatan proyek">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "new"}
            onClick={() => setMode("new")}
            className="text-left rounded-panel p-4 border transition-colors flex flex-col gap-2"
            style={{
              background: mode === "new" ? "var(--accent-soft)" : "var(--bg-surface)",
              borderColor: mode === "new" ? "var(--accent-primary)" : "var(--border-default)",
              boxShadow: mode === "new" ? "0 0 0 1px var(--accent-primary)" : "none",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="w-8 h-8 rounded-ctl inline-flex items-center justify-center border"
                style={{
                  background: mode === "new" ? "var(--accent-primary)" : "var(--bg-subtle)",
                  borderColor: mode === "new" ? "var(--accent-primary)" : "var(--border-default)",
                  color: mode === "new" ? "var(--on-accent)" : "var(--ink-secondary)",
                }}
              >
                <FilePlus2 className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <span className="sc-tag !text-[10px]" style={mode === "new" ? { background: "var(--bg-surface)", color: "var(--accent-primary)", borderColor: "var(--accent-primary)" } : undefined}>
                15 SECTION
              </span>
            </div>
            <div>
              <div className="text-[14px] font-semibold leading-snug" style={{ color: "var(--ink-primary)" }}>
                Bikin Baru (0→1)
              </div>
              <p className="text-[12px] mt-0.5 leading-snug" style={{ color: "var(--ink-secondary)" }}>
                Dari ide mentah → klarifikasi → PRD lengkap, DESIGN.md &amp; prototype.
              </p>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === "delta"}
            onClick={() => setMode("delta")}
            className="text-left rounded-panel p-4 border transition-colors flex flex-col gap-2"
            style={{
              background: mode === "delta" ? "var(--info-soft)" : "var(--bg-surface)",
              borderColor: mode === "delta" ? "var(--info-ink)" : "var(--border-default)",
              boxShadow: mode === "delta" ? "0 0 0 1px var(--info-ink)" : "none",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="w-8 h-8 rounded-ctl inline-flex items-center justify-center border"
                style={{
                  background: mode === "delta" ? "var(--info-ink)" : "var(--bg-subtle)",
                  borderColor: mode === "delta" ? "var(--info-ink)" : "var(--border-default)",
                  color: mode === "delta" ? "#FFFFFF" : "var(--ink-secondary)",
                }}
              >
                <GitBranch className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <span className="sc-tag !text-[10px]" style={mode === "delta" ? { background: "var(--bg-surface)", color: "var(--info-ink)", borderColor: "var(--info-ink)" } : undefined}>
                11 / 9 SECTION
              </span>
            </div>
            <div>
              <div className="text-[14px] font-semibold leading-snug" style={{ color: "var(--ink-primary)" }}>
                Tambah Fitur / Delta (1→N)
              </div>
              <p className="text-[12px] mt-0.5 leading-snug" style={{ color: "var(--ink-secondary)" }}>
                Hubungkan repo lokal/Git → AI Recon aman → Delta PRD &amp; Risk Gate.
              </p>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === "clone"}
            onClick={() => setMode("clone")}
            className="text-left rounded-panel p-4 border transition-colors flex flex-col gap-2"
            style={{
              background: mode === "clone" ? "var(--safe-soft)" : "var(--bg-surface)",
              borderColor: mode === "clone" ? "var(--safe-ink)" : "var(--border-default)",
              boxShadow: mode === "clone" ? "0 0 0 1px var(--safe-ink)" : "none",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="w-8 h-8 rounded-ctl inline-flex items-center justify-center border"
                style={{
                  background: mode === "clone" ? "var(--safe-ink)" : "var(--bg-subtle)",
                  borderColor: mode === "clone" ? "var(--safe-ink)" : "var(--border-default)",
                  color: mode === "clone" ? "#FFFFFF" : "var(--ink-secondary)",
                }}
              >
                <Copy className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <span className="sc-tag !text-[10px]" style={mode === "clone" ? { background: "var(--bg-surface)", color: "var(--safe-ink)", borderColor: "var(--safe-ink)" } : undefined}>
                DUPLIKASI
              </span>
            </div>
            <div>
              <div className="text-[14px] font-semibold leading-snug" style={{ color: "var(--ink-primary)" }}>
                Clone Pola
              </div>
              <p className="text-[12px] mt-0.5 leading-snug" style={{ color: "var(--ink-secondary)" }}>
                Salin pola dari PRD selesai atau rombak stack/UI dari aplikasi existing.
              </p>
            </div>
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-5">
          {/* Delta-specific source selector (Repo-first!) */}
          {mode === "delta" && (
            <div className="sc-panel p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="sc-seg flex-wrap">
                  <button type="button" className={deltaSource === "repo" ? "on" : ""} onClick={() => setDeltaSource("repo")}>
                    <FolderSearch className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Repo Lokal / Git URL
                  </button>
                  <button type="button" className={deltaSource === "existing" ? "on" : ""} onClick={() => setDeltaSource("existing")}>
                    <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Lanjut Proyek SpecCraft
                  </button>
                  <button type="button" className={deltaSource === "snapshot" ? "on" : ""} onClick={() => setDeltaSource("snapshot")}>
                    <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Snapshot Manual
                  </button>
                </div>

                <div className="sc-seg">
                  <button type="button" className={deltaKind === "feature" ? "on" : ""} onClick={() => setDeltaKind("feature")}>
                    Fitur Baru (11 sec)
                  </button>
                  <button type="button" className={deltaKind === "change" ? "on" : ""} onClick={() => setDeltaKind("change")}>
                    Perubahan Kecil (9 sec)
                  </button>
                </div>
              </div>

              {deltaSource === "repo" ? renderRepoSourceFields() : deltaSource === "existing" ? (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  <label className="sc-label">Pilih proyek induk</label>
                  {existingProjects.length === 0 ? (
                    <p className="text-[13px]" style={{ color: "var(--ink-muted)" }}>
                      Belum ada proyek tersimpan — pilih tab <strong>Repo Lokal / Git URL</strong>.
                    </p>
                  ) : (
                    existingProjects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSourceProjectId(p.id)}
                        className="w-full text-left px-3 py-2 rounded-ctl border transition-colors flex items-center justify-between gap-2"
                        style={{
                          background: sourceProjectId === p.id ? "var(--info-soft)" : "var(--bg-surface)",
                          borderColor: sourceProjectId === p.id ? "var(--info-ink)" : "var(--border-default)",
                        }}
                      >
                        <span className="text-[13px] font-medium truncate">{p.name}</span>
                        <span className="sc-tag">{p.status}</span>
                      </button>
                    ))
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start gap-2 px-3 py-2 rounded-ctl border text-[12px]" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}>
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--warn-ink)" }} strokeWidth={1.5} />
                    <span>
                      Mode cadangan bila repo tidak bisa diakses langsung. <strong>Jangan tempel file <code>.env</code>, API key, atau password DB</strong> — secret terdeteksi otomatis dimasker.
                    </span>
                  </div>

                  {secretWarnings.length > 0 && (
                    <div className="flex items-start gap-2 px-3 py-2.5 rounded-ctl border text-[12.5px]" style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }} role="alert">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                      <div>
                        <strong>Potensi secret terdeteksi:</strong>{" "}
                        {secretWarnings.map((w) => `${w.pattern} (${w.sample})`).join(", ")}. Otomatis diredaksi sebelum dikirim ke AI.
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="sc-label !mb-0">PRD / Docs Lama (.md)</label>
                        <label className="text-[11px] font-mono cursor-pointer hover:underline" style={{ color: "var(--info-ink)" }}>
                          upload
                          <input type="file" accept=".md,.txt" className="hidden" onChange={(e) => handleFileUpload(e.target.files?.[0] ?? null, "prd")} />
                        </label>
                      </div>
                      <textarea rows={3} value={snapPrd} onChange={(e) => setSnapPrd(e.target.value)} placeholder="Tempel ringkasan PRD / README lama…" className="sc-input mono" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="sc-label !mb-0">Skema Database (SQL / Prisma)</label>
                        <label className="text-[11px] font-mono cursor-pointer hover:underline" style={{ color: "var(--info-ink)" }}>
                          upload
                          <input type="file" accept=".sql,.prisma,.ts,.js,.txt" className="hidden" onChange={(e) => handleFileUpload(e.target.files?.[0] ?? null, "schema")} />
                        </label>
                      </div>
                      <textarea rows={3} value={snapSchema} onChange={(e) => setSnapSchema(e.target.value)} placeholder="CREATE TABLE … / model User { … }" className="sc-input mono" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="sc-label !mb-0">package.json (deteksi stack)</label>
                        <label className="text-[11px] font-mono cursor-pointer hover:underline" style={{ color: "var(--info-ink)" }}>
                          upload
                          <input type="file" accept=".json,.txt" className="hidden" onChange={(e) => handleFileUpload(e.target.files?.[0] ?? null, "pkg")} />
                        </label>
                      </div>
                      <textarea rows={3} value={snapPkg} onChange={(e) => setSnapPkg(e.target.value)} placeholder='{"name": "...", "dependencies": {...}}' className="sc-input mono" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="sc-label !mb-0">Folder Tree / Daftar Route</label>
                        <label className="text-[11px] font-mono cursor-pointer hover:underline" style={{ color: "var(--info-ink)" }}>
                          upload
                          <input type="file" accept=".txt,.md" className="hidden" onChange={(e) => handleFileUpload(e.target.files?.[0] ?? null, "tree")} />
                        </label>
                      </div>
                      <textarea rows={3} value={snapTree} onChange={(e) => setSnapTree(e.target.value)} placeholder="src/app/checkout/page.tsx …" className="sc-input mono" />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-[12.5px]" style={{ color: "var(--ink-secondary)" }}>
                    <input type="checkbox" checked={runAiBaseline} onChange={(e) => setRunAiBaseline(e.target.checked)} style={{ accentColor: "var(--info-ink)" }} />
                    Ekstrak ringkasan baseline otomatis menggunakan AI saat proyek dibuat
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Clone source selector — sumber bisa PRD selesai SpecCraft, atau aplikasi existing di folder lokal / Git repo */}
          {mode === "clone" && (
            <div className="sc-panel p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="sc-seg flex-wrap" role="tablist" aria-label="Jenis sumber clone">
                  <button
                    type="button"
                    className={cloneSourceMode === "prd" ? "on" : ""}
                    onClick={() => switchCloneSourceMode("prd")}
                  >
                    <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
                    PRD Selesai SpecCraft
                  </button>
                  <button
                    type="button"
                    className={cloneSourceMode === "repo" ? "on" : ""}
                    onClick={() => switchCloneSourceMode("repo")}
                  >
                    <FolderSearch className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Folder Lokal / Git Repo
                  </button>
                </div>
                {cloneSourceMode === "prd" && (
                  <span className="font-mono text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    {prdProjects.length} PRD tersedia
                  </span>
                )}
              </div>

              {cloneSourceMode === "repo" ? (
                <div className="space-y-3.5">
                  <p className="text-[12.5px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    Sumber berupa <strong>aplikasi yang sudah ada</strong> di folder lokal atau repo Git (belum punya PRD di SpecCraft). Pola
                    arsitekturnya dibaca lewat recon aman, lalu kamu bisa <strong>rombak total</strong> — pindah stack/bahasa, bahasa output,
                    atau desain UI ulang — menjadi PRD &amp; <code>DESIGN.md</code> baru.
                  </p>
                  {renderRepoSourceFields()}
                </div>
              ) : (
                <>
                  <div>
                    <label className="sc-label !mb-0">Pilih PRD selesai yang ingin di-clone</label>
                    <p className="text-[12.5px] mt-1" style={{ color: "var(--ink-secondary)" }}>
                      Sumber adalah proyek yang <strong>PRD-nya sudah berhasil dibuat</strong> — hasil Bikin Aplikasi Baru atau Recon App Lama.
                      PRD versi terakhir (plus <code>DESIGN.md</code>, konteks repo, &amp; Must Not Change bila ada) disalin menjadi baseline
                      proyek baru.
                    </p>
                  </div>

              {prdProjects.length === 0 ? (
                <div
                  className="rounded-ctl border border-dashed px-4 py-4 text-[13px]"
                  style={{ borderColor: "var(--border-strong)", background: "var(--bg-subtle)", color: "var(--ink-secondary)" }}
                >
                  Belum ada proyek yang punya PRD selesai untuk di-clone. Selesaikan generate PRD dulu lewat{" "}
                  <button
                    type="button"
                    className="underline font-medium"
                    style={{ color: "var(--accent-primary)" }}
                    onClick={() => {
                      setMode("new");
                      setSourceProjectId("");
                    }}
                  >
                    Bikin Baru (0→1)
                  </button>{" "}
                  atau{" "}
                  <button
                    type="button"
                    className="underline font-medium"
                    style={{ color: "var(--info-ink)" }}
                    onClick={() => {
                      setMode("delta");
                      setDeltaSource("repo");
                      setSourceProjectId("");
                    }}
                  >
                    Recon App Lama (1→N)
                  </button>
                  , lalu kembali ke tab Clone Pola ini.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {prdProjects.length > 4 && (
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--ink-muted)" }} strokeWidth={1.5} />
                      <input
                        type="search"
                        value={cloneSearch}
                        onChange={(e) => setCloneSearch(e.target.value)}
                        placeholder="Cari nama atau deskripsi PRD sumber…"
                        className="sc-input !pl-8 !py-1.5 text-[12.5px]"
                      />
                    </div>
                  )}
                  <div
                    className="space-y-2 max-h-[420px] overflow-y-auto pr-0.5"
                    role="radiogroup"
                    aria-label="Pilih PRD selesai untuk di-clone"
                  >
                  {filteredPrdProjects.length === 0 ? (
                    <p className="px-3 py-4 text-center text-[12.5px] rounded-ctl border border-dashed" style={{ color: "var(--ink-muted)", borderColor: "var(--border-default)" }}>
                      Tidak ada PRD yang cocok dengan &quot;{cloneSearch}&quot;.
                    </p>
                  ) : filteredPrdProjects.map((p) => {
                    const selected = sourceProjectId === p.id;
                    const previewOpen = clonePreview?.slug === p.slug;
                    const pv = previewOpen ? clonePreview : null;
                    return (
                      <div
                        key={p.id}
                        className="rounded-ctl border transition-colors"
                        style={{
                          background: selected ? "var(--accent-soft)" : "var(--bg-surface)",
                          borderColor: selected ? "var(--accent-primary)" : "var(--border-default)",
                        }}
                      >
                        <div className="flex items-start gap-2 p-3">
                          <button
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => selectCloneSource(p)}
                            className="flex-1 min-w-0 text-left flex items-start gap-2.5"
                          >
                            <span
                              className="mt-0.5 w-3.5 h-3.5 rounded-full border shrink-0 inline-flex items-center justify-center"
                              style={{
                                borderColor: selected ? "var(--accent-primary)" : "var(--border-strong)",
                                background: selected ? "var(--accent-primary)" : "transparent",
                              }}
                            >
                              {selected && <Check className="w-2.5 h-2.5" style={{ color: "var(--on-accent)" }} strokeWidth={2.5} />}
                            </span>
                            <span className="min-w-0 flex-1 block">
                              <span className="flex flex-wrap items-center gap-1.5">
                                <b className="text-[13px] font-medium" style={{ color: "var(--ink-primary)" }}>
                                  {p.name}
                                </b>
                                <KindTag kind={p.kind} isClone={Boolean(p.is_clone)} />
                                <span className="sc-tag" style={{ background: "var(--safe-soft)", color: "var(--safe-ink)", borderColor: "var(--border-default)" }}>
                                  PRD v{p.latest_prd_version_no}
                                </span>
                                {p.has_design_md && (
                                  <span className="sc-tag" style={{ background: "var(--safe-soft)", color: "var(--safe-ink)", borderColor: "var(--border-default)" }}>
                                    DESIGN.MD
                                  </span>
                                )}
                                {(p.must_not_change_count ?? 0) > 0 && (
                                  <span className="sc-tag" style={{ background: "var(--danger-soft)", color: "var(--danger-ink)", borderColor: "var(--border-default)" }}>
                                    {p.must_not_change_count} MNC
                                  </span>
                                )}
                                <span className="sc-tag">{(p.latest_prd_language ?? p.output_language).toUpperCase()}</span>
                              </span>
                              <span className="block text-[12px] mt-1 leading-snug" style={{ color: "var(--ink-secondary)" }}>
                                {p.idea_snippet}
                              </span>
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleClonePreview(p)}
                            aria-expanded={previewOpen}
                            className="sc-btn !py-1 !px-2 text-[11.5px] shrink-0"
                          >
                            {pv?.loading && <Loader2 className="w-3 h-3 animate-spin" strokeWidth={1.75} />}
                            {pv?.loading ? "Memuat…" : previewOpen ? "Tutup PRD" : "Lihat PRD"}
                          </button>
                        </div>
                        {pv && (
                          <div className="px-3 pb-3">
                            <div className="rounded-ctl border p-2.5" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
                              {pv.error ? (
                                <p className="text-[12px]" style={{ color: "var(--danger-ink)" }}>
                                  {pv.error}
                                </p>
                              ) : pv.loading ? (
                                <p className="text-[12px]" style={{ color: "var(--ink-muted)" }}>
                                  Memuat PRD v{p.latest_prd_version_no}…
                                </p>
                              ) : (
                                <>
                                  <div className="flex flex-wrap justify-between gap-2 font-mono text-[10.5px]" style={{ color: "var(--ink-muted)" }}>
                                    <span>
                                      PRD v{pv.versionNo ?? p.latest_prd_version_no} · {pv.language} · {pv.content.length.toLocaleString("id-ID")} karakter
                                    </span>
                                    <span>{(pv.content.match(/^##\s+/gm) ?? []).length} section</span>
                                  </div>
                                  <pre
                                    className="mt-1.5 text-[11px] leading-relaxed whitespace-pre-wrap font-mono max-h-44 overflow-y-auto"
                                    style={{ color: "var(--ink-secondary)" }}
                                  >
                                    {pv.content.slice(0, 1500)}
                                    {pv.content.length > 1500 ? "\n… (potongan pratinjau)" : ""}
                                  </pre>
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  </div>
                </div>
              )}

              {cloneSource && (
                <div
                  className="flex items-start gap-2 px-3 py-2.5 rounded-ctl border text-[12.5px]"
                  style={{ background: "var(--bg-subtle)", borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--safe-ink)" }} strokeWidth={1.5} />
                  <span>
                    Akan menyalin <strong>PRD v{cloneSource.latest_prd_version_no}</strong> milik <strong>{cloneSource.name}</strong> sebagai{" "}
                    <strong>v1</strong> proyek baru
                    {cloneSource.has_design_md ? (
                      <>
                        {" "}
                        beserta <code>DESIGN.md</code>
                      </>
                    ) : null}
                    {cloneSource.must_not_change_count ? ` dan ${cloneSource.must_not_change_count} aturan Must Not Change` : ""}. Bahasa &amp;
                    konteks teknis mengikuti sumber.
                  </span>
                </div>
              )}
                </>
              )}
            </div>
          )}

          {/* Core form */}
          <div className="sc-panel p-5 space-y-4">
            {!(mode === "delta" && deltaSource === "existing") && (
              <div>
                <label htmlFor="sc-name" className="sc-label">
                  {mode === "clone" ? (
                    <>
                      Nama Proyek Clone{" "}
                      <span style={{ color: "var(--ink-muted)" }}>
                        (otomatis &quot;Nama Sumber (Clone)&quot; — bisa diubah)
                      </span>
                    </>
                  ) : (
                    <>
                      Nama Proyek <span style={{ color: "var(--ink-muted)" }}>(opsional — otomatis terisi dari nama repo/ide)</span>
                    </>
                  )}
                </label>
                <input
                  id="sc-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={
                    mode === "clone"
                      ? cloneSourceMode === "repo"
                        ? probe?.inferred_name
                          ? `${probe.inferred_name} (Clone)`
                          : "Pilih folder / repo dulu, atau tulis nama proyek clone"
                        : cloneSource
                          ? `${cloneSource.name} (Clone)`
                          : "Pilih PRD sumber dulu, atau tulis nama proyek clone"
                      : mode === "delta"
                        ? "mis. Checkout QRIS — App Kasir"
                        : "mis. Kasir Kopi Rina"
                  }
                  className="sc-input"
                />
              </div>
            )}

            {mode !== "clone" ? (
              <div>
                <label htmlFor="sc-idea" className="sc-label">
                  {mode === "delta" ? "Ceritakan fitur baru / perubahan yang diinginkan *" : "Ceritakan ide aplikasimu *"}
                </label>
                <textarea
                  id="sc-idea"
                  rows={5}
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  placeholder={
                    mode === "delta"
                      ? "Contoh: Tambahkan metode pembayaran QRIS otomatis di halaman checkout dengan webhook verifikasi, tanpa mengubah transaksi tunai yang sudah jalan…"
                      : "Contoh: Aplikasi kasir web untuk kedai kopi kecil. Kasir pilih menu, hitung total, catat pembayaran tunai/QRIS, dan pemilik lihat laporan omzet harian…"
                  }
                  className="sc-input"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 mt-1.5">
                  <p className="font-mono text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    {idea.trim().length} karakter (min. 20)
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: "var(--ink-muted)" }}>
                      <Sparkles className="w-3 h-3" strokeWidth={1.5} />
                      Contoh cepat:
                    </span>
                    {(mode === "new" ? NEW_STARTERS : DELTA_STARTERS).map((st) => (
                      <button
                        key={st.label}
                        type="button"
                        onClick={() => {
                          if (mode === "new" && "name" in st) {
                            setName(st.name);
                            setIdea(st.idea);
                            setTargetUser(st.targetUser);
                            setPlatform(st.platform);
                            setCustomPlatform("");
                          } else if (mode === "delta" && "mustNotChange" in st) {
                            setIdea(st.idea);
                            setMustNotChangeText(st.mustNotChange);
                          }
                        }}
                        className="px-2 py-0.5 rounded-tag text-[11px] border transition-colors hover:border-line-strong"
                        style={{
                          background: "var(--bg-subtle)",
                          borderColor: "var(--border-default)",
                          color: "var(--ink-secondary)",
                        }}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label htmlFor="sc-adjust" className="sc-label">
                  {cloneSourceMode === "repo" ? (
                    <>
                      Arah rombak / penyesuaian clone <span style={{ color: "var(--ink-muted)" }}>(opsional)</span>
                    </>
                  ) : (
                    <>
                      Catatan penyesuaian clone <span style={{ color: "var(--ink-muted)" }}>(opsional)</span>
                    </>
                  )}
                </label>
                <textarea
                  id="sc-adjust"
                  rows={3}
                  value={adjustments}
                  onChange={(e) => setAdjustments(e.target.value)}
                  placeholder={
                    cloneSourceMode === "repo"
                      ? "Contoh: Rombak total ke Next.js + PostgreSQL, ganti bahasa UI ke English, desain ulang jadi editorial bold, pertahankan konsep modul & alur utama aplikasi sumber…"
                      : "Contoh: Ganti domain ke katering rumahan, pertahankan modul pesanan, peran pengguna, dan pola API dari PRD sumber…"
                  }
                  className="sc-input"
                />
                <p className="text-[11.5px] mt-1" style={{ color: "var(--ink-muted)" }}>
                  {cloneSourceMode === "repo"
                    ? "Kosongkan untuk meng-clone pola arsitektur apa adanya. Isi bila ingin pindah stack/bahasa atau merombak alur — catatan ini jadi ide awal PRD baru."
                    : "Kosongkan untuk menyalin PRD apa adanya. Bila diisi, catatan ini disimpan sebagai konteks tambahan untuk klarifikasi atau regenerasi berikutnya di workspace."}
                </p>
              </div>
            )}

            {mode === "delta" && (
              <div>
                <label htmlFor="sc-mnc" className="sc-label">
                  Wajib Tidak Berubah / Must Not Change <span style={{ color: "var(--ink-muted)" }}>(opsional, 1 poin per baris)</span>
                </label>
                <textarea
                  id="sc-mnc"
                  rows={3}
                  value={mustNotChangeText}
                  onChange={(e) => setMustNotChangeText(e.target.value)}
                  placeholder={"Endpoint /api/orders/cash jangan diubah\nTabel users & auth session tetap utuh"}
                  className="sc-input mono"
                />
              </div>
            )}

            {(mode !== "clone" || cloneSourceMode === "repo") && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="sc-label">Bahasa Output</label>
                <div className="sc-seg w-full">
                  <button type="button" className={`flex-1 justify-center ${lang === "id" ? "on" : ""}`} onClick={() => setLang("id")}>
                    Indonesia
                  </button>
                  <button type="button" className={`flex-1 justify-center ${lang === "en" ? "on" : ""}`} onClick={() => setLang("en")}>
                    English
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="sc-target" className="sc-label">Target Pengguna</label>
                <input id="sc-target" value={targetUser} onChange={(e) => setTargetUser(e.target.value)} placeholder="mis. Kasir & pemilik" className="sc-input" />
              </div>
              <div>
                <label htmlFor="sc-plat" className="sc-label">Platform</label>
                <SearchableSelect
                  id="sc-plat"
                  value={platform}
                  searchPlaceholder="Cari platform…"
                  options={PLATFORM_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                  onChange={setPlatform}
                />
                {platform === "Lainnya (tulis sendiri)" && (
                  <input
                    value={customPlatform}
                    onChange={(e) => setCustomPlatform(e.target.value)}
                    placeholder="Tulis target platformmu…"
                    className="sc-input mt-2"
                  />
                )}
              </div>
              <div>
                <label htmlFor="sc-stack" className="sc-label">
                  Tech Stack <span style={{ color: "var(--ink-muted)" }}>(opsional — otomatis terisi saat Cek Repo)</span>
                </label>
                <SearchableSelect
                  id="sc-stack"
                  allowCustom
                  customLabel="Pakai stack custom"
                  value={techStack}
                  placeholder="Otomatis (biarkan AI merekomendasikan)"
                  searchPlaceholder="Cari stack (mis. Next.js, Laravel, Flutter)…"
                  options={[
                    { value: "", label: "Otomatis (biarkan AI merekomendasikan)" },
                    ...STACK_SUGGESTIONS.map((s) => ({ value: s, label: s })),
                    { value: "__custom__", label: "Lainnya (tulis sendiri)" },
                  ]}
                  onChange={(val) => {
                    if (val === "__custom__" || val === "" || STACK_SUGGESTIONS.includes(val)) {
                      setTechStack(val);
                    } else {
                      setTechStack("__custom__");
                      setCustomStack(val);
                    }
                  }}
                />
                {techStack === "__custom__" && (
                  <input
                    value={customStack}
                    onChange={(e) => setCustomStack(e.target.value)}
                    placeholder="mis. Next.js + Drizzle + SQLite"
                    className="sc-input mono mt-2"
                  />
                )}
              </div>
            </div>
            )}

            {mode === "delta" ? (
              <div
                className="flex items-start gap-2.5 px-3.5 py-3 rounded-ctl border text-[12.5px]"
                style={{ background: "var(--info-soft)", borderColor: "var(--info-ink)", color: "var(--ink-primary)" }}
              >
                <Palette className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--info-ink)" }} strokeWidth={1.6} />
                <div>
                  <strong className="font-medium">Kontrak visual mengikuti repo target.</strong>{" "}
                  <span style={{ color: "var(--ink-secondary)" }}>
                    Proyek fitur/perubahan (<code>1→N</code>) tidak membuat <code>DESIGN.md</code> baru — AI otomatis mengikuti{" "}
                    <code>AGENTS.md</code> / <code>DESIGN.md</code> &amp; komponen existing repo agar tampilan tetap konsisten.
                  </span>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <span className="sc-label !mb-0 flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5" strokeWidth={1.5} style={{ color: "var(--ink-muted)" }} />
                    Arah Visual `DESIGN.md`
                  </span>
                  <span className="font-mono text-[10.5px]" style={{ color: "var(--ink-muted)" }}>
                    {DESIGN_PRESETS.length} template · preview disembunyikan default
                  </span>
                </div>
                <DesignPresetGallery
                  value={designPreset}
                  onChange={setDesignPreset}
                  collapsible
                  defaultOpen={false}
                />
                {mode === "clone" && (
                  <p className="text-[11.5px] mt-1.5" style={{ color: "var(--ink-muted)" }}>
                    {cloneSourceMode === "repo"
                      ? "Arah visual dipakai saat generate DESIGN.md baru di workspace — pilih untuk merombak desain UI aplikasi sumber."
                      : cloneSource?.has_design_md
                        ? "DESIGN.md proyek sumber ikut tersalin. Arah visual di atas dipakai bila kamu generate ulang DESIGN.md di workspace."
                        : "Proyek sumber belum punya DESIGN.md — arah visual di atas akan dipakai saat generate DESIGN.md di workspace."}
                  </p>
                )}
              </div>
            )}

            {mode === "new" && (
              <details className="pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                <summary className="text-[12.5px] font-medium cursor-pointer" style={{ color: "var(--ink-secondary)" }}>
                  Sudah punya file PRD.md? Impor langsung sebagai baseline v1
                </summary>
                <div className="mt-3 space-y-2">
                  {secretWarnings.length > 0 && (
                    <div className="flex items-start gap-2 px-3 py-2.5 rounded-ctl border text-[12.5px]" style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }} role="alert">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                      <div>
                        <strong>Potensi secret terdeteksi:</strong>{" "}
                        {secretWarnings.map((w) => `${w.pattern} (${w.sample})`).join(", ")}. Pastikan tidak ada API key atau kredensial asli di file PRD.
                      </div>
                    </div>
                  )}
                  <label className="sc-btn !py-1 text-[12px] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Pilih File .md
                    <input type="file" accept=".md,.txt" className="hidden" onChange={(e) => handleFileUpload(e.target.files?.[0] ?? null, "import")} />
                  </label>
                  <textarea
                    rows={4}
                    value={importPrd}
                    onChange={(e) => setImportPrd(e.target.value)}
                    placeholder="Atau tempel isi PRD.md di sini…"
                    className="sc-input mono"
                  />
                </div>
              </details>
            )}
          </div>

          {error && (
            <div
              className="px-3.5 py-2.5 rounded-ctl border text-[13px]"
              style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }}
              role="alert"
            >
              {error}
              {createdSlug && (
                <div className="mt-2.5">
                  <Link href={`/projects/${createdSlug}`} className="sc-btn sc-btn-primary !py-1.5 !px-3 text-[12.5px]">
                    Buka Workspace Proyek
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              )}
            </div>
          )}

          {busy && (
            <div
              className="sc-panel px-4 py-3.5 flex items-start gap-3"
              style={{ borderColor: "var(--accent-primary)" }}
              role="status"
              aria-live="polite"
            >
              <Loader2 className="w-4 h-4 mt-0.5 shrink-0 animate-spin" style={{ color: "var(--accent-primary)" }} strokeWidth={1.75} />
              <div className="min-w-0">
                <p className="text-[13.5px] font-medium">{progressLabel || "Menyiapkan permintaan…"}</p>
                <p className="text-[12px] mt-0.5" style={{ color: "var(--ink-secondary)" }}>
                  Proses berjalan di server lokal — jangan tutup atau refresh halaman ini. Workspace akan terbuka otomatis setelah selesai.
                </p>
              </div>
            </div>
          )}

          <div className="sc-panel px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[11.5px]" style={{ color: progressLabel ? "var(--info-ink)" : "var(--ink-secondary)" }}>
              {progressLabel ||
                (mode === "new"
                  ? `Mode: Bikin Baru (15 sec) · ${lang.toUpperCase()} · Preset: ${DESIGN_PRESETS.find((p) => p.id === designPreset)?.shortLabel ?? designPreset}`
                  : mode === "delta"
                    ? `Mode: Delta ${deltaKind === "feature" ? "Fitur (11 sec)" : "Perubahan (9 sec)"} · ${deltaSource === "repo" ? "Repo Lokal/Git" : deltaSource === "existing" ? "Proyek SpecCraft" : "Snapshot Manual"}${deltaSource === "repo" && autoRunRecon ? " · Auto Recon" : ""}`
                    : `Mode: Clone Pola · ${cloneSourceMode === "prd" ? "PRD Selesai" : "Repo Lokal/Git"} · Preset: ${DESIGN_PRESETS.find((p) => p.id === designPreset)?.shortLabel ?? designPreset}`)}
            </span>
            <div className="flex items-center gap-2 ml-auto">
              <Link href="/" className="sc-btn">
                Batal
              </Link>
              <button
                type="submit"
                disabled={busy}
                className={`sc-btn ${mode === "delta" ? "sc-btn-info" : "sc-btn-primary"} !px-4 !py-2`}
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} />}
                {busy
                  ? progressLabel || "Menyiapkan…"
                  : mode === "clone"
                    ? cloneSourceMode === "repo" && autoRunRecon
                      ? "Clone dari Repo & Recon Otomatis"
                      : "Buat Proyek Clone"
                    : mode === "delta" && deltaSource === "repo" && autoRunRecon
                      ? "Buat Proyek & Recon Otomatis"
                      : mode === "delta"
                        ? "Buat Proyek Delta"
                        : "Buat Proyek & Masuk Workspace"}
                {!busy && <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}

export default function NewProjectPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <NewProjectInner />
    </Suspense>
  );
}
