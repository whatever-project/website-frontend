<!--
Written by the `api-handoff` skill (Claude). Audience: backend devs working in ../website-backend. Proposal from the frontend.
-->
---
page: reset-password
status: backend-todo
frontend_view: src/views/public/reset-password/
frontend_services: src/api/services/auth.service.ts
updated: 2026-12-13
---

# API to-do: Reset password

Context: see `BACKEND-CONTEXT.md` in this folder. The page works with the existing `POST /api/auth/reset-password`. One optional endpoint would make the new UI complete.

## Summary
| # | Method | Path | Auth | Purpose | Triggered by (UI) | Status |
|---|---|---|---|---|---|---|
| 1 | POST | `/api/auth/reset-password` | public (token) | **Exists, unchanged:** set the new password | "เปลี่ยนรหัสผ่าน" | ☐ verify only |
| 2 | GET | `/api/auth/reset-password?token=` | public (token) | **New, optional (guess):** check the token and return the account e-mail | page load | ☐ |

## Endpoint details

### 1. `POST /api/auth/reset-password` (exists)
- **Triggered by:** `src/views/public/reset-password/components/ResetPasswordForm.tsx` → `authService.resetPassword({ token, newPassword })`
- **Request:** `{ "token": string, "newPassword": string }` (8-128; the frontend also requires a digit, an upper-case and a lower-case letter; it asks for the password twice and compares them itself)
- **Response `200`:** `{ "message": string }` → the "password changed" card. All sessions are signed out (already in `openapi.yaml`).
- **Errors:** the form switches to the **"link expired"** card when the `token` query parameter is missing, or the answer is `400`, `404` or `410`. Any other error shows `err.message` on the form.

  | Status | When | UI |
  |---|---|---|
  | 400 (or 404 / 410) | token unknown, used or expired | "link expired" card with a link to `/forgot-password` |
  | 400 | the new password fails validation | **conflict**: the UI cannot tell this from an expired token (open question 1) |
  | 429 | rate limit | `err.message` on the form |

### 2. `GET /api/auth/reset-password?token=<token>` (new, optional, guess)
- **Why:** (a) the "link expired" card could appear on page load instead of after the user has typed a password; (b) the "set a new password" card has a line for the account's e-mail (masked) that stays hidden today because nothing returns it.
- **Response `200`:** `{ "email": "<masked e-mail>" }`. **Errors:** `400` (or 404 / 410) for an invalid, used or expired token.
- Not wired yet in the frontend: add `authService.checkResetToken(token)` and call it on page load when this exists. **Do not return the unmasked address.**

## DB hints
None: existing `verification_tokens` (type `password_reset`, `usedAt`, `expiresAt`).
Migrations needed: no.

## openapi.yaml snippet
```yaml
  /api/auth/reset-password:
    get:
      tags: [Auth]
      summary: Check a reset token and return the masked e-mail of the account
      parameters:
        - { $ref: "#/components/parameters/Token" }
      responses:
        "200":
          description: Token is valid
          content:
            application/json:
              schema:
                type: object
                properties:
                  email: { type: string, example: "wa******@example.com" }
        "400": { $ref: "#/components/responses/LegacyError" }
```

## Frontend type mapping
None yet. Suggested: `export interface ResetTokenInfo { email: string }` in `src/api/types/auth.types.ts` when #2 is built.

## Open questions
1. Use a distinct status or `code` for "weak password" vs "bad token" on #1 (e.g. `400` with `code: "invalid_token"` for the token only; the frontend treats 400/404/410 as expired today).
2. Build #2? If not, the e-mail line stays hidden and expiry is only noticed on submit.

## Definition of done
- [ ] #1 verified with the three card states; 400 for the token distinguishable from validation errors
- [ ] #2 built and `docs/openapi.yaml` updated (or declined)
- [ ] Frontend verified against the real API (both languages)
