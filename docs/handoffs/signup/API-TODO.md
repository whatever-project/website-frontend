<!--
Written by the `api-handoff` skill (Claude) after the page was promoted. Audience: backend devs working in ../website-backend.
Everything here is a PROPOSAL from the frontend; backend may negotiate. Items marked "guess" are not stated in the design.
This file owns the contract of the shared e-mail verification flow; landing/API-TODO.md refers to it.
-->
---
page: signup
status: backend-todo
frontend_view: src/views/public/signup/ (+ src/components/VerifyEmailModal/, src/components/LoginModal/)
frontend_services: src/api/services/auth.service.ts (temporary mock: src/api/services/auth.mock.ts)
updated: 2026-12-18
---

# API to-do: Signup (and the 6-digit e-mail verification flow)

Context: see `BACKEND-CONTEXT.md` in this folder. Rules (codes, attempts, cooldown, cookie, edge cases): `CONTEXT.md` §5a and §5b in this folder.

**Until these ship, the frontend runs on a mock** (`auth.mock.ts`: the only valid code is `123456`; nothing is sent). Real signup still creates the account and the e-mail still contains a *link*, so live signup cannot finish verification with a real code.

**Update 2026-12-18:** the mock is now only used in development (flag `NEXT_PUBLIC_MOCK_AUTH`, see `src/config/env.ts`; default on in dev, **off in a production build**). A production build shows, after sign-up, a "check your email: we sent a link (24 h)" card with a link to log in, and shows no username availability. This matches what the server really does today. **When endpoints 3-7 ship, remove the flag and `auth.mock.ts`** (frontend task; tell us). The login dialog's unverified-account path still uses the mock code popup (see `landing/API-TODO.md`).

## Summary
| # | Method | Path | Auth | Purpose | Triggered by (UI) | Status |
|---|---|---|---|---|---|---|
| 1 | POST | `/api/auth/signup` | public | **Exists, extend:** return `pending`, send a 6-digit code, set the pending cookie, no session | "สร้างบัญชี" | ☐ |
| 2 | POST | `/api/auth/login` | public | **Exists, extend:** unverified account → `verification_required` + `pending` (also used by the landing login dialog) | login dialog submit | ☐ |
| 3 | POST | `/api/auth/verify-code` | pending cookie | **New:** check the code, set `isEmailVerified`, issue the session | code step (6th digit / "Verify email") | ☐ |
| 4 | POST | `/api/auth/resend-code` | pending cookie | **New:** issue a new code | "Resend code" / "Send a new code" | ☐ |
| 5 | POST | `/api/auth/change-email` | pending cookie | **New:** replace the pending account's e-mail, send a new code | "Wrong email? Change it" | ☐ |
| 6 | GET | `/api/auth/pending` | pending cookie | **New:** current state of the code (resume after refresh) | reopening the modal | ☐ |
| 7 | GET | `/api/auth/username-available` | public | **New:** is the username free? | typing in the username field (400 ms debounce) | ☐ |

The existing link flow `GET /api/auth/verify-email?token=` is used by `/verify-email` today. Keep or retire it: open question 1.

## Endpoint details

### 1. `POST /api/auth/signup` (exists, extend)
- **Auth:** none. Rate limited as today.
- **Triggered by:** `src/views/public/signup/index.tsx` → `authService.signup`
- **Request body:** `{ "username": string, "email": string, "password": string, "termsVersion"?: string }` (`termsVersion` is new and optional: the version of the terms the user accepted, today `"2026-12"`; the frontend already sends it, the current backend ignores it; see S4)
- **Response `201` (change):** `{ "message": string, "pending": PendingVerification }`. Sets the signed httpOnly SameSite pending-verification cookie. **No session cookie.** The e-mail carries the 6-digit code (not a link).
- **Errors** (`{ "error": "<text>" }`; the view shows `err.message`, or the generic key `errorGeneric`):

  | Status | When |
  |---|---|
  | 400 | validation (username rule below) |
  | 409 | username taken (propose `code: "username_taken"`: the page then marks the username field as taken; without a code it shows "That username or email is already in use.") |
  | 429 | rate limit (the page shows its own text; the server's `error` text is **not shown any more**) |
  | network failure / other | the page shows its own text (`errorNetwork` / `errorGeneric`) |
- **Backend notes:**
  - Frontend username rule: **letters and digits only, 3-25** (no `_ . -`). Backend today: 3-32, `^[a-zA-Z0-9_-]+$`. Align (open question 2).
  - E-mail already *pending*: overwrite the pending record (new password, new code), no error. E-mail already *verified*: answer the same 201 and send that address a "you already have an account" e-mail instead of a code (do not leak that it exists). From the design (`CONTEXT.md` §5a).

### 2. `POST /api/auth/login` (exists, extend)
- **Triggered by:** `src/components/LoginModal/index.tsx` → `authService.login` (landing dialog, signup page dialog)
- **Request:** `{ "usernameOrEmail": string, "password": string }` (unchanged)
- **Response for a correct password on an unverified account (change):** no session; a fresh code is e-mailed (respecting the cooldown); the pending cookie is set; body `VerificationRequired`: `{ "result": "verification_required", "pending": PendingVerification }`.
  - Status: **guess `403`**, keeping today's "email not verified" status and adding `error`, `result` and `pending` to the body. The frontend currently opens the code dialog on any `403` (or a message containing "verify") and shows the dialog from its own pending state; it will read `pending` from the body once it exists. 200 would also work: tell the frontend.
- **Wrong credentials:** 400 / 401 with the same generic message as any failed login. Check e-mail and password first; never reveal that the account exists or is unverified before the password is correct (`CONTEXT.md` §5a).
- Everything else is unchanged (200 with the user and the `session_id` cookie for verified accounts).

### 3. `POST /api/auth/verify-code` (new)
- **Auth:** the pending cookie only. Never accept an e-mail or user id from the client.
- **Triggered by:** `VerifyEmailModal` → `authService.verifyCode(code)`
- **Request:** `{ "code": "123456" }` (exactly 6 digits)
- **Response `200`:** the user (same shape as login, guess) and the `session_id` cookie; `isEmailVerified = true`. The UI then shows "Email verified" and redirects after 3 s.
- **Errors:** status `400` (guess; `429` for `rate_limited`). Body `{ "error": "<text>", "code": VerifyErrorCode, ...PendingVerification }`. The frontend reads `code` and the pending fields from the body (`ApiError.code`, `ApiError.data`) and shows its own wording, never the server text.

  | `code` | When | UI |
  |---|---|---|
  | `invalid_code` | wrong digits; body carries `attemptsLeft` | "That code isn't right. N attempts left." |
  | `too_many_attempts` | 5 wrong codes; the code is dead | locked state, resend allowed at once |
  | `expired_code` | older than 5 minutes | expired state |
  | `pending_expired` | no / expired pending cookie, or the account was cleaned up | back to step 2 (guess) |
  | `rate_limited` | by IP / e-mail | generic message |

### 4. `POST /api/auth/resend-code` (new)
- **Auth:** pending cookie. **Request:** no body.
- **Response `200`:** `PendingVerification` (new code; the old one is invalid; attempts reset to 5; cooldown restarts).
- **Errors:** `cooldown` (body carries `resendInSeconds`; only while the current code is still alive; **when it is expired or locked, resend must be accepted at once**), `delivery_failed` (a failed send must not start the cooldown; UI: "ไม่สามารถส่งรหัสได้…"), `rate_limited` (per IP/e-mail, plus a lifetime cap per registration), `pending_expired`.

### 5. `POST /api/auth/change-email` (new)
- **Auth:** pending cookie. **Request:** `{ "email": string }`.
- **Response `200`:** `PendingVerification` for the new address (old code invalidated, attempts reset, new code sent).
- **Errors:** 400 invalid or unchanged e-mail; plus the codes of #4. Do not leak whether the new address belongs to another account (guess: treat like #1's "already verified" case).

### 6. `GET /api/auth/pending` (new)
- **Auth:** pending cookie. **Response `200`:** `PendingVerification`. **Errors:** `pending_expired` (400/401, guess) when there is nothing to resume.
- Used to resume after a refresh and to notice that the address was verified in another tab (refetch on window focus).

### 7. `GET /api/auth/username-available?username=<name>` (new)
- **Auth:** none. **Response `200`:** `{ "available": boolean }` and nothing else.
- Re-validate with the frontend rule (letters and digits, 3-25); an invalid name is a `400`, not "taken". Case-insensitive uniqueness (`Admin` = `admin`); reserved names (`admin`, `support`, `moderator`, …) are not available. Rate limit per IP. The check is advisory; `signup` (#1) enforces uniqueness atomically.
- **Replaces mock:** `authMock.usernameAvailable` (draft: `_mock/usernames.ts`; taken names `admin test user whatever wanderer`).

## Requested backend changes (from the design review of 2026-12-18)

Found in `src/modules/auth/auth.service.ts` (`signup`, `login`), `auth.validation.ts`, `utils/schemas.ts`, `db/schema/users/users.table.ts`, `middleware/rate-limit.ts`. The frontend already works with today's server and uses the new behaviour as soon as it ships. Ordered by priority.

| # | Priority | Problem today | Requested change | Where |
|---|---|---|---|---|
| S1 | 🔴 High | Endpoints 3-7 don't exist, so a real sign-up cannot finish with a code; the e-mail carries a link. The frontend now shows the "check your email, open the link" card in production | Either ship endpoints 3-7 (then tell us: we delete the mock and the flag), or decide to keep the link flow and drop the code design. Until then keep `GET /api/auth/verify-email` working and make it redirect to the log-in with a success message | `auth.routes.ts`, `auth.controller.ts` |
| S2 | 🟠 Med-High | **Resubmitting while pending fails.** The design says an e-mail that is still pending is overwritten (new password, new code), but `signup()` throws `409 "Username or email is already in use"` for any existing user. A user who closes the popup with "Later", fixes a typo and submits again is stuck | Implement the rule in "Backend notes" of #1: same pending (unverified) e-mail → update the record and issue a new code/link, answer 201. Verified e-mail → the same 201 and a "you already have an account" mail | `auth.service.ts` `signup` |
| S3 | 🟠 Med | **Duplicate accounts are possible, and a 500 is likely.** The app checks `LOWER(username)` / `LOWER(email)`, but the DB constraints are plain `unique()` (case-sensitive) and a unique violation is not mapped. Two simultaneous sign-ups as "Alice" / "alice" both succeed; the same e-mail twice races into an unhandled 500. Also, `409 "Username or email is already in use"` **confirms that an e-mail has an account**, which contradicts the no-leak rule in #1 | Unique indexes on `lower(username)` and `lower(email)`; catch Postgres `23505`. Taken **username** → `409` with `code: "username_taken"` (the page marks the field). Taken **e-mail** → never a 409: same 201 as a new address (S2). The page has no e-mail variant on purpose | `db/schema/users/users.table.ts` (+ migration), `auth.service.ts` |
| S4 | 🟠 Med | **Terms consent is not recorded.** The checkbox only unlocks the button | Accept the optional `termsVersion` and store it with a timestamp (`terms_accepted_version`, `terms_accepted_at` on `users`, or a consent table). Reject an unknown version with `400` once the field is required | `auth.validation.ts`, `users.table.ts` (+ migration) |
| S5 | 🟠 Med | **Rules differ between UI and server.** Username: UI 3-25 letters and digits only; server 3-32 with `_` and `-`. Password: UI needs a digit and upper+lower case; server only 8-128. A 129+ character password is now stopped by the page (`maxLength`), but direct API calls can create `aaaaaaaa` or `user_name` | One rule set: server `usernameField` = 3-25 `[A-Za-z0-9]` (or tell us the UI should widen), password schema = the three UI rules + max 128 (shared function with reset-password R7 in `../reset-password/API-TODO.md`), failing with `code: "weak_password"` | `utils/schemas.ts`, `auth.validation.ts` |
| S6 | 🟡 Low | **Not atomic, and the e-mail send is awaited.** The user and the token are separate inserts; the response waits for SMTP | One transaction for user + token; send the mail after answering (log failures, as now) | `auth.service.ts` `signup` |
| S7 | 🟡 Low | **No bot protection** on a public sign-up that shares one IP bucket with login/forgot/reset | A separate limiter for sign-up (per IP, plus a daily cap per IP / per e-mail domain) and a CAPTCHA or proof-of-work check on submit. Tell us the token field name when you pick one | `middleware/rate-limit.ts`, `auth.routes.ts` |

## DB hints (suggestion for the Drizzle schema)
Reuse first: `users.isEmailVerified`, `users.emailVerifiedAt`, `users.email`, `verification_tokens` (existing link tokens), `login_history`, `sessions`.

| Table | New or existing | Columns (type, constraints) | Relations / indexes |
|---|---|---|---|
| `users` | existing | `isEmailVerified`, `emailVerifiedAt` already there | **add unique index on `lower(username)`** (case-insensitive); unverified e-mail is replaced in place on #5 |
| `email_verification_codes` | new | `id serial pk`, `user_id int not null`, `code_hash text not null`, `attempts_left smallint not null default 5`, `expires_at timestamp not null` (+5 min), `resend_available_at timestamp not null` (+60 s), `resend_count smallint not null default 0`, `consumed_at timestamp null`, `created_at timestamp not null default now()` | fk → `users.id`; one live row per user (partial unique where `consumed_at is null`); index on `expires_at` |
| pending cookie | no table | signed, httpOnly, SameSite, short-lived; holds the user id and an expiry | alternative: a row in `verification_tokens` with a new `token_type` value |

- Codes: cryptographically random, only the hash is stored, constant-time compare, single use, a new code invalidates the previous one, 5 wrong guesses kill the code.
- Clean-up job: delete accounts that stay unverified for more than 72 hours.
- Migrations needed: **yes** (new table, new index).

## openapi.yaml snippet
```yaml
# paste-ready for website-backend/docs/openapi.yaml (schemas go under components/schemas)
  /api/auth/verify-code:
    post:
      tags: [Auth]
      summary: Verify the 6-digit e-mail code (pending-verification cookie), then sign in
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [code]
              properties:
                code: { type: string, pattern: "^[0-9]{6}$" }
      responses:
        "200": { description: Verified; session cookie set }
        "400": { $ref: "#/components/responses/VerifyError" }
        "429": { $ref: "#/components/responses/VerifyError" }

  /api/auth/resend-code:
    post:
      tags: [Auth]
      summary: Send a new 6-digit code (60 s cooldown while the current code is alive)
      responses:
        "200":
          description: New code sent
          content:
            application/json:
              schema: { $ref: "#/components/schemas/PendingVerification" }
        "400": { $ref: "#/components/responses/VerifyError" }
        "429": { $ref: "#/components/responses/VerifyError" }

  /api/auth/change-email:
    post:
      tags: [Auth]
      summary: Change the e-mail of the unverified account and send a new code
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [email]
              properties:
                email: { type: string, format: email }
      responses:
        "200":
          description: New code sent to the new address
          content:
            application/json:
              schema: { $ref: "#/components/schemas/PendingVerification" }
        "400": { $ref: "#/components/responses/VerifyError" }

  /api/auth/pending:
    get:
      tags: [Auth]
      summary: State of the current verification code
      responses:
        "200":
          description: Pending state
          content:
            application/json:
              schema: { $ref: "#/components/schemas/PendingVerification" }
        "401": { $ref: "#/components/responses/VerifyError" }

  /api/auth/username-available:
    get:
      tags: [Auth]
      summary: Is the username free? (advisory; signup enforces uniqueness)
      parameters:
        - { name: username, in: query, required: true, schema: { type: string, minLength: 3, maxLength: 25, pattern: "^[a-zA-Z0-9]+$" } }
      responses:
        "200":
          description: Answer
          content:
            application/json:
              schema:
                type: object
                properties:
                  available: { type: boolean }
        "400": { $ref: "#/components/responses/LegacyError" }
        "429": { $ref: "#/components/responses/LegacyError" }

# components/schemas
    PendingVerification:
      type: object
      required: [maskedEmail, attemptsLeft, expiresInSeconds, resendInSeconds]
      properties:
        maskedEmail: { type: string, example: "wa******@example.com" }
        attemptsLeft: { type: integer }
        expiresInSeconds: { type: integer }
        resendInSeconds: { type: integer }
# components/responses (legacy error shape + machine code + pending fields)
    VerifyError:
      description: Verification error
      content:
        application/json:
          schema:
            type: object
            properties:
              error: { type: string }
              code: { type: string, enum: [invalid_code, expired_code, too_many_attempts, cooldown, delivery_failed, rate_limited, pending_expired] }
              attemptsLeft: { type: integer }
              resendInSeconds: { type: integer }
```
Also: `signup` 201 gains `pending`; `login` 403 gains `result` and `pending`.

## Frontend type mapping
```ts
// src/api/types/auth.types.ts
export interface PendingVerification { maskedEmail: string; attemptsLeft: number; expiresInSeconds: number; resendInSeconds: number }
export type VerifyErrorCode = "invalid_code" | "expired_code" | "too_many_attempts" | "cooldown" | "delivery_failed" | "rate_limited" | "pending_expired"
export interface VerificationRequired { result: "verification_required"; pending: PendingVerification }
export interface UsernameAvailability { available: boolean }
// constants the mock uses and the backend should enforce: CODE_LENGTH 6, MAX_ATTEMPTS 5, RESEND_COOLDOWN_SECONDS 60, CODE_EXPIRY_SECONDS 300
```
When an endpoint ships, replace its method in `auth.service.ts` with `request(AUTH_ROUTES.<name>, …)` (constants already in `src/api/routes.ts`) and delete `auth.mock.ts`; `signup`/`login` must then return `pending` so `beginVerification` can go.

## Open questions
1. Keep the link flow (`GET /api/auth/verify-email?token=`, used by `/verify-email`) next to the code flow, or retire it?
   Frontend state: `/verify-email` has no screen any more (`TokenLinkRedirect`): it confirms the token, then opens the login dialog (`/?login=1`), also when the link is invalid or expired. The route must stay while the back end e-mails the link; once the link flow is retired, delete `src/views/public/verify-email`, its route and `authService.verifyEmail`. The same applies to `/verify-email-change` (account e-mail change, not part of this flow: it stays).
2. Username rule: the frontend allows letters and digits (3-25); the backend allows `_ -` and 32. Which wins? (Frontend and design say letters and digits.)
3. Status for the unverified login answer: keep `403` (frontend reads that today) or `200` with `result: "verification_required"`?
4. Error prefix: all new endpoints sit under `/api/auth`, which is on the legacy `{ "error": "<text>" }` list. The extra `code` and pending fields are additive; the client reads them from the same body.
5. Where the verified user goes: the frontend redirects to `/dashboard` for now (no character-select route exists live). A user who already has a character may need another target.
6. E-mail provider and the app name in the subject (`<code> is your [TBD: app name] verification code`), SPF/DKIM/DMARC: placeholders in the design.

## Definition of done
- [ ] Endpoints match this contract (or this file is updated)
- [ ] `docs/openapi.yaml` updated
- [ ] Drizzle schema + migration (`email_verification_codes`, unique `lower(username)`)
- [ ] Tests: sign-up creates no session; correct code creates a session; wrong code decrements attempts; the 6th attempt is rejected; expired code; resend cooldown; old code invalid after resend; change-email invalidates the old code; unverified login returns `verification_required` without a session; wrong password on an unverified account gives the generic error; an already-verified e-mail at sign-up does not leak
- [ ] 72-hour clean-up job
- [ ] Frontend: `auth.mock.ts` deleted and the services call the real endpoints; verified against the real API
