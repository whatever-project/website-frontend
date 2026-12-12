---
name: design-handoff
description: Bring a draft page's three docs (DESIGN-REQUEST.md, CONTEXT.md, SUMMARY.th.md) in line with its code after any change, as one new round, then run the checks. Every change to a draft ends here, from /design-request, /design-draft or a plain prompt in Claude Code.
whenToUse: At the end of every change to files in src/app/draft/<page>/ (called by /design-request and /design-draft, or on its own as /design-handoff <page>), and whenever the docs-sync hook or `npm run check:draft` reports a page's docs as out of date.
---

# design-handoff: docs for designers, devs and backend, in sync with the code

This is the **one place where a draft's docs are written**. Whatever changed the draft (Kimi's `/design-request`, `/design-draft`, or Claude Code acting on a plain prompt) ends here. It updates all three files as **one new round**:

- `DESIGN-REQUEST.md`: what was asked (a request log: one short entry per round, never a description of the page)
- `CONTEXT.md`: English, for devs
- `SUMMARY.th.md`: Thai, for designers

Rules: `docs/ai/DESIGN-RULES.md` §8.

The draft folder is **never deleted or recreated**, and no file in it is deleted: it stays as the design team's reference until the dev team explicitly says to delete it. Files a round no longer uses stay on disk and go under "Unused files (dev may delete)" in `CONTEXT.md`. Update existing docs in place; keep rows that others added to the logs (for example "Promoted to live"). A missing doc is created from `docs/ai/templates/`.

Everything you write must be true of the files that exist right now. Check the folder; don't write from memory of what you intended.

## 0. The round
- **Round number** = the highest round in the `CONTEXT.md` Iteration log + 1 (if the `DESIGN-REQUEST.md` Request log has a higher `### Round N`, use that + 1). Exception, a **brand-new draft** whose docs were created from the templates in this request: that is round 1, and the templates' round-1 entry and row are this round's (fill them in). Use it in all three headers, in the new Request-log entry and in the new CONTEXT log row. Never reuse a number. Keep log rows in ascending order (a log that has duplicates or is out of order: sort it by date and leave old numbers as they are).
- **Date** = today, `YYYY-MM-DD`, the same in all three files.
- **Status**: `designing` (or `ready-for-dev` only when the designer has just approved, see `/design-request`, or a dev used the dev override in `/draft-to-live`), the same in all three files. If the existing status is `in-dev`, `promoted` or `backend-*` and the page was revised anyway, set `designing` and add "Revised after dev pickup (live page not updated)" to both logs.
- One request = one round, even if several things changed. If this round's entry and row already exist (you are re-running after a fix in the same request), update them instead of adding new ones.

## 1. Gather the facts
- List `src/app/draft/<page>/` recursively.
- From `page.tsx` and `_components/`: which `@/components/*`, `@/utils/*`, `@/config/*` imports are used (the **reused** items); which files are in `_components/` (new or copied); imports from other draft folders (e.g. signup importing `../landing/...`).
- From `_mock/`: the shape of the mock data.
- From `page.tsx` + `_components/`: every Thai string, every button/link and what it does, every state.
- **What changed in this round:** the files edited in this request and what the requester asked for. In Kimi this is the confirmed change from `/design-request`. In Claude Code it is the user's prompt(s) in this conversation. If you can't tell what was asked (e.g. a hook sent you here after an earlier session), describe the change from the code and mark the request text "(reconstructed from the code)".
- **Is the page live?** It is if `DESIGN-REQUEST.md` says "revision of an existing live page", if `target_route` exists under `src/app/[locale]`, or if the status was ever `promoted` or later. If so, read the live view (`src/views/<group>/<page>/`) read-only, to know what differs.

## 2. Update `DESIGN-REQUEST.md` (request log: keep it short)
- Add one entry **on top of the Request log** (below `## Request log`), using the commented block in the template:
  `### Round N · YYYY-MM-DD · Designer via Kimi | Designer via Claude Code | Dev via Claude Code | reconstructed from the code`
  then a few bullets: the request **in the requester's words** (Thai or English as given; a Claude Code prompt counts as the designer's words), the confirmed scope (screens, languages, other pages that share the part) if it was asked, new attachments / HTML source if any, answers to follow-up questions if any. Don't add anything they didn't ask for, and don't describe the result: that goes in `CONTEXT.md` and `SUMMARY.th.md`.
- **Never edit older entries** and never rewrite Basics to describe the page (change Basics only when the designer changes the purpose, audience or route).
- Front-matter: `round`, `updated`, `status` as in §0.
- Old-format file (sections 2b–7 and an Iteration history table): convert it first, without losing what was asked. Basics stay; each "Round N" block of §2b and each history row become a `### Round N` entry (newest first); the original interview answers (sections 2–7 as they were at round 1, from git history if they were later edited) become the Round 1 entry.

## 3. Write `SUMMARY.th.md`
Start from `docs/ai/templates/SUMMARY.th.template.md`. Rules:
- **Thai**, plain words. No file paths, no component or CSS names. Say "กรอบหน้ากระดาษ", "ปุ่มหลักสีน้ำตาลเข้ม", "หน้าต่างป๊อปอัป", not `ParchShell`.
- **Sections 1–6 describe the page as it is now.** Rewrite them each round; don't append. Remove anything the page no longer does, such as removed buttons, old sizes or old behaviour.
- Describe what the designer can **see and click**, in page order.
- **ใช้ของเดิม / ของใหม่**: be honest. Every new element costs dev time; say which ones and why existing ones didn't fit.
- **สิ่งที่เดาไว้**: every assumption and every `[TBD]`.
- **ยังไม่ใช่ของจริง**: mock data, no backend, and which languages the page really shows.
- **เปลี่ยนจากรอบก่อน** (template § 2b): the rounds since the designer last approved, newest first, each as "รอบ N:" plus a short plain-Thai list (changed / added / removed). If the page is live, say that the live page doesn't change until a developer applies the change.
- Header line: `**รอบที่:** N · **อัปเดต:** YYYY-MM-DD · **สถานะ:** …`, as in §0.
- Keep it to about one screen where possible.

## 4. Write `CONTEXT.md`
Start from `docs/ai/templates/CONTEXT.template.md` and fill every section (write "none" when empty, don't delete sections). Rules:
- English; UI copy stays Thai.
- **§2 Files in the draft**: every file in the folder (a whole folder may be listed as `folder/*`), so the check can find each one.
- **§2b Changes since promotion = what the dev must apply to the live page.**
  - **Page is live** (see §1): §2b is the **complete, current list of differences between the draft and the live page**. Group it by file or area; rewrite it each round, so it is never only the latest round.
  - Mark items that came from this round with "(round N)", so the dev can also see what is new.
  - When `/draft-to-live` has promoted the page, start the list again from that promotion.
  - **Brand-new page**, never live: "n/a (new page; everything in this draft is new)".
- **§2d Unused files (dev may delete)**: files in the draft that nothing imports any more, or "none". Never delete them yourself.
- Front-matter: `round`, `updated`, `status` as in §0, plus `route_group`, `target_route`, `draft_url`. An older `CONTEXT.md` that still has `origin` / `based_on` lines or a §2c: leave those lines as they are.
- **Reused** table: real import paths, taken from the code.
- **New elements**: each file in `_components/` and each new colour/font/animation/class, with the reason and a promote-to-shared suggestion (yes if it would obviously be reused by other pages).
- **Needs dev**: anything that would have required changes outside the draft (global CSS, shared component changes, new route constants, new env). Also the preview-state control if you added one ("remove when promoting").
- **Back-end requirements** (rules the server must enforce, including the "Rules the system must enforce" the designer gave in the Request log, and new endpoints) go in §5 as a sub-section, and **Mock data → API entities** / **User actions that will need an endpoint** in §7. The backend reads these before promotion (`/read-handoff` in `website-backend`), so state endpoints, fields, errors and rules plainly; mark guesses as "guess".
- **Thai strings to move to i18n**: group by section.
- **Page states** (§6) and **Assumptions** (§9): current, not historical; remove states and assumptions that no longer apply.
- **Iteration log**: append one row for this round: round, date, what changed (files), and who asked ("Designer request", "Designer request via Claude Code", …). Never delete old rows.

## 5. Verify
1. `node scripts/check-draft-docs.mjs --page <path>` passes. It checks the same round, date and status in the three files, that the round matches the newest log rows, and that every file is listed. Fix what it reports and run it again.
2. `npm run typecheck` passes.
3. In a Kimi round, `npm run check:draft` passes (nothing outside `src/app/draft/` changed, and the docs are in sync).
4. `SUMMARY.th.md` and `CONTEXT.md` agree with each other (same new elements, same assumptions, same states).

If a check fails and you can't fix it, say exactly what failed in the summary under "ยังไม่ใช่ของจริง / ปัญหาที่พบ" and tell the requester.

## 6. Return
- Called from `/design-request`: return to its Step 4.
- Otherwise: tell the requester in one or two lines which round you wrote and what the summary now says changed. Use their language; for a designer, no file paths.
