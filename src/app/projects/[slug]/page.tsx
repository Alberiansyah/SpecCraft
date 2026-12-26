"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Play,
  Square,
  Save,
  RotateCcw,
  Languages,
  Upload,
  FolderSearch,
  FolderOpen,
  Lock,
  Unlock,
  History,
  GitCompare,
  Sparkles,
  CheckCircle2,
  X,
  Plus,
  ExternalLink,
  AlertTriangle,
  Loader2,
  Palette,
} from "lucide-react";
import { TopNav } from "@/components/AppShell";
import MarkdownPreview from "@/components/MarkdownPreview";
import { DesignPresetGallery } from "@/components/DesignPresetPreview";
import QuestionModal, { isQuestionAnswered, type QuestionModalItem } from "@/components/QuestionModal";
import StageStepperRail, { type WorkspaceStage } from "@/components/workspace/StageStepperRail";
import NextActionBar from "@/components/workspace/NextActionBar";
import InspectorRail, { type PrdMetrics, type ValidationItem } from "@/components/workspace/InspectorRail";
import DeltaView, { type ChangeRequestFull } from "@/components/workspace/DeltaView";
import { DESIGN_PRESETS, normalizeKind } from "@/lib/prompts";
import { buildIncrementalAgentPrompt } from "@/lib/delta";
import { detectSecrets } from "@/lib/snapshot";
import { readSseStream } from "@/lib/sse-client";
import type { PreflightResult } from "@/lib/preflight";
import type { CommandAction } from "@/components/CommandPalette";

interface ProjectState {
  id: string;
  slug: string;
  name: string;
  status: string;
  idea_raw: string;
  meta: {
    targetUser?: string;
    platform?: string;
    contractNote?: string;
    kind?: "new" | "feature" | "change";
    designPreset?: string;
    snapshotSummary?: string;
  };
  output_language: string;
  source_project_id: string | null;
  is_clone?: boolean;
  repo_path: string | null;
  repo_context_at: number | null;
  repo_context_stats: { files?: number; chars?: number; truncated?: string[] } | null;
  must_not_change: string[];
  preflight: PreflightResult | null;
  change_count: number;
  prototype_count: number;
  snapshot_count: number;
}

interface VersionItem {
  version_no: number;
  language: string;
  trigger: string;
  trigger_detail: string | null;
  created_at: number;
  char_count: number;
}

interface ClarItem {
  order_no: number;
  question: string;
  context_note: string | null;
  type: "choice" | "multi" | "text";
  options: { label: string; recommended: boolean }[];
  answer: string | null;
}

export default function WorkspacePage() {
  const { slug } = useParams<{ slug: string }>();

  const [project, setProject] = useState<ProjectState | null>(null);
  const [sourceProj, setSourceProj] = useState<{ slug: string; name: string } | null>(null);
  const [loadError, setLoadError] = useState("");
  const [stage, setStage] = useState<WorkspaceStage>("prd");
  const stageInitRef = useRef(false);

  const [content, setContent] = useState("");
  const [savedContent, setSavedContent] = useState("");
  const [prdVersion, setPrdVersion] = useState<number | null>(null);
  const [prdLang, setPrdLang] = useState("id");
  const [validations, setValidations] = useState<ValidationItem[]>([]);
  const [metrics, setMetrics] = useState<PrdMetrics | null>(null);
  const [versions, setVersions] = useState<VersionItem[]>([]);
  const [clarifications, setClarifications] = useState<ClarItem[]>([]);
  const [clarBusy, setClarBusy] = useState(false);
  const [clarSaving, setClarSaving] = useState(false);
  const [clarErr, setClarErr] = useState("");
  const [clarThink, setClarThink] = useState("");
  const [clarStatus, setClarStatus] = useState("");
  const [clarView, setClarView] = useState<"questions" | "think">("questions");
  const clarThinkRef = useRef<HTMLPreElement>(null);

  const [prdView, setPrdView] = useState<"preview" | "edit" | "split" | "versions" | "diff" | "think">("preview");
  const [streaming, setStreaming] = useState(false);
  const [thinkText, setThinkText] = useState("");
  const [streamStatus, setStreamStatus] = useState("");
  const thinkRef = useRef<HTMLPreElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const autosaveAbortRef = useRef<AbortController | null>(null);
  const saveSeqRef = useRef(0);
  const deferredContent = useDeferredValue(content);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      autosaveAbortRef.current?.abort();
    };
  }, []);

  // Diff
  const [diffSel, setDiffSel] = useState({ v1: 1, v2: 2 });
  const [diffRows, setDiffRows] = useState<{ line: string; type: string }[] | null>(null);

  // Regen section
  const [regenSection, setRegenSection] = useState("");
  const [regenNote, setRegenNote] = useState("");

  // Contract & Repo Recon & Snapshots
  const [contractNote, setContractNote] = useState("");
  const [contractBusy, setContractBusy] = useState<null | "import" | "save">(null);
  const [repoPath, setRepoPath] = useState("");
  const [reconBusy, setReconBusy] = useState(false);
  const [pickFolderBusy, setPickFolderBusy] = useState(false);
  const [finalBusy, setFinalBusy] = useState(false);
  const [restoreBusy, setRestoreBusy] = useState<number | null>(null);
  const [diffBusy, setDiffBusy] = useState(false);
  const [crCreating, setCrCreating] = useState(false);
  const [snapBusy, setSnapBusy] = useState(false);
  const [snapText, setSnapText] = useState("");
  const [snapType, setSnapType] = useState<"prd_md" | "db_schema" | "package_json" | "folder_tree">("prd_md");
  const [snapSummary, setSnapSummary] = useState("");

  // DESIGN.md
  const [designMd, setDesignMd] = useState("");
  const [designPreset, setDesignPreset] = useState("auto");
  const [presetGalleryOpen, setPresetGalleryOpen] = useState(false);
  const [designBusy, setDesignBusy] = useState(false);
  const [designStatus, setDesignStatus] = useState("");
  const [designView, setDesignView] = useState<"preview" | "edit" | "think">("preview");
  const [designThink, setDesignThink] = useState("");
  const designThinkRef = useRef<HTMLPreElement>(null);
  const [parentDesignInfo, setParentDesignInfo] = useState<{ available: boolean; name: string | null }>({
    available: false,
    name: null,
  });

  // Pre-flight
  const [preflightBusy, setPreflightBusy] = useState(false);

  // Open Questions Modal
  const [openQOpen, setOpenQOpen] = useState(false);
  const [openQItems, setOpenQItems] = useState<QuestionModalItem[] | null>(null);
  const [openQLoading, setOpenQLoading] = useState(false);
  const [openQErr, setOpenQErr] = useState("");
  const [openQSaving, setOpenQSaving] = useState(false);

  // Delta Change Requests
  const [changes, setChanges] = useState<ChangeRequestFull[]>([]);
  const [activeCrId, setActiveCrId] = useState<string | null>(null);
  const [newCrOpen, setNewCrOpen] = useState(false);
  const [newCrTitle, setNewCrTitle] = useState("");
  const [newCrPrompt, setNewCrPrompt] = useState("");
  const [crStreaming, setCrStreaming] = useState(false);
  const [crBuffer, setCrBuffer] = useState("");
  const [crThink, setCrThink] = useState("");
  const [crMerging, setCrMerging] = useState(false);

  // Toasts
  const [toast, setToast] = useState<{ kind: "ok" | "warn" | "error"; text: string } | null>(null);
  const notify = useCallback((kind: "ok" | "warn" | "error", text: string) => {
    setToast({ kind, text });
    setTimeout(() => setToast((cur) => (cur?.text === text ? null : cur)), kind === "error" ? 9000 : 4500);
  }, []);

  const dirty = content !== savedContent;
  const isFinal = project?.status === "final";
  const projectKind = normalizeKind(project?.meta?.kind);
  const designApplicable = projectKind === "new";

  const loadAll = useCallback(async () => {
    try {
      const [pRes, cRes, vRes, dRes, crRes] = await Promise.all([
        fetch(`/api/projects/${slug}`),
        fetch(`/api/projects/${slug}/clarifications`),
        fetch(`/api/projects/${slug}/versions`),
        fetch(`/api/projects/${slug}/design`),
        fetch(`/api/projects/${slug}/changes`),
      ]);
      if (!pRes.ok) {
        setLoadError("Proyek tidak ditemukan atau akses ditolak.");
        return;
      }
      const pData = await pRes.json();
      setProject(pData.project);
      setSourceProj(pData.source_project ?? null);
      setContractNote(pData.project.meta?.contractNote ?? "");
      setDesignPreset(pData.project.meta?.designPreset ?? "auto");
      setSnapSummary(pData.project.meta?.snapshotSummary ?? "");
      setRepoPath(pData.project.repo_path ?? (typeof window !== "undefined" ? localStorage.getItem("sc-repo-path") ?? "" : ""));

      if (pData.latest_prd) {
        setContent(pData.latest_prd.content_md);
        setSavedContent(pData.latest_prd.content_md);
        setPrdVersion(pData.latest_prd.version_no);
        setPrdLang(pData.latest_prd.language);
        setValidations(pData.latest_prd.validations ?? []);
        setMetrics(pData.latest_prd.metrics ?? null);
        if (!stageInitRef.current) {
          setStage("prd");
          stageInitRef.current = true;
        }
      } else if (!stageInitRef.current) {
        setStage("context");
        stageInitRef.current = true;
      }

      if (cRes.ok) {
        const cData = await cRes.json();
        setClarifications(cData.items ?? []);
      }
      if (vRes.ok) {
        const vData = await vRes.json();
        const vList: VersionItem[] = vData.items ?? [];
        setVersions(vList);
        if (vList.length >= 2) {
          setDiffSel({ v1: vList[1].version_no, v2: vList[0].version_no });
        }
      }
      if (dRes.ok) {
        const dData = await dRes.json();
        setDesignMd(dData.design_md ?? "");
        setParentDesignInfo({
          available: Boolean(dData.parent_design_available),
          name: typeof dData.parent_project_name === "string" ? dData.parent_project_name : null,
        });
      }
      if (crRes.ok) {
        const crData = await crRes.json();
        setChanges(crData.items ?? []);
      }
    } catch {
      setLoadError("Gagal memuat data proyek.");
    }
  }, [slug]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Tab Thinking: auto-scroll ke token reasoning terbaru agar terlihat live.
  useEffect(() => {
    if (prdView === "think" && thinkRef.current) thinkRef.current.scrollTop = thinkRef.current.scrollHeight;
  }, [thinkText, prdView]);
  useEffect(() => {
    if (designView === "think" && designThinkRef.current)
      designThinkRef.current.scrollTop = designThinkRef.current.scrollHeight;
  }, [designThink, designView]);
  useEffect(() => {
    if (clarView === "think" && clarThinkRef.current)
      clarThinkRef.current.scrollTop = clarThinkRef.current.scrollHeight;
  }, [clarThink, clarView]);

  // Autosave PRD manual edit (dengan AbortController, sequence guard, & error handling)
  useEffect(() => {
    if (!dirty || streaming || !prdVersion || isFinal) return;
    const contentSnapshot = content;
    const seq = ++saveSeqRef.current;
    const ac = new AbortController();
    autosaveAbortRef.current?.abort();
    autosaveAbortRef.current = ac;
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/projects/${slug}/prd`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          signal: ac.signal,
          body: JSON.stringify({ content_md: contentSnapshot, trigger: "manual_save" }),
        });
        if (ac.signal.aborted || seq !== saveSeqRef.current) return;
        if (res.ok) {
          const d = await res.json();
          if (seq !== saveSeqRef.current) return;
          setSavedContent(contentSnapshot);
          if (d.version_no) setPrdVersion(d.version_no);
          if (d.validations) setValidations(d.validations);
          if (d.metrics) setMetrics(d.metrics);
        } else {
          const d = await res.json().catch(() => ({}));
          notify("error", d.error ?? "Gagal menyimpan otomatis perubahan PRD.");
        }
      } catch (e) {
        if ((e as Error)?.name !== "AbortError" && seq === saveSeqRef.current) {
          notify("error", "Gagal menyimpan otomatis PRD — periksa koneksi server.");
        }
      }
    }, 3500);
    return () => {
      clearTimeout(t);
      ac.abort();
    };
  }, [content, dirty, streaming, prdVersion, isFinal, slug, notify]);

  // Extract Open Questions from active PRD (skip regex scan selama streaming berlangsung)
  const openQs = useMemo(() => {
    if (streaming || !content.trim()) return [];
    const matches = Array.from(content.matchAll(/^##\s+(?:(\d+)\.\s+)?(.+)$/gm));
    if (!matches.length) return [];
    const last = matches.find((m) => /pertanyaan terbuka|open questions/i.test(m[2])) ?? matches[matches.length - 1];
    if (/asumsi|assumption/i.test(last[2]) && !/pertanyaan terbuka|open questions/i.test(last[2])) return [];
    const startIdx = last.index ?? 0;
    const body = content.slice(startIdx).split(/\r?\n/).slice(1);
    const qs: string[] = [];
    for (const line of body) {
      if (/^##\s+/.test(line)) break;
      const m = line.match(/^\s*\d+[.)]\s+(.+)$/);
      if (m && !/tidak ada|none\b/i.test(m[1])) qs.push(m[1].trim());
    }
    return qs;
  }, [content, streaming]);

  // Shared SSE runner
  async function runSse(url: string, payload: Record<string, unknown>, label: string, keepExistingOnErr = true) {
    autosaveAbortRef.current?.abort();
    saveSeqRef.current++;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setStreaming(true);
    setThinkText("");
    setStreamStatus(`${label}…`);
    setStage("prd");
    // Mulai dari tab Thinking supaya user langsung melihat model sedang bekerja
    // (bukan sekadar spinner) selama fase reasoning sebelum token konten keluar.
    setPrdView("think");

    const prevContent = content;
    let acc = "";
    let done = false;
    let streamErr = "";
    let thinkLen = 0;
    let contentAutoShown = false;

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? `HTTP ${res.status}`);
      }
      await readSseStream(res, (ev) => {
        if (ev.type === "thinking") {
          const t = String(ev.text ?? "");
          thinkLen += t.length;
          setThinkText((prev) => prev + t);
          setStreamStatus(`${label} · menalar… ${thinkLen.toLocaleString("id-ID")} kar`);
        } else if (ev.type === "content") {
          if (!acc) setContent("");
          if (!contentAutoShown) {
            contentAutoShown = true;
            // Begitu dokumen mulai ditulis, pindah ke Preview hanya bila user
            // masih di tab Thinking (pilihan tab manual user tidak ditimpa).
            setPrdView((v) => (v === "think" ? "preview" : v));
          }
          acc += String(ev.text ?? "");
          setContent(acc);
          setStreamStatus(`${label} · ${acc.split(/\s+/).length} kata`);
        } else if (ev.type === "warn") {
          setStreamStatus(String(ev.message ?? ""));
        } else if (ev.type === "error") {
          streamErr = String(ev.message ?? "Terjadi error saat streaming");
          notify("error", streamErr);
        } else if (ev.type === "done") {
          done = true;
          setSavedContent(acc);
          if (typeof ev.version_no === "number") setPrdVersion(ev.version_no);
          if (Array.isArray(ev.validations)) setValidations(ev.validations as ValidationItem[]);
          notify("ok", `${label} selesai — v${ev.version_no ?? ""} tersimpan.`);
        }
      });

      if (!done && !streamErr) {
        notify("error", `${label}: koneksi stream terputus sebelum selesai — hasil mungkin belum tersimpan lengkap.`);
      }
      if (!done && !acc && keepExistingOnErr) {
        setContent(prevContent);
      }
      await loadAll();
    } catch (e) {
      if ((e as Error).name === "AbortError") {
        notify("warn", "Streaming dihentikan. Hasil sementara tetap tampil di editor.");
      } else {
        if (!acc && keepExistingOnErr) setContent(prevContent);
        notify("error", e instanceof Error ? e.message : "Koneksi ke AI terputus. Hasil sementara tetap aman.");
      }
    } finally {
      setStreaming(false);
      setStreamStatus("");
    }
  }

  async function generateClarifications() {
    if (clarBusy) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setStage("clarify");
    setClarErr("");
    setClarBusy(true);
    setClarThink("");
    setClarStatus("Menyambung ke model…");
    setClarView("think");
    try {
      const res = await fetch(`/api/projects/${slug}/clarifications/generate`, {
        method: "POST",
        signal: ctrl.signal,
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? "Gagal menyusun klarifikasi");
      }
      let raw: Partial<ClarItem>[] = [];
      let nextStatus: string | undefined;
      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("text/event-stream") && res.body) {
        let thinkLen = 0;
        let contentLen = 0;
        let streamErr = "";
        await readSseStream(res, (ev) => {
          if (ev.type === "thinking") {
            const t = String(ev.text ?? "");
            thinkLen += t.length;
            setClarThink((prev) => prev + t);
            setClarStatus(`AI sedang menalar pertanyaan klarifikasi… ${thinkLen.toLocaleString("id-ID")} kar`);
          } else if (ev.type === "content") {
            contentLen += String(ev.text ?? "").length;
            setClarStatus(`Menyusun pertanyaan klarifikasi… ${contentLen.toLocaleString("id-ID")} kar`);
          } else if (ev.type === "warn") {
            setClarStatus(String(ev.message ?? "Melanjutkan…"));
          } else if (ev.type === "error") {
            streamErr = String(ev.message ?? "Gagal menyusun klarifikasi");
          } else if (ev.type === "done") {
            raw = Array.isArray(ev.items) ? (ev.items as Partial<ClarItem>[]) : [];
            if (typeof ev.project_status === "string") nextStatus = ev.project_status;
          }
        });
        if (streamErr) throw new Error(streamErr);
      } else {
        const d = await res.json().catch(() => ({}));
        raw = Array.isArray(d.items) ? d.items : Array.isArray(d.questions) ? d.questions : [];
      }
      const items: ClarItem[] = raw
        .filter((x) => typeof x?.question === "string")
        .map((x) => ({
          order_no: Number(x.order_no ?? 0),
          question: String(x.question),
          context_note: x.context_note ?? null,
          type: x.type ?? "choice",
          options: Array.isArray(x.options) ? x.options : [],
          answer: x.answer ?? null,
        }));
      if (!items.length) throw new Error("Model tidak menghasilkan pertanyaan klarifikasi");
      setClarifications(items);
      setProject((p) => {
        if (!p) return p;
        const preserved = p.status === "draft" || p.status === "final" ? p.status : nextStatus ?? "klarifikasi";
        return { ...p, status: preserved };
      });
      setClarView("questions");
      notify("ok", `${items.length} pertanyaan klarifikasi siap dijawab.`);
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        const msg = e instanceof Error ? e.message : "Gagal menyusun klarifikasi";
        setClarErr(msg);
        notify("error", msg);
      }
    } finally {
      setClarBusy(false);
      setClarStatus("");
    }
  }

  async function saveClarifications() {
    if (clarSaving) return;
    setClarSaving(true);
    try {
      const res = await fetch(`/api/projects/${slug}/clarifications`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: clarifications.map((c) => ({ order_no: c.order_no, answer: c.answer ?? "" })),
        }),
      });
      if (res.ok) notify("ok", "Jawaban klarifikasi tersimpan.");
      else notify("error", "Gagal menyimpan jawaban.");
    } catch {
      notify("error", "Gagal menyimpan jawaban — koneksi ke server terputus.");
    } finally {
      setClarSaving(false);
    }
  }

  async function openOpenQuestionsModal() {
    setOpenQOpen(true);
    setOpenQErr("");
    setOpenQLoading(true);
    try {
      const res = await fetch(`/api/projects/${slug}/open-questions/options`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions: openQs }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Gagal menyiapkan opsi pertanyaan");
      const list = ((d.items ?? []) as { question: string; context_note?: string; type: "choice" | "multi" | "text"; options?: { label: string; recommended: boolean }[] }[]).map(
        (q, i) => {
          const rec = q.options?.find((o) => o.recommended)?.label ?? "";
          return {
            key: i + 1,
            question: q.question,
            context_note: q.context_note ?? null,
            type: q.type ?? "choice",
            options: q.options ?? [],
            answer: q.type === "choice" ? rec : q.type === "multi" ? (q.options?.filter((o) => o.recommended).map((o) => o.label).join(", ") ?? "") : "",
          };
        }
      );
      setOpenQItems(list);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Gagal memuat opsi pertanyaan terbuka";
      setOpenQErr(msg);
      notify("error", msg);
    } finally {
      setOpenQLoading(false);
    }
  }

  async function submitOpenQuestionsRevise() {
    if (!openQItems) return;
    setOpenQSaving(true);
    setOpenQOpen(false);
    const answers = openQItems.map((it) => ({
      question: it.question,
      answer: isQuestionAnswered(it) ? it.answer!.trim() : "(dibiarkan kosong — tetapkan asumsi paling aman dan tandai [asumsi])",
    }));
    await runSse(`/api/projects/${slug}/revise`, { answers }, "Merevisi PRD dari jawaban");
    setOpenQSaving(false);
  }

  async function runPreflight() {
    setPreflightBusy(true);
    try {
      const res = await fetch(`/api/projects/${slug}/preflight`, { method: "POST" });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Pre-Flight Check gagal");
      setProject((p) => (p ? { ...p, preflight: d.preflight } : p));
      if (typeof d.preflight?.error === "string" && d.preflight.error) {
        notify("error", d.preflight.error);
      } else {
        notify("ok", "Pre-Flight Check selesai.");
      }
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "Gagal menjalankan Pre-Flight Check");
    } finally {
      setPreflightBusy(false);
    }
  }

  async function generateDesignMd() {
    if (designBusy) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setDesignBusy(true);
    setDesignStatus("Menyambung ke model…");
    setDesignThink("");
    setDesignView("think");
    const prev = designMd;
    let acc = "";
    let done = false;
    let streamErr = "";
    let thinkLen = 0;
    let contentAutoShown = false;
    try {
      const res = await fetch(`/api/projects/${slug}/design`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({ preset: designPreset }),
      });
      if (!res.ok || !res.body) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? `Gagal menyusun DESIGN.md (HTTP ${res.status})`);
      }
      await readSseStream(res, (ev) => {
        if (ev.type === "thinking") {
          const t = String(ev.text ?? "");
          thinkLen += t.length;
          setDesignThink((x) => x + t);
          setDesignStatus(`Model sedang menalar keputusan desain… ${thinkLen.toLocaleString("id-ID")} kar`);
        } else if (ev.type === "content") {
          if (!contentAutoShown) {
            contentAutoShown = true;
            setDesignView((v) => (v === "think" ? "preview" : v));
          }
          acc += String(ev.text ?? "");
          setDesignMd(acc);
          setDesignStatus(`Menulis DESIGN.md… ${acc.split(/\s+/).filter(Boolean).length} kata`);
        } else if (ev.type === "warn") {
          setDesignStatus(String(ev.message ?? ""));
        } else if (ev.type === "error") {
          streamErr = String(ev.message ?? "Gagal menyusun DESIGN.md");
        } else if (ev.type === "done") {
          done = true;
          const finalMd = String(ev.design_md ?? acc);
          setDesignMd(finalMd);
          notify("ok", "DESIGN.md berhasil disusun & tersimpan.");
        }
      });
      if (streamErr) throw new Error(streamErr);
      if (!done) throw new Error("Streaming terputus sebelum DESIGN.md selesai — hasil belum tersimpan. Coba lagi.");
    } catch (e) {
      setDesignMd(prev);
      if ((e as Error).name !== "AbortError") {
        notify("error", e instanceof Error ? e.message : "Gagal menyusun DESIGN.md");
      }
    } finally {
      setDesignBusy(false);
      setDesignStatus("");
    }
  }

  async function saveDesignMd() {
    try {
      const res = await fetch(`/api/projects/${slug}/design`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ design_md: designMd }),
      });
      if (res.ok) notify("ok", "DESIGN.md tersimpan.");
      else {
        const d = await res.json().catch(() => ({}));
        notify("error", d.error ?? "Gagal menyimpan DESIGN.md.");
      }
    } catch {
      notify("error", "Gagal menyimpan DESIGN.md — koneksi ke server terputus.");
    }
  }

  async function saveSnapshot() {
    if (!snapText.trim()) return;
    setSnapBusy(true);
    try {
      const res = await fetch(`/api/projects/${slug}/snapshots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          snapshots: [{ snapshot_type: snapType, file_name: `${snapType}.txt`, raw_content: snapText.trim() }],
          run_ai_extract: true,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Gagal menyimpan snapshot");
      setSnapSummary(d.baseline_summary ?? "");
      setSnapText("");
      setProject((p) => (p ? { ...p, snapshot_count: (p.snapshot_count ?? 0) + 1 } : p));
      if (typeof d.ai_error === "string" && d.ai_error) {
        notify("error", `Snapshot tersimpan, tetapi ekstraksi AI baseline gagal: ${d.ai_error}`);
      } else {
        notify("ok", d.ai_extracted ? "Snapshot diekstrak AI & tersimpan." : "Snapshot tersimpan (ringkasan deterministik).");
      }
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "Gagal menyimpan snapshot");
    } finally {
      setSnapBusy(false);
    }
  }

  async function runRecon() {
    if (!repoPath.trim()) return notify("warn", "Masukkan path lokal atau URL git repo.");
    setReconBusy(true);
    try {
      localStorage.setItem("sc-repo-path", repoPath.trim());
    } catch {}
    try {
      const res = await fetch(`/api/projects/${slug}/recon`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo_path: repoPath.trim() }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Recon repo gagal");
      const warnings: string[] = Array.isArray(d.warnings) ? d.warnings.map(String).filter(Boolean) : [];
      if (warnings.length) {
        notify("error", `Recon selesai sebagian — ${warnings.join(" ")}`);
      } else {
        notify("ok", `Recon selesai — ${d.stats?.files ?? 0} file diindeks.`);
      }
      await loadAll();
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "Recon repo gagal");
    } finally {
      setReconBusy(false);
    }
  }

  async function saveContract() {
    if (contractBusy) return;
    setContractBusy("save");
    try {
      const res = await fetch(`/api/projects/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meta: { contractNote } }),
      });
      if (res.ok) notify("ok", "Kontrak repo tersimpan.");
      else {
        const d = await res.json().catch(() => ({}));
        notify("error", d.error ?? "Gagal menyimpan kontrak repo.");
      }
    } catch {
      notify("error", "Gagal menyimpan kontrak repo — koneksi ke server terputus.");
    } finally {
      setContractBusy(null);
    }
  }

  async function updateMustNotChange(next: string[]) {
    const prev = project?.must_not_change ?? [];
    setProject((p) => (p ? { ...p, must_not_change: next } : p));
    try {
      const res = await fetch(`/api/projects/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ must_not_change: next }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } catch {
      setProject((p) => (p ? { ...p, must_not_change: prev } : p));
      notify("error", "Gagal menyimpan aturan Must Not Change — perubahan dibatalkan.");
    }
  }

  async function toggleFinal() {
    if (!project || finalBusy) return;
    const nextStatus = project.status === "final" ? "draft" : "final";
    setFinalBusy(true);
    try {
      const res = await fetch(`/api/projects/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setProject((p) => (p ? { ...p, status: nextStatus } : p));
        notify("ok", nextStatus === "final" ? "PRD dikunci sebagai Final." : "Status dikembalikan ke Draft.");
      } else {
        const d = await res.json().catch(() => ({}));
        notify("error", d.error ?? "Gagal mengubah status proyek.");
      }
    } catch {
      notify("error", "Gagal mengubah status proyek — koneksi ke server terputus.");
    } finally {
      setFinalBusy(false);
    }
  }

  async function runDiff() {
    if (diffBusy) return;
    setDiffBusy(true);
    try {
      const res = await fetch(`/api/projects/${slug}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "diff", v1: diffSel.v1, v2: diffSel.v2 }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Gagal membandingkan versi");
      setDiffRows(d.diff ?? []);
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "Gagal membandingkan versi");
    } finally {
      setDiffBusy(false);
    }
  }

  async function restoreVersion(vNo: number) {
    if (restoreBusy !== null) return;
    autosaveAbortRef.current?.abort();
    saveSeqRef.current++;
    setRestoreBusy(vNo);
    try {
      const res = await fetch(`/api/projects/${slug}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore", version_no: vNo }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? `Gagal memulihkan versi v${vNo}`);
      notify("ok", `Versi v${vNo} dipulihkan sebagai v${d.new_version_no ?? "baru"}.`);
      await loadAll();
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "Gagal memulihkan versi");
    } finally {
      setRestoreBusy(null);
    }
  }

  async function copyAgentPrompt(): Promise<boolean> {
    let txt = "";
    if (stage === "delta" && activeCr?.delta_prd_markdown) {
      txt = buildIncrementalAgentPrompt({
        projectName: project?.name ?? "",
        crCode: activeCr.cr_code,
        title: activeCr.title,
        riskLevel: activeCr.risk_level,
        mustNotChange: activeCr.must_not_change,
        impactedFiles: activeCr.impacted_files.map((f) => ({
          filePath: f.file_path,
          changeType: f.change_type,
          note: f.note,
        })),
        deltaMarkdown: activeCr.delta_prd_markdown,
      });
    } else {
      try {
        const res = await fetch(`/api/projects/${slug}/agent-prompt?mode=raw`);
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          throw new Error(d.error ?? "Gagal menyiapkan Agent Prompt");
        }
        txt = await res.text();
      } catch (e) {
        notify("error", e instanceof Error ? e.message : "Gagal menyalin Agent Prompt");
        return false;
      }
    }
    try {
      await navigator.clipboard.writeText(txt);
      notify("ok", "Agent Prompt ringkas disalin ke clipboard (merujuk file bundle + AGENTS.md repo).");
      return true;
    } catch {
      notify("error", "Clipboard tidak dapat diakses browser — salin manual dari halaman Export.");
      return false;
    }
  }

  // Delta CR actions
  const activeCr = changes.find((c) => c.id === activeCrId) ?? null;

  async function createChangeRequest(e: React.FormEvent) {
    e.preventDefault();
    if (crCreating) return;
    setCrCreating(true);
    try {
      const res = await fetch(`/api/projects/${slug}/changes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newCrTitle, request_prompt: newCrPrompt }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) return notify("error", d.error ?? "Gagal membuat Change Request");
      setNewCrOpen(false);
      setNewCrTitle("");
      setNewCrPrompt("");
      await loadAll();
      setActiveCrId(d.id);
      setStage("delta");
      notify("ok", `${d.cr_code} dibuat.`);
    } catch {
      notify("error", "Gagal membuat Change Request — koneksi ke server terputus.");
    } finally {
      setCrCreating(false);
    }
  }

  async function generateCr(cr: ChangeRequestFull) {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setCrStreaming(true);
    setCrBuffer("");
    setCrThink("");
    try {
      const res = await fetch(`/api/projects/${slug}/changes/${cr.id}/generate`, {
        method: "POST",
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? "Gagal memulai stream Delta PRD");
      }
      let acc = "";
      let thinkAcc = "";
      let done = false;
      let streamErr = "";
      await readSseStream(res, (ev) => {
        if (ev.type === "thinking") {
          thinkAcc += String(ev.text ?? "");
          setCrThink(thinkAcc);
        } else if (ev.type === "content") {
          acc += String(ev.text ?? "");
          setCrBuffer(acc.replace(/```delta-meta[\s\S]*$/i, ""));
        } else if (ev.type === "error") {
          streamErr = String(ev.message ?? "Error");
          notify("error", streamErr);
        } else if (ev.type === "done") {
          done = true;
          notify("ok", `${cr.cr_code} selesai — Risk Gate: ${String(ev.risk_level).toUpperCase()}`);
        }
      });
      if (!done && !streamErr) {
        notify("error", `${cr.cr_code}: koneksi stream terputus sebelum selesai — Delta PRD mungkin belum tersimpan.`);
      }
      await loadAll();
    } catch (e) {
      if ((e as Error).name !== "AbortError") notify("error", e instanceof Error ? e.message : "Gagal generate Delta PRD");
    } finally {
      setCrStreaming(false);
    }
  }

  async function mergeCr(cr: ChangeRequestFull) {
    setCrMerging(true);
    try {
      const res = await fetch(`/api/projects/${slug}/changes/${cr.id}/merge`, { method: "POST" });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Gagal merge Delta PRD");
      notify("ok", `${cr.cr_code} digabung ke Master PRD v${d.version_no}!`);
      await loadAll();
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "Gagal merge");
    } finally {
      setCrMerging(false);
    }
  }

  async function deleteCr(cr: ChangeRequestFull) {
    try {
      const res = await fetch(`/api/projects/${slug}/changes/${cr.id}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        notify("error", d.error ?? `Gagal menghapus ${cr.cr_code}.`);
        return;
      }
      setActiveCrId(null);
      setStage("prd");
      await loadAll();
      notify("ok", `${cr.cr_code} dihapus.`);
    } catch {
      notify("error", `Gagal menghapus ${cr.cr_code} — koneksi ke server terputus.`);
    }
  }

  async function resolveCrQ(cr: ChangeRequestFull, qId: string, answer: string, isResolved: boolean) {
    try {
      const res = await fetch(`/api/projects/${slug}/changes/${cr.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolve_question: { id: qId, answer, is_resolved: isResolved } }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadAll();
    } catch {
      notify("error", "Gagal menyimpan status pertanyaan terbuka Delta.");
    }
  }

  function jumpToSection(anchorId: string) {
    setStage("prd");
    setPrdView("preview");
    setTimeout(() => {
      const el = document.getElementById(anchorId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        el.classList.remove("sc-jump-flash");
        void el.offsetWidth;
        el.classList.add("sc-jump-flash");
      }
    }, 60);
  }

  // Next Recommended Action logic
  const nextAction = useMemo(() => {
    if (!project) return null;
    if (!content.trim() && clarifications.length === 0) {
      return {
        tone: "accent" as const,
        message: "Langkah 1 dari 3: susun 5 pertanyaan penting sebelum PRD ditulis",
        label: "Mulai Klarifikasi",
        run: () => generateClarifications(),
      };
    }
    if (!content.trim()) {
      return {
        tone: "accent" as const,
        message: "Konteks siap — generate dokumen PRD terstruktur sekarang",
        label: "Generate PRD",
        run: () => runSse(`/api/projects/${slug}/generate`, { use_clarifications: true }, "Menulis PRD"),
      };
    }
    if (openQs.length > 0) {
      return {
        tone: "warn" as const,
        message: `Ada ${openQs.length} Pertanyaan Terbuka belum terkunci · Skor ${metrics?.qualityScore ?? 0}/100`,
        label: "Jawab & Revisi",
        run: () => openOpenQuestionsModal(),
      };
    }
    if (designApplicable && !designMd.trim()) {
      return {
        tone: "info" as const,
        message: "PRD siap — buat DESIGN.md anti-slop sebelum membuat HTML prototype",
        label: "Susun DESIGN.md",
        run: () => {
          setStage("design");
          generateDesignMd();
        },
      };
    }
    return {
      tone: "safe" as const,
      message: `Spesifikasi siap (Skor ${metrics?.qualityScore ?? 0}/100) · Lanjut buat prototype atau ekspor bundle`,
      label: "Buka Prototype",
      run: () => {
        window.location.href = `/projects/${slug}/prototype`;
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project, content, clarifications.length, openQs.length, metrics?.qualityScore, designMd, designApplicable, slug]);

  const extraCommands = useMemo<CommandAction[]>(
    () => [
      { id: "cmd-gen", label: "Generate PRD", hint: "Streaming SSE", group: "Proyek", onSelect: () => runSse(`/api/projects/${slug}/generate`, { use_clarifications: true }, "Menulis PRD") },
      { id: "cmd-new-cr", label: "Tambah Change Request Delta (1→N)", group: "Delta", onSelect: () => setNewCrOpen(true) },
      { id: "cmd-preflight", label: "Jalankan Pre-Flight Contradiction Check", group: "Validasi", onSelect: runPreflight },
      { id: "cmd-copy-prompt", label: "Copy Agent Prompt (ringkas)", group: "Export", onSelect: copyAgentPrompt },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [slug, stage, activeCr?.id, activeCr?.delta_prd_markdown, project?.name]
  );

  const snapSecretWarnings = useMemo(() => detectSecrets(snapText), [snapText]);

  if (loadError) {
    return (
      <div className="min-h-screen flex flex-col">
        <TopNav active="workspace" />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="sc-panel p-8 max-w-md text-center space-y-3">
            <h1 className="font-serif text-[22px] font-medium">Tidak dapat membuka proyek</h1>
            <p className="text-[13.5px]" style={{ color: "var(--ink-secondary)" }}>{loadError}</p>
            <Link href="/" className="sc-btn sc-btn-primary">Kembali ke Workspace</Link>
          </div>
        </main>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col">
        <TopNav active="workspace" />
        <div className="flex-1 p-8 max-w-4xl mx-auto w-full space-y-3">
          <div className="h-10 w-64 rounded-ctl animate-pulse" style={{ background: "var(--bg-subtle)" }} />
          <div className="h-96 rounded-panel animate-pulse" style={{ background: "var(--bg-subtle)" }} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav
        active="workspace"
        extraCommands={extraCommands}
        rightSlot={
          <div className="flex items-center gap-2">
            {dirty && <span className="font-mono text-[11px]" style={{ color: "var(--warn-ink)" }}>Menyimpan…</span>}
            <button type="button" onClick={toggleFinal} disabled={finalBusy} className="sc-btn !py-1 !px-2.5 text-[12px]">
              {finalBusy ? (
                <Loader2 className="w-3 h-3 animate-spin" strokeWidth={1.75} />
              ) : isFinal ? (
                <Lock className="w-3 h-3" style={{ color: "var(--safe-ink)" }} strokeWidth={1.75} />
              ) : (
                <Unlock className="w-3 h-3" strokeWidth={1.5} />
              )}
              {finalBusy ? "Menyimpan…" : isFinal ? "Final" : "Kunci Final"}
            </button>
          </div>
        }
      />

      {nextAction && !streaming && !clarBusy && !clarSaving && (
        <NextActionBar
          message={nextAction.message}
          actionLabel={nextAction.label}
          onAction={nextAction.run}
          tone={nextAction.tone}
        />
      )}

      {streaming && (
        <div
          className="h-10 px-4 border-b flex items-center justify-between gap-2"
          style={{ background: "var(--accent-soft)", borderColor: "var(--border-default)", color: "var(--accent-primary)" }}
        >
          <span className="font-mono text-[11.5px] font-medium truncate">
            {streamStatus || "MENULIS DOKUMEN…"}
          </span>
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className="sc-btn !py-0.5 !px-2 text-[11.5px]"
          >
            <Square className="w-3 h-3" strokeWidth={2} />
            Hentikan
          </button>
        </div>
      )}

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <StageStepperRail
          slug={slug}
          projectName={project.name}
          kind={normalizeKind(project.meta?.kind)}
          isClone={Boolean(project.is_clone)}
          versionNo={prdVersion}
          stage={stage}
          onSelectStage={(s) => setStage(s)}
          hasContext={Boolean(project.idea_raw || snapSummary || project.repo_context_at)}
          clarCount={clarifications.length}
          clarAnswered={clarifications.filter((c) => c.answer?.trim()).length}
          hasPrd={Boolean(content.trim())}
          openQCount={openQs.length}
          hasDesign={designApplicable && Boolean(designMd.trim())}
          protoCount={project.prototype_count}
          changes={changes}
          activeCrId={activeCrId}
          onSelectCr={(id) => {
            setActiveCrId(id);
            setCrThink("");
            setStage("delta");
          }}
          onNewCr={() => setNewCrOpen(true)}
        />

        {/* CENTER CANVAS */}
        <main className="flex-1 flex flex-col min-w-0" style={{ background: "var(--bg-canvas)" }}>
          {stage === "delta" && activeCr ? (
            <DeltaView
              cr={activeCr}
              streaming={crStreaming}
              streamBuffer={crBuffer}
              thinking={crThink}
              onGenerate={() => generateCr(activeCr)}
              onStop={() => abortRef.current?.abort()}
              onMerge={() => mergeCr(activeCr)}
              onDelete={() => deleteCr(activeCr)}
              onResolveQuestion={(qId, ans, res) => resolveCrQ(activeCr, qId, ans, res)}
              merging={crMerging}
            />
          ) : stage === "context" ? (
            <div className="flex-1 overflow-y-auto px-6 lg:px-8 py-7 max-w-5xl mx-auto w-full space-y-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--ink-muted)" }}>
                  Stage 01
                </p>
                <h1 className="font-serif text-[26px] font-medium">Ide, Snapshot &amp; Konteks Repo</h1>
                {sourceProj && (
                  <p className="text-[12.5px] mt-1" style={{ color: "var(--info-ink)" }}>
                    Terhubung ke proyek induk: <strong>{sourceProj.name}</strong>
                  </p>
                )}
              </div>

              <div className="sc-panel p-5 space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                  Cerita Ide / Permintaan Awal
                </p>
                <p className="text-[14px] leading-relaxed whitespace-pre-wrap" style={{ color: "var(--ink-primary)" }}>
                  {project.idea_raw}
                </p>
              </div>

              {/* 2-Pass Safe Local/Git Repo Recon (Primary!) */}
              <div className="sc-panel p-5 space-y-3" style={{ borderColor: "var(--info-ink)" }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FolderSearch className="w-4 h-4" style={{ color: "var(--info-ink)" }} strokeWidth={1.5} />
                    <h2 className="font-medium text-[14px]">2-Pass Safe Repo Recon (Lokal / Git URL)</h2>
                  </div>
                  <span className="sc-tag" style={{ background: "var(--info-soft)", color: "var(--info-ink)" }}>
                    REKOMENDASI
                  </span>
                </div>
                <p className="text-[12.5px]" style={{ color: "var(--ink-secondary)" }}>
                  Arahkan ke folder root repo (mis. <code>C:\laragon\www\app-kamu</code>) atau URL Git. File sensitif (<code>.env*</code>, <code>*.key</code>, <code>*secret*</code>) otomatis diblokir.
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    disabled={reconBusy || pickFolderBusy}
                    onClick={async () => {
                      setPickFolderBusy(true);
                      try {
                        const res = await fetch("/api/recon/pick-folder", { method: "POST" });
                        const d = await res.json().catch(() => ({}));
                        if (res.ok && !d.cancelled && d.repo_path) {
                          setRepoPath(d.repo_path);
                          try {
                            localStorage.setItem("sc-repo-path", d.repo_path);
                          } catch {}
                          notify("ok", `Folder dipilih: ${d.repo_path}`);
                        } else if (!res.ok) {
                          notify("error", d.error ?? "Gagal membuka dialog folder");
                        }
                      } catch {
                        notify("error", "Gagal membuka dialog folder — koneksi ke server terputus.");
                      } finally {
                        setPickFolderBusy(false);
                      }
                    }}
                    className="sc-btn shrink-0"
                  >
                    {pickFolderBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} />
                    ) : (
                      <FolderOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                    {pickFolderBusy ? "Menunggu dialog…" : "Pilih Folder"}
                  </button>
                  <input value={repoPath} onChange={(e) => setRepoPath(e.target.value)} placeholder="C:\laragon\www\nama-app atau https://github.com/..." className="sc-input mono flex-1" />
                  <button type="button" onClick={runRecon} disabled={reconBusy || pickFolderBusy} className="sc-btn sc-btn-info shrink-0">
                    {reconBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} />}
                    {reconBusy ? "Memindai…" : "Recon Otomatis"}
                  </button>
                </div>
                {project.repo_context_at && (
                  <p className="font-mono text-[11px]" style={{ color: "var(--safe-ink)" }}>
                    Terakhir direcon: {new Date(project.repo_context_at).toLocaleString("id-ID")} · {project.repo_context_stats?.files ?? 0} file diindeks
                  </p>
                )}
              </div>

              {/* Contract Note */}
              <div className="sc-panel p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-medium text-[14px]">Kontrak / Aturan Repo Wajib</h2>
                  <button
                    type="button"
                    disabled={!repoPath.trim() || contractBusy !== null}
                    onClick={async () => {
                      setContractBusy("import");
                      try {
                        const res = await fetch(`/api/projects/${slug}/import-contract`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ repo_path: repoPath.trim() }),
                        });
                        const d = await res.json().catch(() => ({}));
                        if (res.ok) {
                          setContractNote(d.contract_note ?? "");
                          notify("ok", `Kontrak diimpor: ${(d.files ?? []).join(", ")}`);
                        } else {
                          notify("warn", d.error ?? "Tidak ditemukan AGENTS.md / docs kontrak.");
                        }
                      } catch {
                        notify("error", "Gagal mengambil kontrak repo — koneksi ke server terputus.");
                      } finally {
                        setContractBusy(null);
                      }
                    }}
                    className="sc-btn !py-1 !px-2 text-[11.5px]"
                  >
                    {contractBusy === "import" && <Loader2 className="w-3 h-3 animate-spin" strokeWidth={1.75} />}
                    {contractBusy === "import" ? "Mengambil…" : "Ambil dari Repo"}
                  </button>
                </div>
                <textarea rows={3} value={contractNote} onChange={(e) => setContractNote(e.target.value)} placeholder="Aturan arsitektur atau isi AGENTS.md yang wajib dipatuhi setiap generate…" className="sc-input mono" />
                <button type="button" onClick={saveContract} disabled={contractBusy !== null} className="sc-btn !py-1.5 text-[12.5px]">
                  {contractBusy === "save" ? <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} /> : <Save className="w-3.5 h-3.5" strokeWidth={1.5} />}
                  {contractBusy === "save" ? "Menyimpan…" : "Simpan Kontrak"}
                </button>
              </div>

              {/* Snapshot Importer (Fallback) */}
              <details className="sc-panel p-5">
                <summary className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="flex items-center gap-2 font-medium text-[14px]">
                    <Upload className="w-4 h-4" strokeWidth={1.5} />
                    Snapshot Manual (Cadangan jika tidak punya akses repo)
                  </span>
                  <span className="sc-tag">{project.snapshot_count} tersimpan</span>
                </summary>
                <div className="mt-4 space-y-3">
                  <p className="text-[12.5px]" style={{ color: "var(--ink-secondary)" }}>
                    Jangan masukkan file <code>.env</code> atau password DB — secret terdeteksi otomatis dimasker.
                  </p>
                  {snapSecretWarnings.length > 0 && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-ctl border text-[12px]" style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }}>
                      <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                      Potensi secret terdeteksi ({snapSecretWarnings.map((w) => w.pattern).join(", ")}) — otomatis dimasker sebelum ke AI.
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <select value={snapType} onChange={(e) => setSnapType(e.target.value as typeof snapType)} className="sc-input !w-auto text-[12.5px]">
                      <option value="prd_md">PRD / Docs Lama</option>
                      <option value="db_schema">Skema DB (SQL / Prisma)</option>
                      <option value="package_json">package.json</option>
                      <option value="folder_tree">Folder Tree / Routes</option>
                    </select>
                    <label className="sc-btn !py-1.5 text-[12px] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Pilih File
                      <input
                        type="file"
                        accept=".md,.txt,.sql,.prisma,.json,.ts"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) setSnapText(await f.text());
                        }}
                      />
                    </label>
                  </div>
                  <textarea rows={4} value={snapText} onChange={(e) => setSnapText(e.target.value)} placeholder="Tempel isi file snapshot di sini…" className="sc-input mono" />
                  <button type="button" onClick={saveSnapshot} disabled={snapBusy || !snapText.trim()} className="sc-btn !py-1.5 text-[12.5px]">
                    {snapBusy ? "Mengekstrak…" : "Simpan & Ekstrak Baseline"}
                  </button>
                  {snapSummary && (
                    <div className="mt-2 p-3 rounded-ctl border text-[12.5px]" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-default)" }}>
                      <p className="font-mono text-[10.5px] uppercase mb-1" style={{ color: "var(--ink-muted)" }}>
                        Ringkasan Baseline Aktif
                      </p>
                      <div className="whitespace-pre-wrap leading-relaxed">{snapSummary}</div>
                    </div>
                  )}
                </div>
              </details>
            </div>
          ) : stage === "clarify" ? (
            <div className="flex-1 overflow-y-auto px-6 lg:px-8 py-7 max-w-5xl mx-auto w-full space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--ink-muted)" }}>
                    Stage 02
                  </p>
                  <h1 className="font-serif text-[26px] font-medium">Klarifikasi Pra-Generate</h1>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={generateClarifications} disabled={clarBusy || streaming} className="sc-btn">
                    {clarBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} /> : <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />}
                    {clarBusy ? "Menyusun Pertanyaan…" : clarifications.length ? "Buat Ulang Pertanyaan" : "Buat 5 Pertanyaan AI"}
                  </button>
                  <button
                    type="button"
                    onClick={() => runSse(`/api/projects/${slug}/generate`, { use_clarifications: clarifications.length > 0 }, "Menulis PRD")}
                    disabled={streaming || clarBusy}
                    className="sc-btn sc-btn-primary"
                  >
                    <Play className="w-3.5 h-3.5" strokeWidth={1.75} />
                    Generate PRD
                  </button>
                </div>
              </div>

              {clarErr && !clarBusy && (
                <div
                  className="px-3.5 py-2.5 rounded-ctl border text-[13px]"
                  style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }}
                  role="alert"
                >
                  {clarErr} — klik tombol di atas untuk mencoba ulang.
                </div>
              )}

              <div className="sc-seg self-start">
                <button type="button" className={clarView === "questions" ? "on" : ""} onClick={() => setClarView("questions")}>
                  Pertanyaan
                </button>
                <button type="button" className={clarView === "think" ? "on" : ""} onClick={() => setClarView("think")}>
                  Thinking
                </button>
              </div>

              {clarView === "think" ? (
                <div className="sc-panel p-4 space-y-2" role="status" aria-live="polite">
                  <div className="flex items-center gap-2 text-[12.5px]" style={{ color: "var(--ink-secondary)" }}>
                    {clarBusy && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" style={{ color: "var(--accent-primary)" }} strokeWidth={1.75} />
                    )}
                    <span className="truncate">
                      {clarBusy ? clarStatus || "Menyusun pertanyaan klarifikasi…" : "Riwayat reasoning generate pertanyaan klarifikasi"}
                    </span>
                  </div>
                  <pre
                    ref={clarThinkRef}
                    className="font-mono text-[12px] leading-relaxed whitespace-pre-wrap max-h-[60vh] overflow-y-auto"
                    style={{ color: clarThink ? "var(--ink-secondary)" : "var(--ink-muted)" }}
                  >
                    {clarThink ||
                      (clarBusy
                        ? "Menunggu token reasoning dari model…"
                        : "Belum ada token reasoning. Tab ini menampilkan proses berpikir model selama menyusun pertanyaan klarifikasi.")}
                  </pre>
                </div>
              ) : clarBusy ? (
                <div className="sc-panel border-dashed p-8 text-center space-y-3" role="status" aria-live="polite">
                  <Loader2 className="w-5 h-5 mx-auto animate-spin" style={{ color: "var(--accent-primary)" }} strokeWidth={1.75} />
                  <p className="font-medium text-[14px]">AI sedang menyusun 5 pertanyaan klarifikasi…</p>
                  <p className="text-[13px]" style={{ color: "var(--ink-secondary)" }}>
                    Biasanya 15–60 detik. Jangan tutup halaman — pertanyaan akan langsung tampil di sini begitu selesai.
                  </p>
                </div>
              ) : clarifications.length === 0 ? (
                <div className="sc-panel border-dashed p-8 text-center space-y-2">
                  <p className="font-medium text-[14px]">Belum ada pertanyaan klarifikasi</p>
                  <p className="text-[13px]" style={{ color: "var(--ink-secondary)" }}>
                    AI bisa menanyakan 5 keputusan paling menentukan sebelum menulis PRD, atau kamu bisa langsung generate.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {clarifications.map((c, idx) => (
                    <div key={c.order_no} className="sc-panel p-4 space-y-2.5">
                      <div className="flex items-start gap-2">
                        <span className="sc-tag mt-0.5">Q{idx + 1}</span>
                        <div>
                          <p className="text-[13.5px] font-medium">{c.question}</p>
                          {c.context_note && <p className="text-[12px]" style={{ color: "var(--ink-muted)" }}>{c.context_note}</p>}
                        </div>
                      </div>
                      {c.options.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pl-9">
                          {c.options.map((o) => {
                            const selected = c.type === "multi"
                              ? (c.answer ?? "").split(/\s*,\s*/).includes(o.label)
                              : c.answer === o.label;
                            return (
                              <button
                                key={o.label}
                                type="button"
                                onClick={() => {
                                  setClarifications((prev) =>
                                    prev.map((it) => {
                                      if (it.order_no !== c.order_no) return it;
                                      if (c.type === "multi") {
                                        const cur = (it.answer ?? "").split(/\s*,\s*/).filter(Boolean);
                                        const next = cur.includes(o.label) ? cur.filter((x) => x !== o.label) : [...cur, o.label];
                                        return { ...it, answer: next.join(", ") };
                                      }
                                      return { ...it, answer: o.label };
                                    })
                                  );
                                }}
                                className="sc-btn !py-1 !px-2.5 text-[12px]"
                                style={{
                                  background: selected ? "var(--accent-soft)" : "var(--bg-surface)",
                                  borderColor: selected ? "var(--accent-primary)" : "var(--border-default)",
                                  color: selected ? "var(--accent-primary)" : "var(--ink-primary)",
                                }}
                              >
                                {o.label}
                                {o.recommended ? " ★" : ""}
                              </button>
                            );
                          })}
                        </div>
                      ) : null}
                      <input
                        value={c.answer ?? ""}
                        onChange={(e) => setClarifications((prev) => prev.map((it) => (it.order_no === c.order_no ? { ...it, answer: e.target.value } : it)))}
                        placeholder="Jawaban kustom (kosong → [asumsi])…"
                        className="sc-input !ml-9 !w-[calc(100%-2.25rem)] text-[12.5px]"
                      />
                    </div>
                  ))}
                  <div className="flex justify-end">
                    <button type="button" onClick={saveClarifications} disabled={clarSaving || clarBusy} className="sc-btn">
                      {clarSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} /> : <Save className="w-3.5 h-3.5" strokeWidth={1.5} />}
                      {clarSaving ? "Menyimpan…" : "Simpan Jawaban"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : stage === "validate" ? (
            <div className="flex-1 overflow-y-auto px-6 lg:px-8 py-7 max-w-5xl mx-auto w-full space-y-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--ink-muted)" }}>
                  Stage 04
                </p>
                <h1 className="font-serif text-[26px] font-medium">Validasi &amp; Revisi Konvergen</h1>
                <p className="text-[13.5px] mt-1" style={{ color: "var(--ink-secondary)" }}>
                  Tutup semua Pertanyaan Terbuka agar PRD berubah menjadi keputusan final yang siap dieksekusi AI coding agent.
                </p>
              </div>

              <div className="sc-panel p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-medium text-[14px]">Pertanyaan Terbuka dari PRD v{prdVersion ?? "—"}</h2>
                  <span className="sc-tag" style={{ background: openQs.length ? "var(--warn-soft)" : "var(--safe-soft)", color: openQs.length ? "var(--warn-ink)" : "var(--safe-ink)" }}>
                    {openQs.length} terbuka
                  </span>
                </div>
                {openQs.length === 0 ? (
                  <div className="flex items-center gap-2 text-[13px]" style={{ color: "var(--safe-ink)" }}>
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                    Tidak ada pertanyaan terbuka — seluruh keputusan sudah terkunci.
                  </div>
                ) : (
                  <>
                    <ol className="list-decimal pl-5 space-y-1 text-[13px]" style={{ color: "var(--ink-secondary)" }}>
                      {openQs.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ol>
                    <button type="button" onClick={openOpenQuestionsModal} disabled={streaming} className="sc-btn sc-btn-primary">
                      <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Jawab Pertanyaan &amp; Revisi PRD
                    </button>
                  </>
                )}
              </div>

              <div className="sc-panel p-5 space-y-3">
                <h2 className="font-medium text-[14px]">Regenerasi Satu Section</h2>
                <p className="text-[12.5px]" style={{ color: "var(--ink-secondary)" }}>
                  Perbaiki satu bagian spesifik tanpa mengubah seluruh dokumen.
                </p>
                <div className="flex flex-wrap gap-2">
                  <input value={regenSection} onChange={(e) => setRegenSection(e.target.value)} placeholder="mis. 7. Fitur atau Struktur Data" className="sc-input flex-1 min-w-[180px]" />
                  <input value={regenNote} onChange={(e) => setRegenNote(e.target.value)} placeholder="Instruksi perbaikan…" className="sc-input flex-1 min-w-[200px]" />
                  <button
                    type="button"
                    disabled={streaming || !regenSection.trim()}
                    onClick={() =>
                      runSse(`/api/projects/${slug}/sections/regenerate`, { section_heading: regenSection, instruction: regenNote }, `Regen ${regenSection}`)
                    }
                    className="sc-btn"
                  >
                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Regenerasi
                  </button>
                </div>
              </div>
            </div>
          ) : stage === "design" ? (
            !designApplicable ? (
              <div className="flex-1 overflow-y-auto px-6 lg:px-8 py-7 max-w-3xl mx-auto w-full space-y-5">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--ink-muted)" }}>
                    Stage 05 · Kontrak Visual
                  </p>
                  <h1 className="font-serif text-[26px] font-medium">Kontrak Visual Repo Existing</h1>
                </div>
                <div className="sc-panel p-5 space-y-3">
                  <p className="text-[13.5px] leading-relaxed" style={{ color: "var(--ink-primary)" }}>
                    Proyek ini berjenis{" "}
                    <strong>{projectKind === "feature" ? "fitur baru (feature)" : "perubahan (change)"}</strong> di atas aplikasi yang
                    sudah ada. Kontrak visual mengikuti repo target: <code>AGENTS.md</code> / <code>CLAUDE.md</code>,{" "}
                    <code>DESIGN.md</code> di repo (bila ada), dan token/komponen existing.
                  </p>
                  <p className="text-[13px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    DESIGN.md baru tidak digenerate untuk jenis proyek ini agar tidak bentrok dengan kontrak repo. Prompt Agent
                    (mode ringkas) dan bundle ZIP otomatis merujuk <code>AGENTS.md</code> repo + file bundle di{" "}
                    <code>docs/spec/</code>.
                  </p>
                  {parentDesignInfo.available && (
                    <p className="text-[12.5px] p-3 rounded-tag border" style={{ background: "var(--bg-subtle)", borderColor: "var(--border-default)", color: "var(--ink-secondary)" }}>
                      Produk induk{parentDesignInfo.name ? ` (${parentDesignInfo.name})` : ""} punya DESIGN.md — disertakan di
                      bundle sebagai <code>PARENT_DESIGN.md</code> (referensi visual read-only), bukan sebagai DESIGN.md baru.
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link href={`/projects/${slug}/export`} className="sc-btn sc-btn-primary !py-1.5 text-[12.5px]">
                      Export &amp; Agent Prompt
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </Link>
                    <Link href={`/projects/${slug}/prototype`} className="sc-btn !py-1.5 text-[12.5px]">
                      Buka Prototype Studio
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
            <div className="flex-1 flex flex-col min-w-0">
              <div className="px-5 py-3 border-b flex flex-wrap items-center gap-2" style={{ background: "var(--bg-surface)", borderColor: "var(--border-default)" }}>
                <button
                  type="button"
                  onClick={() => setPresetGalleryOpen(true)}
                  className="sc-btn !py-1.5 text-[12.5px] max-w-[280px]"
                  title="Lihat & pilih arah visual DESIGN.md"
                >
                  <Palette className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  <span className="truncate">
                    {DESIGN_PRESETS.find((p) => p.id === designPreset)?.label ?? designPreset}
                  </span>
                </button>
                <button type="button" onClick={generateDesignMd} disabled={designBusy || !content.trim()} className="sc-btn sc-btn-primary !py-1.5 text-[12.5px]">
                  {designBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} /> : <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />}
                  {designBusy ? "Menyusun…" : designMd ? "Regenerasi DESIGN.md" : "Generate DESIGN.md"}
                </button>
                <button type="button" onClick={saveDesignMd} disabled={!designMd.trim() || designBusy} className="sc-btn !py-1.5 text-[12.5px]">
                  <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Simpan
                </button>
                <Link href={`/projects/${slug}/prototype`} className="sc-btn !py-1.5 text-[12.5px]">
                  Buka Prototype Studio
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                </Link>
                <div className="sc-seg ml-auto">
                  <button type="button" className={designView === "preview" ? "on" : ""} onClick={() => setDesignView("preview")}>Preview</button>
                  <button type="button" className={designView === "edit" ? "on" : ""} onClick={() => setDesignView("edit")}>Edit</button>
                  <button type="button" className={designView === "think" ? "on" : ""} onClick={() => setDesignView("think")}>Thinking</button>
                </div>
              </div>
              {designBusy && (
                <div
                  className="px-4 py-2 border-b flex items-center gap-2 text-[12.5px]"
                  style={{ background: "var(--bg-subtle)", borderColor: "var(--border-default)", color: "var(--ink-secondary)" }}
                  role="status"
                  aria-live="polite"
                >
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" style={{ color: "var(--accent-primary)" }} strokeWidth={1.75} />
                  <span className="truncate">{designStatus || "Menyusun DESIGN.md…"}</span>
                </div>
              )}
              <div className="flex-1 overflow-y-auto">
                {designView === "preview" ? (
                  <MarkdownPreview content={designMd} streaming={designBusy} emptyMessage="Belum ada DESIGN.md — pilih preset arah visual lalu klik Generate DESIGN.md." />
                ) : designView === "edit" ? (
                  <textarea value={designMd} onChange={(e) => setDesignMd(e.target.value)} className="w-full h-full min-h-[70vh] p-6 bg-transparent font-mono text-[12.5px] leading-relaxed outline-none resize-none" />
                ) : (
                  <pre
                    ref={designThinkRef}
                    className="p-6 font-mono text-[12px] leading-relaxed whitespace-pre-wrap"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    {designThink ||
                      (designBusy
                        ? "Menunggu token reasoning dari model…"
                        : "Belum ada token reasoning. Tab ini menampilkan proses berpikir model selama generate DESIGN.md.")}
                  </pre>
                )}
              </div>
            </div>
            )
          ) : (
            /* STAGE 03: PRD & DIFF */
            <div className="flex-1 flex flex-col min-w-0">
              <div
                className="px-4 py-2 border-b flex flex-wrap items-center gap-2 no-print"
                style={{ background: "var(--bg-surface)", borderColor: "var(--border-default)" }}
              >
                <div className="sc-seg">
                  {(["preview", "edit", "split", "versions", "diff", "think"] as const).map((k) => (
                    <button key={k} type="button" className={prdView === k ? "on" : ""} onClick={() => setPrdView(k)}>
                      {k === "preview" ? "Preview" : k === "edit" ? "Tulis" : k === "split" ? "Split" : k === "versions" ? "Versi" : k === "diff" ? "Diff" : "Thinking"}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 ml-auto">
                  <button
                    type="button"
                    disabled={streaming || !content.trim()}
                    onClick={() => runSse(`/api/projects/${slug}/translate`, { target_language: prdLang === "id" ? "en" : "id" }, `Translate ke ${prdLang === "id" ? "EN" : "ID"}`)}
                    className="sc-btn !py-1 !px-2 text-[12px]"
                    title="Terjemahkan ID ↔ EN"
                  >
                    <Languages className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {prdLang === "id" ? "EN" : "ID"}
                  </button>
                  <button
                    type="button"
                    disabled={streaming || isFinal}
                    onClick={() => runSse(`/api/projects/${slug}/generate`, { use_clarifications: true }, "Generate Ulang PRD")}
                    className="sc-btn sc-btn-primary !py-1 !px-2.5 text-[12px]"
                  >
                    <Play className="w-3 h-3" strokeWidth={1.75} />
                    {content.trim() ? "Regenerasi" : "Generate PRD"}
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto min-h-0">
                {prdView === "preview" ? (
                  <MarkdownPreview
                    content={deferredContent}
                    streaming={streaming}
                    emptyMessage="Belum ada PRD. Buka tahap Klarifikasi atau klik Generate PRD di kanan atas."
                  />
                ) : prdView === "edit" ? (
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    disabled={isFinal || streaming}
                    className="w-full h-full min-h-[70vh] p-6 bg-transparent font-mono text-[12.5px] leading-relaxed outline-none resize-none"
                    placeholder="Tulis Markdown PRD di sini…"
                  />
                ) : prdView === "split" ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 min-h-[70vh] divide-y md:divide-y-0 md:divide-x" style={{ borderColor: "var(--border-default)" }}>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      disabled={isFinal || streaming}
                      className="w-full h-full min-h-[65vh] p-5 bg-transparent font-mono text-[12px] leading-relaxed outline-none resize-none"
                    />
                    <div className="overflow-y-auto max-h-[80vh]">
                      <MarkdownPreview content={deferredContent} streaming={streaming} />
                    </div>
                  </div>
                ) : prdView === "versions" ? (
                  <div className="max-w-5xl mx-auto p-6 space-y-2">
                    <div className="flex items-center gap-2 mb-3">
                      <History className="w-4 h-4" strokeWidth={1.5} />
                      <h2 className="font-serif text-[20px] font-medium">Riwayat Versi</h2>
                    </div>
                    {versions.map((v) => (
                      <div key={v.version_no} className="sc-panel px-4 py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="sc-tag">v{v.version_no}</span>
                            <span className="text-[13px] font-medium">{v.trigger}</span>
                            <span className="sc-tag">{v.language.toUpperCase()}</span>
                          </div>
                          <p className="font-mono text-[11px] mt-0.5 truncate" style={{ color: "var(--ink-muted)" }}>
                            {new Date(v.created_at).toLocaleString("id-ID")} · {v.char_count.toLocaleString("id-ID")} kar {v.trigger_detail ? `· ${v.trigger_detail}` : ""}
                          </p>
                        </div>
                        {v.version_no !== prdVersion && (
                          <button type="button" onClick={() => restoreVersion(v.version_no)} disabled={restoreBusy !== null} className="sc-btn !py-1 !px-2.5 text-[12px]">
                            {restoreBusy === v.version_no ? (
                              <>
                                <Loader2 className="w-3 h-3 animate-spin" strokeWidth={1.75} />
                                Memulihkan…
                              </>
                            ) : (
                              "Restore"
                            )}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : prdView === "diff" ? (
                  <div className="max-w-6xl mx-auto p-6 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <GitCompare className="w-4 h-4" strokeWidth={1.5} />
                      <select value={diffSel.v1} onChange={(e) => setDiffSel((s) => ({ ...s, v1: Number(e.target.value) }))} className="sc-input !w-auto !py-1">
                        {versions.map((v) => <option key={v.version_no} value={v.version_no}>v{v.version_no}</option>)}
                      </select>
                      <span style={{ color: "var(--ink-muted)" }}>→</span>
                      <select value={diffSel.v2} onChange={(e) => setDiffSel((s) => ({ ...s, v2: Number(e.target.value) }))} className="sc-input !w-auto !py-1">
                        {versions.map((v) => <option key={v.version_no} value={v.version_no}>v{v.version_no}</option>)}
                      </select>
                      <button type="button" onClick={runDiff} disabled={diffBusy} className="sc-btn !py-1">
                        {diffBusy && <Loader2 className="w-3 h-3 animate-spin" strokeWidth={1.75} />}
                        {diffBusy ? "Membandingkan…" : "Bandingkan"}
                      </button>
                    </div>
                    {diffRows && (
                      <pre className="sc-panel p-4 font-mono text-[11.5px] leading-relaxed overflow-x-auto">
                        {diffRows.map((r, i) => (
                          <div
                            key={i}
                            style={{
                              background: r.type === "add" ? "var(--safe-soft)" : r.type === "del" ? "var(--danger-soft)" : "transparent",
                              color: r.type === "add" ? "var(--safe-ink)" : r.type === "del" ? "var(--danger-ink)" : "var(--ink-secondary)",
                            }}
                          >
                            {r.type === "add" ? "+ " : r.type === "del" ? "- " : "  "}
                            {r.line}
                          </div>
                        ))}
                      </pre>
                    )}
                  </div>
                ) : (
                  <pre
                    ref={thinkRef}
                    className="p-6 font-mono text-[12px] leading-relaxed whitespace-pre-wrap"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    {thinkText ||
                      (streaming
                        ? `Menunggu token reasoning dari model… (${streamStatus || "memproses"})`
                        : "Model reasoning akan tampil di sini selama proses streaming berlangsung.")}
                  </pre>
                )}
              </div>
            </div>
          )}
        </main>

        {/* RIGHT INSPECTOR RAIL */}
        <InspectorRail
          mode={stage === "delta" && activeCr ? "delta" : "master"}
          prdKind={normalizeKind(project.meta?.kind)}
          validations={validations}
          metrics={metrics}
          preflight={project.preflight}
          preflightBusy={preflightBusy}
          onRunPreflight={runPreflight}
          onJumpSection={jumpToSection}
          mustNotChange={stage === "delta" && activeCr ? activeCr.must_not_change : project.must_not_change}
          onAddMnc={async (rule) => {
            if (stage === "delta" && activeCr) {
              const next = [...activeCr.must_not_change, rule];
              await fetch(`/api/projects/${slug}/changes/${activeCr.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ must_not_change: next }),
              });
              await loadAll();
            } else {
              await updateMustNotChange([...project.must_not_change, rule]);
            }
          }}
          onRemoveMnc={async (idx) => {
            if (stage === "delta" && activeCr) {
              const next = activeCr.must_not_change.filter((_, i) => i !== idx);
              await fetch(`/api/projects/${slug}/changes/${activeCr.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ must_not_change: next }),
              });
              await loadAll();
            } else {
              await updateMustNotChange(project.must_not_change.filter((_, i) => i !== idx));
            }
          }}
          onCopyAgentPrompt={copyAgentPrompt}
          crRiskLevel={activeCr?.risk_level}
          crRiskReason={activeCr?.risk_reason}
          crImpactedFiles={activeCr?.impacted_files}
        />
      </div>

      {/* Modal: New Delta Change Request */}
      {newCrOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(23, 22, 20, 0.38)" }}
          onClick={() => setNewCrOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={createChangeRequest}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg shadow-popover overflow-hidden"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-strong)", borderRadius: 12 }}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--border-default)" }}>
              <div>
                <h2 className="font-serif text-[20px] font-medium">Tambah Fitur / Change Request (1→N)</h2>
                <p className="text-[12px]" style={{ color: "var(--ink-muted)" }}>
                  Hanya menulis perubahan relatif terhadap PRD Master saat ini.
                </p>
              </div>
              <button type="button" onClick={() => setNewCrOpen(false)} className="sc-btn sc-btn-ghost !p-1.5">
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="sc-label">Judul Singkat</label>
                <input value={newCrTitle} onChange={(e) => setNewCrTitle(e.target.value)} placeholder="mis. Tambah pembayaran QRIS Midtrans" className="sc-input" />
              </div>
              <div>
                <label className="sc-label">Deskripsi Perubahan *</label>
                <textarea rows={4} required value={newCrPrompt} onChange={(e) => setNewCrPrompt(e.target.value)} placeholder="Ceritakan fitur baru atau perbaikan yang diinginkan dan apa yang tidak boleh rusak…" className="sc-input" />
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3 border-t" style={{ borderColor: "var(--border-default)", background: "var(--bg-subtle)" }}>
              <button type="button" onClick={() => setNewCrOpen(false)} className="sc-btn">Batal</button>
              <button type="submit" disabled={crCreating} className="sc-btn sc-btn-info">
                {crCreating ? <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} /> : <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />}
                {crCreating ? "Membuat CR & menganalisis risiko…" : "Buat CR & Analisis Risiko"}
              </button>
            </div>
          </form>
        </div>
      )}

      {presetGalleryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(23, 22, 20, 0.38)" }}
          onClick={() => setPresetGalleryOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Pilih arah visual DESIGN.md"
        >
          <div
            className="w-full max-w-4xl max-h-[88vh] overflow-y-auto shadow-popover"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-strong)", borderRadius: 12 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 border-b"
              style={{ background: "var(--bg-surface)", borderColor: "var(--border-default)" }}
            >
              <div>
                <h2 className="font-serif text-[20px] font-medium">Arah Visual `DESIGN.md`</h2>
                <p className="text-[12.5px]" style={{ color: "var(--ink-muted)" }}>
                  Contoh nyata tiap arah — pilih satu, lalu generate DESIGN.md untuk menerapkannya.
                </p>
              </div>
              <button type="button" onClick={() => setPresetGalleryOpen(false)} className="sc-btn sc-btn-ghost !p-1.5" aria-label="Tutup">
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <div className="p-4 sm:p-5">
              <DesignPresetGallery
                value={designPreset}
                onChange={(id) => {
                  setDesignPreset(id);
                  setPresetGalleryOpen(false);
                  fetch(`/api/projects/${slug}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ meta: { designPreset: id } }),
                  }).catch(() => {});
                }}
              />
            </div>
          </div>
        </div>
      )}

      <QuestionModal
        open={openQOpen}
        title="Pertanyaan Terbuka PRD"
        subtitle="Jawab keputusan yang belum terkunci — AI akan merevisi seluruh section terdampak hingga berubah menjadi Asumsi & Keputusan."
        items={openQItems}
        loading={openQLoading}
        error={openQErr}
        saving={openQSaving}
        submitLabel="Terapkan & Revisi PRD"
        onClose={() => setOpenQOpen(false)}
        onChangeAnswer={(key, val) => setOpenQItems((prev) => (prev ? prev.map((it) => (it.key === key ? { ...it, answer: val } : it)) : prev))}
        onSubmit={submitOpenQuestionsRevise}
      />

      {toast && (
        <div
          className="fixed bottom-4 right-4 z-50 px-4 py-2.5 rounded-ctl border shadow-popover text-[13px] font-medium max-w-sm no-print"
          style={{
            background: toast.kind === "error" ? "var(--danger-soft)" : toast.kind === "warn" ? "var(--warn-soft)" : "var(--safe-soft)",
            borderColor: toast.kind === "error" ? "var(--danger-ink)" : toast.kind === "warn" ? "var(--warn-ink)" : "var(--safe-ink)",
            color: toast.kind === "error" ? "var(--danger-ink)" : toast.kind === "warn" ? "var(--warn-ink)" : "var(--safe-ink)",
          }}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
