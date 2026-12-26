import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects, changeRequests, changeImpactedFiles, changeOpenQuestions } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

const ALLOWED_STATUS = new Set(["draft", "review", "approved", "shipped", "merged_to_baseline"]);
const ALLOWED_RISK = new Set(["safe", "needs_review", "blocked"]);

export async function PATCH(req: NextRequest, { params }: { params: { slug: string; crId: string } }) {
  const proj = db.select().from(projects).where(eq(projects.slug, params.slug)).get();
  if (!proj) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const cr = db
    .select()
    .from(changeRequests)
    .where(and(eq(changeRequests.id, params.crId), eq(changeRequests.projectId, proj.id)))
    .get();
  if (!cr) return NextResponse.json({ error: "Change Request tidak ditemukan" }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as {
    title?: string;
    request_prompt?: string;
    delta_prd_markdown?: string;
    must_not_change?: string[];
    risk_level?: string;
    risk_reason?: string;
    status?: string;
    resolve_question?: { id: string; answer: string; is_resolved: boolean };
  };

  if (body.resolve_question?.id) {
    db.update(changeOpenQuestions)
      .set({
        answer: String(body.resolve_question.answer ?? ""),
        isResolved: body.resolve_question.is_resolved ? 1 : 0,
      })
      .where(
        and(
          eq(changeOpenQuestions.id, body.resolve_question.id),
          eq(changeOpenQuestions.changeRequestId, cr.id)
        )
      )
      .run();
  }

  const patch: Partial<typeof changeRequests.$inferInsert> = { updatedAt: Date.now() };
  if (typeof body.title === "string" && body.title.trim()) patch.title = body.title.trim().slice(0, 120);
  if (typeof body.request_prompt === "string") patch.requestPrompt = body.request_prompt;
  if (typeof body.delta_prd_markdown === "string") patch.deltaPrdMarkdown = body.delta_prd_markdown;
  if (Array.isArray(body.must_not_change)) {
    patch.mustNotChange = body.must_not_change.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof body.risk_level === "string" && ALLOWED_RISK.has(body.risk_level)) patch.riskLevel = body.risk_level;
  if (typeof body.risk_reason === "string") patch.riskReason = body.risk_reason;
  if (typeof body.status === "string" && ALLOWED_STATUS.has(body.status)) {
    if (cr.status === "merged_to_baseline" && body.status !== "merged_to_baseline") {
      return NextResponse.json(
        { error: `${cr.crCode} sudah digabung ke Master PRD dan statusnya tidak bisa diubah manual.` },
        { status: 409 }
      );
    }
    if (body.status === "merged_to_baseline" && cr.status !== "merged_to_baseline") {
      return NextResponse.json(
        { error: "Gunakan endpoint /merge untuk menandai Change Request sebagai merged_to_baseline." },
        { status: 400 }
      );
    }
    patch.status = body.status;
  }

  db.update(changeRequests).set(patch).where(eq(changeRequests.id, cr.id)).run();

  const updated = db.select().from(changeRequests).where(eq(changeRequests.id, cr.id)).get();
  const files = db.select().from(changeImpactedFiles).where(eq(changeImpactedFiles.changeRequestId, cr.id)).all();
  const qs = db.select().from(changeOpenQuestions).where(eq(changeOpenQuestions.changeRequestId, cr.id)).all();

  return NextResponse.json({
    item: updated && {
      id: updated.id,
      cr_code: updated.crCode,
      title: updated.title,
      request_prompt: updated.requestPrompt,
      current_behavior: updated.currentBehavior ?? "",
      delta_prd_markdown: updated.deltaPrdMarkdown ?? "",
      must_not_change: updated.mustNotChange ?? [],
      rollout_plan: updated.rolloutPlan ?? null,
      risk_level: updated.riskLevel,
      risk_reason: updated.riskReason ?? "",
      status: updated.status,
      merged_version_no: updated.mergedVersionNo ?? null,
      impacted_files: files.map((f) => ({ id: f.id, file_path: f.filePath, change_type: f.changeType, note: f.note ?? "" })),
      open_questions: qs.map((q) => ({ id: q.id, question: q.question, owner_name: q.ownerName ?? "", answer: q.answer ?? "", is_resolved: q.isResolved === 1 })),
      updated_at: updated.updatedAt,
    },
  });
}

export async function DELETE(_req: NextRequest, { params }: { params: { slug: string; crId: string } }) {
  const proj = db.select().from(projects).where(eq(projects.slug, params.slug)).get();
  if (!proj) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
  db.delete(changeRequests)
    .where(and(eq(changeRequests.id, params.crId), eq(changeRequests.projectId, proj.id)))
    .run();
  return NextResponse.json({ ok: true });
}
