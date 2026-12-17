<!--
Written by the `api-handoff` skill (Claude). Audience: backend devs working in ../website-backend. Proposal from the frontend.
-->
---
page: reset-password
status: backend-todo
frontend_view: src/views/public/reset-password/
frontend_services: src/api/services/auth.service.ts
updated: 2026-12-18
---

# API to-do: Reset password

Context: see `BACKEND-CONTEXT.md` in this folder. The page works with the existing `POST /api/auth/reset-password`. After a design review of the whole flow (frontend + current backend code) this file also lists **changes the backend should make** (section "Requested backend changes", R1 to R8). The frontend already works with today's backend and uses the new behaviour as soon as it ships.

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
- **Errors:** the form switches to the **"link expired"** card when the `token` query parameter is missing, or the link is rejected. The frontend (`src/views/public/reset-password/errors.ts`, `isTokenRejected`) reads a rejection as: `404` / `410`, or a `400` whose `code` is `invalid_token` **or missing** (today the server sends no `code`). A `400` with any other `code` (for example `weak_password`) stays on the form. **The server's `error` text is not shown any more**: the page picks its own th/en text by status.

  | Status | When | UI |
  |---|---|---|
  | 400 (or 404 / 410), no `code` or `invalid_token` | token unknown, used or expired | "link expired" card with a link to `/forgot-password` |
  | 400 with another `code` (proposed `weak_password`) | the new password fails validation | red message on the form (generic text) |
  | 429 | rate limit | i18n text `errorRateLimited` on the form |
  | network failure / other | | `errorNetwork` / `errorGeneric` |
- **Frontend limits:** both inputs stop at 128 characters (`maxLength`), so the server's maximum is never sent; the password rules (8+, a digit, upper and lower case) are checked before sending. Until R1 ships, a 400 is still read as "bad link".

## Requested backend changes

Found in `src/modules/auth/auth.service.ts` (`resetPassword`), `auth.validation.ts`, `auth.routes.ts`, `middleware/rate-limit.ts`, `integrations/email/index.ts`, `errors/index.ts`. Ordered by priority. The token items overlap with `../forgot-password/API-TODO.md` B1 and B7: do them together.

| # | Priority | Problem today | Requested change | Where |
|---|---|---|---|---|
| R1 | 🔴 High | `validate(resetPasswordSchema)` and the token check both throw `ValidationError` (400, code `VALIDATION_ERROR`), and `/api/auth` answers the legacy `{ "error": "<text>" }` with **no code**. The frontend cannot tell a refused password from a bad link, so a valid link can be shown as "expired" (e.g. a 129-character password) | Answer a bad link with a distinct signal: `410 Gone` (preferred) or `400` with `code: "invalid_token"`; answer a refused password with `400` and `code: "weak_password"`. Include `code` in the legacy body: `{ "error": "<text>", "code": "<code>" }` (the frontend client already reads `code`). Document both in `openapi.yaml` | `errors/index.ts`, `auth.service.ts`, `middleware/error-handler.ts` |
| R2 | 🟠 Med-High | **Not atomic.** The token is selected, then marked used, then the password is updated, as separate statements with no transaction. Two parallel requests with one token can both succeed; if the password update fails after the token was burnt, the link is lost and nothing changed | One transaction: `UPDATE verification_tokens SET used_at = now() WHERE <token match> AND type = 'password_reset' AND used_at IS NULL AND expires_at > now() RETURNING user_id`; no row → R1's bad-link error. Then update the password hash and `passwordChangedAt`, and revoke sessions, in the same transaction | `auth.service.ts` `resetPassword` |
| R3 | 🟠 Med | Tokens are stored **in plain text** (`nanoid(64)`) | Store `sha256(token)` and look it up by hash (same change as forgot-password B7; one migration for both pages) | `auth.service.ts`, `db/schema/auth/verification-tokens.table.ts` |
| R4 | 🟠 Med | The token is only checked on submit: an old link makes the user type a password twice and fail at the end | Build the optional `GET /api/auth/reset-password?token=` (endpoint #2 above). Frontend: calls it on load, shows "link expired" at once and the masked e-mail when valid (small change, we do it when this ships). Must not consume the token, and must answer like R1 for a bad link | `auth.routes.ts`, `auth.controller.ts` |
| R5 | 🟠 Med | `authRateLimit` is **one bucket** (10 per 15 min per IP) for signup, login, forgot and reset. A user who failed a few logins can be blocked just when they open the reset link | A separate limiter for reset-password (per IP, and per token hash for the POST). Keep `Retry-After` / `RateLimit-*` headers. The page shows its own text for 429, so the wording is free | `middleware/rate-limit.ts`, `auth.routes.ts` |
| R6 | 🟡 Low | No notice to the owner when the password changes | After a successful reset send "Your password was changed" to the account e-mail (time, how to get help if it was not them). Do not wait for the send in the request path | `auth.service.ts`, `integrations/email/index.ts` |
| R7 | 🟡 Low | The server only checks 8 to 128 characters; the UI also needs a digit and upper and lower case | Enforce the same three rules in `resetPasswordSchema` and `signupSchema` (and the change-password endpoint, if any), failing with `code: "weak_password"`. Keep the rules in one shared function | `auth.validation.ts`, `utils/schemas.ts` |
| R8 | 🟡 Low | "30 minutes" is in the backend constant, the e-mail text and the page's `expiredBody` (th, en) | One constant. Optional: send the minutes in the 410 / 400 body so the page can show them (tell us if you add it) | `auth.service.ts`, `integrations/email/index.ts` |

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
1. R1: `410` or `400` + `code: "invalid_token"` for the bad link? Either works with the frontend; `weak_password` for the refused password is needed in both cases.
2. R4 / #2: build it? If not, the e-mail line stays hidden and expiry is only noticed on submit.
3. R3 / R2: same PR as forgot-password B7? (one migration, one test suite).

## Definition of done
- [ ] #1 verified with the three card states; R1: a bad link and a refused password are told apart (test with a 129-character password and with a used token)
- [ ] R2: two parallel requests with one token → exactly one succeeds
- [ ] R3 / R5 / R6 / R7 / R8 done or declined
- [ ] #2 / R4 built and `docs/openapi.yaml` updated (or declined)
- [ ] Frontend verified against the real API (both languages)
