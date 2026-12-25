export interface PreflightIssue {
  severity: "high" | "medium" | "low";
  area: string;
  finding: string;
  suggestion: string;
}

export interface PreflightResult {
  checkedAt: number;
  model?: string;
  verdict: "ready" | "needs_fix" | "blocked";
  summary: string;
  issues: PreflightIssue[];
}

export function preflightPrompt(lang: string, prdMd: string, designMd?: string | null): { system: string; user: string } {
  const en = lang === "en";
  const system = en
    ? "You are a skeptical Principal Engineer running a Pre-Flight Contradiction Check before handing a PRD to coding agents. Output STRICT JSON only."
    : "Kamu adalah Principal Engineer kritis yang menjalankan Pre-Flight Contradiction Check sebelum PRD diserahkan ke AI coding agent. Output HANYA JSON valid.";

  const user = [
    en
      ? "Cross-check consistency across: (1) Features vs Data Schema, (2) Data Schema vs API Contracts, (3) API Contracts vs UI Flows/States, (4) Acceptance Criteria vs Testability, (5) Missing edge cases or contradictions with DESIGN.md."
      : "Periksa konsistensi lintas section: (1) Fitur vs Skema Database, (2) Skema DB vs Kontrak API, (3) Kontrak API vs Alur/Halaman UI, (4) Acceptance Criteria vs keterukuran, (5) Edge cases yang hilang atau konflik dengan DESIGN.md.",
    `Return ONLY valid JSON:
{
  "verdict": "ready | needs_fix | blocked",
  "summary": "1-2 sentences overall readiness",
  "issues": [
    {
      "severity": "high | medium | low",
      "area": "DB vs API | API vs UI | Scope vs AC | Security | Readiness | DESIGN",
      "finding": "specific contradiction or gap",
      "suggestion": "concrete fix"
    }
  ]
}`,
    `<prd>\n${prdMd.slice(0, 32000)}\n</prd>`,
    designMd ? `<design_md>\n${designMd.slice(0, 10000)}\n</design_md>` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  return { system, user };
}

export function parsePreflightResult(raw: string, model?: string): PreflightResult {
  let clean = raw.trim();
  const fence = clean.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) clean = fence[1].trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start >= 0 && end > start) clean = clean.slice(start, end + 1);

  try {
    const obj = JSON.parse(clean) as Record<string, unknown>;
    const verdict =
      obj.verdict === "blocked" || obj.verdict === "needs_fix" || obj.verdict === "ready"
        ? obj.verdict
        : "needs_fix";
    const summary = typeof obj.summary === "string" && obj.summary.trim() ? obj.summary.trim() : "Pemeriksaan selesai.";
    const validSev = new Set(["high", "medium", "low"]);
    const issues: PreflightIssue[] = Array.isArray(obj.issues)
      ? obj.issues
          .map((item) => {
            if (!item || typeof item !== "object") return null;
            const o = item as Record<string, unknown>;
            const finding = String(o.finding ?? "").trim();
            if (!finding) return null;
            const sev = String(o.severity ?? "medium");
            return {
              severity: (validSev.has(sev) ? sev : "medium") as "high" | "medium" | "low",
              area: String(o.area ?? "Umum").trim(),
              finding,
              suggestion: String(o.suggestion ?? "").trim(),
            };
          })
          .filter((x): x is PreflightIssue => Boolean(x))
          .slice(0, 15)
      : [];
    return { checkedAt: Date.now(), model, verdict, summary, issues };
  } catch {
    return {
      checkedAt: Date.now(),
      model,
      verdict: "needs_fix",
      summary: "Hasil LLM belum berformat JSON — coba jalankan ulang Pre-Flight Check.",
      issues: [],
    };
  }
}
