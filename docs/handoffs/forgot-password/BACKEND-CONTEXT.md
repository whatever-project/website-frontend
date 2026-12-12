<!-- Written by the `api-handoff` skill (Claude). Audience: backend devs. -->
---
page: forgot-password
status: backend-todo
frontend_route: /forgot-password
updated: 2026-12-13
---

# Backend context: Forgot password

## What the page does
A guest who cannot sign in enters an e-mail and gets a reset link by mail. After sending, the page shows a "check your e-mail" card with the masked address, a "Resend" link that is available after 60 seconds, and "เปลี่ยนอีเมล" to go back and type another address.

## Screens and flows
1. Form: e-mail → `POST /api/auth/forgot-password` → success card (masked address, countdown).
2. Resend → the same call again. Change e-mail → back to the form.
3. The mail's link opens `/reset-password?token=…` (see `../reset-password/`).

## Who can call what
| Role | Can do |
|---|---|
| guest | request a reset link |
| user / admin | same (no restriction on this page) |

## Frontend conventions the backend must match
- Errors: `{ "error": "<text>" }` (`/api/auth` is on the legacy list). 429 text is shown to the user as is.
- The success answer must stay the same for every address (no enumeration).

## Business rules found in the design
- Resend available after 60 s (`CONTEXT.md`, success card). Enforce server-side.
- The masked address is built by the frontend from what the user typed; the server sends nothing back.

## Open questions for backend
- [ ] See `API-TODO.md`: 429 vs silent 200 inside the cooldown.

## Where to look
| What | Path |
|---|---|
| Endpoint contract | `API-TODO.md` (this folder) |
| Original design request | `DESIGN-REQUEST.md` (this folder) |
| Frontend | `website-frontend/src/views/public/forgot-password/` |
| Backend module | `website-backend/src/modules/auth/` |
