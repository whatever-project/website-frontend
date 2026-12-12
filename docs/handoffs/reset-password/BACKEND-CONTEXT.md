<!-- Written by the `api-handoff` skill (Claude). Audience: backend devs. -->
---
page: reset-password
status: backend-todo
frontend_route: /reset-password
updated: 2026-12-13
---

# Backend context: Reset password

## What the page does
The page the e-mailed reset link opens (`/reset-password?token=…`). It has three states: **set a new password** (new password with the same rule box as signup, plus a confirmation field), **password changed** (a link to sign in) and **link expired** (a link back to `/forgot-password`).

## Screens and flows
1. Link opened without a `token` → "link expired" card.
2. With a token → form. Submit → `POST /api/auth/reset-password`: 200 → "password changed"; 400 / 404 / 410 → "link expired"; other errors → message on the form.
3. No automatic redirect after success; the user taps the sign-in link.

## Who can call what
| Role | Can do |
|---|---|
| guest (with a valid token) | set a new password |
| user / admin | same; the token is the authority, not a session |

## Frontend conventions the backend must match
- Errors: `{ "error": "<text>" }` (`/api/auth` is on the legacy list). The UI reads the **status**, not the text, to pick the "expired" card.
- Tokens: single use, expiry as today (`verification_tokens`, type `password_reset`).

## Business rules found in the design
- Password rule in the UI: 8+ characters, a digit, an upper-case and a lower-case letter, typed twice (`CONTEXT.md` §5). The server should enforce at least what `openapi.yaml` says (8-128).
- The account's e-mail on the card is shown only if the API returns it (optional endpoint #2); the design wants it masked.

## Open questions for backend
- [ ] The two questions in `API-TODO.md` (distinguish bad token vs weak password on 400; optional token-check endpoint).

## Where to look
| What | Path |
|---|---|
| Endpoint contract | `API-TODO.md` (this folder) |
| Original design request | `DESIGN-REQUEST.md` (this folder) |
| Frontend | `website-frontend/src/views/public/reset-password/` |
| Backend module | `website-backend/src/modules/auth/` |
