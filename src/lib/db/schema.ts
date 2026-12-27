import { sqliteTable, text, integer, index, uniqueIndex } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  ideaRaw: text("idea_raw").notNull(),
  meta: text("meta", { mode: "json" }).$type<{
    targetUser?: string;
    platform?: string;
    notes?: string;
    contractNote?: string;
    kind?: "new" | "feature" | "change";
    designPreset?: string;
    designNotes?: string;
    templateId?: string;
    snapshotSummary?: string;
  }>().default({}),
  outputLanguage: text("output_language").notNull().default("id"), // id | en
  status: text("status").notNull().default("ide"), // ide | klarifikasi | draft | final
  sourceProjectId: text("source_project_id"),
  cloneOptions: text("clone_options", { mode: "json" }).$type<{
    structure?: boolean;
    stack?: boolean;
    apiPatterns?: boolean;
    criteriaStyle?: boolean;
  } | null>(),
  exportCountPaste: integer("export_count_paste").notNull().default(0),
  exportCountCommit: integer("export_count_commit").notNull().default(0),
  designMd: text("design_md"),
  designMdModel: text("design_md_model"),
  designMdAt: integer("design_md_at"),
  repoPath: text("repo_path"),
  repoContextMd: text("repo_context_md"),
  repoContextAt: integer("repo_context_at"),
  repoContextStats: text("repo_context_stats", { mode: "json" }).$type<{
    files?: number;
    chars?: number;
    truncated?: string[];
  } | null>(),
  mustNotChangeJson: text("must_not_change_json", { mode: "json" }).$type<string[]>().default([]),
  preflightJson: text("preflight_json", { mode: "json" }).$type<{
    checkedAt: number;
    model?: string;
    verdict: "ready" | "needs_fix" | "blocked";
    summary: string;
    issues: { severity: "high" | "medium" | "low"; area: string; finding: string; suggestion: string }[];
  } | null>(),
  createdAt: integer("created_at").notNull().$defaultFn(() => Date.now()),
  updatedAt: integer("updated_at").notNull().$defaultFn(() => Date.now()),
}, (t) => ({
  statusIdx: index("projects_status_idx").on(t.status),
  updatedIdx: index("projects_updated_idx").on(t.updatedAt),
  sourceIdx: index("projects_source_idx").on(t.sourceProjectId),
}));

export const clarifications = sqliteTable("clarifications", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  orderNo: integer("order_no").notNull(),
  question: text("question").notNull(),
  contextNote: text("context_note"),
  type: text("type").notNull().default("text"), // choice | multi | text
  options: text("options", { mode: "json" }).$type<{ label: string; recommended: boolean }[]>().default([]),
  answer: text("answer"),
  answeredAt: integer("answered_at"),
}, (t) => ({
  projectIdx: index("clarifications_project_idx").on(t.projectId),
}));

export const prdVersions = sqliteTable("prd_versions", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  versionNo: integer("version_no").notNull(),
  contentMd: text("content_md").notNull(),
  language: text("language").notNull().default("id"),
  trigger: text("trigger").notNull(), // generate | regenerate_section | translate | clone_adapt | manual_save | restore | revise | import | merge_delta
  triggerDetail: text("trigger_detail"),
  model: text("model"),
  masterPromptSnapshot: text("master_prompt_snapshot"),
  promptTokens: integer("prompt_tokens"),
  completionTokens: integer("completion_tokens"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Date.now()),
}, (t) => ({
  projectVerIdx: index("prd_versions_project_ver_idx").on(t.projectId, t.versionNo),
}));

export const validationResults = sqliteTable("validation_results", {
  id: text("id").primaryKey(),
  prdVersionId: text("prd_version_id").notNull().references(() => prdVersions.id, { onDelete: "cascade" }),
  checkKey: text("check_key").notNull(),
  status: text("status").notNull(), // pass | warning | fail
  detail: text("detail", { mode: "json" }).$type<Record<string, unknown>>().default({}),
}, (t) => ({
  versionIdx: index("validation_results_version_idx").on(t.prdVersionId),
}));

export const pagePrototypes = sqliteTable("page_prototypes", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  pageKey: text("page_key").notNull(),
  title: text("title").notNull(),
  route: text("route").default(""),
  summary: text("summary").default(""),
  htmlContent: text("html_content").default(""),
  lastInstruction: text("last_instruction"),
  versionNo: integer("version_no").notNull().default(0),
  model: text("model"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Date.now()),
  updatedAt: integer("updated_at").notNull().$defaultFn(() => Date.now()),
}, (t) => ({
  projectKeyUq: uniqueIndex("page_prototypes_project_key_uq").on(t.projectId, t.pageKey),
  projectIdx: index("page_prototypes_project_idx").on(t.projectId),
}));

// ── v3.0: Existing App Snapshot Importer & Delta PRD Engine (Refinar-style) ──
export const projectSnapshots = sqliteTable("project_snapshots", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  snapshotType: text("snapshot_type").notNull(), // prd_md | db_schema | package_json | folder_tree | notes
  fileName: text("file_name").notNull(),
  rawContent: text("raw_content").notNull(),
  extractedSummaryMd: text("extracted_summary_md").default(""),
  createdAt: integer("created_at").notNull().$defaultFn(() => Date.now()),
}, (t) => ({
  projectIdx: index("project_snapshots_project_idx").on(t.projectId),
}));

export const changeRequests = sqliteTable("change_requests", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  crCode: text("cr_code").notNull(), // CR-001, CR-002...
  title: text("title").notNull(),
  requestPrompt: text("request_prompt").notNull(),
  currentBehavior: text("current_behavior").default(""),
  deltaPrdMarkdown: text("delta_prd_markdown").default(""),
  mustNotChange: text("must_not_change", { mode: "json" }).$type<string[]>().default([]),
  rolloutPlan: text("rollout_plan", { mode: "json" }).$type<{
    steps?: string[];
    rollback?: string;
    featureFlag?: string;
  } | null>(),
  riskLevel: text("risk_level").notNull().default("needs_review"), // safe | needs_review | blocked
  riskReason: text("risk_reason").default(""),
  status: text("status").notNull().default("draft"), // draft | review | approved | shipped | merged_to_baseline
  mergedVersionNo: integer("merged_version_no"),
  model: text("model"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Date.now()),
  updatedAt: integer("updated_at").notNull().$defaultFn(() => Date.now()),
}, (t) => ({
  projectIdx: index("change_requests_project_idx").on(t.projectId),
  projectCodeUq: uniqueIndex("change_requests_project_code_uq").on(t.projectId, t.crCode),
}));

export const changeImpactedFiles = sqliteTable("change_impacted_files", {
  id: text("id").primaryKey(),
  changeRequestId: text("change_request_id").notNull().references(() => changeRequests.id, { onDelete: "cascade" }),
  filePath: text("file_path").notNull(),
  changeType: text("change_type").notNull().default("modify"), // create | modify | migrate | touch_with_caution
  note: text("note").default(""),
}, (t) => ({
  crIdx: index("change_impacted_files_cr_idx").on(t.changeRequestId),
}));

export const changeOpenQuestions = sqliteTable("change_open_questions", {
  id: text("id").primaryKey(),
  changeRequestId: text("change_request_id").notNull().references(() => changeRequests.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  ownerName: text("owner_name").default(""),
  answer: text("answer").default(""),
  isResolved: integer("is_resolved").notNull().default(0), // 0 | 1
}, (t) => ({
  crIdx: index("change_open_questions_cr_idx").on(t.changeRequestId),
}));

export const settings = sqliteTable("settings", {
  id: integer("id").primaryKey(),
  provider: text("provider").notNull().default("openai-compatible"),
  baseUrl: text("base_url"),
  apiKeyEncrypted: text("api_key_encrypted"),
  model: text("model").notNull().default("cmd/deepseek/deepseek-v4.1-flash"),
  reasoningEffort: text("reasoning_effort").notNull().default(""),
  maxTokens: integer("max_tokens"),
  defaultOutputLanguage: text("default_output_language").notNull().default("id"),
  masterPromptOverride: text("master_prompt_override"),
  updatedAt: integer("updated_at").notNull().default(sql`(0)`),
});
