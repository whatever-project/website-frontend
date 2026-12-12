<!-- Written by the `api-handoff` skill (Claude). Audience: backend devs. -->
---
page: landing
status: backend-todo
frontend_route: /
updated: 2026-12-13
---

# Backend context: Landing

## What the page does
The public front page: a full-screen autumn backdrop with the title, a time-of-day slider (or the visitor's real time) and two buttons. "Log in" opens the login dialog (a parchment that unrolls in 3D, with a quill); "Sign up" goes to `/signup`. The page shows no account data.

## Screens and flows
1. Visitor presses "Log in" → dialog → `POST /api/auth/login` → success: `/dashboard`.
2. Correct password but unverified e-mail → the 6-digit code dialog (see `../signup/`) → verified: session issued → `/dashboard`.
3. "Forgot password?" in the dialog → `/forgot-password`; "Sign up" in the dialog → `/signup`.

## Who can call what
| Role | Can do |
|---|---|
| guest | log in; request a verification code (via login) |
| user / admin | nothing here (logged-in users are not redirected away yet) |

Auth model: cookie session, same as the existing `/api/auth/*`.

## Frontend conventions the backend must match
- Errors: `{ "error": "<text>" }`; the dialog shows its own wording for 400/401 and treats any 403 as "unverified" (see open question 1 in `API-TODO.md`).
- Nothing else; there is no list, pagination or date on this page.

## Business rules found in the design
- The dialog never says whether the account exists: wrong credentials show one generic message (`CONTEXT.md` §5).
- Unverified e-mail: the code step opens only after the password was correct.

## Open questions for backend
- [ ] See `API-TODO.md`: how to tell "unverified" from banned / suspended on 403.

## Where to look
| What | Path |
|---|---|
| Endpoint contract | `API-TODO.md` (this folder) and `../signup/API-TODO.md` |
| Original design request | `DESIGN-REQUEST.md` (this folder) |
| Frontend | `website-frontend/src/views/public/landing/`, `src/components/LoginModal/` |
| Backend module | `website-backend/src/modules/auth/` |
