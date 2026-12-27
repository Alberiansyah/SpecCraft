import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  projects,
  changeRequests,
  changeImpactedFiles,
  changeOpenQuestions,
} from "@/lib/db/schema";
import { and, eq, ne, sql } from "drizzle-orm";
import { getLlmConfig, reasoningField } from "@/lib/llm";
import { latestVersion } from "@/lib/generator";
import { pumpStream } from "@/lib/sse";
import { deltaPrdPrompt, parseDeltaOutput } from "@/lib/delta";
import { uuid } from "@/lib/crypto";

export const runtime = "nodejs";

export async function POST(req: NextRequest, { params }: { params: { slug: string; crId: string } }) {
  const proj = db.select().from(projects).where(eq(projects.slug, params.slug)).get();
  if (!proj) return new Response(JSON.stringify({ error: "Proyek tidak ditemukan" }), { status: 404 });

  const cr = db
    .select()
    .from(changeRequests)
    .where(and(eq(changeRequests.id, params.crId), eq(changeRequests.projectId, proj.id)))
    .get();
  if (!cr) return new Response(JSON.stringify({ error: "Change Request tidak ditemukan" }), { status: 404 });
  if (cr.status === "merged_to_baseline") {
    return new Response(
      JSON.stringify({ error: `${cr.crCode} sudah digabung ke Master PRD dan terkunci.` }),
      { status: 409 }
    );
  }

  const cfg = getLlmConfig();
  if (!cfg.apiKey) {
    return new Response(JSON.stringify({ error: "API Key LLM belum dikonfigurasi di Pengaturan" }), { status: 400 });
  }

  const srcProj = proj.sourceProjectId
    ? db.select().from(projects).where(eq(projects.id, proj.sourceProjectId)).get()
    : null;
  const latest = await latestVersion(proj.id);
  const pinnedMnc = Array.from(
    new Set([
      ...(proj.mustNotChangeJson ?? []),
      ...(srcProj?.mustNotChangeJson ?? []),
      ...(cr.mustNotChange ?? []),
    ])
  ).filter(Boolean);

  const existingQs = db
    .select()
    .from(changeOpenQuestions)
    .where(eq(changeOpenQuestions.changeRequestId, cr.id))
    .all();
  const answeredQs = existingQs
    .filter((q) => (q.answer?.trim() ?? "").length > 0)
    .map((q) => ({ question: q.question, answer: q.answer!.trim() }));

  const { system, user } = deltaPrdPrompt({
    lang: proj.outputLanguage,
    projectName: proj.name,
    crCode: cr.crCode,
    title: cr.title,
    requestPrompt: cr.requestPrompt,
    baselinePrd: latest?.contentMd ?? "",
    snapshotSummary: proj.meta?.snapshotSummary?.trim() || srcProj?.meta?.snapshotSummary?.trim() || "",
    repoContext: proj.repoContextMd?.trim() || srcProj?.repoContextMd?.trim() || "",
    contractNote: proj.meta?.contractNote?.trim() || srcProj?.meta?.contractNote?.trim() || "",
    pinnedMustNotChange: pinnedMnc,
    answeredQuestions: answeredQs,
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (obj: Record<string, unknown>) => {
        if (req.signal.aborted) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
        } catch {}
      };

      send({ type: "meta", model: cfg.model, effort: cfg.effort || "default", max_tokens: cfg.maxTokens });

      try {
        const upstream = await fetch(`${cfg.baseUrl}/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.apiKey}` },
          signal: req.signal,
          body: JSON.stringify({
            model: cfg.model,
            ...reasoningField(cfg),
            stream: true,
            max_tokens: Math.min(cfg.maxTokens, 32768),
            messages: [
              { role: "system", content: system },
              { role: "user", content: user },
            ],
          }),
        });

        if (!upstream.ok || !upstream.body) {
          const t = await upstream.text().catch(() => "");
          send({ type: "error", message: `LLM ${upstream.status}: ${t.slice(0, 200)}` });
          return;
        }

        const res = await pumpStream(
          upstream,
          (text) => send({ type: "content", text }),
          (msg) => send({ type: "warn", message: msg }),
          (text) => send({ type: "thinking", text })
        );
        if (req.signal.aborted) return;

        const parsed = parseDeltaOutput(res.content, `${cr.title}\n${cr.requestPrompt}`);
        if (!parsed.markdown.trim()) {
          send({ type: "error", message: "Model tidak menghasilkan konten Delta PRD (kosong / hanya reasoning). Coba ulangi generate." });
          return;
        }
        const mergedMnc = Array.from(new Set([...pinnedMnc, ...parsed.meta.mustNotChange]));
        const resolvedSet = new Set(
          existingQs
            .filter((q) => q.isResolved === 1 || (q.answer?.trim() ?? "").length > 0)
            .map((q) => q.question.trim().toLowerCase())
        );

        const txOutcome = db.transaction((tx) => {
          const upd = tx
            .update(changeRequests)
            .set({
              currentBehavior: parsed.meta.currentBehavior,
              deltaPrdMarkdown: parsed.markdown,
              mustNotChange: mergedMnc,
              rolloutPlan: { steps: parsed.meta.rolloutSteps, rollback: parsed.meta.rollback },
              riskLevel: parsed.meta.riskLevel,
              riskReason: parsed.meta.riskReason,
              status: "review",
              model: cfg.model,
              updatedAt: Date.now(),
            })
            .where(and(eq(changeRequests.id, cr.id), ne(changeRequests.status, "merged_to_baseline")))
            .run();
          if (upd.changes === 0) return "merged" as const;

          tx.delete(changeImpactedFiles).where(eq(changeImpactedFiles.changeRequestId, cr.id)).run();
          for (const f of parsed.meta.impactedFiles) {
            tx.insert(changeImpactedFiles)
              .values({ id: uuid(), changeRequestId: cr.id, filePath: f.filePath, changeType: f.changeType, note: f.note })
              .run();
          }

          // Pertahankan pertanyaan yang sudah dijawab / resolved; ganti hanya yang belum dijawab & belum resolved
          tx.delete(changeOpenQuestions)
            .where(
              and(
                eq(changeOpenQuestions.changeRequestId, cr.id),
                eq(changeOpenQuestions.isResolved, 0),
                sql`trim(coalesce(${changeOpenQuestions.answer}, '')) = ''`
              )
            )
            .run();
          for (const q of parsed.meta.openQuestions) {
            if (resolvedSet.has(q.trim().toLowerCase())) continue;
            tx.insert(changeOpenQuestions)
              .values({ id: uuid(), changeRequestId: cr.id, question: q, ownerName: "", answer: "", isResolved: 0 })
              .run();
          }
          return "ok" as const;
        });

        if (txOutcome === "merged") {
          send({ type: "error", message: `${cr.crCode} sudah digabung ke Master PRD saat generate berlangsung — hasil baru dibatalkan.` });
          return;
        }

        send({
          type: "done",
          cr_code: cr.crCode,
          risk_level: parsed.meta.riskLevel,
          risk_reason: parsed.meta.riskReason,
          impacted_count: parsed.meta.impactedFiles.length,
          open_questions_count: parsed.meta.openQuestions.length,
        });
      } catch (e) {
        if (!req.signal.aborted) {
          send({ type: "error", message: e instanceof Error ? e.message : "Gagal memproses Delta PRD" });
        }
      } finally {
        try { controller.close(); } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
