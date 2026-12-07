<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Design → dev → backend workflow

Pages go through three stages. Each stage has its own agent/skills; shared rules are in `docs/ai/`.

| Stage | Who / tool | Entry point | Works in |
|---|---|---|---|
| Design | Design team, Kimi (`npm run design`) | `/design-request` | `src/app/draft/<page>/` only |
| Dev | Frontend devs, Claude Code | `/draft-to-live <page>` | `src/views`, `src/app/[locale]`, `src/messages`, … |
| Backend | Backend devs, Claude Code (in `../website-backend`) | `/implement-from-handoff <page>` | `website-backend` |

- Before creating any UI, read `docs/ai/COMPONENTS.md` (reuse first). Draft rules: `docs/ai/DESIGN-RULES.md`.
- **If you are the Kimi design agent:** write only inside `src/app/draft/`, follow `.agents/agents/kimi-designer.md` and the skills in `.agents/skills/`.
- **If you change anything in a draft page** (`src/app/draft/<page>/`), whoever you are and whether or not a skill was named: that is a design round. Follow `docs/ai/DESIGN-RULES.md` and finish with `/design-handoff <page>`, which brings `DESIGN-REQUEST.md`, `CONTEXT.md` and `SUMMARY.th.md` up to date (one new round, §8). Don't wait to be asked. A Claude Code hook (`.claude/settings.json` → `scripts/check-draft-docs.mjs`) blocks finishing while they are out of date. The design skills `/design-request`, `/design-draft`, `/design-handoff` work in Claude Code too (`.claude/skills/` points to `.agents/skills/`).
- **If you are working on a live page:** drafts live in `src/app/draft/<page>/` with `DESIGN-REQUEST.md`, `SUMMARY.th.md` and `CONTEXT.md`. Read `CONTEXT.md` first. Use `/draft-to-live`; the handoff then goes to `docs/handoffs/<page>/`, where the backend picks it up (`/read-handoff`, `/implement-from-handoff` in `../website-backend`).
- **If you change a live page that has a draft** (its view, route or message files): the draft no longer matches it. If a designer would see the change, finish with `/live-to-draft <page>` (copies it into the draft); if not, run `node scripts/check-live-drift.mjs --accept <page> "<reason>"`. Ask the user which when unsure. A Claude Code hook (`scripts/check-live-drift.mjs`) reminds you. Rule: `docs/ai/DESIGN-RULES.md` §9; `npm run check:live` shows every draft's state.
- Structure and conventions: `docs/STRUCTURE.md`.
