import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const sqlite = new Database(path.join(DATA_DIR, "forge.db"));
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

// Idempotent non-destructive bootstrap DDL so first run & upgraded DBs never crash.
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id text PRIMARY KEY NOT NULL,
    name text NOT NULL,
    slug text NOT NULL UNIQUE,
    idea_raw text NOT NULL,
    meta text DEFAULT '{}',
    output_language text DEFAULT 'id' NOT NULL,
    status text DEFAULT 'ide' NOT NULL,
    source_project_id text,
    clone_options text,
    export_count_paste integer DEFAULT 0 NOT NULL,
    export_count_commit integer DEFAULT 0 NOT NULL,
    design_md text,
    design_md_model text,
    design_md_at integer,
    repo_path text,
    repo_context_md text,
    repo_context_at integer,
    repo_context_stats text,
    must_not_change_json text DEFAULT '[]',
    preflight_json text,
    created_at integer NOT NULL,
    updated_at integer NOT NULL
  );
  CREATE INDEX IF NOT EXISTS projects_status_idx ON projects (status);
  CREATE INDEX IF NOT EXISTS projects_updated_idx ON projects (updated_at);
  CREATE INDEX IF NOT EXISTS projects_source_idx ON projects (source_project_id);

  CREATE TABLE IF NOT EXISTS clarifications (
    id text PRIMARY KEY NOT NULL,
    project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    order_no integer NOT NULL,
    question text NOT NULL,
    context_note text,
    type text DEFAULT 'text' NOT NULL,
    options text DEFAULT '[]',
    answer text,
    answered_at integer
  );
  CREATE INDEX IF NOT EXISTS clarifications_project_idx ON clarifications (project_id);

  CREATE TABLE IF NOT EXISTS prd_versions (
    id text PRIMARY KEY NOT NULL,
    project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    version_no integer NOT NULL,
    content_md text NOT NULL,
    language text DEFAULT 'id' NOT NULL,
    trigger text NOT NULL,
    trigger_detail text,
    model text,
    master_prompt_snapshot text,
    prompt_tokens integer,
    completion_tokens integer,
    created_at integer NOT NULL
  );
  CREATE INDEX IF NOT EXISTS prd_versions_project_ver_idx ON prd_versions (project_id, version_no);

  CREATE TABLE IF NOT EXISTS validation_results (
    id text PRIMARY KEY NOT NULL,
    prd_version_id text NOT NULL REFERENCES prd_versions(id) ON DELETE CASCADE,
    check_key text NOT NULL,
    status text NOT NULL,
    detail text DEFAULT '{}'
  );
  CREATE INDEX IF NOT EXISTS validation_results_version_idx ON validation_results (prd_version_id);

  CREATE TABLE IF NOT EXISTS page_prototypes (
    id text PRIMARY KEY NOT NULL,
    project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    page_key text NOT NULL,
    title text NOT NULL,
    route text DEFAULT '',
    summary text DEFAULT '',
    html_content text DEFAULT '',
    last_instruction text,
    version_no integer DEFAULT 0 NOT NULL,
    model text,
    created_at integer NOT NULL,
    updated_at integer NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS page_prototypes_project_key_uq ON page_prototypes (project_id, page_key);
  CREATE INDEX IF NOT EXISTS page_prototypes_project_idx ON page_prototypes (project_id);

  CREATE TABLE IF NOT EXISTS project_snapshots (
    id text PRIMARY KEY NOT NULL,
    project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    snapshot_type text NOT NULL,
    file_name text NOT NULL,
    raw_content text NOT NULL,
    extracted_summary_md text DEFAULT '',
    created_at integer NOT NULL
  );
  CREATE INDEX IF NOT EXISTS project_snapshots_project_idx ON project_snapshots (project_id);

  CREATE TABLE IF NOT EXISTS change_requests (
    id text PRIMARY KEY NOT NULL,
    project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    cr_code text NOT NULL,
    title text NOT NULL,
    request_prompt text NOT NULL,
    current_behavior text DEFAULT '',
    delta_prd_markdown text DEFAULT '',
    must_not_change text DEFAULT '[]',
    rollout_plan text,
    risk_level text DEFAULT 'needs_review' NOT NULL,
    risk_reason text DEFAULT '',
    status text DEFAULT 'draft' NOT NULL,
    merged_version_no integer,
    model text,
    created_at integer NOT NULL,
    updated_at integer NOT NULL
  );
  CREATE INDEX IF NOT EXISTS change_requests_project_idx ON change_requests (project_id);
  CREATE UNIQUE INDEX IF NOT EXISTS change_requests_project_code_uq ON change_requests (project_id, cr_code);

  CREATE TABLE IF NOT EXISTS change_impacted_files (
    id text PRIMARY KEY NOT NULL,
    change_request_id text NOT NULL REFERENCES change_requests(id) ON DELETE CASCADE,
    file_path text NOT NULL,
    change_type text DEFAULT 'modify' NOT NULL,
    note text DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS change_impacted_files_cr_idx ON change_impacted_files (change_request_id);

  CREATE TABLE IF NOT EXISTS change_open_questions (
    id text PRIMARY KEY NOT NULL,
    change_request_id text NOT NULL REFERENCES change_requests(id) ON DELETE CASCADE,
    question text NOT NULL,
    owner_name text DEFAULT '',
    answer text DEFAULT '',
    is_resolved integer DEFAULT 0 NOT NULL
  );
  CREATE INDEX IF NOT EXISTS change_open_questions_cr_idx ON change_open_questions (change_request_id);

  CREATE TABLE IF NOT EXISTS settings (
    id integer PRIMARY KEY NOT NULL,
    provider text DEFAULT 'openai-compatible' NOT NULL,
    base_url text,
    api_key_encrypted text,
    model text DEFAULT 'cmd/deepseek/deepseek-v4.1-flash' NOT NULL,
    reasoning_effort text DEFAULT '' NOT NULL,
    max_tokens integer,
    default_output_language text DEFAULT 'id' NOT NULL,
    master_prompt_override text,
    updated_at integer DEFAULT 0 NOT NULL
  );
`);

// Safe additive column checks if opening an older PRDForge forge.db
const projectCols = sqlite.prepare("PRAGMA table_info(projects)").all() as { name: string }[];
const colNames = new Set(projectCols.map((c) => c.name));
if (!colNames.has("must_not_change_json")) {
  sqlite.exec("ALTER TABLE projects ADD COLUMN must_not_change_json text DEFAULT '[]'");
}
if (!colNames.has("preflight_json")) {
  sqlite.exec("ALTER TABLE projects ADD COLUMN preflight_json text");
}

export const db = drizzle(sqlite, { schema });
