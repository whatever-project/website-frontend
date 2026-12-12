<!--
Request log: what the designer ASKED, in their words, one entry per round. It does not describe the page as it is now
(that is SUMMARY.th.md for designers and CONTEXT.md for devs), so don't copy page details here.
Written by /design-request (round 1: the checklist the designer confirmed) and /design-handoff (every later round: one short entry).
Rules: newest entry on top; never edit or delete an older entry; don't add anything the requester didn't say.
-->
---
page: reset-password
route_group: public
route_path: /reset-password
status: promoted
created: 2026-12-13
updated: 2026-12-13
round: 1
---

# Design request: รีเซ็ตรหัสผ่าน

## Basics
- **Purpose (one sentence):** Let a user who opened the reset link from the email set a new password (or see that the link has expired).
- **Who sees this page:** guest
- **Page type:** revision of an existing live page (live path: `/reset-password`). The deleted `/draft/reset-password` is recreated; its three views were designed in the forgot-password draft (rounds 26-30).
- **Related existing page:** /forgot-password, /login

## Request log (newest first)

### Marked ready-for-dev by dev · 2026-12-13

### Round 1 · 2026-12-13 · Dev via Claude Code
- "update draft folder to create reset-password folder" (said while promoting the forgot-password draft: its "link expired", "set a new password" and "password changed" cards are what the live reset-password page should show, so they get their own draft page again)
- Scope: languages both · also on: `/draft/forgot-password` (still previews the same three cards)
