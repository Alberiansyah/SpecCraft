"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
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
  Clock,
} from "lucide-react";
import Link from "next/link";
import { TopNav } from "@/components/AppShell";
import SearchableSelect from "@/components/SearchableSelect";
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

  // Clone options
  const [cloneOpts, setCloneOpts] = useState({ structure: true, stack: true, api_patterns: true, criteria_style: true });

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

  const secretWarnings = useMemo(() => {
    const combined = [snapPrd, snapSchema, snapPkg, snapTree, importPrd].join("\n");
    return detectSecrets(combined);
  }, [snapPrd, snapSchema, snapPkg, snapTree, importPrd]);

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
      if (d.stack?.length) {
        const detected = d.stack.slice(0, 5).join(" + ");
        if (STACK_SUGGESTIONS.includes(detected)) {
          setTechStack(detected);
          setCustomStack("");
        } else {
          setTechStack("__custom__");
          setCustomStack(detected);
        }
      }
      if (!name.trim() && d.inferred_name) {
        setName(`Fitur — ${d.inferred_name}`);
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
      if (!sourceProjectId) return setError("Pilih proyek sumber pola terlebih dahulu.");
      if (idea.trim().length < 20) return setError("Deskripsikan ide produk barumu minimal 20 karakter.");
      setBusy(true);
      setProgressLabel("Membuat proyek clone…");
      const res = await fetch("/api/projects/clone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_project_id: sourceProjectId,
          idea_raw: idea.trim(),
          output_language: lang,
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
          meta: { kind: deltaKind },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBusy(false);
        setProgressLabel("");
        return setError(data.error ?? "Gagal membuat Delta PRD");
      }
      if (mncList.length) {
        await fetch(`/api/projects/${data.slug}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ must_not_change: mncList }),
        });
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
          if (!rRes.ok) {
            const rData = await rRes.json().catch(() => ({}));
            reconError = rData.error ?? `Recon gagal (HTTP ${rRes.status})`;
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
      if (!sRes.ok) {
        const sData = await sRes.json().catch(() => ({}));
        setBusy(false);
        setProgressLabel("");
        setCreatedSlug(created.slug);
        return setError(
          `Proyek sudah dibuat, tetapi snapshot gagal diproses: ${sData.error ?? `HTTP ${sRes.status}`}. Buka workspace proyek untuk mencoba lagi.`
        );
      }
    }

    goToWorkspace(created.slug);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/" className="sc-btn sc-btn-ghost !px-2 -ml-2 mb-4 text-[12.5px]">
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          Kembali ke Workspace
        </Link>

        <h1 className="font-serif text-[30px] leading-tight font-medium tracking-tight mb-1.5">
          {mode === "new" ? "Bikin Proyek Baru" : mode === "delta" ? "Tambah Fitur / Perubahan (1→N)" : "Clone Pola Arsitektur"}
        </h1>
        <p className="text-[13.5px] mb-6" style={{ color: "var(--ink-secondary)" }}>
          {mode === "new"
            ? "Ceritakan ide aplikasimu apa adanya. AI akan mengklarifikasi 5 keputusan penting sebelum menulis PRD 15 section."
            : mode === "delta"
              ? "Arahkan langsung ke folder root repo lokal atau URL Git — sistem akan otomatis mendeteksi stack, membaca kontrak repo, dan menjalankan AI Recon 2-pass yang aman."
              : "Warisi struktur & pola teknis proyek sumber untuk membangun produk baru yang terpisah."}
        </p>

        {/* Segmented Dual-Mode Switch */}
        <div className="sc-seg flex-wrap mb-6" role="tablist">
          <button type="button" className={mode === "new" ? "on" : ""} onClick={() => setMode("new")}>
            <FilePlus2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            Bikin Baru (0→1)
          </button>
          <button type="button" className={mode === "delta" ? "on" : ""} onClick={() => setMode("delta")}>
            <GitBranch className="w-3.5 h-3.5" strokeWidth={1.5} />
            Tambah Fitur / Delta (1→N)
          </button>
          <button type="button" className={mode === "clone" ? "on" : ""} onClick={() => setMode("clone")}>
            <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
            Clone Pola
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

              {deltaSource === "repo" ? (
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
              ) : deltaSource === "existing" ? (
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

          {/* Clone source selector */}
          {mode === "clone" && (
            <div className="sc-panel p-5 space-y-4">
              <div>
                <label className="sc-label">Pilih proyek sumber pola</label>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {existingProjects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSourceProjectId(p.id)}
                      className="w-full text-left px-3 py-2 rounded-ctl border flex items-center justify-between gap-2"
                      style={{
                        background: sourceProjectId === p.id ? "var(--accent-soft)" : "var(--bg-surface)",
                        borderColor: sourceProjectId === p.id ? "var(--accent-primary)" : "var(--border-default)",
                      }}
                    >
                      <span className="text-[13px] font-medium truncate">{p.name}</span>
                      <span className="sc-tag">{p.output_language.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  ["structure", "Struktur 15 section & gaya tulis"],
                  ["stack", "Pilihan tech stack"],
                  ["api_patterns", "Pola API & skema data"],
                  ["criteria_style", "Format acceptance criteria"],
                ].map(([k, lbl]) => (
                  <label key={k} className="flex items-center gap-2 text-[12.5px] px-3 py-2 rounded-ctl border" style={{ borderColor: "var(--border-subtle)" }}>
                    <input
                      type="checkbox"
                      checked={cloneOpts[k as keyof typeof cloneOpts]}
                      onChange={(e) => setCloneOpts((prev) => ({ ...prev, [k]: e.target.checked }))}
                      style={{ accentColor: "var(--accent-primary)" }}
                    />
                    {lbl}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Core form */}
          <div className="sc-panel p-5 space-y-4">
            {mode !== "clone" && (deltaSource !== "existing" || mode === "new") && (
              <div>
                <label htmlFor="sc-name" className="sc-label">
                  Nama Proyek <span style={{ color: "var(--ink-muted)" }}>(opsional — otomatis terisi dari nama repo/ide)</span>
                </label>
                <input
                  id="sc-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={mode === "delta" ? "mis. Checkout QRIS — App Kasir" : "mis. Kasir Kopi Rina"}
                  className="sc-input"
                />
              </div>
            )}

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
              <p className="font-mono text-[11px] mt-1" style={{ color: "var(--ink-muted)" }}>
                {idea.trim().length} karakter (min. 20)
              </p>
            </div>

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

            {mode !== "delta" && (
              <div>
                <label htmlFor="sc-preset" className="sc-label">Arah Visual `DESIGN.md`</label>
                <SearchableSelect
                  id="sc-preset"
                  value={designPreset}
                  searchPlaceholder="Cari gaya visual…"
                  options={DESIGN_PRESETS.map((p) => ({ value: p.id, label: p.label }))}
                  onChange={setDesignPreset}
                />
              </div>
            )}

            {mode === "new" && (
              <details className="pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                <summary className="text-[12.5px] font-medium cursor-pointer" style={{ color: "var(--ink-secondary)" }}>
                  Sudah punya file PRD.md? Impor langsung sebagai baseline v1
                </summary>
                <div className="mt-3 space-y-2">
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[11.5px]" style={{ color: "var(--info-ink)" }}>
              {progressLabel}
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
