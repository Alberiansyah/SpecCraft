import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects, changeRequests, changeImpactedFiles, changeOpenQuestions } from "@/lib/db/schema";
import { eq, desc, inArray } from "drizzle-orm";
import { uuid } from "@/lib/crypto";
import { classifyRiskHeuristic } from "@/lib/delta";

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  const proj = db.select().from(projects).where(eq(projects.slug, params.slug)).get();
  if (!proj) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const crs = db
    .select()
    .from(changeRequests)
    .where(eq(changeRequests.projectId, proj.id))
    .orderBy(desc(changeRequests.createdAt))
    .all();

  const crIds = crs.map((c) => c.id);
  const allFiles = crIds.length
    ? db.select().from(changeImpactedFiles).where(inArray(changeImpactedFiles.changeRequestId, crIds)).all()
    : [];
  const allQs = crIds.length
    ? db.select().from(changeOpenQuestions).where(inArray(changeOpenQuestions.changeRequestId, crIds)).all()
    : [];

  const filesByCr = new Map<string, typeof allFiles>();
  for (const f of allFiles) {
    const arr = filesByCr.get(f.changeRequestId) ?? [];
    arr.push(f);
    filesByCr.set(f.changeRequestId, arr);
  }
  const qsByCr = new Map<string, typeof allQs>();
  for (const q of allQs) {
    const arr = qsByCr.get(q.changeRequestId) ?? [];
    arr.push(q);
    qsByCr.set(q.changeRequestId, arr);
  }

  const items = crs.map((cr) => {
    const files = filesByCr.get(cr.id) ?? [];
    const qs = qsByCr.get(cr.id) ?? [];
    return {
      id: cr.id,
      cr_code: cr.crCode,
      title: cr.title,
      request_prompt: cr.requestPrompt,
      current_behavior: cr.currentBehavior ?? "",
      delta_prd_markdown: cr.deltaPrdMarkdown ?? "",
      must_not_change: cr.mustNotChange ?? [],
      rollout_plan: cr.rolloutPlan ?? null,
      risk_level: cr.riskLevel,
      risk_reason: cr.riskReason ?? "",
      status: cr.status,
      merged_version_no: cr.mergedVersionNo ?? null,
      model: cr.model ?? null,
      impacted_files: files.map((f) => ({
        id: f.id,
        file_path: f.filePath,
        change_type: f.changeType,
        note: f.note ?? "",
      })),
      open_questions: qs.map((q) => ({
        id: q.id,
        question: q.question,
        owner_name: q.ownerName ?? "",
        answer: q.answer ?? "",
        is_resolved: q.isResolved === 1,
      })),
      created_at: cr.createdAt,
      updated_at: cr.updatedAt,
    };
  });

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const proj = db.select().from(projects).where(eq(projects.slug, params.slug)).get();
  if (!proj) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as {
    title?: string;
    request_prompt?: string;
    must_not_change?: string[];
  };

  const requestPrompt = String(body.request_prompt ?? "").trim();
  if (requestPrompt.length < 10) {
    return NextResponse.json({ error: "Jelaskan permintaan perubahan minimal 10 karakter" }, { status: 400 });
  }
  const title =
    String(body.title ?? "").trim().slice(0, 120) ||
    requestPrompt.split(/\r?\n/)[0].slice(0, 68);

  const existing = db
    .select({ crCode: changeRequests.crCode })
    .from(changeRequests)
    .where(eq(changeRequests.projectId, proj.id))
    .all();

  let maxNo = 0;
  for (const row of existing) {
    const m = row.crCode.match(/(\d+)$/);
    if (m) maxNo = Math.max(maxNo, Number(m[1]));
  }
  const crCode = `CR-${String(maxNo + 1).padStart(3, "0")}`;

  const heuristic = classifyRiskHeuristic(`${title}\n${requestPrompt}`);
  const mergedMnc = Array.from(
    new Set([
      ...(proj.mustNotChangeJson ?? []),
      ...(Array.isArray(body.must_not_change) ? body.must_not_change.map((s) => String(s).trim()) : []),
    ])
  ).filter(Boolean);

  const id = uuid();
  const now = Date.now();
  db.insert(changeRequests)
    .values({
      id,
      projectId: proj.id,
      crCode,
      title,
      requestPrompt,
      mustNotChange: mergedMnc,
      riskLevel: heuristic.level,
      riskReason: heuristic.reasons.join("; "),
      status: "draft",
      createdAt: now,
      updatedAt: now,
    })
    .run();

  return NextResponse.json({
    id,
    cr_code: crCode,
    title,
    risk_level: heuristic.level,
    risk_reason: heuristic.reasons.join("; "),
  });
}
