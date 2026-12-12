---
name: live-to-draft
description: Copy changes a developer made on a LIVE page back into its design draft (src/app/draft/<page>/), so the designers keep working on an up-to-date draft and the next /draft-to-live doesn't undo them. Use when check-live-drift reports drift, when the live-drift hook asks for it, or when a dev says the live page was changed directly.
argument-hint: "<page>"
---

# /live-to-draft: bring a draft up to date with its live page

The reverse of `/draft-to-live`. Rule: `docs/ai/DESIGN-RULES.md` §9. Only **visible** changes go into the draft; developer-only changes are accepted, not copied.

Argument: the draft page path, e.g. `/live-to-draft signup`. If missing, run `node scripts/check-live-drift.mjs --all` and ask which drifted page to handle.

## 1. What changed on the live page
1. `node scripts/check-live-drift.mjs --page <path>`.
   - **synced:** say the draft already matches the live page and stop.
   - **new:** the page isn't live; nothing to do. Stop.
   - **drift:** continue. The output lists `live_paths`, uncommitted files and commits since `live_synced`.
   - **unknown** (live, never compared): continue, but there is no sync point. Compare the whole live page with the draft by hand (`git diff --no-index <live file> <draft file>`) and treat every difference that isn't already in the draft's `CONTEXT.md` §2b (the design team's own changes, waiting to go live) as a live change.
2. Read the changes: `git log -p --since=<live_synced> -- <live_paths>` plus `git diff -- <live_paths>` for uncommitted work. Read the draft's `CONTEXT.md` (§2b especially) and `SUMMARY.th.md`.

## 2. Sort them and get a go-ahead
Classify every change with the table in DESIGN-RULES §9:
- **Visible** (a designer would see it): text in th or en, layout, sizes, colours, images, sections, fields, buttons, states, pop-ups, validation rules, flow.
- **Developer-only:** services, API calls, auth, i18n plumbing, refactors, types, tests, lint.

Show the dev a short list in two groups, and for the visible group say where it lands in the draft (file and part). Flag **conflicts**: a visible live change that touches something the draft has changed differently and not yet promoted (in §2b or rounds since the last "Promoted to live"). Don't decide a conflict yourself: say which version each side has and ask the dev (who may ask the designer). Nothing is written before the go-ahead.

Nothing visible → offer `node scripts/check-live-drift.mjs --accept <path> "<reason>"` instead and stop.

## 3. Apply the visible changes to the draft
- Write them **in draft form**, as the design skills require (`.agents/skills/design-draft/SKILL.md`, DESIGN-RULES §1–§4): hard-coded th/en copy through `useDraftLang` the way the page already does it (not `messages/*.json`), `next/link`, mock data in `_mock/`, no `@/api`, auth, env or `@/i18n/navigation`. Translate the behaviour, not the code.
- Where the draft already changed the same part on purpose (a resolved conflict where the draft wins), leave the draft as it is.
- Write only inside `src/app/draft/<path>/`. Never edit the live files here, and never delete draft files.

## 4. Record it as a round
Run `/design-handoff <path>` (read `.agents/skills/design-handoff/SKILL.md`), with these differences:
- Request-log entry: `### Round N · YYYY-MM-DD · Dev via Claude Code`, bullets "Copied from the live page:" + the visible changes, and the commit hashes. CONTEXT Iteration-log row: "Live change copied to draft (commits …)", who: "Dev via Claude Code".
- **§2b is not extended** for these changes: they are already live, so they are not differences from the live page. Keep the existing §2b rows (the design team's unpromoted changes).
- **Keep the page's `status` as it is.** Don't apply the "Revised after dev pickup" rule: the draft caught up with the live page; it didn't move away from it.
- `SUMMARY.th.md`: describe the page as it is now; under "เปลี่ยนจากรอบก่อน" one line in plain Thai, e.g. "นำการแก้ไขจากหน้าจริงมาใส่ในร่าง: …".

## 5. Close
1. `node scripts/check-live-drift.mjs --fingerprint <path>` (records the new sync point; for an **unknown** page this is the first one). If the dev chose to leave some visible change out of the draft, say so in the CONTEXT row before fingerprinting.
2. `node scripts/check-draft-docs.mjs --page <path>` must pass.
3. Report to the dev: what was copied (and where), what was treated as developer-only, any conflicts and how they were settled, and the new state (🟢 on the draft page's status box).
