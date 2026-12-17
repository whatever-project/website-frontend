<!--
Request log: what the designer ASKED, in their words, one entry per round. It does not describe the page as it is now
(that is SUMMARY.th.md for designers and CONTEXT.md for devs), so don't copy page details here.
Written by /design-request (round 1: the interview answers) and /design-handoff (every later round: one short entry).
Rules: newest entry on top; never edit or delete an older entry; don't add anything the requester didn't say.
-->
---
page: signup
route_group: public
route_path: /signup
status: promoted
created: 2026-10-24
updated: 2026-12-18
round: 51
---

# Design request: สมัครสมาชิก

## Basics
- **Purpose (one sentence):** Let a new visitor accept the terms, create an account, and verify their email with a 6-digit code.
- **Who sees this page:** guest
- **Page type:** revision of an existing live page (live path: `/signup`). The draft started as a copy of the live page (round 1); the design team has changed it since.
- **Related existing page:** the landing page's login dialog (`/draft/landing`), /verify-email

## Request log (newest first)

### Round 51 · 2026-12-18 · Designer via Claude Code
- "add maskEmail to the pendingEmail variable for signup page" (the address is shown masked wherever it is displayed; the stored address stays whole)
- "apply the change": also applied to the live page (its resume notice and the shared verification popup, which the login dialog uses too).

### Round 50 · 2026-12-18 · Designer via Claude Code
- "remove linkSentAfter" (the closing sentence of the "check your email" card: "Open it to activate your account, then log in." / "แล้ว กรุณาเปิดลิงก์เพื่อเปิดใช้งานบัญชี จากนั้นเข้าสู่ระบบ")

### Round 49 · 2026-12-18 · Designer via Claude Code
- "error messages should be reset for signup form when I back button (to step 1)"
- Applied to the live page too (same behaviour), then the draft and the live page were marked in sync.

### Round 48 · 2026-12-18 · Designer via Claude Code
- "update the previee panel to be max content when on page load, not like attached image" (the attachment: the Preview panel with a scroll bar, the Step row cut off and the rest of the panel hidden)

### Round 47 · 2026-12-18 · Dev via Claude Code
- "act as a system design analyst, analyse @src/views/public/signup/ , and tell me what works, what could be improved and give suggestions" … "apply the suggestion"
- Confirmed with the dev: copy the visible changes of the live page into this draft (the rest is developer-only).
- Copied from the live page (uncommitted live changes of 2026-12-18):
  - After "create account" a production build shows a "Check your email" card instead of the 6-digit code popup: the server's e-mail carries a link that works for 24 hours; the card has the masked address, the expiry, a spam reminder and a button to the log-in.
  - An empty username or e-mail shows "Please fill in this field" under the field instead of the browser's own tooltip.
  - Username and e-mail messages appear when the field is left (not on the first keystroke).
  - The red banner above the form has four wordings (something went wrong / username or email already in use / too many requests / can't reach the server), always in the page's language.

### Marked ready-for-dev by dev · 2026-12-13

### Round 46 · 2026-12-08 · reconstructed from the code
(these changes were made on 2026-11-24 and 2026-11-25 without a docs round; the request text is not available)
- Step 2 heading "ลงทะเบียนนักเดินทาง" / "Wayfarer Registration"; step 2 label "ลงทะเบียน" / "Register".
- Username: separate messages for another language ("ใช้ได้เฉพาะ A–Z และ 0–9 เท่านั้น") and for special characters ("ชื่อผู้ใช้ต้องไม่มีอักขระพิเศษ"); the hint mentions "(0–9)".
- English buttons in the Magical Horison font; Thai buttons and labels with normal letter spacing; step numbers centred in their circles; smaller English step labels.
- Verification modal: the verified screen shows the wax-seal image; "อีเมลผิด?" + link "เปลี่ยนอีเมล"; no "←" on "กลับไปยืนยันอีเมล" and on the Back button; centred current email; on phones everything a little smaller, and on the smallest phones the end of the "verify later?" sentence on its own line.
- Preview panel can be dragged and resized and has a Language row.
- Also never recorded before: the terms must be scrolled to the end before the checkbox can be ticked, and the page has an English version (language switch in the Preview panel).

### Rounds 2–45 · 2026-11-15 – 2026-11-23 · not recorded here at the time
- The requests were recorded only in `CONTEXT.md` §10 at the time (one row per round). Main requests: step 3 became an email-verification modal with a 6-digit code (rounds 4–32, designer's verification spec and UX spec); buttons in the login dialog's style (round 3); "เข้าสู่ระบบ" opens the login dialog (round 31); clickable completed steps (round 17); Back button (rounds 16, 37); username rules, hint and availability check (rounds 39–42); layout per screen size (rounds 33–38, 43–45).
- Round 18 came from a UX spec and rounds 8 and 19 from screenshots (not kept in the folder).

### Round 1 · 2026-10-24 · initial request
- Create an editable draft of the live page for the design team

**Attachments**
none. HTML source: none.

**Content, top to bottom**
The page has three steps on one route.
| # | Section | What it shows | What the user can do | Text source |
|---|---|---|---|---|
| 1 | Page header + step indicator | Title "สมัครสมาชิก", sub changes per step, circles 1 "ข้อกำหนด" and 2 "ข้อมูลบัญชี" (hidden on step 3) | none | copied from live page |
| 2 | Step 1: Terms | "ข้อกำหนดและเงื่อนไข", scrollable list of 7 numbered terms (I–VII), checkbox "ฉันได้อ่านและยอมรับ… (จำเป็น)", "ถัดไป" button, letter illustration (desktop) | Tick the checkbox, go to step 2 | copied from live page |
| 3 | Step 2: Account form | Seal "✦", heading "ทะเบียนนักเดินทาง", username, email, password (show/hide), rule boxes, "สร้างบัญชี" button, "มีบัญชีอยู่แล้ว? เข้าสู่ระบบ" | Fill in and submit; go to login | copied from live page |
| 4 | Step 3: Verify email | Envelope icon, "ยืนยันอีเมลของคุณ", "สร้างบัญชีแล้ว! …", "ส่งจดหมายยืนยันไปที่ <email>", "ยืนยันแล้ว? เข้าสู่ระบบ" | Go to login | copied from live page |

**Data on the page**
| Data item | Example value | Comes from | Changes? |
|---|---|---|---|
| Username | (typed) | user input | yes |
| Email | wanderer@example.com (placeholder) | user input | yes |
| Password | (typed) | user input | yes |
| Terms (7 items) | see `_mock/copy.ts` | fixed text | no |
| Server message on step 3 | live page shows the server's message; the draft shows the fixed text "สร้างบัญชีแล้ว! …" | server | yes |

**States and behaviour**
- **Empty state:** step 1 with checkbox unticked and "ถัดไป" disabled.
- **Loading:** button "กำลังสร้างบัญชี…", disabled.
- **Error:** red banner at the top of the form with the server's message.
- **Success:** step 3.
- **Validation messages:**
  - Username: no spaces; 3–25 characters; only A–Z, 0–9, `_ . -`. Rule box appears while the field is focused.
  - Email: "กรุณากรอกอีเมลให้ถูกต้อง".
  - Password: at least 8 characters; at least one digit; upper and lower case. Checklist with ✓/✕ appears on focus or when invalid.
  - Errors are shown as "✕ …" under the field; the field border turns red.
- **Buttons / actions:** "ถัดไป" → step 2; "สร้างบัญชี" → create account; "เข้าสู่ระบบ" → /login.
- **Modals / confirmations:** none.

**Look and feel**
- **Closest existing page:** /login (same two-column layout).
- **Elements that don't exist yet:** none.
- **Screen priority:** both (illustration hidden below the `lg` breakpoint).
- **Images / illustrations:** letter scene (`/assets/letter-scene.png`, existing), inline envelope icon.

**Open questions**
- [ ] Which changes does the design team want? (none requested yet)
