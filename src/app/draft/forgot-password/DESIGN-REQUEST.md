<!--
Request log: what the designer ASKED, in their words, one entry per round. It does not describe the page as it is now
(that is SUMMARY.th.md for designers and CONTEXT.md for devs), so don't copy page details here.
Written by /design-request (round 1: the interview answers) and /design-handoff (every later round: one short entry).
Rules: newest entry on top; never edit or delete an older entry; don't add anything the requester didn't say.
-->
---
page: forgot-password
route_group: public
route_path: /forgot-password
status: designing
created: 2026-10-24
updated: 2026-10-24
round: 1
---

# Design request: ลืมรหัสผ่าน

## Basics
- **Purpose (one sentence):** Let a user who forgot their password ask for a reset link by email.
- **Who sees this page:** guest
- **Page type:** revision of an existing live page (live path: `/forgot-password`). This folder is the starting copy of the live page, prepared so the design team can modify it. No design changes requested yet.
- **Related existing page:** /login, /reset-password

## Request log (newest first)

### Round 1 · 2026-10-24 · initial request
- Create an editable draft of the live page for the design team

**Attachments**
none. HTML source: none.

**Content, top to bottom**
| # | Section | What it shows | What the user can do | Text source |
|---|---|---|---|---|
| 1 | Page header | Title "ลืมรหัสผ่าน", sub "— รีเซ็ตตราประทับของคุณ —", back link to login | Go back to login | copied from live page |
| 2 | Request card | Seal "?", heading, one-line explanation, email field | Type email, press "ส่งลิงก์รีเซ็ต" | copied from live page |
| 3 | Footer link | "↩ กลับไปเข้าสู่ระบบ" | Go to login | copied from live page |
| 4 | Success card | Seal "✉", "ตรวจสอบกล่องจดหมาย", link-expires-in-30-minutes note, button back to login | Go to login | copied from live page |

**Data on the page**
| Data item | Example value | Comes from | Changes? |
|---|---|---|---|
| Email typed by the user | you@example.com | user input | yes |
| Error message | "Something went wrong" (server message is shown as-is) | server | yes |

**States and behaviour**
- **Empty state:** form with empty email field.
- **Loading:** button reads "กำลังส่ง…" and is disabled.
- **Error:** red banner above the field with the server's message.
- **Success:** card is replaced by the "ตรวจสอบกล่องจดหมาย" card (the page never says whether the email exists).
- **Validation messages:** browser's built-in email check only.
- **Buttons / actions:** "ส่งลิงก์รีเซ็ต" → request reset link; "กลับไปเข้าสู่ระบบ" → /login.
- **Modals / confirmations:** none.

**Look and feel**
- **Closest existing page:** /login, /reset-password (same Parchment card).
- **Elements that don't exist yet:** none.
- **Screen priority:** both.
- **Images / illustrations:** none (wax seal only).

**Open questions**
- [ ] Which changes does the design team want? (none requested yet)
