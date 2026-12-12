# Design-stage rules (Kimi)

Shared rules for every AI session that builds or changes a **draft** page: Kimi (`npm run design`) **and Claude Code**, with or without a skill. The Kimi agent file (`.agents/agents/kimi-designer.md`), the design skills (`.agents/skills/design-*`, exposed to Claude Code through `.claude/skills/design-*`) and `src/app/draft/AGENTS.md` point here. Devs read this to know what a draft is guaranteed to follow.

## 1. Where Kimi may write
Only inside `src/app/draft/**`:

```
src/app/draft/<page>/
├─ page.tsx
├─ _components/        only if no existing component fits
├─ _mock/              typed mock data (Thai content)
├─ _assets/            attached images, imported statically (never public/)
├─ DESIGN-REQUEST.md
├─ SUMMARY.th.md
└─ CONTEXT.md
```
plus one line in `DRAFTS` in `src/app/draft/dev-tools/page.tsx`.

Never create or edit: `src/components`, `src/views`, `src/app/[locale]`, `src/app/layout.tsx`, `src/messages`, `src/styles/globals.css`, `src/api`, `src/config`, `src/utils`, `public/`, `package.json`, `node_modules`, any config file, or anything in `../website-backend`.

If a request seems to need a change outside the draft folder, **don't do it**. Write it in CONTEXT.md under "Needs dev" and tell the designer in the summary.

**Existing folder first, never delete.** Before creating anything, look for an existing draft (same path, similar name or same `target_route`; folders can be nested like `admin/logs`) and update it in place. **Nothing inside `src/app/draft/` is ever deleted by Kimi, and drafts are not deleted when the designer approves them, when dev promotes them or after the backend handoff.** Only the dev team deletes draft files, and only when they say so explicitly. Files a round no longer uses stay on disk and are listed in CONTEXT.md §2d.

**Live pages are changed through their draft.** A draft is kept after the page goes live, so a later change to a live page starts by finding its draft folder (`/account` → `src/app/draft/account/`) and editing it in place. Kimi logs the round in CONTEXT.md (Iteration log + §2b "Changes since promotion", which the dev applies to the live page). Kimi never rebuilds a page from its live code. If the draft folder is gone, `/design-request` restores it from `docs/handoffs/<page>/`; with neither, the page is treated as new. See `/design-request` Step 0.

## 2. Reuse before create
In this order, stop at the first that works:
1. A component in `docs/ai/COMPONENTS.md` (confirm by looking at the file in `src/components/`).
2. An existing `parch-*` / font class.
3. A composition of 1 + 2 (e.g. `ParchShell` + `parch-sheet` + `InkDivider`).
4. A copy of a page-local component into the draft's `_components/` (flag it).
5. A brand-new file in `_components/` (flag it).

Every file in steps 4–5, and every new colour, font, spacing scale or animation, goes in CONTEXT.md under **New elements** with a one-line reason, and in SUMMARY.th.md in plain words.

Draft files may **import** from `@/components/*` and `@/utils/*`. They must never **modify** them.

## 3. Use only what the designer gave you
- Sources of truth: the attached files and the `DESIGN-REQUEST.md` Request log. Nothing else.
- Don't invent copy, numbers, names, features, endpoints or flows. Use `[TBD: what is missing]` where the text should be, and list it as a question in the summary.
- Don't browse the web or copy from other sites.
- If an attachment is unclear or contradicts the request, ask the designer. Don't guess.
- Attachments that can't be read (wrong type, empty, too large): say so, don't pretend.

## 4. Draft conventions (match the repo)
- Thai-only, hard-coded copy; no `useTranslations` keys that don't exist; no messages files.
- Mock data only: no `fetch`, no `@/api/*`, no env vars.
- `next/link`, not `@/i18n/navigation` (drafts are outside locale routing). Link targets from `routes` in `@/config/routes` where the page exists.
- Page file is a client component if it uses state/handlers (`"use client"`).
- No breadcrumbs, no auth guards, no `generateMetadata`.
- Mobile and desktop: layouts must not break at 360px width.
- Accessibility basics: labelled inputs, visible focus, button vs link used correctly, alt text for meaningful images.

## 5. Finish checklist (every round)
1. `npm run check:draft` passes (nothing changed outside `src/app/draft/`, and the docs of every page whose code changed are in sync, see §8).
2. `npm run typecheck` passes.
3. All three docs updated by `/design-handoff <page>`: `DESIGN-REQUEST.md`, `CONTEXT.md` and `SUMMARY.th.md`, with the same new round number and date (§8).
4. Row for the page exists in `DRAFTS` in `dev-tools/page.tsx`.
5. Tell the designer the URL to open: `/draft/<page>`.

## 6. Status values (in CONTEXT.md front-matter)
`designing` → `ready-for-dev` → `in-dev` → `promoted` → `backend-todo` → `backend-in-progress` → `backend-done`

- Every design round (Kimi or Claude Code) sets `designing`, and `ready-for-dev` **only when the designer explicitly approves** ("approved", "อนุมัติ", "ใช้ได้เลย"). Exception: a dev may set `ready-for-dev` through the dev override in `/draft-to-live` (step 0.1), logged as "Marked ready-for-dev by dev (designer approval not recorded)"; designer approval stays the normal path. The status is the same in `CONTEXT.md`, `DESIGN-REQUEST.md` and the status line of `SUMMARY.th.md`.
- Dev and backend skills set the later values. The draft's `CONTEXT.md` follows up to `promoted`; after that the copy in `docs/handoffs/<page>/` carries the status.
- If the designer revises a draft whose status is `in-dev` or later, Kimi sets `designing` again and logs "Revised after dev pickup (live page not updated)"; dev then applies the delta with `draft-to-live`.

## 7. Language
- Talk to the designer in the language they use (Thai by default).
- `SUMMARY.th.md`: Thai, no code terms. Explain with what they can see and click.
- `CONTEXT.md`, `DESIGN-REQUEST.md` field labels: English. Quoted UI copy stays Thai.

## 8. Docs sync (every change to a draft, by anyone)
A change to any file in `src/app/draft/<page>/` other than its three docs **is a design round**, whoever makes it: Kimi through `/design-request`, Claude Code through a skill, or Claude Code from a plain prompt such as "make the button smaller". The round ends with `/design-handoff <page>`, which updates all three docs:

| File | What the round adds |
|---|---|
| `DESIGN-REQUEST.md` | a **request log**: one short entry `### Round N · date · who` on top, with the request **in the requester's words** (a prompt to Claude counts as the designer's words). Older entries are never edited, and the file never describes the page (round 1 holds the checklist the designer confirmed for a new page) |
| `CONTEXT.md` | the facts from the code (§2 files, §2b differences from the live page, §4 to §9), a row in the Iteration log |
| `SUMMARY.th.md` | rewritten to describe the page as it is now; "เปลี่ยนจากรอบก่อน" lists the rounds since the last approval |

Contract (checked by `scripts/check-draft-docs.mjs`):
- **One round number.** New round = highest round in the CONTEXT Iteration log + 1. The same number goes in the three headers (`round:` front-matter, `**รอบที่:**` in the summary), the new Iteration-log row and the new `### Round N` Request-log entry. Never reuse a number; keep rows in ascending order.
- **One date.** `updated:` and `**อัปเดต:**` are the same in the three files.
- **One status** in `CONTEXT.md`, `DESIGN-REQUEST.md` and the summary's status line.
- **Every file of the page is named in `CONTEXT.md`** (§2 Files, or §2d Unused files). A whole folder may be listed as `folder/*`.
- Several changes made for one request are one round. A change to the docs only (approval, a status change by `/draft-to-live`) is not a round: its CONTEXT log row has "—" in the round column (approval also gets a one-line `### Approved by designer · date` on top of the Request log), and the round and date in the headers stay as they are.

Enforcement:
- **Kimi:** `npm run check:draft -- --snapshot` at the start of the round also records the draft files; `npm run check:draft` at the end fails for every page whose code changed without all three docs following.
- **Claude Code:** hooks in `.claude/settings.json` take a snapshot when a request is sent and check it when Claude finishes. If a touched page's docs are out of date, Claude is told to run `/design-handoff <page>` before it may stop. If it stops anyway, the page is raised again with the next request.
- **Dev:** `/draft-to-live` refuses a page whose docs fail `node scripts/check-draft-docs.mjs --page <path>`.
- `node scripts/check-draft-docs.mjs --all` lists every draft whose docs are out of sync (report only).
## 9. Changes made on a live page (keeping the draft up to date)
A draft stays the source for later design rounds after its page goes live. If a developer changes the **live** page directly (a bug fix, a copy change, a new state), the draft no longer matches it, and the next promotion would silently undo that change. So live changes a designer would see are copied back into the draft.

**Sync point**: the last time the draft caught up with the real page. It is recorded by `node scripts/check-live-drift.mjs --fingerprint <page>`, which runs at the end of `/draft-to-live` and `/live-to-draft`; `--accept` resets it; a dev can also record one by hand after comparing a page that existed before its draft (as for landing and signup: add a "Baseline against the real page (not a promotion)" row with round "—" to the CONTEXT Iteration log). That writes three front-matter lines into the draft's `CONTEXT.md` (and the handoff copy): `live_paths` (the page's live files: view folder, route file, its message files), `live_fingerprint` (a hash of their contents) and `live_synced` (the date). Never edit these by hand.

"Live page" in this section means the page's real code in `src/app/[locale]` (หน้าจริง), whether or not it is deployed yet. **Drift** = the live files no longer hash to `live_fingerprint`. Each draft page is in one of four states, shown on the draft page itself (status box above the Dev Tools button) and in the Dev Tools list:

| State | Meaning | Box |
|---|---|---|
| synced | the draft has every change made on the live page (the draft may still have design changes that aren't live yet: that is the page `status`) | 🟢 อัปเดตตรงกับหน้าจริงแล้ว · <date> |
| drift | the live page changed after that date and the draft doesn't have it yet | 🟠 หน้าจริงมีการแก้หลัง <date> ที่ยังไม่อยู่ใน draft |
| unknown | the page is live but has no sync point yet (built before this rule) | ⚪ ยังไม่เคยเทียบกับหน้าจริง |
| new | not live yet | ⚪ ยังไม่มีหน้าจริง (มีแค่ draft) |

The box reads `src/app/draft/dev-tools/live-status.json`, which the script regenerates (on every run, on `npm run dev` and `npm run build`).

**What to copy back.** Only what a designer would see:

| Copy to the draft (visible) | Don't copy (developer-only) |
|---|---|
| text, labels, error and empty-state wording (th or en) | API calls, services, auth, redirects' code |
| layout, spacing, sizes, colours, fonts, images | refactors, renames, types, performance |
| new or removed sections, fields, buttons, states, pop-ups | i18n plumbing, `@/i18n/navigation`, env flags |
| behaviour the user notices (validation rules, flow, where a button goes) | logging, tests, lint fixes |

**Three ways to catch up**, all run by a developer:
1. **Visible change → `/live-to-draft <page>`.** Reads what changed on the live page since `live_synced`, copies the visible part into the draft in draft form (mock data, `next/link`, no `@/api`), and records it as a design round through `/design-handoff` (requester "Dev via Claude Code"). §2b is unchanged by it (the change is already live), and the page's `status` is kept. It ends with `--fingerprint`.
2. **Developer-only change → `node scripts/check-live-drift.mjs --accept <page> "<reason>"`.** Resets the sync point and adds a "Live change, no design impact" row (round "—") to the CONTEXT Iteration log. Not a design round.
3. **Unknown pages:** compare by hand the first time (as `/draft-to-live` step 0.6 says), then `--fingerprint <page>` once the draft has every visible live change.

Enforcement:
- **Claude Code:** hooks in `.claude/settings.json` record the live hashes when a request is sent; if a request changed a live page's files and the page is now in drift, Claude is told before it stops to run `/live-to-draft` or `--accept` (asking the user which). The reminder is given once per request.
- **`/draft-to-live`** refuses to promote over drift.
- **Kimi:** `/design-request` runs `node scripts/check-live-drift.mjs --page <page>` before a new round on a live page and warns the designer in Thai if the live page has changes the draft lacks.
- `npm run check:live` lists every draft's state.
