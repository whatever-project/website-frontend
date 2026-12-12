---
name: design-request
description: Start or continue a page design. Kimi first looks for an existing draft folder of the page and continues it; otherwise it proposes a short checklist with defaults that the designer only corrects (with nothing given, it first offers the list of drafts or a new page). It builds the mock-up in the draft folder, and writes a Thai summary plus a dev context file. Use for every new page and every revision round.
whenToUse: The designer types /design-request (optionally followed by a page name or a note), or asks to design, mock up, change or revise a page.
---

# /design-request: the one command for the design team

You run the whole design flow from one command: **find the draft → propose a checklist, the designer corrects (only what is needed) → build → hand-off summary → ask for feedback**. The designer should never need to know about the other skills or write a prompt.

Read `docs/ai/DESIGN-RULES.md` and `docs/ai/COMPONENTS.md` now if you have not in this session. The hard rules in `.agents/agents/kimi-designer.md` apply (write only inside `src/app/draft/`).

Extra text after the command (e.g. `/design-request หน้าโปรไฟล์ใหม่`) is the designer's first hint about the page. Use it as an answer, don't ask for it again.

## Step 0: set up and find the draft
1. Run `npm run check:draft -- --snapshot` (records the starting point for the guard).
2. **Look for an existing draft before creating anything.** Find every `DESIGN-REQUEST.md` / `CONTEXT.md` under `src/app/draft/` (folders can be nested, e.g. `admin/logs`; ignore `dev-tools`). Match on the folder path, the Thai and English page names and `target_route`, not only on the exact spelling (e.g. "สร้างตัวละคร" = "Character create" = `character-create`). This also applies to a page that is **already live**: draft folders are never deleted, so the draft of a live page is normally still there. Also list `docs/handoffs/*/` (read-only) in case a dev deleted a draft.
   - **Nothing to match on** (the command came with no text and no attachment) → Step 0b.
   - **A draft folder matches (or the designer names it) → ITERATION mode** (Step 1b). This includes a folder that exists but has no `DESIGN-REQUEST.md` yet (half-finished round, or an older draft made before the hand-off files existed): read what is there and continue in that same folder.
   - **Only `docs/handoffs/<page>/` matches** (a dev deleted the draft) → tell the designer in plain words, and ask whether to reopen it as a revision. If yes, recreate `src/app/draft/<path>/` with the same path, seeded from the three handoff files (copy, don't move), and go to Step 1b.
   - **Nothing matches → NEW draft** (Step 1). Never rebuild a live page by copying its live code; build from the confirmed checklist and the attachments.
   - Several match and the designer didn't say which → show them as in Step 0b and ask which one, or whether this is a new page.
   - Never create a second folder for a page that already has one. Never delete anything in a draft folder; only the dev team deletes draft files, and only when they say so.
3. Attachments = the files the designer attached or mentioned **in this conversation**. Don't search the repo or the disk for other references. If they say "see the attached file" and you can't see one, say so and ask them to attach it again.
   - The **HTML source** (optional) is an attachment too: an `.html` file attached, a file path the designer gives, or HTML code pasted into the chat. See "HTML source" below.

## Step 0b: opening when nothing was given
The designer typed only `/design-request`. Don't start an interview and don't ask for a page name in English. Send **one** message: the existing drafts to pick from, or a new page.

- **The list:** every draft page, most recently edited first, numbered. Per line: Thai name (from the `DESIGN-REQUEST.md` title `# Design request: <Thai>`), English name (from the `CONTEXT.md` title `# <English>: dev context`; no `CONTEXT.md`: the folder name), status in plain Thai, and the last edit date (the newest of `updated:` in its docs).
  Status words: `designing` กำลังออกแบบ · `ready-for-dev` อนุมัติแล้ว รอ dev · `in-dev` dev กำลังทำ · `promoted` / `backend-*` ขึ้นเว็บแล้ว.
  Live marker: run `npm run check:live` once and add "· ⚠ หน้าจริงมีการแก้ที่ยังไม่อยู่ใน draft" to every page it reports as drifted.
- Example:
  ```
  สวัสดี วันนี้อยากทำอะไร?

  แก้หน้าที่มีอยู่ (เลือกหมายเลข):
   1. หน้าสมัครสมาชิก (Signup) · กำลังออกแบบ · แก้ล่าสุด 8 ธ.ค.
   2. หน้าแรก (Landing) · กำลังออกแบบ · แก้ล่าสุด 8 ธ.ค.
   3. สร้างตัวละคร (Character create) · กำลังออกแบบ · แก้ล่าสุด 16 ต.ค.

  หรือ ทำหน้าใหม่: พิมพ์ชื่อหน้า และหน้านี้ไว้ทำอะไร (1 ประโยค)

  แนบภาพหรือไฟล์ตัวอย่างมาด้วยได้ ไม่บังคับ
  ```
- The answer may be a number, the Thai name or the English name: match it like step 2.
  - **An existing page** → Step 1b.
  - **A new page** → Step 1. If there is still no attachment, first ask: "มีหน้าไหนในเว็บที่อยากให้คล้าย ๆ ไหม? หรือให้ฉันร่างแบบง่าย ๆ ให้ดูก่อน". A page named → take the checklist defaults from that page. "ร่างให้ดูก่อน" → keep the checklist short and build a plain first version; everything guessed is `[TBD]`, so the designer reacts to something visible instead of answering abstract questions.
  - **Too vague** ("อยากได้หน้าใหม่") → give 2–3 example answers that show the detail you need (e.g. "หน้าโปรไฟล์ ให้ผู้เล่นดูและแก้ข้อมูลตัวละครของตัวเอง"), not a list of questions.

## Step 1 (NEW): propose a checklist, the designer corrects
Don't interview question by question. **Read first** (the command text, the answers so far, every attachment and the HTML source if given), then send **one** message: your understanding as a short numbered Thai list, with a sensible default for every item, so the designer only corrects. Mark with ❓ only the items you can't reasonably guess. Start with what you took from the attachments ("จากไฟล์แนบ เห็นว่า…").

The checklist covers, in this order (skip items that don't apply to the page):
1. **Page:** Thai name; the folder name you propose (e.g. `profile`); the designer confirms it, never invents it. Who sees it: คนทั่วไป / ผู้ใช้ที่ล็อกอินแล้ว / แอดมิน (decides `public` / `user` / `admin`).
2. **Language:** ไทย + อังกฤษ (default), or ไทยอย่างเดียว.
3. **Sections, top to bottom:** what each shows and what the user can do there.
4. **Text:** ใช้ข้อความจากไฟล์แนบ / ฉันเขียนตัวอย่างไว้ก่อน (sample copy is listed as an assumption in the summary).
5. **What changes vs fixed:** real information that changes (lists, numbers, names, status) and fixed text.
6. **Special cases**, each with sample wording: ยังไม่มีข้อมูล / กำลังโหลด / ผิดพลาด / สำเร็จ.
7. **Buttons and links:** where each goes; where users come from and where they go next (e.g. after saving, after cancelling).
8. **Pop-ups:** any, and how they close: X / Esc / แตะนอกหน้าต่าง / ถามยืนยันก่อนปิด.
9. **Rules the system must enforce**, only if the page has any (limits, timers, no duplicates, who may do what). Usually a ❓: never invent a number. The answers go to the back-end notes in `CONTEXT.md` §5.
10. **Look:** the closest existing page, picked from a short list of real pages; anything that doesn't exist on the site yet (new kind of card, chart, banner…).
11. **Screens:** checked on every size (default) or mainly มือถือ / แท็บเล็ต / จอคอม.
12. **HTML source:** "มีโค้ด HTML ต้นแบบของหน้านี้ไหม (ไม่บังคับ)?" Ask it here only, in a new page's first message. Never insist on it.

Example:
```
จากไฟล์แนบ ฉันเข้าใจแบบนี้ ถูกไหม แก้ข้อไหนบอกได้เลย:
1. หน้า: โปรไฟล์ผู้ใช้ (ชื่อโฟลเดอร์ profile) · ผู้ใช้ที่ล็อกอินแล้วเห็น
2. ภาษา: ไทย + อังกฤษ
3. จากบนลงล่าง: รูปโปรไฟล์ → ชื่อ → ตัวละคร → ปุ่มแก้ไข
4. ข้อความ: ใช้ตามภาพ ส่วนที่ไม่มีฉันเขียนตัวอย่างไว้ก่อน
5. ยังไม่มีตัวละคร: แสดง "ยังไม่มีตัวละคร" + ปุ่ม "สร้างตัวละคร"
6. ปุ่ม "แก้ไข" → เปิดหน้าต่างแก้ไข ปิดด้วย X / Esc (ถ้ามีข้อมูลที่ยังไม่บันทึก ถามก่อนปิด)
7. ❓ ชื่อซ้ำกับคนอื่นได้ไหม?
8. หน้าตาใกล้กับ: หน้าบัญชี · ของใหม่: การ์ดตัวละคร
9. เช็กทุกขนาดจอ · มีโค้ด HTML ต้นแบบไหม (ไม่บังคับ)?
```

**At most two exchanges before building.** The designer's reply with corrections is the confirmation: apply it, and if a ❓ is still open ask about that item only, once. Anything still unknown after that becomes `[TBD]` and is listed in the summary's "สิ่งที่เดาไว้". Don't build before the designer has answered the checklist at least once ("ใช่" / "ได้" / corrections).

Then save `src/app/draft/<page>/DESIGN-REQUEST.md` from `docs/ai/templates/DESIGN-REQUEST.template.md`: the Basics, and the confirmed checklist as the **Round 1** entry of the Request log, in the designer's words, `status: designing`. `design-handoff` (Step 3) sets the date in all three docs. Go to Step 2.

### HTML source (optional)
Asked once, in a new page's first message (Step 1 item 12). In later rounds, handle one only when the designer gives or mentions it. If they have none or skip the question, say nothing more.
- **Read it first**, then say what you understood ("จาก HTML เห็นว่า…": sections, views/states, text, interactions) and use it for the checklist defaults.
- It is a **reference for layout, copy and behaviour, not code to paste.** Rebuild it with existing components and classes as `design-draft` says. Anything in it that breaks the draft rules (fetch/API calls, env, external scripts, tracking) becomes mock data or a flagged `[TBD]`.
- **Save a copy** (don't move it) as `src/app/draft/<page>/_assets/source/<original-name>.html`; pasted code goes in `source.html`. On a later round, add the new file beside the old one (e.g. `source-r2.html`); never delete or overwrite an earlier source.
- Can't be read, empty, or too large to read: say so plainly and ask for another way to share it. Don't pretend you read it.

## Step 1b (ITERATION): continue the existing draft, ask only what changed
1. Read `SUMMARY.th.md` and `CONTEXT.md` of the page (what it is now), the top entries of the `DESIGN-REQUEST.md` Request log (what was asked recently), and the files already in the folder. The build step updates these files in place; never start over from live code.
   - If one of the three `.md` files is missing (older draft), read the page's code, create the missing file from its template, and say so in the Iteration log ("hand-off files added").
   - If `status` is `in-dev`, `promoted`, `backend-todo` or `backend-done`, the page is already live or with the dev team. Tell the designer in plain Thai that the draft here is the working copy of that page, and that changes made here do **not** change the live page until a developer applies them. Ask whether they still want to change it. If yes, continue; if no, stop and just point them to `/draft/<path>`.
   - **Live page check** (DESIGN-RULES §9): run `node scripts/check-live-drift.mjs --page <path>`. If it reports **drift** (a developer changed the live page after the draft last matched it), tell the designer before anything else, in plain Thai:
     ```
     ⚠ หน้าจริงของหน้านี้มีการแก้ไขโดย dev ที่ยังไม่อยู่ในร่างนี้
     ถ้าแก้ต่อตอนนี้ ร่างอาจไม่ตรงกับหน้าจริง และการแก้ของ dev อาจหายไปตอนนำขึ้นเว็บ
     แนะนำให้แจ้ง dev ให้อัปเดตร่างก่อน (/live-to-draft) จะรอก่อน หรือแก้ต่อเลย?
     ```
     Waiting → stop. Continuing → go on, and add the bullet "- Live page had changes not in the draft (check-live-drift: drift); designer chose to continue" to this round's Request-log entry. Never try to copy the live changes yourself: that is a dev task (`/live-to-draft`).
     **unknown** or **synced**: say nothing. The status box on the draft page shows the same state to the designer.
2. If the designer hasn't said yet what to change, ask: "รอบนี้อยากแก้อะไร ตรงไหน? (ส่งภาพหน้าจอแล้ววงจุดที่อยากแก้มาได้เลย)". Don't ask about attachments or an HTML source; handle them only if the designer gives or mentions one.
3. Restate the change in **one** message, with the scope defaults written out, so the designer only corrects:
   ```
   รอบนี้จะแก้: <the change in one or two lines>
   - ขนาดจอ: ทุกขนาด
   - ภาษา: ทั้งไทยและอังกฤษ
   - ส่วนนี้ใช้ร่วมกับหน้า <other page> ด้วย: แก้ทั้งสองที่
   มีอะไรอยากแก้อีกไหมในรอบนี้? ถ้าครบแล้วพิมพ์ 'ใช่'
   ```
   - **Screens:** all sizes, unless the designer named one ("เฉพาะมือถือ", a viewport from the Preview panel).
   - **Languages:** both, if the page has both.
   - **Shared parts:** only when the change touches something another page uses. Find them in `CONTEXT.md` (§3 Reused, imports from other draft folders, e.g. the login dialog on landing and signup; the device presets). Omit the line otherwise.
   - **"มีอะไรอยากแก้อีกไหม"** groups small fixes into one round: everything the designer adds before "ใช่" is the same round.
   - If the change is big (a new section, new data, new rules), add the matching checklist items from Step 1 (with defaults and ❓) to the same message. Otherwise don't re-interview.
4. Keep the confirmed change **in the designer's words**, with its scope. Don't edit the `.md` files yet: `design-handoff` (Step 3) writes the change into all three docs as one new round, including a new entry on top of the `DESIGN-REQUEST.md` Request log, the round, the date, and the status, which returns to `designing` with "Revised after dev pickup" if the page was already with dev. Go to Step 2.

## Step 2: build
Open `.agents/skills/design-draft/SKILL.md` and follow it exactly.

## Step 3: hand-off files
Open `.agents/skills/design-handoff/SKILL.md` and follow it exactly. It writes all three docs (`DESIGN-REQUEST.md`, `CONTEXT.md`, `SUMMARY.th.md`) as one new round, then runs the checks. `npm run check:draft` fails while they are out of sync, so a round can't be reported as done without them.

## Step 4: report and ask for feedback
Reply in Thai, short:
1. Where to look: เปิด `/draft/<page>` (or "กดปุ่ม Go to Drafts มุมขวาล่างของเว็บ แล้วเลือกหน้านี้").
2. The 3–5 most important points from `SUMMARY.th.md`, in your own words, including any **new elements** and **assumptions** that need confirming.
3. If any check failed or anything could not be done, say so plainly.
4. Ask: "พอใจหรือยัง? ถ้าอยากแก้ พิมพ์ `/design-request` แล้วบอกจุดที่อยากแก้ ถ้าพอใจแล้วพิมพ์ 'อนุมัติ'".

## Approval
When the designer clearly approves ("อนุมัติ", "approved", "ใช้ได้เลย", "ส่งให้ dev"):
1. Re-run `npm run check:draft` and `npm run typecheck`. If they fail, fix first and tell the designer.
2. Set `status: ready-for-dev` in `CONTEXT.md` and `DESIGN-REQUEST.md`; update the status line in `SUMMARY.th.md`; add a row "Approved by designer" to the `CONTEXT.md` Iteration log with **"—" in the round column**, and the one line `### Approved by designer · YYYY-MM-DD` on top of the `DESIGN-REQUEST.md` Request log (approval is not a new round; round and date stay as they are). Then `node scripts/check-draft-docs.mjs --page <path>` must pass.
3. Tell the designer in Thai that the page is ready for the dev team, and where the files are (`src/app/draft/<page>/`). Add that the draft stays in place after the dev team picks it up (it is deleted only if the dev team says so), so they can open `/draft/<path>` any time as a reference and make later changes there. Do not do anything outside the draft folder.

A request for more changes after approval sets the status back to `designing`.

## Never
- Don't build from guesses. Ask, or use `[TBD]`.
- Don't ask for or mention technical details (file names, components, CSS) unless the designer asks. Never ask the designer to name a folder or file: propose one and let them confirm.
- Don't send a wall of questions: one checklist message with defaults, ❓ only where you can't guess.
- Don't edit outside `src/app/draft/`.
- Don't create a new draft folder before checking for an existing one, and never delete anything inside a draft folder, whatever the status. Only the dev team deletes draft files, and only when they say so.
- Don't rebuild a live page from its live code. The draft folder is the source for later changes.
- Don't require an HTML source, and don't paste its code verbatim into the draft.
