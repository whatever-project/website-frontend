---
page: reset-password
status: promoted
route_group: public
target_route: /reset-password
draft_url: /draft/reset-password
round: 3
updated: 2026-12-18
# Sync point (DESIGN-RULES §9). Leave empty: written only by scripts/check-live-drift.mjs (--fingerprint, --accept) once the page is live.
live_paths: src/views/public/reset-password, src/app/[locale]/(public)/reset-password/page.tsx, src/messages/th/reset-password.json, src/messages/en/reset-password.json, src/components/Parchment, src/utils/maskEmail.ts
live_fingerprint: 86e79579334c
live_synced: 2026-12-18
---

# Reset password: dev context

## 1. What this page is
The page a reset link in the email opens. It has three views: "set a new password" (account email as text, new password with the signup requirement box, confirmation, button), "password changed" and "link expired". The cards were designed in the `forgot-password` draft (its rounds 26-30); this draft gives them their own page and Preview panel (Language + State). Nothing is sent. What was asked is in `DESIGN-REQUEST.md`.

## 2. Files in the draft
| File | Purpose |
|---|---|
| `page.tsx` | Page: the three views, the page CSS (`RESET_CSS`), a Preview state panel (draft only; round 3: also the error states) |
| `_components/ResetNewPasswordCard.tsx` | "Set a new password" card (round 3: optional red error banner above the form, driven by the Preview states) |
| `_components/ResetDoneCard.tsx` | "Password changed!" card |
| `_components/ResetExpiredCard.tsx` | "Link expired" card |
| `_mock/copy.ts` | Thai + English copy (incl. `errorGeneric`, `errorRateLimited`, `errorNetwork`) and the state list |
| `_utils/maskEmail.ts` | Display masking of the address ("wa******@example.com") |

## 2b. Changes since promotion (what the dev applies to the live page)
Promoted to live on 2026-12-13 (draft round 1); the live page matches this draft, nothing is pending. Draft-only, not in the live page: the Preview state panel. The verify / resend / change-email / username-check calls run on a temporary mock (`src/api/services/auth.mock.ts`) until the backend endpoints ship. Later design rounds list their differences here.

## 2d. Unused files (dev may delete)
- none

## 3. Reused (already in the repo)
| What | Path | Used for |
|---|---|---|
| `ParchShell`, `InkDivider`, `Flourish`, `PasswordInput` | `@/components/Parchment` | Frame, divider, password field |
| `getPasswordChecks` | `@/utils/validation` | The 3 password rules (same as signup) |
| `useDraftLang` | `@/components/DraftLang` | Language of the draft |
| `PreviewCollapsible`, `buttonClass` | `../landing/_components/draft-tools/*` | Preview panel (draft only) |

## 4. New elements (not in the repo before this draft)
| Element | Path | Why existing ones didn't fit | Promote to shared? |
|---|---|---|---|
| `ResetNewPasswordCard`, `ResetDoneCard`, `ResetExpiredCard` | `_components/*` | No such cards exist; copied from the forgot-password draft | no (only this page uses them) |
| `maskEmail` | `_utils/maskEmail.ts` | Also used by the forgot-password success card | yes (a shared util) |

New colours / fonts / spacing / animations / CSS:
- `RESET_CSS` in `page.tsx`: type and layout of the cards (IBM Plex Sans Thai, Magical Horison English button, Jim Thompson card titles). The same rules as the forgot-password draft's `FORGOT_CSS`; promote them once as a shared `.auth-*` block in `globals.css` (done for forgot-password and reset-password together).

## 5. Needs dev (couldn't be done inside the draft)
- Wire the new password to `authService.resetPassword({ token, newPassword })`; read `token` from the link. A missing token, or a rejected link (404 / 410, or a 400 with no `code` / `invalid_token`; live `isTokenRejected`), shows the "link expired" card. Any other failure shows the red banner by status, not `ApiError.message` (round 3, already done in live): 429 → `errorRateLimited`, no response → `errorNetwork`, else `errorGeneric`. Both password inputs stop at 128 characters (live only).
- The account's email on the card needs the API to return it for a valid token; until then leave the line out.
- Footer at the bottom and content centred: `ParchShell` gets a `fill` prop (flex column) instead of the draft's `.parch-bg:has(...)` rules.
- Remove the Preview state panel when promoting.

## 6. Page states
| State | Trigger | What the draft shows |
|---|---|---|
| Set a new password | default / Preview "ตั้งรหัสผ่านใหม่" | The form card; a valid submit shows "password changed" |
| Password changed | after a valid submit / Preview | The done card with a link to sign in |
| Link expired | Preview "ลิงก์หมดอายุ" | The expired card with a link back to forgot-password |
| Error | the change request failed (Preview "เกิดข้อผิดพลาด") | The form card with a red banner above the form: "Something went wrong. Please try again." |
| Error, too many requests | HTTP 429 (Preview "ส่งคำขอบ่อยเกินไป") | Same banner: "Too many requests. Please wait a few minutes and try again." |
| Error, no connection | the server cannot be reached (Preview "เชื่อมต่อไม่ได้") | Same banner: "Can't reach the server. Check your connection and try again." |

## 7. Mock data → API entities
| Mock field | Type | Likely API source | Notes |
|---|---|---|---|
| `email` | string | the reset token's account (guess) | shown masked; the API must return it for a valid token, or the page shows no address |
| `password` | string | request body `newPassword` | |

User actions that will need an endpoint:
| Action (UI) | Likely call | Notes |
|---|---|---|
| Change password | `authService.resetPassword` (exists) | 400 = bad / expired token |

## 8. Thai strings to move to i18n
- Expired: `expiredHeading`, `expiredBody`, `expiredBack`.
- New password: `newPwHeading`, `newPwBody`, `newPwEmail`, `newPassword`, `confirmPassword`, `passwordPlaceholder`, `passwordRequirements`, `passRules` (3), `passwordMismatch`, `newPwSubmit`, `newPwSubmitting`.
- Done: `doneHeading`, `doneBody`, `backToSignIn`.
- Errors (round 3; live keys `errorGeneric` existed, `errorRateLimited` and `errorNetwork` are new): `errorGeneric`, `errorRateLimited`, `errorNetwork`. Live also has `ruleMet` / `ruleNotMet` (screen-reader text for the rules list, not visible, not in the draft).

## 9. Assumptions and open questions
- **Assumed (designer to confirm):** the three views keep the forgot-password draft's wording; no auto-redirect after the change (a link instead).
- **Open:** whether the account's email is shown (needs the API).

## 10. Iteration log
| Round | Date | What changed | Why / who asked |
|---|---|---|---|
| 1 | 2026-12-13 | First version: the draft recreated with the three cards copied from `draft/forgot-password` (which keeps its own previews) | Dev request via Claude Code ("update draft folder to create reset-password folder") |
| — | 2026-12-13 | Marked ready-for-dev by dev (designer approval not recorded) | Dev via Claude Code |
| — | 2026-12-13 | Promoted to live | Dev via Claude Code |
| — | 2026-12-13 | Live change, no design impact: Back-to-login links now open the landing page with the login dialog (?login=1), as the draft already does; no design impact | Dev |
| 2 | 2026-12-15 | Live change copied to draft (uncommitted live changes of 2026-12-15): `page.tsx`: `ParchShell` `backHref` is now `BACK_HOME` (`/draft/landing`); the in-card "กลับไปหน้าเข้าสู่ระบบ" links keep `?open=1`. Back link and "Whatever" label come from the shared `ParchShell` | Dev via Claude Code |
| — | 2026-12-15 | Live change, no design impact: Back link 10.5px to 11px in the shared ParchShell; the draft uses the same component, so it already shows it | Dev |
| — | 2026-12-15 | Live change, no design impact: Header padding in the shared ParchShell now matches the landing header; the draft uses the same component, so it already shows it | Dev |
| 3 | 2026-12-18 | Live change copied to draft (uncommitted live changes of 2026-12-18): `_mock/copy.ts`: `errorGeneric`, `errorRateLimited`, `errorNetwork` (th, en), `ResetState` + Preview options `error`, `errorRate`, `errorNetwork`; `_components/ResetNewPasswordCard.tsx`: new `error` prop, red `role="alert"` banner above the form; `page.tsx`: those states show the form card with the banner. Not copied (developer-only): 128-character limit, expired card chosen by status / `code`, screen-reader rule text, aria attributes, noindex / no-referrer / page title, error mapping file. Backend suggestions are in `docs/handoffs/reset-password/API-TODO.md` (R1 to R8) | Dev via Claude Code |
