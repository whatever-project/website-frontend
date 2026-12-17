<!-- Written by the `api-handoff` skill (Claude). Audience: backend devs. Explains the "why"; API-TODO.md has the "what". -->
---
page: signup
status: backend-todo
frontend_route: /signup
updated: 2026-12-13
---

# Backend context: Signup (+ e-mail verification)

## What the page does
A guest creates an account in three steps: read and accept the terms, fill username / e-mail / password (with a live "username available" line), then confirm the e-mail with a 6-digit code typed into a modal ("paper letter"). Nobody gets a session before the e-mail is verified. The same code dialog opens from the login dialog (landing page and signup page) when a correct password belongs to an unverified account.

## Screens and flows
1. Step 1: terms; the checkbox unlocks after scrolling to the end. Step 2: form; while typing, `GET username-available` (400 ms debounce, only for a name that passes client validation).
2. "สร้างบัญชี" → `POST signup` → code e-mailed → modal opens with the masked address, 5-minute validity, 60 s resend countdown, 5 attempts.
3. Code step: `verify-code`; wrong code shows the attempts left; 5 wrong → locked, "send a new code" available at once; expired → same. "Resend" → `resend-code`. "Wrong email? Change it" → `change-email`.
4. Correct code → "Email verified" → automatic redirect after 3 s (today `/dashboard`, a stand-in). "Later" closes the modal; the page keeps an amber notice and reopens it (`GET pending` for the real state after a refresh).
5. Login dialog with an unverified account: `login` answers `verification_required` → the same modal (login variant, "Verify and log in", "Use a different account").

## Who can call what
| Role | Can do |
|---|---|
| guest | signup, login, username-available |
| pending (cookie, no session) | verify-code, resend-code, change-email, pending |
| user / admin | nothing here |

Auth model: cookie session (`credentials: "include"`), plus a short-lived signed pending-verification cookie for the new endpoints.

## Frontend conventions the backend must match
- Errors: `{ "error": "<text>" }` (all endpoints sit under `/api/auth`, on the legacy list in `website-backend/src/app.ts`). The verification endpoints additionally return `code` (a `VerifyErrorCode`) and the pending fields (`attemptsLeft`, `resendInSeconds`, …) in the same body; the client keeps the whole body as `ApiError.data` and shows its own wording, never the server text.
- Times are given as seconds from now (`expiresInSeconds`, `resendInSeconds`); the UI only counts down.
- 204 is supported by the client.

## Business rules found in the design
Source: `CONTEXT.md` §5a / §5b (designer's spec).
- No session before verification; enforce "verified" server-side on every authenticated endpoint.
- Code: 6 digits, random, hashed, 5 minutes, single use, new code invalidates the old; max 5 wrong guesses; resend cooldown 60 s (server-side), but a dead code (locked or expired) may be replaced at once; rate limits per IP and e-mail; a failed send does not start the cooldown.
- Username: letters and digits only, 3-25, case-insensitive unique, reserved names unavailable.
- Pending e-mail re-registered: overwrite; verified e-mail re-registered: no leak, send a "you already have an account" e-mail.
- Delete accounts left unverified for more than 72 hours.

## Open questions for backend
- [ ] The six questions at the end of `API-TODO.md` (keep the link flow? username rule? 403 vs 200? redirect target? e-mail provider/subject?).
- [ ] Until the endpoints ship the frontend uses `src/api/services/auth.mock.ts` (code `123456`) **in development only**; a production build shows "check your email, open the link" instead (flag `NEXT_PUBLIC_MOCK_AUTH`). Tell the frontend when each endpoint is live.
- [ ] See `API-TODO.md` → "Requested backend changes" (S1 to S7). Most urgent: S1 (ship the code endpoints or keep the link flow), S2 (resubmit while pending is blocked by a 409) and S3 (duplicate accounts possible; the 409 leaks that an e-mail is registered).

## Where to look
| What | Path |
|---|---|
| Endpoint contract | `API-TODO.md` (this folder) |
| Original design request | `DESIGN-REQUEST.md` (this folder) |
| Frontend view / modals | `website-frontend/src/views/public/signup/`, `src/components/VerifyEmailModal/`, `src/components/LoginModal/` |
| Frontend services / types | `website-frontend/src/api/services/auth.service.ts`, `auth.mock.ts`, `src/api/types/auth.types.ts` |
| Existing backend module | `website-backend/src/modules/auth/`, `src/db/schema/auth/`, `src/db/schema/users/` |
