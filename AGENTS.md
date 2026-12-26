# AGENTS.md — SpecCraft AI v3.0 (Private App)

## Product Scope
Private single-user/internal PRD & Spec workspace combining:
1. Greenfield (`new` 15 sec, `clone` 15 sec — Clone Pola selalu `kind: "new"`) — idea/template → clarify → PRD → DESIGN.md (khusus greenfield) → sandboxed HTML prototype → tasks & export.
2. Brownfield Delta PRD (`feature` 11 sec, `change` 9 sec, plus `change_requests` CR-xxx) — **Upload/Paste Snapshot** AND **2-Pass Safe Local/Git Repo Recon** → Risk Gate (`SAFE` / `NEEDS_REVIEW` / `BLOCKED`) → Pinned `Must Not Change` Rail → Pre-Flight Contradiction Check → Merge Shipped Delta back to Master PRD. Tidak generate `DESIGN.md`; kontrak visual mengikuti repo target, dan `PARENT_DESIGN.md` (jika induk punya DESIGN.md) hanya referensi read-only.

## Stack (Private App — Identical to PRDForge)
- **Framework**: Next.js 14 App Router, React 18, TypeScript 5, Tailwind CSS 3.4.
- **Database**: SQLite local (`data/forge.db`, WAL mode) via `better-sqlite3` + Drizzle ORM (`drizzle-kit push`).
- **Auth**: Single-user password gate (`APP_PASSWORD`) + cookie `forge_session` (HMAC-SHA256). NO multi-user SaaS billing/credits/PostgreSQL.
- **LLM**: OpenAI-compatible gateway, API key encrypted AES-256-GCM (`src/lib/crypto.ts`).

## Design Rules (STRICT Anti-AI-Slop — read `DESIGN.md`)
- Light-first **Warm Drafting Paper** (`#FAF9F6` canvas, `#FFFFFF` surface, `#DFDBD2` 1px borders). Optional **True Drafting Graphite** dark mode (`#121210`) with zero blue tint.
- Single signal accent: **Draftsman Vermilion** (`#C4452C`). Blueprint Cobalt (`#1E4E79`) for Delta `1→N` mode tags, Archival Sage (`#256044`) for `SAFE`, Amber Ochre (`#8F5F00`) for `NEEDS_REVIEW`, Crimson Seal (`#992024`) for `BLOCKED` / `Must Not Change`.
- Fonts: `Newsreader` (display/PRD H1), `Plus Jakarta Sans` (UI/prose `68ch`), `JetBrains Mono` (IDs, paths, SQL, Risk Stamps).
- Icons: `lucide-react` thin stroke (`strokeWidth={1.5}`) — NO emojis as UI icons.
- FORBIDDEN: purple/blue/pink gradients, glowing orbs, heavy drop shadows, glassmorphism everywhere, giant bouncing spinners, rounded-3xl soup.

## Security & Data Guardrails
- Protected routes verified via `forge_session` HMAC cookie (`src/middleware.ts`). `/login` redirects authenticated users to `/`; `POST /api/logout` clears `forge_session`.
- `saveVersion()` always runs inside `db.transaction()` — never delete historical PRD versions. Clone Pola projects (`cloneOptions` set) skip the `source_leakage` check.
- `PUT /api/projects/[slug]/prd` always returns `checks`, `validations`, and `metrics` so autosave updates Quality Score live.
- `PUT /api/projects/[slug]/clarifications` never downgrades `draft` or `final` projects back to `klarifikasi`.
- `GET /api/projects/[slug]/changes` batches `changeImpactedFiles` and `changeOpenQuestions` via `inArray` (no N+1 queries).
- `POST /api/projects/[slug]/changes/[crId]/generate` forwards `req.signal` to upstream LLM and refuses to overwrite existing `deltaPrdMarkdown` with empty output.
- `POST /api/projects/[slug]/changes/[crId]/merge` is idempotent — returns `409 Conflict` when already `merged_to_baseline`.
- `InspectorRail.tsx` maps `sectionHint` dynamically by PRD kind (`new` 15 / `feature` 11 / `change` 9).
- `formatChecks()` always returns `check_key`.
- `recon.ts` blocks `.env*`, `*.pem`, `*.key`, `id_rsa*`, `*credentials*`, `*secret*`.
- External repo/snapshot context wrapped in `<untrusted_repo_context>` / `<repo_contract_data>`.
- `MarkdownPreview.tsx` escapes HTML and keeps Mermaid `securityLevel: "strict"`.
- `PrototypePreview.tsx` renders visible preview iframes inside `<iframe sandbox="">` without `allow-scripts` or `allow-same-origin`. Hidden offscreen measurement iframe uses `sandbox="allow-same-origin"` (still without `allow-scripts`) only to read `scrollHeight` for Free Roam auto-height; `vh` units are normalized to fixed device heights (desktop 800 / mobile 844), frames are desktop 1280×800 / mobile 390×844, Scroll mode keeps iframe-internal scroll, and fullscreen fills the viewport.
- `designMdAllowed(kind)` is true only for `kind === "new"`. For `feature`/`change`, `POST`/`PUT /api/projects/[slug]/design` return `400`; `GET` returns `design_applicable: false` plus `parent_design_available` / `parent_project_name`; prompt and ZIP emit `PARENT_DESIGN.md` as read-only reference, never a new `DESIGN.md`.
- Clone Pola (`POST /api/projects/clone`) always stores the new project as `meta.kind = "new"` (even when the source PRD is `feature`/`change`), copies the source `DESIGN.md` only when the source kind is `new`, inherits source `designPreset` unless overridden, and validates the copied baseline with the source kind while skipping `source_leakage`.
- `agentPrompt()` defaults to compact mode (`embed: false`): references the extracted SpecCraft bundle (`docs/spec/PRD.md`, `tasks.md`, optional `DESIGN.md`/`PARENT_DESIGN.md`, `MUST_NOT_CHANGE.md`, `BASELINE_SNAPSHOT.md`, `deltas/`, `prototypes/`) plus repo `AGENTS.md`/`CLAUDE.md`; full embed is opt-in via `?embed=1` or `?mode=full`. `GET /api/projects/[slug]/export?mode=zip` writes compact `AGENT_PROMPT.txt`, `README.md`, `DESIGN.md` only for `new`, `PARENT_DESIGN.md` for non-new, plus `PRD.md`, `tasks.md`, `MUST_NOT_CHANGE.md` (if any), `BASELINE_SNAPSHOT.md` (if any), `deltas/`, and `prototypes/`.
- Prototype visual prompt precedence: `DESIGN.md` (new) or `PARENT_DESIGN.md` (non-new, read-only) > selected `designPreset` guide > PRD visual wording; for non-new without parent DESIGN, falls back to `FALLBACK_DESIGN_CONTEXT`. `meta.designPreset` is persisted when a preset is chosen.
- `pumpStream()` in `src/lib/sse.ts` forwards `delta.reasoning_content || delta.reasoning || delta.thinking` to SSE events `{ type: "thinking", text }`; streaming flows (PRD generate/revise/translate/section regenerate, DESIGN.md, Delta PRD, clarifications, Prototype Studio) expose a live **Thinking** tab.
- `POST /api/settings` test connection accepts optional override fields `base_url`, `api_key`, `model`, `reasoning_effort`, tests the current form values, rejects invalid `base_url` with `422`, and returns `{ ok, model, reply }` where `model` is the tested model.
- Keep contract docs synced on every push: whenever behavior, API, guardrails, or feature structure changes, update `AGENTS.md`, `README.md`, and `DESIGN.md` (plus identical `docs/DESIGN.md`). Draft docs in `docs/` that are gitignored are historical prototypes, not contracts.

## Verification Commands
```bash
npx tsc --noEmit
npm run lint
npm run build
```
