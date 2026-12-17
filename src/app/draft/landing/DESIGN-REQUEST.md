<!--
Request log: what the designer ASKED, in their words, one entry per round. It does not describe the page as it is now
(that is SUMMARY.th.md for designers and CONTEXT.md for devs), so don't copy page details here.
Written by /design-request (round 1: the interview answers) and /design-handoff (every later round: one short entry).
Rules: newest entry on top; never edit or delete an older entry; don't add anything the requester didn't say.
-->
---
page: landing
route_group: public
route_path: /
status: promoted
created: 2026-10-24
updated: 2026-12-18
round: 51
---

# Design request: หน้าแรก (Landing)

## Basics
- **Purpose (one sentence):** Welcome visitors to Arcane Vale with a full-screen village scene and entry points to log in or sign up.
- **Who sees this page:** guest
- **Page type:** revision of an existing live page (live path: `/`). This draft is the working copy; the live page changes only when a developer applies the design.
- **Related existing page:** /login, /signup

## Request log (newest first)

### Round 51 · 2026-12-18 · Dev via Claude Code
- "season pills should be shown for other devices too" (understood as: the Season buttons also appear in the device preview toolbar, where a mobile / tablet / laptop size is shown)

### Round 50 · 2026-12-18 · Dev via Claude Code
- "it should be max content when on page load, not like attached image" (screenshot: the Preview panel opened small, with a scrollbar and the Device / Season rows cut off)

### Round 49 · 2026-12-18 · Dev via Claude Code
- "don't make the preview panel expandable by default" (understood as: the panel starts collapsed)

### Round 48 · 2026-12-18 · Dev via Claude Code
- "change the device panel in landing to be the same as the preview panel for login"

### Round 47 · 2026-12-18 · Dev via Claude Code
- "help me add the mock data for backgroung image changing for each season in the preview panel in the draft page"
- Confirmed with the dev: the season buttons go in the Device pill at the top of the landing page only (not the login Preview panel), each showing its months and image file. "make sure this new update won't be applied to live page as it's only preview state in draft page".

### Round 46 · 2026-12-15 · Dev via Claude Code
- "whatever word in the top left corner for every pages should navigate back to the landing page"
- "change back to home to Back to Welcome Page/กลับสู่หน้าต้อนรับ"
- Confirmed with the dev: both the "Whatever" name and the top-left back links, going to the landing page without the login popup; live pages only, copied into their drafts.
- Copied from the live page (uncommitted live changes):
  - The site name at the top left is a link to the landing page.
  - In daytime, when the stars are invisible, they are no longer drawn at all.

### Round 45 · 2026-12-14 · Dev via Claude Code
- Copied from the live page (uncommitted live changes of 2026-12-14, from a system-design review of the landing page):
  - The backdrop follows the season in the site time zone (spring / summer / autumn / winter pictures, WebP); `?season=<season>` previews one.
  - The sky (grade, stars, glows) and the time slider fade in once the visitor's clock is known, instead of first showing the server's hour.
  - `?t=<hour>` really forces the hour now (it used to be overwritten by the live clock).
  - Full-screen height follows the visible screen on phones (`h-dvh`), so the slider is not under the browser bars.
  - With "reduce motion" on, the mist, stars, glows and the rise-in of the title stand still.
  - Backdrop is decorative (`alt=""`); the Real Time button reports on/off and the slider reads its time to screen readers.
- Dev's answers: backdrop by "both season and time of the day, but currently there's only one version of time (day and the rest were just tinting down). Season would be set by the website timezone"; the night glows (placed for the old village picture): "Keep for now".

### Marked ready-for-dev by dev · 2026-12-13

### Round 44 · 2026-12-10 · Designer via Claude Code
- "modify the preview state panel to be the same as signup page where it's draggable and include device, language and stuff" (asked on the forgot-password draft; the landing page itself is unchanged)

### Round 43 · 2026-12-10 · Designer via Claude Code
- "also donot make it as a modal anymore, revert back to its own page and clicking on forgot password in login modal will link to forgot password page" (said together with a redesign brief for the forgot-password success view; that part is in the forgot-password draft's round 8).
- Effect here: the forgot-password dialog inside the login popup (rounds 40-42) is undone; the login popup's "ลืมรหัสผ่าน?" link goes to the page `/draft/forgot-password`.

### Round 42 · 2026-12-10 · Designer via Claude Code
- "add อีเมลผิด? เปลี่ยนอีเมล after กรุณาตรวจสอบโฟลเดอร์ Spam หากไม่ได้รับอีเมล then show back the text field" (asked for the forgot-password dialog's success view; the login popup on landing opens that dialog, so it got the same behaviour).

### Round 41 · 2026-12-10 · Designer via Claude Code
- "change 'ส่งสำเร็จ' preview state ui to be similar to 'ยืนยันอีเมลสำเร็จ' preview state from signup page; with the wax stamp ontop and follow the attached image ui" (asked for the forgot-password dialog; no landing file was changed, but the landing Preview panel and device host list that dialog's states, so they now show one more state, and the success view inside the login popup looks different).

### Round 40 · 2026-12-10 · Designer via Claude Code
- "by clicking forgot-pw in login-ui modal from landing page, ForgotPasswordDialog should popup and 'กลับไปหน้าเข้าสู่ระบบ' should close the dialog and back to login-ui modal"
- Confirmed: also add the forgot-password dialog states (ปกติ / กำลังส่ง / เกิดข้อผิดพลาด / ส่งสำเร็จ) to the landing Preview panel and the device-preview host.

### Round 39 · 2026-12-10 · Dev via Claude Code
- "remove for reset-passwprd and its files" (the `/draft/reset-password` draft was deleted; the landing draft's device-preview tool only mentioned it in a comment).

### Round 38 · 2026-12-10 · Dev via Claude Code
- "remove draft/verify-email and its related files" (the `/draft/verify-email` draft was deleted; the landing draft's device-preview tool only mentioned it in a comment).

### Round 37 · 2026-12-10 · Dev via Claude Code
- "remove /draft/login folder and its related files" (the standalone login draft was deleted; the landing draft's device-preview tool still listed `/draft/login`, so that entry was removed).

### Round 36 · 2026-12-08 · reconstructed from the code
(these changes were made on 2026-11-25 and 2026-11-27 without a docs round; the request text is not available)
- Login dialog: heading in Jim Thompson Roman; English button in Magical Horison; labels and inputs in IBM Plex Sans Thai with normal letter spacing and no capitals forced; Thai button with normal letter spacing.
- Login dialog copy: Thai button "เข้าสู่ระบบ" (was "ยืนยัน"), "กำลังเข้าสู่ระบบ" while sending; English "Username or Email", "LOGGING IN".
- The quill also casts a shadow on the background where it sticks out past the paper.
- Preview panel can be dragged and resized; the device preview lists the verification-dialog states while that dialog is open.

### Rounds 13–35 · 2026-11-06 – 2026-11-23 · not recorded here at the time
- The requests were recorded only in `CONTEXT.md` §10 at the time (one row per round; the 2026-11-06 rows are numbered 13a–17a there). Main requests: code reorganised and typography/layout files per login UI (13a–19, 22); device preview (20, 34); mobile and tablet fit of the scroll (21, 32); per-language fonts on the landing page and smaller welcome line (23–26); English real-time label "Real Time 08:07 PM" (27); wider, taller paper, quill on the sign-up line (28); message inside the form and paper that grows with it, flat card like the scroll (29–31); preloading (33); email-verification dialog for an unverified login (13); collapsible Preview panel (14); sign-up links to the signup draft, dialog reusable by the signup page, no "back to sign up" link in the notice (15–17); new autumn backdrop with a crop per screen size (35).

### Round 12 · 2026-11-04 · Designer via Kimi
- The real-time button shows a pointer (hand) cursor on hover.

### Round 11 · 2026-11-04 · Designer via Kimi
- Bigger click/tap area for the time slider (about 26 px tall instead of 2 px). Nothing moves or changes size visually.

### Round 10 · 2026-11-04 · Designer via Kimi
- Make the moon icon blend into the night background: duller colour, partly transparent, much softer glow (the designer set its size to 13 px).

### Round 9 · 2026-11-04 · Designer via Kimi
- Make the moon icon on the slider smaller (16 px to 12 px); the sun icon stays the same size.

### Round 8 · 2026-11-04 · Designer via Kimi
- The circle on the time slider becomes an icon that follows the slider: sun (`MdSunny`) from 06:00 to 18:00, moon with stars (`BsMoonStarsFill`) from 18:01 to 05:59. (The toggle label above the slider is currently text only; the designer removed its icons.)

### Round 7 · 2026-11-04 · Designer via Kimi
- Make the circle (thumb) on the bottom time slider smaller (14 px to 8 px).

### Round 6 · 2026-11-04 · Designer via Kimi
- The label on the bottom real-time toggle shows the actual current time from the device clock (HH:MM, 24 h, updating) instead of the fixed "05:33 น."

### Round 5 · 2026-11-04 · Designer via Kimi
- Real-time toggle at the bottom: show a sun icon instead of the ✦/✧/○ text symbols. Filled sun (`FaSun`) when real time is on, outline sun (`FaRegSun`) when it is off.

### Round 4 · 2026-11-04 · Designer via Kimi
- Remove the cross (X) close button from the login scroll.
- Closing now works by tapping anywhere outside the form (the dim area or the paper around the form) or pressing Esc; each rolls the sheet up first. Confirmed by the designer.

### Round 3 · 2026-11-04 · Designer via Kimi
- Replace the login popup with the demo's 3D parchment scroll, including all of its animation: the scroll unrolls from a tight roll, settles with a small wobble, then the form appears on the sheet; closing rolls the sheet back up.
- The full existing login form (heading, both fields, remember-me, forgot-password, button, signup link, error banners) sits on the unrolled sheet. Confirmed by the designer.
- Close with the X, the backdrop, or Esc; each plays the roll-up first (carried over from round 2; the X was removed in round 4).
- Prerequisite confirmed by the designer: they installed `three` and `@types/three`.
- Attachments: the Kimi demo project "Fantasy Parchment Scroll Demo" (a 3D parchment scroll that rolls open and closed; Three.js + one GLB model). HTML source: the demo's `scroll_login_animation_v01.html`, copied to `_assets/source/` for reference only. The demo's GLB model is copied to `_assets/scroll/`.

### Round 2 · 2026-11-02 · Designer via Kimi
- Make the landing-page "เข้าสู่ระบบ" button open the login UI as a popup over the village instead of navigating away.
- Make the popup look like the supplied login screenshot and open with an effect like a roll of parchment unfolding from top to bottom.
- Confirmed defaults: close with an X, the backdrop, or Escape; keep existing form states and links; leave the rest of landing unchanged.
- Attachments: screenshot of the desired login card, showing a single parchment sheet titled "ยินดีต้อนรับกลับ", username/email and password fields, remember-me and forgot-password controls, a dark login button, and a signup link. HTML source: none. (The draft now uses the backdrop `/assets/landing-autumn.png`; the live page still uses `/assets/village.jpg`.)

### Round 1 · 2026-10-24 · initial request
- Create an editable draft of the live page for the design team

**Attachments**
none. HTML source: none. (The village background `/assets/village.jpg` already exists in the repo and is referenced, not copied.)

**Content, top to bottom**
| # | Section | What it shows | What the user can do | Text source |
|---|---|---|---|---|
| 1 | Background | Full-screen village picture, drifting mist, colour grade that changes with time of day, twinkling stars at night, flickering window glows at night | none | existing |
| 2 | Top bar | "ARCANE VALE" label (left), language switcher (right; hidden in drafts) | Switch language (live only) | copied from live page |
| 3 | Centre | "ยินดีต้อนรับ", big title "นักเดินทาง", subtitle "ดินแดนแห่งเวทมนตร์รอคอยการมาถึงของคุณ", two buttons "เข้าสู่ระบบ" and "สมัครสมาชิก" | Go to /login or /signup | copied from live page |
| 4 | Bottom time slider | 00:00 – 24:00 slider, "● เวลาจริง" toggle | Drag to preview any time of day; toggle real time | copied from live page |

**Data on the page**
| Data item | Example value | Comes from | Changes? |
|---|---|---|---|
| Hour of day | 21.5 | device clock, slider, or URL `?t=` | yes |
| Time-of-day look (grade, wash, stars, window glow) | n/a | `getTimeState` in `@/utils/timeOfDay` | yes |

**States and behaviour**
- **Empty state:** n/a.
- **Loading:** n/a (stars appear after the page mounts).
- **Error:** n/a.
- **Success:** n/a.
- **Validation messages:** n/a.
- **Buttons / actions:** "เข้าสู่ระบบ" → /login; "สมัครสมาชิก" → /signup; "เวลาจริง" toggles following the device clock (updates every 30 s); dragging the slider turns real time off.
- **Modals / confirmations:** none.
- **Time preview:** open `/draft/landing?t=21` (any hour 0–24) to force a time.

**Look and feel**
- **Closest existing page:** none (only full-screen page without the parchment frame).
- **Elements that don't exist yet:** none.
- **Screen priority:** both.
- **Images / illustrations:** village photo (`/assets/village.jpg`, existing).

**Open questions**
- [ ] Which changes does the design team want? (none requested yet)
