<!--
Written by the `api-handoff` skill (Claude). Audience: backend devs working in ../website-backend. Proposal from the frontend.
-->
---
page: forgot-password
status: backend-todo
frontend_view: src/views/public/forgot-password/
frontend_services: src/api/services/auth.service.ts
updated: 2026-12-13
---

# API to-do: Forgot password

Context: see `BACKEND-CONTEXT.md` in this folder. **No new endpoint and no contract change.** The page uses the existing `POST /api/auth/forgot-password`; this file lists what the new UI relies on, so nothing there is changed by accident.

## Summary
| # | Method | Path | Auth | Purpose | Triggered by (UI) | Status |
|---|---|---|---|---|---|---|
| 1 | POST | `/api/auth/forgot-password` | public | **Exists, unchanged:** send the reset link | "ส่งลิงก์รีเซ็ต" and "Resend" on the success card | ☐ verify only |

## Endpoint details

### 1. `POST /api/auth/forgot-password` (exists)
- **Triggered by:** `src/views/public/forgot-password/index.tsx` → `authService.forgotPassword({ email })`; the success card (`components/ForgotSuccessCard.tsx`) calls the **same** method again for "Resend" (and after "เปลี่ยนอีเมล" with another address).
- **Request:** `{ "email": string }`
- **Response `200`:** `{ "message": string }`, always the same message, even for unknown or invalid e-mails (account enumeration protection, already in `openapi.yaml`). The page shows its own text and the address masked client-side from what the user typed (`maskEmail`), so it works with a generic answer.
- **Errors:**

  | Status | When | UI |
  |---|---|---|
  | 429 | rate limited | red line with `err.message`; on the success card a failed resend shows the same line |
  | other | | `errorGeneric` |
- **Backend notes:**
  - The **60-second resend countdown is UI only**. Please enforce a per-address / per-IP limit server-side and answer `429` (the page shows the `error` text, so make it readable). Rule from the design: `CONTEXT.md` §5.
  - The page never learns whether the address exists; keep it so.

## DB hints
None. Existing `verification_tokens` (type `password_reset`) is used.
Migrations needed: no.

## openapi.yaml snippet
No change. Optional: document the 429 text.

## Frontend type mapping
None (the response body is not read).

## Open questions
1. Should a second request inside the cooldown answer `429` or the same generic `200` (silent)? The UI works with both; with `200` the countdown is only cosmetic.

## Definition of done
- [ ] Server-side cooldown / rate limit on resend agreed
- [ ] Frontend verified against the real API (both languages)
