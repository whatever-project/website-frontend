<!--
Written by the `api-handoff` skill (Claude). Audience: backend devs working in ../website-backend. Proposal from the frontend.
-->
---
page: landing
status: backend-todo
frontend_view: src/views/public/landing/ (+ src/components/LoginModal/, src/components/VerifyEmailModal/)
frontend_services: src/api/services/auth.service.ts
updated: 2026-12-13
---

# API to-do: Landing (login dialog)

Context: see `BACKEND-CONTEXT.md` in this folder. The landing page itself calls no API (time of day comes from the browser clock). Its only backend contact is the **login dialog**, which is a shared component also used by the signup page.

## Summary
| # | Method | Path | Auth | Purpose | Triggered by (UI) | Status |
|---|---|---|---|---|---|---|
| 1 | POST | `/api/auth/login` | public | **Exists, extend:** unverified account → `verification_required` + `pending` | login dialog submit | ☐ |
| 2 | POST / GET | `/api/auth/verify-code`, `resend-code`, `change-email`, `pending` | pending cookie | **New**, the code dialog opened for an unverified account | code dialog | ☐ |

The full contract of #2 (and of the change to #1) is in **`../signup/API-TODO.md`** (endpoints 2 to 6). Do not implement it twice; this file only records what the login dialog needs from it.

## Endpoint details

### 1. `POST /api/auth/login` (exists, extend)
- **Auth:** none. **Triggered by:** `src/components/LoginModal/index.tsx` → `authService.login({ usernameOrEmail, password })` then `router.push(routes.dashboard)`.
- **Response `200` (unchanged):** the user and the `session_id` cookie (`id, username, email, role, isEmailVerified`).
- **Errors the dialog handles:**

  | Status | When | UI |
  |---|---|---|
  | 400 / 401 | wrong credentials | red notice (`errorInvalid`), generic |
  | 403 | correct password, e-mail not verified (guess: also `result: "verification_required"` + `pending`, see signup #2) | opens the code dialog (login variant) with the amber "not verified" notice behind it |
  | other / network | | generic notice |
- **Backend notes:** an account that is deleted, banned or suspended also answers 403 today (`openapi.yaml`). The dialog treats every 403 as "unverified", so use a body `code` / `result` to tell them apart (open question 1).

### 2. Verification endpoints
Used by the dialog's "enter code" step after #1. Contract: `../signup/API-TODO.md`.

## DB hints
None of its own. See `../signup/API-TODO.md` (table `email_verification_codes`).

## openapi.yaml snippet
Login 403 gains a body (paste next to the existing 403 of `/api/auth/login`):
```yaml
        "403":
          description: Account deleted, banned, suspended, or email not verified
          content:
            application/json:
              schema:
                type: object
                properties:
                  error: { type: string }
                  result: { type: string, enum: [verification_required] }   # only for an unverified e-mail
                  pending: { $ref: "#/components/schemas/PendingVerification" }
```

## Frontend type mapping
```ts
// src/api/types/auth.types.ts
export interface VerificationRequired { result: "verification_required"; pending: PendingVerification }
```

## Open questions
1. A banned / suspended / deleted account and an unverified one both give `403` today; the dialog opens the code dialog for any 403. Backend: add `result: "verification_required"` (frontend then checks it) or use a different status for the others.
2. Until `pending` is in the response the frontend starts the dialog from its own mock state (`authService.beginVerification`, temporary).

## Later (not now): admin-managed seasonal backdrops
Context only, not scheduled: the backend functions are not ready, and for now the backdrops change by deploy.

Today the landing backdrop is one of four static WebP files in `public/assets/landing-<season>.webp`, picked on the server from the month in the site time zone (`TIME_ZONE`, Asia/Bangkok): `BACKDROPS` / `SEASON_BY_MONTH` in `src/views/public/landing/constants.ts`, `getSeason` in `functions/getSeason.ts`, called in `src/app/[locale]/(public)/page.tsx` (`revalidate = 3600`). The time of day is not a separate image: the frontend tints the picture from the visitor's local hour.

When an admin should swap the pictures without a deploy:
- **Storage:** Cloudflare R2 (S3-compatible, no download fees), public bucket behind a custom domain. The DB stores only the object key or URL, never the image.
- **DB (guess):** `landing_backdrops(season text primary key check (season in ('spring','summer','autumn','winter')), image_key text not null, updated_by uuid references users, updated_at timestamptz)`.
- **Endpoints (guess):** `GET /api/landing/backdrops` → `{ spring: url, summer: url, autumn: url, winter: url }`, public, cacheable (`Cache-Control: public, max-age=3600`). Admin only: `POST /api/admin/landing/backdrops/:season/upload-url` → presigned R2 PUT URL (image/webp or image/avif, size limit), then `PUT /api/admin/landing/backdrops/:season` `{ imageKey }`.
- **Frontend then:** `page.tsx` fetches the map (falls back to `BACKDROPS` in `constants.ts` when the call fails), and the R2 domain is added to `images.remotePatterns` in `next.config.mjs`.

## Definition of done
- [ ] Login 403 body carries `result` + `pending` for unverified accounts only
- [ ] `docs/openapi.yaml` updated
- [ ] Verification endpoints done (see signup handoff)
- [ ] Frontend verified against the real API
