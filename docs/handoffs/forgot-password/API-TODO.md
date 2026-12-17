<!--
Written by the `api-handoff` skill (Claude). Audience: backend devs working in ../website-backend. Proposal from the frontend.
-->
---
page: forgot-password
status: backend-todo
frontend_view: src/views/public/forgot-password/
frontend_services: src/api/services/auth.service.ts
updated: 2026-12-18
---

# API to-do: Forgot password

Context: see `BACKEND-CONTEXT.md` in this folder. **The endpoint and its required contract stay the same.** The page uses the existing `POST /api/auth/forgot-password`. After a design review of the whole flow (frontend + current backend code) this file now also lists **changes the backend should make** (section "Requested backend changes"). The frontend already works with today's backend and picks up the new behaviour as soon as it ships (nothing to switch on).

## Summary
| # | Method | Path | Auth | Purpose | Triggered by (UI) | Status |
|---|---|---|---|---|---|---|
| 1 | POST | `/api/auth/forgot-password` | public | **Exists:** send the reset link. New optional request field `locale`, new optional response field `retryAfterSeconds` | "ส่งลิงก์รีเซ็ต" and "Resend" on the success card | ☐ changes below |

## Endpoint details

### 1. `POST /api/auth/forgot-password`
- **Triggered by:** `src/views/public/forgot-password/index.tsx` → `authService.forgotPassword({ email, locale })`; the success card calls the **same** method again for "Resend" (and after "เปลี่ยนอีเมล" with another address).
- **Request:** `{ "email": string, "locale"?: "th" | "en" }` (`locale` is new and optional; the frontend already sends it. Today's zod schema strips it, so nothing breaks)
- **Response `200`:** `{ "message": string, "retryAfterSeconds"?: number }`. Same answer for every address, known or not, valid or not (account enumeration protection, already in `openapi.yaml`). `retryAfterSeconds` is new and optional (see B3/B4). The page shows its own text and builds the masked address from what the user typed (`maskEmail`).
- **Errors:**

  | Status | When | UI |
  |---|---|---|
  | 429 | per-IP rate limit hit | i18n text `errorRateLimited` (th/en). **The server's `error` text is not shown any more**, so wording is free; keep the `Retry-After` header |
  | network failure (no response) | | `errorNetwork` |
  | other | | `errorGeneric` |

## Requested backend changes

Found in `src/modules/auth/auth.service.ts`, `src/modules/auth/auth.controller.ts`, `src/middleware/rate-limit.ts`, `src/integrations/email/index.ts`. Ordered by priority. Please agree or push back on each one (see "Open questions").

| # | Priority | Problem today | Requested change | Where |
|---|---|---|---|---|
| B1 | 🔴 High | The success card tells the user **"A new link was sent. Only the newest link works."** (`forgotPassword.resent`). `requestPasswordReset` only inserts a new token, so every earlier link stays valid for its 30 minutes | Before inserting the new token, mark the user's unused `password_reset` tokens as used (`used_at = now()`) in the **same transaction** as the insert. `resetPassword` already rejects used tokens, so nothing else changes | `auth.service.ts` `requestPasswordReset` |
| B2 | 🔴 High | **Timing leak.** For a real account the request waits for the DB insert and the SMTP send (100 ms to 1 s+); for an unknown address it returns at once. The identical 200 can be told apart by response time | Do not `await` the email send in the request path: answer first and send afterwards (or queue it). Keep logging send failures. Optional: for unknown addresses add a small random delay so both paths look alike. Check: response time known vs unknown email is about the same | `auth.service.ts` `requestPasswordReset`, `auth.controller.ts` |
| B3 | 🟠 Med-High | `authRateLimit` is **one shared limiter** (10 per 15 min per IP) for signup, login, forgot and reset: 8 failed logins leave 2 reset requests, and users behind one IP (school, office, mobile carrier) block each other. There is **no limit per address**, so a victim's inbox can be flooded from rotating IPs. The UI's 60 s resend countdown is cosmetic | (a) A separate limiter for forgot-password (own bucket per IP). (b) A cooldown **per e-mail address** (lower-cased, 60 s), applied the same way whether or not the account exists. Inside the cooldown answer a normal **200 (silent, no new mail)** with `retryAfterSeconds` set to the time left; use 429 only for the per-IP limit. (c) Keep sending `Retry-After` / `RateLimit-*` headers (`standardHeaders: true` already does) | `middleware/rate-limit.ts`, `auth.routes.ts`, `auth.service.ts` |
| B4 | 🟠 Med | The 60 s in the UI is a constant (`TODO(api)` in the old code) and can drift from the real rule | Return `retryAfterSeconds` (integer, 1..3600) in the 200 body: how long until a resend would send a new mail. Frontend: starts the countdown from it, falls back to 60 when it is missing | `auth.controller.ts` `FORGOT_PASSWORD_RESPONSE` becomes per-request |
| B5 | 🟡 Low | The mail is English only and the link has **no locale** (`buildLink("/reset-password", token)`): a Thai user gets an English mail and lands on the default-locale reset page | Accept optional `locale` (`z.enum(["th","en"]).optional()` in `forgotPasswordSchema`), fall back to the default locale. Pick the mail text and the link prefix (`/th/reset-password?token=…`) from it | `auth.validation.ts`, `integrations/email/index.ts` `sendPasswordResetEmail` |
| B6 | 🟡 Low | "30 minutes" lives in **4 places**: `RESET_TOKEN_EXPIRY_MS`, the mail text, and the th + en messages of the page (`expiresNote`) | Keep one constant for the mail. Optional: return `expiresInMinutes` in the 200 and the frontend will use it instead of its fixed text (tell us if you add it) | `auth.service.ts`, `integrations/email/index.ts` |
| B7 | 🟠 Med, own PR | Reset tokens are stored **in plain text** (`nanoid(64)`). `resetPassword` selects the token and then runs two separate updates, so two parallel requests could both use it | Store `sha256(token)` and look up by hash (existing tokens: expire them or accept both for 30 min). Mark used with `UPDATE … SET used_at = now() WHERE id = … AND used_at IS NULL RETURNING id` and fail if no row, inside a transaction together with the password update and `revokeAllSessions`. Affects the reset-password page too | `auth.service.ts` `resetPassword`, `requestPasswordReset`, `db/schema/auth/verification-tokens.table.ts` |

## DB hints
- B1, B2, B3(a), B4, B5, B6: **no migration** (existing `verification_tokens`, type `password_reset`).
- B3(b): a per-address cooldown can be read from the newest `password_reset` token's `created_at` (needs no new table; add an index on `(user_id, type, created_at)` if it is slow). For unknown addresses there is no token, so keep a small in-memory / Redis counter keyed by the hashed address so the answer is the same.
- B7: needs a migration (hashed token column or in-place re-hash).

## openapi.yaml snippet
```yaml
/auth/forgot-password:
  post:
    requestBody:
      content:
        application/json:
          schema:
            type: object
            required: [email]
            properties:
              email: { type: string, format: email }
              locale: { type: string, enum: [th, en], description: "Language of the e-mail and of the link in it" }
    responses:
      "200":
        description: Always the same, whether or not the account exists
        content:
          application/json:
            schema:
              type: object
              properties:
                message: { type: string }
                retryAfterSeconds: { type: integer, minimum: 1, maximum: 3600, description: "Seconds until a resend sends a new e-mail" }
      "429":
        description: Per-IP rate limit. Carries Retry-After
```

## Frontend type mapping
`authService.forgotPassword` (`src/api/services/auth.service.ts`) returns `{ message?: string; retryAfterSeconds?: number } | undefined`. Only `retryAfterSeconds` is read (values outside 1..3600 are ignored). The `error` text of a failed call is **not** shown; the page uses its own i18n text by status (`src/views/public/forgot-password/errors.ts`).

## Open questions
1. B3: inside the per-address cooldown, **silent 200 with `retryAfterSeconds`** (recommended: no leak, no scary error) or 429? The UI works with both.
2. B7: do you want it in the same change or its own PR? (It touches the reset-password page's behaviour, not its UI.)
3. B6: will you add `expiresInMinutes`? If not, the frontend keeps "30 minutes" fixed in its messages.

## Definition of done
- [ ] B1: two requests in a row → only the newest link works (test)
- [ ] B2: response time for a known and an unknown address is about the same (`curl -w "%{time_total}"`, several runs)
- [ ] B3/B4: second request for the same address inside 60 s sends no mail and answers `200` with `retryAfterSeconds`; per-IP limit is separate from login/signup
- [ ] B5: Thai request → Thai mail and `/th/...` link
- [ ] B7 (if taken): hashed tokens, atomic use, migration
- [ ] `openapi.yaml` updated
- [ ] Frontend verified against the real API (both languages)
