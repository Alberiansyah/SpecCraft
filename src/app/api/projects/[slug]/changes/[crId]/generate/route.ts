import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  projects,
  changeRequests,
  changeImpactedFiles,
  changeOpenQuestions,
} from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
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

  const cfg = getLlmConfig();
  if (!cfg.apiKey) {
    return new Response(JSON.stringify({ error: "API Key LLM belum dikonfigurasi di Pengaturan" }), { status: 400 });
  }

  const latest = await latestVersion(proj.id);
  const pinnedMnc = Array.from(new Set([...(proj.mustNotChangeJson ?? []), ...(cr.mustNotChange ?? [])]));

  const { system, user } = deltaPrdPrompt({
    lang: proj.outputLanguage,
    projectName: proj.name,
    crCode: cr.crCode,
    title: cr.title,
    requestPrompt: cr.requestPrompt,
    baselinePrd: latest?.contentMd ?? "",
    snapshotSummary: proj.meta?.snapshotSummary ?? "",
    repoContext: proj.repoContextMd ?? "",
    contractNote: proj.meta?.contractNote ?? "",
    pinnedMustNotChange: pinnedMnc,
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (obj: Record<string, unknown>) =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));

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
          controller.close();
          return;
        }

        const res = await pumpStream(
          upstream,
          (text) => send({ type: "content", text }),
          (msg) => send({ type: "warn", message: msg }),
          (text) => send({ type: "thinking", text })
        );

        const parsed = parseDeltaOutput(res.content, `${cr.title}\n${cr.requestPrompt}`);
        if (!parsed.markdown.trim()) {
          send({ type: "error", message: "Model tidak menghasilkan konten Delta PRD (kosong / hanya reasoning). Coba ulangi generate." });
          controller.close();
          return;
        }
        const mergedMnc = Array.from(new Set([...pinnedMnc, ...parsed.meta.mustNotChange]));

        db.transaction((tx) => {
          tx.update(changeRequests)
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
            .where(eq(changeRequests.id, cr.id))
            .run();

          tx.delete(changeImpactedFiles).where(eq(changeImpactedFiles.changeRequestId, cr.id)).run();
          for (const f of parsed.meta.impactedFiles) {
            tx.insert(changeImpactedFiles)
              .values({ id: uuid(), changeRequestId: cr.id, filePath: f.filePath, changeType: f.changeType, note: f.note })
              .run();
          }

          tx.delete(changeOpenQuestions).where(eq(changeOpenQuestions.changeRequestId, cr.id)).run();
          for (const q of parsed.meta.openQuestions) {
            tx.insert(changeOpenQuestions)
              .values({ id: uuid(), changeRequestId: cr.id, question: q, ownerName: "", answer: "", isResolved: 0 })
              .run();
          }
        });

        send({
          type: "done",
          cr_code: cr.crCode,
          risk_level: parsed.meta.riskLevel,
          risk_reason: parsed.meta.riskReason,
          impacted_count: parsed.meta.impactedFiles.length,
          open_questions_count: parsed.meta.openQuestions.length,
        });
      } catch (e) {
        send({ type: "error", message: e instanceof Error ? e.message : "Gagal memproses Delta PRD" });
      } finally {
        controller.close();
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
