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
status: promoted
created: 2026-10-24
updated: 2026-12-18
round: 35
---

# Design request: ลืมรหัสผ่าน

## Basics
- **Purpose (one sentence):** Let a user who forgot their password ask for a reset link by email.
- **Who sees this page:** guest
- **Page type:** revision of an existing live page (live path: `/forgot-password`). This folder is the starting copy of the live page, prepared so the design team can modify it. No design changes requested yet.
- **Related existing page:** /login, /reset-password

## Request log (newest first)

### Round 35 · 2026-12-18 · Designer via Claude Code
- "update the previee panel to be max content when on page load, not like attached image" (the attachment: the Preview panel with a scroll bar and the State row cut off)

### Round 34 · 2026-12-18 · Dev via Claude Code
- "act as a system design analyst, analyse @src/views/public/forgot-password/ , and tell me what works, what could be improved and give suggestions" … "for backend change, put suggestions in the context file for backend to implement. For frontend, you can proceed with the change"
- Confirmed with the dev: copy the visible changes of the live page into this draft (error wording; the rest is developer-only).
- Copied from the live page (uncommitted live changes of 2026-12-18):
  - Two new error messages, in Thai and English: "too many requests, wait a few minutes" and "can't reach the server, check your connection".
  - Error messages are always in the page's language, never the server's own English text; a failed "send again" shows the "too many requests" message under the address card.

### Round 33 · 2026-12-15 · Dev via Claude Code
- "whatever word in the top left corner for every pages should navigate back to the landing page"
- "change back to home to Back to Welcome Page/กลับสู่หน้าต้อนรับ"
- Confirmed with the dev: both the "Whatever" name and the top-left back links, going to the landing page without the login popup; live pages only, copied into their drafts.
- Copied from the live page (uncommitted live changes):
  - The top-left back link reads "Back to Welcome Page" / "กลับสู่หน้าต้อนรับ" and goes to the landing page without the login popup.
  - The "Whatever" name at the top right is a link to the landing page (hidden on phones).

### Round 32 · 2026-12-13 · Dev via Claude Code
- "update draft/forgot-password folders for reset-password portion since its has its own folder now"
- Confirmed with the dev: the three reset-link cards (link expired, new password, password changed) are removed from this draft and their files deleted (the same cards are in `draft/reset-password`); the status stays `promoted`.

### Marked ready-for-dev by dev · 2026-12-13

### Round 31 · 2026-12-10 · Designer via Claude Code
- "modify the preview state panel to be the same as signup page where it's draggable and include device, language and stuff"

### Round 30 · 2026-12-10 · Designer via Claude Code
- "remove below message from the card: ⚠️ ลิงก์สำหรับรีเซ็ตรหัสผ่านนี้หมดอายุแล้ว / ✓ เปลี่ยนรหัสผ่านเรียบร้อยแล้ว"

### Round 29 · 2026-12-10 · Designer via Claude Code
- "link like กลับไปหน้าลืมรหัสผ่าน doesn't have the same styling as link in sign up page (verify-link)"

### Round 28 · 2026-12-10 · Designer via Claude Code
- "implement a new card for input new pw and confirm pw after clicking the resend link; the card should have email (not text field), new pw field and confirm pw field including ข้อกำหนดรหัสผ่าน same as signup page, and the button. Also implement เปลี่ยนรหัสผ่านสำเร็จ! card similar to ลิงก์หมดอายุแล้ว card."

### Round 27 · 2026-12-10 · Designer via Claude Code
- "dont center ✓ ส่งลิงก์ใหม่แล้ว โปรดใช้ลิงก์ล่าสุดเท่านั้น, align left and make sure it aligns with the address card, add margin if needed"

### Round 26 · 2026-12-10 · Designer via Claude Code
- "move ✓ ส่งลิงก์ใหม่แล้ว โปรดใช้ลิงก์ล่าสุดเท่านั้น to below the sending email card" (with a screenshot of the success view after a resend: the address card, then "ไม่ได้รับอีเมล? ส่งอีเมลอีกครั้งได้ใน 0:41", then the green note)
- "also implement new card with error message showing the link is expired, include the link to go back to ลืมรหัสผ่าน form"

### Round 25 · 2026-12-10 · Designer via Claude Code
- "change ระบุอีเมลที่ลงทะเบียนไว้ to ลืมรหัสผ่าน"

### Round 24 · 2026-12-10 · Designer via Claude Code
- "update กรุณากรอกอีเมลที่ลงทะเบียนไว้ ระบบจะส่งลิงก์สำหรับรีเซ็ตรหัสผ่านให้ / หากพบข้อมูลบัญชีที่ตรงกัน to กรุณากรอกอีเมลที่คุณใช้ลงทะเบียน เพื่อรับลิงก์สำหรับรีเซ็ตรหัสผ่าน"

### Round 23 · 2026-12-10 · Designer via Claude Code
- "also apply the same card styling to ส่งสำเร็จ and ส่งสำเร็จ ซ้ำได้แล้ว too"

### Round 22 · 2026-12-10 · Designer via Claude Code
- "remove page header and move description inside the card, keep the card in the center" (with a screenshot of the form view: the large heading "ลืมรหัสผ่าน" with its divider and the two-line description above the card titled "ระบุอีเมลที่ลงทะเบียนไว้")

### Round 21 · 2026-12-10 · Designer via Claude Code
- "update รีเซ็ตรหัสผ่าน to ลืมรหัสผ่าน then add subtitle 'ระบุอีเมลที่ลงทะเบียนไว้' similar to ลงทะเบียนนักเดินทาง in sign up page with the divider"

### Round 20 · 2026-12-10 · Designer via Claude Code
- "make หากพบข้อมูลบัญชีที่ตรงกัน a new line"

### Round 19 · 2026-12-10 · Designer via Claude Code
- "incrase column width so ตรวจสอบอีเมลของคุณ can show in one line"

### Round 18 · 2026-12-10 · Designer via Claude Code
- "revert heading to 60px, and apply the card from signup page to the form in forgot-pw"

### Round 17 · 2026-12-10 · Designer via Claude Code
- "change description to กรุณากรอกอีเมลที่ลงทะเบียนไว้ ระบบจะส่งลิงก์สำหรับรีเซ็ตรหัสผ่านให้ หากพบข้อมูลบัญชีที่ตรงกัน; also apply the change for reduing the gap, make column narrower, reduce heading" (the last three are Claude's suggestions for the form view: one group with a fixed gap of about 32-40px under the description instead of the large centred gap, a column of about 420-460px, a heading of about 44-48px / 40px on phones)

### Round 16 · 2026-12-10 · Designer via Claude Code
- "make ส่งลิงก์รีเซ็ต button the same styling as ส่งรหัสใหม่ button"

### Round 15 · 2026-12-10 · Designer via Claude Code
- "make กลับไปหน้าเข้าสู่ระบบ the same styling as ไม่ได้รับอีเมล? ส่งอีเมลอีกครั้ง"

### Round 14 · 2026-12-10 · Designer via Claude Code
- "keep the header the same position and previously"

### Round 13 · 2026-12-10 · Designer via Claude Code
- "move this portion lower to center of the screen currently it's too up to the top" (two screenshots: the lower part of the form view with the email field, the button and "กลับไปหน้าเข้าสู่ระบบ", and the success view with the address card, the resend line and "เปลี่ยนอีเมล")

### Round 12 · 2026-12-10 · Designer via Claude Code
- "change กรุณาตรวจสอบโฟลเดอร์ Spam หากไม่ได้รับอีเมล to 13px; also see attached image, to increase the width of the border; and change to text ไม่ได้รับอีเมล? ส่งอีเมลอีกครั้ง not a button; also remove the red check image" (the attached image is the address card of the success view: "ส่งลิงก์ไปยัง", the masked address and the expiry line inside a thin border)

### Round 11 · 2026-12-10 · Designer via Claude Code
- "revert header size, and make sure footer text always stick at the bottom of the page"

### Round 10 · 2026-12-10 · Designer via Claude Code
- "remove the red ? button and reduce header size and make sure the font family are similar to 'เปลี่ยนอีเมล' preview state in signup page" (with a screenshot of the current top of the page: the red "?" seal above the large heading "รีเซ็ตรหัสผ่าน")

### Round 9 · 2026-12-10 · Designer via Claude Code
- "remove the current page header, and make 'รีเซ็ตรหัสผ่าน' the main header, also remove the paper-card, only leave the content inside the card for all preview states" (with a screenshot of the current page header: the small line "— รีเซ็ตตราประทับของคุณ —", the large "ลืมรหัสผ่าน" and the divider under it)

### Round 8 · 2026-12-10 · Designer via Claude Code
- "also donot make it as a modal anymore, revert back to its own page and clicking on forgot password in login modal will link to forgot password page"
- Redesign brief for the email-sent / reset-confirmation view (pasted by the designer): keep the parchment background, fantasy aesthetic, typography, wax seal and colour palette; the problem is that text and actions are too tightly grouped. Four groups with 20-28px between groups and 8-12px inside: (1) header: wax seal and heading with more space between them, decorative divider kept; (2) email information: existing description, the masked email in its own subtle parchment-style card, made prominent, with the 30-minute expiry and a small clock icon under it; (3) resend: more space before it, "ไม่ได้รับอีเมล?" separated from the resend action, the action styled as a subtle fantasy-themed outline or parchment-coloured button, the spam / junk reminder under it in smaller muted text; (4) change email: at the bottom, a subtle decorative divider above it, a secondary text link rather than a button. No black or dark modern buttons; no functionality removed; no extra steps or UI; responsive on small screens.
- Answers: the paper-letter sheet goes too (back to the page's own parchment card); the description becomes the generic sentence and the address and expiry live in the info card.

### Round 7 · 2026-12-10 · Designer via Claude Code
- "add อีเมลผิด? เปลี่ยนอีเมล after กรุณาตรวจสอบโฟลเดอร์ Spam หากไม่ได้รับอีเมล then show back the text field" (in the success view; the wording "อีเมลผิด? เปลี่ยนอีเมล" as in the signup verify dialog).
- The landing login popup shares the dialog, so its host needed the same hook-up (landing round 42).

### Round 6 · 2026-12-10 · Designer via Claude Code
- "remove this part" (screenshot of the block "ส่งลิงก์ไปยัง / wa******@example.com / ลิงก์หมดอายุภายใน 30 นาที" in the success view).

### Round 5 · 2026-12-10 · Designer via Claude Code
- "change หากอีเมลนี้มีบัญชีผู้ใช้งานอยู่ ระบบจะส่งลิงก์รีเซ็ตรหัสผ่านไปให้คุณ to หากอีเมลนี้มีบัญชีผู้ใช้งานอยู่ ระบบจะส่งลิงก์สำหรับรีเซ็ตรหัสผ่านไปยัง **[email@example.com]** กรุณาตรวจสอบกล่องจดหมายของคุณ ลิงก์จะหมดอายุภายใน **30 นาที** (wrap if needed)" (the address and "30 นาที" in bold).

### Round 4 · 2026-12-10 · Designer via Claude Code
- "change 'ส่งสำเร็จ' preview state ui to be similar to 'ยืนยันอีเมลสำเร็จ' preview state from signup page; with the wax stamp ontop and follow the attached image ui" (two screenshots attached: a "check your email" card with the sent-to address, the expiry line, "ส่งอีเมลอีกครั้ง" and the spam hint; and the verify dialog's "ไม่ได้รับอีเมล? ส่งรหัสอีกครั้ง" lines).
- Texts given: heading "ตรวจสอบอีเมลของคุณ"; description "หากอีเมลนี้มีบัญชีผู้ใช้งานอยู่ ระบบจะส่งลิงก์รีเซ็ตรหัสผ่านไปให้คุณ" (was "หากมีบัญชีที่ใช้อีเมลนั้น ลิงก์รีเซ็ตรหัสผ่านได้ถูกส่งแล้ว ลิงก์หมดอายุภายใน 30 นาที"); then "ส่งลิงก์ไปยัง", the email, "ลิงก์หมดอายุภายใน 30 นาที"; "ไม่ได้รับอีเมล? ส่งอีเมลอีกครั้ง"; "กรุณาตรวจสอบโฟลเดอร์ Spam หากไม่ได้รับอีเมล" (wording as on the signup page).
- Answers: the email is shown masked like the reference image; the big button is removed; "ส่งอีเมลอีกครั้ง" behaves like the verify dialog's resend.

### Round 3 · 2026-12-10 · Designer via Claude Code
- "by clicking forgot-pw in login-ui modal from landing page, ForgotPasswordDialog should popup and 'กลับไปหน้าเข้าสู่ระบบ' should close the dialog and back to login-ui modal"
- Confirmed: the landing Preview panel also lists the forgot-password dialog states. (The landing changes are in the landing draft's round 40; here only the dialog's Esc handling changed.)

### Round 2 · 2026-12-10 · Designer via Claude Code
- "create a similar ui as 'ยืนยันอีเมลของคุณ' preview state for forgot-password; keep the same heading 'รีเซ็ตรหัสผ่าน', 'กรอกอีเมลของคุณและเราจะส่งลิงก์รีเซ็ตหากมีบัญชีอยู่', กลับไปยืนยันอีเมล portion to 'กลับไปหน้าเข้าสู่ระบบ'"
- Confirmed: paper dialog on a dimmed backdrop; all states (form, loading, error, success) in the same paper letter.
- Answer on the back link: "since login in landing is a modal, then just close the forgot-pw modal".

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
