---
page: signup
status: in-dev
route_group: public
target_route: /signup
draft_url: /draft/signup
round: 46
updated: 2026-12-08
live_paths: src/views/public/signup, src/app/[locale]/(public)/signup/page.tsx, src/messages/th/signup.json, src/messages/en/signup.json
live_fingerprint: ca6f13a828b3
live_synced: 2026-12-08
---

# Signup: dev context

## 1. What this page is
Draft of the **already-live** `/signup` page (`src/views/public/signup/index.tsx`), which the design team is redesigning. Two steps on one route (terms → registration form); "create account" opens an email-verification modal (6-digit code) over the form instead of the live page's step-3 screen. Thai and English copy are hard-coded in `_mock/` (language toggle in the Preview panel); no API calls. See `DESIGN-REQUEST.md`; everything that differs from live is in §2b.

## 2. Files in the draft
| File | Purpose |
|---|---|
| `page.tsx` | Page (steps 1–2, the verification modal as step 3, login dialog), page-scoped CSS (`SIGNUP_FONT_CSS`), "Preview state (draft only)" panel |
| `_mock/copy.ts` | Copy, th (`COPY`, `TERMS`) and en (`COPY_EN`, `TERMS_EN`), `COPY_BY_LANG`, `TERMS_BY_LANG`, `ROMAN`, `SAMPLE_EMAIL` |
| `_mock/verify.ts` | Copy (th + en) and mock constants for the email-verification modal: `MOCK_CODE` (`123456`), `MAX_ATTEMPTS` (5), `RESEND_COOLDOWN_SECONDS` (60), `CODE_EXPIRY_MINUTES` (5), preview options |
| `_mock/usernames.ts` | Mock username-availability check (`checkUsernameAvailable`, 400 ms, taken: admin, test, user, whatever, wanderer) |
| `_utils/validateUsername.ts` | Draft-local username rule (letters and digits only), error codes `spaces`, `length`, `language`, `special` (`DraftUsernameError`) |
| `_components/verify/VerifyEmailModal.tsx` | The verification modal: shell (dialog, focus trap, Esc/X → exit confirmation) + views `code`, `change` (change email), `verified`; `variant` `signup` or `login` (also used by the landing login dialog) |
| `_components/verify/PaperLetter.tsx` | The real `/assets/paper.png` drawn as a stretchable 9-slice (CSS `border-image`) so the sheet grows with its content |
| `_components/verify/CodeInput.tsx` | The six single-digit boxes (paste, autofill, auto-submit, Thai/full-width digits) |
| `_components/DevicePreviewHost.tsx` | Draft-only: device preview frame host (Mobile S/M/L, Tablet, …) with its own step / verification-state / language rows |
| `_components/previewBridge.ts` | Draft-only: reads/writes the preview state in the URL (`step`, `error`, `loading`, `verify`, `lang`) for the device frame |
| `_components/DraggablePanel.tsx` | Draft-only: makes the Preview panel draggable and resizable (position and size remembered in localStorage) |

## 2b. Changes since promotion (what the dev applies to the live page)
The page is live and has never been promoted from this draft, so this is the **complete list of differences between this draft and `src/views/public/signup/index.tsx`** (rewritten in round 46 from the code; older rounds' items are merged here). Items new in round 46 are marked "(round 46)"; "(first documented round 46)" means the code changed earlier without a log entry. Everything not listed is the same as live.

**Whole page**
- Copy: the draft has th + en copy in `_mock/copy.ts` / `_mock/verify.ts`; map to `messages/{th,en}/signup.json` (§8). Step 2 label is "ลงทะเบียน" / "Register" (live "ข้อมูลบัญชี") (round 46). No sub-title line under the page title (live `pageSubStep1..3`) (first documented round 46).
- Fonts: body, labels, inputs and wizard text in IBM Plex Sans Thai (13px base, `.signup-scope`). All buttons use `.signup-btn` (round 3: login-dialog button style); Thai buttons Jim Thompson Roman with normal letter spacing; English buttons Magical Horison (`@font-face` already in `globals.css`, `public/fonts/magicalhorison.otf`), weight 500, 4px spacing, label scaled 0.8 (round 46). `lang` must be set on an ancestor.
- Step indicator: stays visible on every step (live hides it on step 3); a completed step shows ✓ and is a button back to that step, never forward (round 17); same 32px circles / 14px text on phones (round 43); plain line connector, no "✦" (round 44); 48px gap to the panel at every width (round 45); digits centred with `.signup-wizard-num` (`text-box: trim-both cap alphabetic`, fallback nudge) and English labels 12px (11px on phones) (round 46).
- Layout: illustration (`LetterStack`, `.signup-art`, 480px) only from 1280px (`xl`; live: `lg`); 1024–1279px single centred column `max-w-3xl`; from 1280px step 1 `40rem + 30rem` and step 2 `32rem + 30rem` columns, 52px gap (rounds 34–38).

**Step 1 (terms)**
- The agreement checkbox stays disabled (dimmed, not-allowed cursor) until the terms list has been scrolled to the end; until then a red hint "เลื่อนอ่านข้อกำหนดให้ถึงข้อสุดท้ายก่อน จึงจะกดยอมรับได้" shows above it (`scrollToAccept`; a list that fits without scrolling counts as read) (first documented round 46).
- Terms numbered "1." … "7." (live: Roman numerals); terms list capped at `min(34rem, 62vh)` (phones `min(22rem, 46vh)`) with its own scroll (first documented round 46).

**Step 2 (registration form)**
- Heading "ลงทะเบียนนักเดินทาง" / "Wayfarer Registration" (live "ทะเบียนนักเดินทาง") (round 46); no wax seal above it (first documented round 46).
- Username: the requirements box is replaced by a one-line hint under the field (round 39), "โปรดใช้เฉพาะตัวอักษรภาษาอังกฤษ (A-Z) และตัวเลข (0–9) เท่านั้น" / "… digits (0-9)." (round 46: "(0–9)" added); letters and digits only, `_ . -` are errors (round 40); the error "chars" is split in two (round 46): another language (Thai etc.) → `language` "ใช้ได้เฉพาะ A–Z และ 0–9 เท่านั้น", a symbol → `special` "ชื่อผู้ใช้ต้องไม่มีอักขระพิเศษ"; availability check (round 42, §5b).
- Username and email errors have no "✕" prefix (round 41).
- Outline "ย้อนกลับ" button left of "สร้างบัญชี" (40/60, stacked under 640px) returns to step 1 keeping the values (round 37); the "←" arrow is removed from its label (round 46).
- "มีบัญชีอยู่แล้ว? เข้าสู่ระบบ" opens the landing login dialog over the page instead of linking to `/login` (round 31; §5).

**Step 3 → verification modal** (replaces the live step-3 screen; back end in §5a)
- Paper-letter modal over the dimmed step-2 form (round 4/5): 6-digit code, validity and resend countdowns (round 18), wrong / locked / expired / incomplete messages (rounds 9, 14, 19, 30), resend with loading and failure states (round 18), change-email view (round 18), verified screen with automatic redirect and fallback link (rounds 20–23), exit confirmation in the same dialog on X / Esc (round 32), resume notice on step 2 after "Later" (round 18). Details per state in §6.
- Verified screen shows the image `/assets/email-verified.png` (a wax seal with a tick; new public asset) instead of the drawn wax seal (round 46).
- "อีเมลผิด? เปลี่ยนอีเมล": `changeBefore` "อีเมลผิด?" + link `changeLink` "เปลี่ยนอีเมล" / "Wrong email?" + "Change it"; the "←" is removed from "กลับไปยืนยันอีเมล" (`backToCode`) (round 46). The current-email lines in the change-email view are centred; the new-email input uses IBM Plex Sans Thai 15px like the form inputs (round 46).
- Exit confirmation body: the end of the sentence (`confirmBodyTail` "จนกว่าจะยืนยันอีเมล" / "until it is.") is its own span that drops onto its own line under 420px (`.verify-tail`) (round 46).
- Phones under 480px: everything in the modal one step smaller (type, gaps, code boxes) so the content keeps its margin from the paper edge; `PaperLetter` phone padding `calc(var(--u)*110)` sides / `calc(var(--u)*175)` top-bottom (round 46).
- Thai buttons in the modal use normal letter spacing (round 46).

## 2d. Unused files (dev may delete)
- No unused files.
- `COPY` keys no longer used: `verifyHeading`, `verifyBody`, `verifyLetterSent`, `alreadyVerified`, `resendLabel`, `resendButton`, `resendDone` (replaced by `_mock/verify.ts`), `usernameRequirements`, `usernameRules` (replaced by `usernameHint`, round 39); `ROMAN` (terms are numbered 1–7).

## 3. Reused (already in the repo)
| What | Path | Used for |
|---|---|---|
| `ParchShell`, `InkDivider`, `Flourish`, `PasswordInput` | `@/components/Parchment` | Page frame, dividers, password field |
| `LetterStack` | `@/components/LetterStack` | Right-hand illustration (steps 1–2, 1280px and up) |
| `useDraftLang`, `DraftLang` | `@/components/DraftLang` | Draft-wide th / en language (Preview panel "Language" row) |
| `EMAIL_RE`, `getPasswordChecks`, type `UsernameError` | `@/utils/validation` | Real validation rules (same as live); the draft's username rule is its own (below) |
| `validateUsername` (draft-local) | `_utils/validateUsername.ts` | NOT the shared one: the draft rule is letters and digits only and splits `chars` into `language` / `special` (the shared `validateUsername`, used by the live signup, also allows `_ . -`) |
| `routes`, `DRAFT_PREFIX` | `@/config/routes` | Link targets |
| `LoginModal` | `../landing/_components/login-ui/LoginModal` | Login dialog opened by "เข้าสู่ระบบ" (draft-to-draft import; see §5) |
| Draft tools (`DeviceButtons`, `PreviewCollapsible`, `buttonClass`, `previewRoute`, `DEV_PREVIEW_ENABLED`) | `../landing/_components/draft-tools/` | Draft-only Preview panel and device frame |
| `parch-sheet`, `parch-label`, `parch-input`, `parch-check`, `parch-btn`, `wax-seal` | `src/styles/globals.css` | Cards, fields, step circles |
| Magical Horison font (`@font-face`) | `src/styles/globals.css`, `public/fonts/magicalhorison.otf` | English button labels |
| `/assets/paper.png` | `public/assets/` | Verification modal paper |
| `/assets/email-verified.png` | `public/assets/` (added with the round-46 change, see §5) | Verified screen image |

## 4. New elements (not in the repo before this draft)
| Element | Path | Why existing ones didn't fit | Promote to shared? |
|---|---|---|---|
| Preview state panel | `page.tsx` (bottom), `_components/DraggablePanel.tsx`, `_components/DevicePreviewHost.tsx`, `_components/previewBridge.ts` | Draft-only tools to view each step/state/language and move the panel out of the way | no, delete on promotion |
| `.signup-btn` rules | `page.tsx` (`SIGNUP_FONT_CSS`) | Local copy of the button rules in `draft/landing/_components/login-ui/classic/*.module.css`; those modules are scoped to the whole login form (labels, inputs, body) so they cannot be applied here. `.parch-btn` still gives colour/border/hover/disabled | yes (a shared "login-style" button class) |
| `.signup-wizard-*` rules | `page.tsx` (`SIGNUP_FONT_CSS`) | Step indicator with ✓ back buttons and trimmed-digit centring (`text-box`) | maybe |
| `VerifyEmailModal` | `_components/verify/VerifyEmailModal.tsx` | `InkModal` has no `role="dialog"`/`aria-modal`, close button, Esc, focus trap, and closes on backdrop click; the designer wants the paper letter, not the card | yes (shared modal for signup + login + later account email change) |
| `PaperLetter` | `_components/verify/PaperLetter.tsx` | `paper.png` is a fixed 1372x808 sheet; the modal needs a paper that grows with its content. Solved with a 9-slice (`border-image`, `container-type: inline-size`, sizes in `cqw`), so the torn edges and stains keep their size and only the pale centre stretches | yes |
| `CodeInput` | `_components/verify/CodeInput.tsx` | No OTP input exists | yes |
| Username availability check (mock) | `_mock/usernames.ts`, `page.tsx` | No endpoint exists (§5b) | no (becomes `authService.checkUsername`) |

New colours / fonts / spacing / animations / CSS (anything beyond `docs/ai/COMPONENTS.md`):
- `SIGNUP_FONT_CSS` in `page.tsx` (scoped under `.signup-scope`): IBM Plex Sans Thai base, `.signup-btn` (Thai: Jim Thompson Roman, normal spacing; English: Magical Horison, 500, 4px, label scale 0.8), wizard, layout breakpoints (`.signup-wrap`, `.signup-art`), terms list height.
- `VERIFY_CSS` inside `VerifyEmailModal.tsx` (scoped under `.verify-modal`): IBM Plex Sans Thai 14px, code boxes, the login-dialog-style button (copy of `.signup-btn`), inline text links with invisible tap area, the phone (<480px) step-down and the <420px `.verify-tail` line break.
- `PaperLetter`: slice numbers measured from `paper.png` (alpha bounding box x 62-1433, y 296-1103; stain band about 120px): `border-image-slice: 416 186 516 182 fill`; phone padding `calc(var(--u)*110)` / `calc(var(--u)*175)`. Needs container query units (`cqw`), supported by all current browsers.

## 5. Needs dev (couldn't be done inside the draft)
- Live behaviour the draft leaves out: `authService.signup({ username, email, password })` → on success show `result.message` on step 3 (draft shows fixed `verifyBody`); on failure show `ApiError.message` or "Something went wrong. Please try again."
- Username error codes → message keys live in `src/views/public/signup/constants.ts` (`USERNAME_ERROR_KEYS`); the draft inlines the messages in `COPY.usernameErr`. Round 46: the draft's codes are `spaces`, `length`, `language` (non-Latin letters such as Thai) and `special` (symbols such as `! = - . <`), type `DraftUsernameError`; the shared `UsernameError` has a single `chars`. Add the split to the shared util and the messages (`usernameErrLanguage`, `usernameErrSpecial`) when promoting.
- **Public asset added by the design round (round 46):** `public/assets/email-verified.png` (1254x1254, wax seal with a tick, transparent margins) is used by the verified screen. It was committed outside the draft folder; keep it when promoting (or move it into the asset pipeline you use).
- **Fonts (round 46):** English buttons use Magical Horison (`@font-face` in `src/styles/globals.css`, `public/fonts/magicalhorison.otf`, added in the same commit as the landing changes); the unused Anupark / Charm faces and many unused font files were removed from `public/fonts/` in that commit. Check the licence of Magical Horison before going live.
- Username rule: the draft allows letters and digits only (`_utils/validateUsername.ts`, no `_ . -`). The shared `validateUsername` (`src/utils/validation.ts`, used by the live signup), the live `signup.json` message and the backend still allow `_ . -`: align them when promoting (and replace the draft file with the shared util). `draft/account/page.tsx` has its own copy that also still allows `_ . -`.
- Swap `next/link` for `Link` from `@/i18n/navigation`, copy for `useTranslations("signup")`.
- **Fix `ENVIRONMENT_FALLBACK` (next-intl: "There is no `timeZone` configured").** Raised from `ParchShell`'s `useTranslations('site')` (`src/components/Parchment/index.tsx`). Add a global default timezone (suggest `Asia/Bangkok`) in both places that create the intl context:
  1. `src/i18n/request.ts`: add `timeZone: "Asia/Bangkok"` to the object returned by `getRequestConfig` (live `[locale]` routes inherit it through `getMessages()` / the provider).
  2. `src/app/draft/layout.tsx`: add `timeZone="Asia/Bangkok"` to `NextIntlClientProvider` in `DraftIntl`. The draft layout has its own client-side provider, so it does not get the server config.
  Optionally share one `TIME_ZONE` constant between them. Docs: https://next-intl.dev/docs/configuration#time-zone. This is app-wide, not specific to this page, so it only needs doing once.
- Remove the Preview state switch.
- Wire `VerifyEmailModal` to the real endpoints (5a): replace the `MOCK_CODE` check in `submitCode`, the countdown start, `freshCode` (resend) and `submitNewEmail` (change email) with API calls; replace the local `email` state with the pending user's email from the server; the verified screen redirects to the live character selection route (3 s countdown, no button) only after the server confirmed verification and issued the session; a returning user who already has a character needs a different target (make it a prop of the modal).
- Remove the Preview state switch and the `_mock/verify.ts` mock constants and preview options.
- **Login dialog on this page (round 31):** "มีบัญชีอยู่แล้ว? เข้าสู่ระบบ" opens the landing draft's login dialog (`../landing/_components/login-ui/LoginModal`, props `closeOnSignup`, `showPreviewPanel={false}`) instead of linking to `/login`. For the live page: make that dialog a shared component and open it from here (or keep the link to `/login`); details in `draft/landing/CONTEXT.md` section 5 ("Make the login dialog a shared component"). Not done in the draft.

### 5b. Username availability check (database): back-end requirements (draft uses a mock)
The draft shows, under the username field, "Great! This username is available" (TH "สามารถใช้ชื่อผู้ใช้นี้ได้ เยี่ยมเลย!") or "This username is already taken" (TH "ชื่อผู้ใช้นี้มีคนใช้แล้ว") once the username passes client validation. The answer comes from `_mock/usernames.ts` (`checkUsernameAvailable`, fake 400 ms latency; mock taken names: `admin`, `test`, `user`, `whatever`, `wanderer`, compared case-insensitively). The real thing needs the database:
- **Endpoint (missing):** `GET /auth/username-available?username=<name>` (or `POST /auth/check-username`) returning `{ "available": boolean }`; add `authService.checkUsername(name)` and call it where the draft calls `checkUsernameAvailable`.
- **Server rules:** re-validate the username with the same rule as the draft (letters and digits only, 3 to 25 characters, no spaces; see the username rule note above); an invalid name is a 400, not "taken". Then look it up in the users table. Uniqueness must be case-insensitive (unique index on `lower(username)` or a `citext` column), so `Admin` and `admin` are the same name. Reserved names (`admin`, `support`, `moderator`, ...) are reported as not available.
- **The check is advisory, signup is the authority:** `POST signup` must enforce the same uniqueness atomically (unique constraint) and return a conflict (for example 409 `username_taken`) if two people pick the name at the same time; the UI maps that response to the "already taken" message on the username field and keeps the form values.
- **Abuse and privacy:** the endpoint tells anyone which usernames exist, so rate-limit it per IP (and per session), return nothing but `available` (no email, id or account details), and do not log the names as personal data.
- **Frontend behaviour to keep when wiring it:** only call after client validation passes (the draft does not call for an invalid name); 400 ms debounce after typing stops; ignore a response that is not for the current text (the draft stores `{ name, ok }` and compares); while a check is pending, or if it fails (network / 5xx), keep the normal hint and do not block submit; block "สร้างบัญชี" only when the answer is `taken`.
- **Copy to move to i18n:** `usernameHint`, `usernameAvailable`, `usernameTaken` (th + en, in `_mock/copy.ts`), plus the new conflict message if the signup response uses its own key.

### 5a. Email verification: back-end requirements (from the designer's spec; NOT built in the draft)
**Core rule:** a user cannot get a session until their email is verified. Verification is a 6-digit code typed into the modal; sign-up and log-in both lead to the same code step.

**Endpoints** (adjust to repo conventions): `POST /auth/signup`, `/auth/login`, `/auth/verify-email`, `/auth/resend-code`, `/auth/change-email`. Missing today: `src/api` has none of the last three (and the current signup sends a link, not a code).
| UI action | Call | Success | Errors the UI expects |
|---|---|---|---|
| Create account | `signup` | pending user (`email_verified_at = null`), code emailed, **no session**, pending-token cookie set; UI opens the code modal | validation errors as today |
| Log in, correct password, unverified | `login` | **no session**, fresh code emailed (respecting the cooldown), result `verification_required` + pending-token cookie; UI opens the code modal (login variant) | wrong credentials: the same generic error as any failed login |
| Submit code | `verify-email` | `email_verified_at` set, **session issued**, UI shows "Email verified" | `invalid_code` + `attemptsLeft`; `expired_code`; `too_many_attempts` (code dead, must resend) |
| Resend | `resend-code` | new code, old one invalid, attempts reset to 5. **When the current code is already dead (`too_many_attempts` or expired) the server must accept a resend immediately** (the UI enables "send a new code" at once); still rate-limited per IP/email with a lifetime cap per registration | `cooldown` + seconds left (only while the current code is still alive) |
| Change email | `change-email` | pending user's email updated, old code invalidated, attempts reset, new code sent, UI returns to the code step with the new address | invalid / unchanged email |

**Pending-verification token:** no session exists yet, so verify / resend / change-email identify the pending user by a short-lived **signed httpOnly SameSite cookie** issued at sign-up and at unverified login. Never accept a bare email or user id from the client for these actions.

**Codes:** cryptographically random; store only a hash; 5-minute expiry; single use; issuing a new code invalidates the previous one; constant-time compare. **Attempts:** max 5 wrong guesses per code, then the code is dead (user must resend); return `attemptsLeft`. **Resend:** 60-second cooldown, enforced server-side (the UI countdown is only a hint).

**Rate limits** by IP and by email on sign-up, login, verify, resend and change-email.

**Edge cases:** sign-up with an email that is already *pending* overwrites the pending record (new password, new code), no error. Sign-up with an email that is already *verified* shows the same "check your email" step and sends that address a "you already have an account" email instead of a code (don't leak that it exists). Login checks email + password FIRST; never reveal whether the email exists or is unverified before the password is correct. Enforce "verified" server-side on every authenticated endpoint, not just in the UI.

**Clean-up:** scheduled job deleting accounts that stay unverified for more than 72 hours.

**Email:** subject `<code> is your [TBD: app name] verification code`; the code in large type; "expires in 5 minutes"; "if you didn't sign up, ignore this email"; optionally a magic link that verifies in one tap. SPF/DKIM/DMARC assumed configured. Stack, auth approach and email provider were left as placeholders in the spec: dev to confirm.

**Needed by the round-18 UX (the draft cannot do these):**
- *Resume after refresh / closing the browser / "Later":* every pending-flow response (`signup`, unverified `login`, `verify-email` errors, `resend-code`, `change-email`) and a new `GET /auth/pending` return the same state: `{ maskedEmail, attemptsLeft, expiresInSeconds, resendInSeconds }`. The modal renders only from it and the page reopens the modal when a pending cookie exists. The draft keeps this in component state, which is lost on refresh.
- *Access control:* an unverified user never gets a session; any attempt to reach the app must route back into the modal (server-side check, UI is only a hint).
- *Other tab / device:* refetch `pending` on window focus (or poll) so a modal left open notices that the email was verified elsewhere.
- *Errors:* the server returns machine-readable codes (`invalid_code`, `expired_code`, `too_many_attempts`, `cooldown`, `delivery_failed`, `rate_limited`, `pending_expired`); the UI shows its own generic wording and never raw provider/server text. A failed send must not start the cooldown.
- *Browser Back:* integrate with the live route/state of the signup page (the draft does not push history entries).
- *Verified screen:* `×`/`Esc` navigate onward like Continue, only after the server confirmed verification.

**Tests to write:** sign-up creates no session; correct code creates a session; wrong code decrements attempts; the 6th attempt is rejected; expired code; resend cooldown; old code invalid after resend; change-email invalidates the old code; unverified login returns `verification_required` with no session; wrong password on an unverified account gives the generic error; already-verified email at sign-up doesn't leak.

**Mock rules in the draft** (all constants in `_mock/verify.ts`): `123456` is the only correct code, `MAX_ATTEMPTS` = 5, `RESEND_COOLDOWN_SECONDS` = 60, `CODE_EXPIRY_MINUTES` = 5. The "It expires in 5 minutes." text is built from the same constant, and the draft really expires the code after that time (the modal switches to the "expired" state; Resend and Change email issue a new code and restart the timer).

## 6. Page states
| State | Trigger | What the draft shows |
|---|---|---|
| Step 1, not read | page load, terms list not scrolled to the end | Terms list; the agreement checkbox is dimmed and disabled; red hint "เลื่อนอ่านข้อกำหนดให้ถึงข้อสุดท้ายก่อน จึงจะกดยอมรับได้"; "ถัดไป" disabled |
| Step 1, not agreed | terms list scrolled to the end (or fits without scrolling) | Hint gone, checkbox enabled; "ถัดไป" still disabled |
| Step 1, agreed | checkbox ticked | "ถัดไป" enabled |
| Step 2, empty | go to step 2 | Empty form, no messages |
| Wizard, step 1 | page load | Circle 1 current (number, dark), circle 2 upcoming; nothing clickable |
| Wizard, step 2 | Next | Circle 1 shows ✓ (completed) and is a button "กลับไปที่ขั้นตอน: ข้อกำหนด" (click = back to step 1); circle 2 current, not clickable (never forward) |
| Wizard, step 3 | Create account | Both circles show ✓; the indicator is inert behind the verification modal |
| Step 2, back | click "ย้อนกลับ" (outline button left of "สร้างบัญชี", bottom of the card) | Returns to step 1 (terms); going forward again shows the form with what was typed and the agreement still ticked |
| Step 2, invalid | typing / blur | Red border + red message under field (no "✕" prefix on the username and email messages); one-line rules hint under the username field (always visible); when a rule is broken the same line becomes the red error message (spaces / length / `language` "ใช้ได้เฉพาะ A–Z และ 0–9 เท่านั้น" for Thai or other scripts / `special` "ชื่อผู้ใช้ต้องไม่มีอักขระพิเศษ" for symbols); password checklist with ✓/✕ on focus or when invalid |
| Username available | valid username, not taken, 400 ms after typing stops (mock check) | The one-line helper under the field turns green: "สามารถใช้ชื่อผู้ใช้นี้ได้ เยี่ยมเลย!" / "Great! This username is available" |
| Username taken | valid username that exists (mock: `admin`, `test`, `user`, `whatever`, `wanderer`) | Helper turns red "ชื่อผู้ใช้นี้มีคนใช้แล้ว" / "This username is already taken", the input border is red, "สร้างบัญชี" does not submit |
| Username checking | right after typing, until the answer arrives | The normal grey hint stays (no spinner, no layout change); a check is only started for a name that passes validation |
| Loading | request in flight | Button "กำลังสร้างบัญชี…", disabled (preview toggle) |
| Error | API error | Red banner above the form (preview toggle) |
| Verify modal, code entry | valid submit | Paper-letter modal over the dimmed step 2: "We sent a 6-digit code to <email>. It expires in 5 minutes.", 6 boxes (first focused), "Verify email" button (always enabled except while verifying; the code is also submitted by itself on the 6th digit), resend countdown "Resend code in 1:00", spam hint, "อีเมลผิด? เปลี่ยนอีเมล" (link on "เปลี่ยนอีเมล"), X |
| Verify modal, incomplete code | "Verify email" / Enter with fewer than 6 digits | "✕ Please enter all 6 digits" (กรุณากรอกรหัสให้ครบ 6 หลัก) under the boxes, boxes red, focus on the first empty box; no attempt is consumed; the message clears on the next keystroke. The same button is the retry after a real request failure |
| Verify modal, verifying | 6th digit typed / Verify pressed | Boxes disabled, button "Verifying…" (about 0.6 s fake delay) |
| Verify modal, wrong code | any code except `123456` | All boxes red + `role="alert"` line directly under the boxes (nothing reserved: the paper grows by one line) "✕ That code isn't right. N attempts left." (same plain 13px line style as the green "✓ A new code was sent."); boxes cleared and refocused |
| Verify modal, locked | 5 wrong codes | "Too many wrong attempts. Please request a new code."; the line above the boxes says "This code can no longer be used" (no validity countdown, no resend countdown); boxes disabled; the primary button "Send a new code" is enabled immediately, even during the 60 s cooldown |
| Verify modal, expired | Preview "รหัสหมดอายุ", or 5 minutes after the code was issued (mock timer, restarted by resend / change email) | "This code has expired. Please request a new one to verify your email."; boxes disabled, the primary button is "Send a new code" (round 18) |
| Verify modal, resend ready | countdown reaches 0 | "Resend code" link (announced once to screen readers); resend clears boxes/errors, resets attempts, restarts the countdown, shows "A new code was sent." |
| Verify modal, change email | "Wrong email? Change it" | Current address (centred), "อีเมลใหม่" field (IBM Plex Sans Thai 15px; format + "must differ" errors), "ส่งรหัสยืนยันไปยังอีเมลใหม่", link "กลับไปยืนยันอีเมล" (no arrow); submit returns to code entry with the new address and a fresh state |
| Verify modal, verified | correct code `123456` | Wax-seal image (`/assets/email-verified.png`), "ยืนยันอีเมลสำเร็จ", "<email> ได้รับการยืนยันเป็นที่เรียบร้อย", then NO button: "กำลังนำคุณไปยังหน้าเลือกตัวละครใน 3 วินาที..." counting 3 → 2 → 1, then one automatic navigation (draft: `/draft/account`, a stand-in; live: the character selection page). No × on this screen; Esc goes there at once (same single guarded call). Only if navigation has not happened 4 s after the countdown ended, the fallback appears: the sentence "คุณสามารถไปยังหน้าเลือกตัวละครได้โดยตรง" and an underlined text link "ไปยังหน้าเลือกตัวละคร" in the same style as "เปลี่ยนอีเมล" (rounds 22-23). The Preview button "ยืนยันแล้ว" holds at "3 วินาที..." and never redirects, so the screen can be inspected; the Preview button "ยืนยันแล้ว (redirect ไม่ทำงาน)" (`redirectfail`) shows the fallback link state |
| Verify modal, exit confirmation | X / Esc (Preview "ยืนยันอีเมลภายหลัง?") | The same paper and backdrop: only the content changes (180 ms fade-in) to the heading "ยืนยันอีเมลภายหลัง?", the description (under 420px "จนกว่าจะยืนยันอีเมล" goes on its own line), the primary button "กลับไปยืนยันอีเมล" (not auto-focused: focus moves to the heading, which shows no outline) and the link-style "ไว้ภายหลัง". No × on this screen (the two buttons are the only choices); Esc toggles verification <-> confirmation (never closes directly); backdrop click does nothing. Going back keeps digits, attempts and timers and focuses the first empty box (or the email field / heading in the other views) |
| Verify modal, closed | "ไว้ภายหลัง" in the confirmation | Back to step 2 (form values kept) with an amber notice and "ใส่รหัสยืนยัน" that reopens the modal; no toast; backdrop click does nothing |
| Verify modal, resend failed | Preview "ส่งรหัสไม่สำเร็จ", then Resend | "✕ ไม่สามารถส่งรหัสได้ในขณะนี้ กรุณาลองอีกครั้ง"; timers unchanged; retry works |
| Phone (window under 480px), any modal state | modal open | Everything in the modal one step smaller, narrower paper padding, so the content stays clear of the stained edge |
| Language English | Preview "Language: English" (also in the device frame) | All copy from `COPY_EN` / `VERIFY_COPY_EN`; buttons in Magical Horison |
| Landing login popup, unverified | submit in the popup with an identifier containing "unverified", or Preview "ยังไม่ยืนยันอีเมล" | Same modal and the same layout as signup, with its own first sentence ("Your email isn't verified yet. We sent a new 6-digit code to <email>." then "It expires in 5 minutes."; the form's amber notice is behind it), button "Verify and log in", extra link "Use a different account" |

## 7. Mock data → API entities
| Mock field | Type | Likely API source | Notes |
|---|---|---|---|
| `username` | string 3–25, `[A-Za-z0-9]` | `authService.signup` | Draft rule in `_utils/validateUsername.ts` (live + backend still allow `_ . -`, §5) |
| `usernameAvailable` | boolean | missing: `GET /auth/username-available?username=` | Draft: `_mock/usernames.ts`; case-insensitive; see 5b |
| `email` | string | `authService.signup` | |
| `password` | string, 8+, digit, upper+lower | `authService.signup` | |
| `TERMS` | string[7] | fixed text | Currently in messages (`signup.terms.0..6`) |
| step-3 message | string | `signup()` response `message` | The modal now uses fixed copy; the code text does not come from the server |
| `code` | 6 digits | `verify-email` | Draft accepts only `123456` |
| `attemptsLeft` | number | `verify-email` error | Draft: starts at 5, decrements per wrong code |
| `secondsLeft` (resend) | number | `resend-code` error / response | Draft: fixed 60 s |
| pending `email` | string | pending-token cookie / server | Draft keeps it in modal state |

User actions that will need an endpoint:
| Action (UI) | Likely call | Notes |
|---|---|---|
| Check username (while typing) | missing: `GET /auth/username-available` | New, debounced; see 5b. `signup` must also return a conflict (409) if the name was taken meanwhile |
| Create account | `authService.signup` | Already exists, but sends a link today; must send a 6-digit code and open the modal (5a) |
| Verify code | missing: `POST /auth/verify-email` | New. See 5a |
| Resend code | missing: `POST /auth/resend-code` | New. See 5a |
| Change pending email | missing: `POST /auth/change-email` | New. See 5a |
| Log in with an unverified email | `authService.login` must return `verification_required` | Changes the current 403 / "verify" handling. See 5a |

## 8. Thai strings to move to i18n
**Round 46:** `stepAccountInfo` "ลงทะเบียน" / "Register", `formHeading` "ลงทะเบียนนักเดินทาง" / "Wayfarer Registration" (reworded); `usernameHint` now says "(0–9)"; `usernameErr.chars` replaced by `usernameErr.language` and `usernameErr.special`; new `scrollToAccept` (step 1, added earlier, first documented here); verify: `changeBefore` "อีเมลผิด?" + `changeLink` "เปลี่ยนอีเมล" (was one string), `confirmBodyTail` (split off `confirmBody`), "←" removed from `backToCode`. English copy for the whole page is in `COPY_EN` / `TERMS_EN` / `VERIFY_COPY_EN`.

**Round 20:** added `redirecting(n), redirectingSr, redirectFallback`; removed `continue`.

**Round 19 addition:** `codeInvalid`.

**Round 18 additions** (same file, th + en): `noEmail, validFor(time), resending, newCodeCta, sendFailed, confirmTitle, confirmBody, confirmStay, confirmLeave, resumeBefore, resumeAction`; reworded `resendIn, expired, newCodeSent, sendNewCode, backToCode`; `sentAfter` removed.

**New (round 4), all in `_mock/verify.ts` (`VERIFY_COPY` th, `VERIFY_COPY_EN`), none in `messages/` yet** (Thai wording is the draft author's, to be reviewed): `close, title, sentBefore, sentAfter, loginNoticeBefore, codeLabel, digitLabel(n), verify, verifyLogin, verifying, wrongCode(left), locked, expired, resendIn(time), resend, resendReady, newCodeSent, spamHint, changeBefore, changeLink, useDifferent, changeTitle, currentEmail, newEmail, newEmailPlaceholder, sendNewCode, backToCode, emailErrFormat, emailErrSame, verifiedTitle, verifiedBody, continue`. The functions (`digitLabel`, `wrongCode`, `resendIn`) become ICU messages with placeholders. The preview-option labels are draft-only.

Already in `messages/{th,en}/signup.json` (namespace `signup`): all of `pageTitle, pageSubStep1..3, stepTerms, stepAccountInfo, termsHeading, iAgree, iAgreeRequired, next, formHeading, username, email, emailPlaceholder, password, passwordPlaceholder, submit, submitting, alreadyHaveAccount, signIn, verifyHeading, verifyBody, verifyLetterSent, alreadyVerified, usernameRequirements, usernameRule1..3, passwordRequirements, passRule1..3, terms.0..6, usernameErrSpaces, usernameErrLength, usernameErrChars, emailErrFormat`. In the draft the rules are arrays (`usernameRules`, `passRules`) and username errors an object (`usernameErr`); map back to the numbered keys when promoting. Hard-coded English fallback "Something went wrong. Please try again." is not in messages.

## 9. Assumptions and open questions
- **Assumed (designer to confirm):**
  - Username rule: the hint "English letters (A-Z) and digits only", the error message and the draft validator now agree (letters and digits only, `_ . -` are errors). The live validator and the backend still allow `_ . -` (see section 5).
  - The paper is stretched vertically when the content is tall (about 1.1x on desktop, up to about 3x of the pale centre on a phone with the login notice); the stained edges stretch slightly with it. Looks fine in screenshots at 360 / 1280px; designer to confirm.
  - Signup stays a 2-step page (terms, account form with username); the spec's "sign up modal" is not modalised. The login variant lives in the landing page's login popup (the standalone `/draft/login` page is no longer used).
  - Closing (Esc / X) returns to step 2 on signup and to the login popup (with the unverified notice) on login; backdrop click does not close (to avoid losing the "check your email" message). Closing on signup keeps the pending account; re-submitting overwrites it (per the spec).
  - After a wrong code the boxes are cleared; the red state clears on the first new keystroke.
  - All new Thai and English copy (including "Check your spam folder" and the lock-out message) is the draft author's wording, not supplied by the designer, except where a round says the designer gave it.
  - The terms must be scrolled to the end before they can be accepted (a list that fits without scrolling counts as read).
  - Magical Horison may be used on the live site (licence to check).
  - The resend countdown starts at 60 s on open (also on login, where the real server decides).
- **Answered (round 20):** after verification the user is sent automatically to the character selection page (draft: the redirect goes to `/draft/account` as a stand-in, while the copy says "Character Selection" / "หน้าเลือกตัวละคร"). **Open:** the live target for users who already have a character (login variant).

## 10. Iteration log
| Round | Date | What changed | Why / who asked |
|---|---|---|---|
| 1 | 2026-10-24 | First version: replica of the live page with state switch | Make an editable draft for the design team |
| 2 | 2026-11-15 | Step 3 is now a popup + overlay over step 2; added resend email field + button | Designer request |
| 3 | 2026-11-15 | All buttons restyled to match the landing login dialog's button | Designer request |
| 4 | 2026-11-15 | Step 3 is now the email-verification modal (6-digit code, resend countdown, change-email, verified, login variant) on a code-drawn paper letter; replaces the round-2 popup and resend field. Back-end rules written up in 5a | Designer's verification spec (UI only; functionality for dev) |
| 5 | 2026-11-15 | Modal paper is the real `paper.png` again (9-slice), all content fits on it; tighter layout; `verify` preview URL param | Designer request |
| 6 | 2026-11-15 | Login variant moved from `/draft/login` (no longer used; reverted) to the landing page's login popup | Designer request |
| 7 | 2026-11-15 | Draft-only Preview panel is collapsible (shared `landing/_components/draft-tools/PreviewCollapse.tsx`); the verification-modal preview buttons show the selected state (red, `aria-pressed`) | Designer request |
| 8 | 2026-11-15 | Verification modal: the six code boxes now span the full content width (same as notice and button); paper 10% narrower (`max-w-[37.8rem]`); info notice and close X softened to blend with the paper | Designer request (screenshot) |
| 9 | 2026-11-15 | Error line under the code boxes restyled like the "✓ new code sent" line (plain 13px text with a ✕ prefix, no SVG icon) | Designer request |
| 10 | 2026-11-15 | Unverified-login variant uses the same intro text and layout as the signup variant (blue info notice removed) | Designer request |
| 11 | 2026-11-15 | Unverified-login variant gets its own wording back ("Your email isn't verified yet. We sent a new 6-digit code to <email>.") inside the signup-style layout | Designer request |
| 12 | 2026-11-15 | Code expiry changed from 10 to 5 minutes: new `CODE_EXPIRY_MINUTES` constant drives the "expires in N minutes" text and a mock expiry timer in `VerifyEmailModal.tsx`; back-end notes (5a) updated | Designer request |
| 13 | 2026-11-15 | Verification modal: seal check mark fixed at 24px on every page (the signup page's `.font-display` rule had shrunk it); more space above the resend row, less space between the resend/spam row and the "Change email / Use a different account" links | Designer request |
| 14 | 2026-11-15 | Wrong-code / too-many-attempts / expired message (and the "new code sent" line) now sit tight under the code boxes like the error under the email field in the change-email view: no reserved empty slot, the paper grows a little when a message appears; boxes-to-button gap is 20px when there is none | Designer request |
| 15 | 2026-11-15 | Device preview host (Mobile S/M/L, Tablet, Custom) has the verification-modal state row on step 3, like the desktop Preview panel: `previewBridge.ts` gets `verify` (`&verify=<id>`, written only on step 3), `DevicePreviewHost.tsx` the row, `page.tsx` handles it in the host event and keeps it when entering device mode | Designer request |
| 16 | 2026-11-15 | Step 2 has a "← ย้อนกลับ" (Back) text link just above the parchment card, outside it, left-aligned with the card, that returns to step 1 (typed values and the ticked agreement are kept); new copy key `back` (th + en) | Designer request |
| 17 | 2026-11-15 | Wizard circles: a completed step (the user is past it) shows a ✓ icon instead of its number and, if the modal is not open, is a button that goes back to that step (back only, never forward; values are kept); on step 3 both circles show ✓ and the indicator stays inert behind the modal; new copy key `goBackToStep` (th + en) for the button's accessible name | Designer request |
| 18 | 2026-11-17 | Verification modal UX: working X / Esc with an exit confirmation (stay / later), resume notice on step 2, separate code-validity and resend countdowns (deadline based), "send a new code" as the primary action when expired or locked, loading + failure states for resend and change email, clearer change-email wording, Thai-numeral and sentence paste handling in `CodeInput` | Designer request (UX spec) |
| 19 | 2026-11-17 | Out of attempts: the line above the boxes says the code can no longer be used, "send a new code" is enabled immediately (the resend cooldown only applies while a code is alive); Continue and X / Esc on the verified screen go to a draft page (changed to `/draft/account` in round 20) | Designer request (screenshot) |
| 20 | 2026-11-17 | Verified state: "ดำเนินการต่อ" button removed; Thai countdown "กำลังนำคุณไปยังหน้าเลือกตัวละครใน N วินาที..." (3 → 1) then one automatic redirect; the body shows the verified address in bold followed by "ได้รับการยืนยันเป็นที่เรียบร้อย" on the same line (wraps only when too long); less space above the countdown; stall fallback link; copy keys `redirecting, redirectingSr, redirectFallback` added, `continue` removed | Designer request |
| 21 | 2026-11-17 | Verified screen: the × is removed (the page redirects by itself; Esc still goes on); new Preview state "ยืนยันแล้ว (redirect ไม่ทำงาน)" shows the redirect-fallback link | Designer request |
| 22 | 2026-11-17 | Redirect-fallback state: sentence "คุณสามารถไปยังหน้าเลือกตัวละครได้โดยตรง" plus a primary button "ไปยังหน้าเลือกตัวละคร" instead of a text link; new key `redirectFallbackText`, `redirectFallback` is now the button label | Designer request |
| 23 | 2026-11-17 | Redirect-fallback action restyled as the underlined text link used by "อีเมลผิด? เปลี่ยนอีเมล" (was a primary button); the spam hint "กรุณาตรวจสอบโฟลเดอร์ Spam…" is always on its own line (resend-ready and send-failed states now match the code-entry state) | Designer request |
| 24 | 2026-11-17 | Verification links (`.verify-link`: resend, change email, use different account, back, later, redirect fallback) are plain inline hyperlinks: no 44px block or side padding, they follow the surrounding font, tap target kept with an invisible `::after`; the resend block is one centred stack with an even 12px rhythm in every state (so the spam hint has the same spacing everywhere; replaces the earlier `mt-2` tweak, which was reverted) | Designer request |
| 25 | 2026-11-17 | Only the control that is busy is dimmed: the "เปลี่ยนอีเมล" and "← กลับไปยืนยันอีเมล" links keep their colour during a resend / send (guarded in the click handler, `aria-disabled`, no native `disabled`) | Designer request |
| 26 | 2026-11-17 | Change-email view: the "← กลับไปยืนยันอีเมล" link has `mt-5` above it (the same 20px gap as in the code view) | Designer request |
| 27 | 2026-11-17 | Change-email view: the "อีเมลใหม่" label (`.verify-label`) has the same look as "อีเมลปัจจุบัน" (13px, normal weight and spacing, same colour) | Designer request |
| 28 | 2026-11-17 | Redirect-fallback link "ไปยังหน้าเลือกตัวละคร" uses the `.verify-small` font size and line height like the other verification links | Designer request |
| 29 | 2026-11-17 | Disabled primary buttons in the verification modal (grey "ยืนยันอีเมล", "ส่งรหัสใหม่" while sending, etc.) show the not-allowed cursor instead of the pointer | Designer request |
| 30 | 2026-11-17 | "ยืนยันอีเมล" is always clickable (it was grey almost always, because the code auto-submits on the 6th digit): clicking with fewer than 6 digits shows "กรุณากรอกรหัสให้ครบ 6 หลัก", reddens the boxes and focuses the first empty one (`CodeInput` got `focusIndex`); new copy key `codeIncomplete` | Designer request |
| 31 | 2026-11-17 | "มีบัญชีอยู่แล้ว? เข้าสู่ระบบ" (step 2) is a button that opens the landing page's login dialog over the signup page (sign-up links inside it close it; its own Preview panel is hidden). Turning that dialog into a shared component is only documented for the dev | Designer request |
| 32 | 2026-11-17 | Exit confirmation is no longer a second modal on top of the first: X / Esc switch the content of the one verification dialog to "ยืนยันอีเมลภายหลัง?" (same paper, same backdrop, 180 ms content fade-in, reduced-motion respected); Esc goes back (no × on the confirmation); verification state is kept; new Preview option `exit`; `confirmTitle` reworded; "ไว้ภายหลัง" uses the `.verify-small` size (13px) like the other links | Designer request |
| 33 | 2026-11-23 | Device preview presets changed (shared with the landing draft): Mobile S is now 360x800; new Tablet Landscape, Laptop and Desktop HD buttons; Custom limit 1920 | Designer request |
| 34 | 2026-11-23 | Step 1: the right illustration (`LetterStack`) is as wide as its grid column (+24px), at most 560px (`.signup-art` container-query rule in the `<style>` block of `page.tsx`), and the grid gap is `lg:gap-13` (52px) from 1024px and `min-[1400px]:gap-7` (28px) from 1400px (plus the image's 24px overhang), so the gap between the terms panel and the illustration is 52px at every width from 1024px up (Tablet Landscape, Laptop, Desktop HD) and it never overlaps the panel; still hidden below 1024px; the shared `LetterStack` is not changed | Designer request |
| 35 | 2026-11-23 | Step 1: the right illustration is hidden below 1280px (Tablet Landscape 1024 x 768 included; it was hidden below 1024px before). From 1024 to 1279px step 1 is a single column like the tablet: the terms sheet is capped at `max-w-3xl` (48rem, 768px) and centred, the two-column grid, its 52px gap and the illustration start at 1280px (`xl:`); 1280px and wider (Laptop, Desktop HD) are unchanged | Designer request |
| 36 | 2026-11-23 | Step 2 gets the same changes as step 1: the illustration is hidden below 1280px; from 1024 to 1279px the form is a single column, `max-w-3xl` (48rem, 768px) and centred (below 1024px it is still `max-w-md`); the two-column grid (28rem + 35rem) starts at 1280px (`xl:`) with a 28px grid gap, which plus the image's 24px overhang is the same 52px gap as step 1; this also removes the overflow the fixed columns had at 1024px | Designer request |
| 37 | 2026-11-23 | Step 2: the "← ย้อนกลับ" text link above the card is replaced by an outline Back button on the left of the submit button (40% / 60% from 640px; stacked under 640px with the submit on top; both disabled in the "creating account" state); same behaviour (returns to step 1, typed values and the ticked agreement kept); supersedes row 16 for the position; new `.signup-btn-back` rules in the `<style>` block of `page.tsx` | Designer request |
| 38 | 2026-11-23 | Step 1 and step 2, window 1280px and up (where the illustration shows): the illustration is smaller, 480px wide (was 560px; it now fills its 30rem grid column, `.signup-art` rule, no `-mr-6` overhang) and step 2 gets the same `.signup-art` class; both panels are 64px wider: step 1 up to 40rem = 640px (`xl:grid-cols-[minmax(0,40rem)_minmax(0,30rem)]`, was 36rem at 1400px and up and 1.35fr below), step 2 32rem = 512px (was 28rem); the gap panel to illustration stays 52px (`xl:gap-13`); the 1400px special case is gone, so the step 1 panel no longer changes width at 1400px; supersedes the column sizes and image width in rows 34 to 36; below 1280px nothing changes | Designer request |
| 39 | 2026-11-23 | Step 2: the username requirements box ("ข้อกำหนดชื่อผู้ใช้") is replaced by a one-line hint under the field, always visible (muted, `COPY.usernameHint`: "โปรดใช้เฉพาะตัวอักษรภาษาอังกฤษ (A-Z) และตัวเลขเท่านั้น" / "Please use only English letters (A-Z) and digits."; the hint no longer mentions length or spaces, those come up as the red error message); when `validateUsername` fails, the same line turns into the red error message (no "✕" prefix since row 41) (`usernameErr`, shown after typing) and the input keeps its red border; no focus state any more; the old keys `usernameRequirements` / `usernameRules` stay in the copy (they exist in `messages/*/signup.json`) but the draft no longer uses them; new key `usernameHint` | Designer request |
| 40 | 2026-11-23 | Step 2: username rule tightened to letters and digits only (no special characters: `_ . -` are now errors, shown with the existing `chars` message "ใช้ได้เฉพาะ A–Z และ 0–9 เท่านั้น"); draft-local validator `_utils/validateUsername.ts` (the shared `@/utils/validation` is unchanged, so the live signup still accepts `_ . -`); EN `chars` message changed to "Only A–Z and 0–9 are allowed" because the old one listed `_ . -` | Designer request |
| 41 | 2026-11-23 | Step 2: the red "✕" prefix is removed from the username and email error messages (the text stays red, the input keeps its red border); the password rules keep their ✓/✕ icons | Designer request |
| 42 | 2026-11-23 | Step 2: username availability. After the username passes validation (and 400 ms after typing stops) the helper under the field says "Great! This username is available" / "สามารถใช้ชื่อผู้ใช้นี้ได้ เยี่ยมเลย!" (green) or "This username is already taken" / "ชื่อผู้ใช้นี้มีคนใช้แล้ว" (red, red border, submit blocked). Mock in `_mock/usernames.ts` (taken: admin, test, user, whatever, wanderer); new copy keys `usernameAvailable`, `usernameTaken`; the database check is written up in section 5b | Designer request |
| 43 | 2026-11-23 | Wizard step indicator on phones (window under 640px: Mobile S / M / L) now has the same sizes as the other viewports: 32px circles, 14px numbers and labels, 14px gap between circle and label, connector offset 16px; the compact phone overrides in the `<style>` block of `page.tsx` were removed (the -0.25rem top margin and the connector width, 64px under 640px, are unchanged) | Designer request |
| 44 | 2026-11-23 | Wizard connector: the "✦" star between the two circles (it showed under 1024px: Mobile S / M / L and Tablet) is removed; the connector is one plain line at every width (colour, widths and position unchanged; 1024px and wider looked like this already) | Designer request |
| 45 | 2026-11-23 | Gap between the wizard stepper and the panel is the same at every viewport, 48px as on desktop (`py-12` top padding of `.signup-wrap`): it was 32px on tablet (640 to 1023px, `padding: 2rem`) and 28px on phones (under 640px, `padding: 1.75rem 1rem 1.5rem`); both media queries in the `<style>` block of `page.tsx` now use a 3rem top padding (side and bottom padding unchanged); applies to step 1 and step 2 | Designer request |
| 46 | 2026-12-08 | Catch-up of changes made without a docs round (reconstructed from the code and commits 71da28f 2026-11-24, 866fa88 2026-11-25; also the earlier step-1 scroll-to-accept gate and the th/en language toggle, never logged). Step 2 heading "ลงทะเบียนนักเดินทาง" / "Wayfarer Registration", step label "ลงทะเบียน" / "Register"; username error split into `language` / `special` (`DraftUsernameError`), hint says "(0–9)"; English buttons in Magical Horison, Thai buttons and labels normal letter spacing; wizard digits centred (`.signup-wizard-num`, `text-box`), English wizard labels 12px; "←" removed from Back and `backToCode`. Verification modal: verified screen uses `/assets/email-verified.png`; `changeBefore` + `changeLink`; `confirmBodyTail` on its own line under 420px; everything a step smaller under 480px (PaperLetter padding 110/175); centred current-email lines; new-email input IBM Plex Sans Thai 15px. Preview panel draggable/resizable (`_components/DraggablePanel.tsx`), Language row in the panel and the device host (`lang` URL param). Docs: §2b rewritten as the full list of differences from the live page; §2, §3, §4, §6–§9 brought up to date; log sorted by round | Changes committed without a docs round (request not recorded); docs catch-up requested via Claude Code |
| — | 2026-12-08 | Baseline against the real page (not a promotion): `live_paths` / `live_fingerprint` / `live_synced` recorded. The real page has had no changes since this draft was copied on 2026-10-24 except e3f1939 (2026-11-07, site name "Arcane Vale" → "Whatever"), which the draft already has | Dev via Claude Code |
| — | 2026-12-13 | Marked ready-for-dev by dev (designer approval not recorded) | Dev via Claude Code |
