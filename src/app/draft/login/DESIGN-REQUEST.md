<!--
Request log: what the designer ASKED, in their words, one entry per round. It does not describe the page as it is now
(that is SUMMARY.th.md for designers and CONTEXT.md for devs), so don't copy page details here.
Written by /design-request (round 1: the interview answers) and /design-handoff (every later round: one short entry).
Rules: newest entry on top; never edit or delete an older entry; don't add anything the requester didn't say.
-->
---
page: login
route_group: public
route_path: /login
status: designing
created: 2026-10-24
updated: 2026-11-02
round: 2
---

# Design request: เข้าสู่ระบบ

## Basics
- **Purpose (one sentence):** Let an existing user sign in with username or email and password.
- **Who sees this page:** guest
- **Page type:** revision of an existing live page (live path: `/login`). This draft is the working copy; the live page changes only when a developer applies the design.
- **Related existing page:** / (login popup), /signup, /forgot-password

## Request log (newest first)

### Round 2 · 2026-11-02 · Designer via Kimi
- Change the login UI to match the supplied screenshot: one centred parchment card, no separate page heading and no letter illustration beside it.
- Use the same login UI in a new popup on landing, with a parchment-unroll effect there.
- Confirmed defaults: retain the existing fields, show/hide password, preview states, forgot-password and signup behaviour.
- Attachments: screenshot of the desired login card, showing a single parchment sheet titled "ยินดีต้อนรับกลับ", username/email and password fields, remember-me and forgot-password controls, a dark login button, and a signup link. HTML source: none.

### Round 1 · 2026-10-24 · initial request
- Create an editable draft of the live page for the design team

**Attachments**
none. HTML source: none.

**Content, top to bottom**
| # | Section | What it shows | What the user can do | Text source |
|---|---|---|---|---|
| 1 | Page header | Title "เข้าสู่ระบบ", sub "— ประตูสู่หุบเขา —", back link to home | Go back to home | copied from live page |
| 2 | Login card (left) | Seal "✦", heading "จดหมายเชิญกลับหมู่บ้าน", username/email field, password field (show/hide), "จดจำฉัน" checkbox, "ลืมรหัสผ่าน?" link, submit button, "ยังไม่มีบัญชี? สร้างบัญชีใหม่" link | Sign in, go to forgot-password, go to signup | copied from live page |
| 3 | Letter illustration (right, desktop only) | Decorative letter scene image | none | existing image |

**Data on the page**
| Data item | Example value | Comes from | Changes? |
|---|---|---|---|
| Username or email | ผู้เดินทาง / you@example.com (placeholder) | user input | yes |
| Password | (typed) | user input | yes |
| Remember me | unchecked | user input | yes |
| Error message | server message, or fixed Thai text | server / fixed text | yes |

**States and behaviour**
- **Empty state:** empty form.
- **Loading:** button "กำลังเข้าสู่ระบบ…", disabled.
- **Error:** red banner "⚠️ …" with the server's message (e.g. wrong credentials); fixed Thai text "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง" for non-server errors.
- **Unverified email:** amber banner "✉️ อีเมลของคุณยังไม่ได้รับการยืนยัน…" with link "กลับไปสมัครสมาชิก →".
- **Success:** live page goes to the dashboard (draft does not navigate).
- **Validation messages:** browser's required-field checks only.
- **Buttons / actions:** "เข้าสู่ระบบ" → sign in; "ลืมรหัสผ่าน?" → /forgot-password; "สร้างบัญชีใหม่" → /signup.
- **Modals / confirmations:** none.

**Look and feel**
- **Closest existing page:** /signup (same two-column layout).
- **Elements that don't exist yet:** none.
- **Screen priority:** both (illustration hidden below the `lg` breakpoint).
- **Images / illustrations:** letter scene (`/assets/letter-scene.png`, existing).

**Open questions**
- [ ] Which changes does the design team want? (none requested yet)
