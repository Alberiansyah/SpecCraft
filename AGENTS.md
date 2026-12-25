# AGENTS.md — SpecCraft AI v3.0 (Private App)

## Product Scope
Private single-user/internal PRD & Spec workspace combining:
1. Greenfield (`new` 15 sec, `clone` 15 sec) — idea/template → clarify → PRD → DESIGN.md → sandboxed HTML prototype → tasks & export.
2. Brownfield Delta PRD (`feature` 11 sec, `change` 9 sec, plus `change_requests` CR-xxx) — **Upload/Paste Snapshot** AND **2-Pass Safe Local/Git Repo Recon** → Risk Gate (`SAFE` / `NEEDS_REVIEW` / `BLOCKED`) → Pinned `Must Not Change` Rail → Pre-Flight Contradiction Check → Merge Shipped Delta back to Master PRD.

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
- Protected routes verified via `forge_session` HMAC cookie (`src/middleware.ts`).
- `saveVersion()` always runs inside `db.transaction()` — never delete historical PRD versions.
- `formatChecks()` always returns `check_key`.
- `recon.ts` blocks `.env*`, `*.pem`, `*.key`, `id_rsa*`, `*credentials*`, `*secret*`.
- External repo/snapshot context wrapped in `<untrusted_repo_context>` / `<repo_contract_data>`.
- `MarkdownPreview.tsx` escapes HTML and keeps Mermaid `securityLevel: "strict"`.
- `PrototypePreview.tsx` renders HTML inside `<iframe sandbox="">` without `allow-scripts` or `allow-same-origin`.

## Verification Commands
```bash
npx tsc --noEmit
npm run lint
npm run build
```
