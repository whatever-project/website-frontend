# Handoffs: pages waiting for the backend

One folder per promoted page. Backend: open Claude Code in `website-backend` and run `/implement-from-handoff <page>` (it reads `../website-frontend/docs/handoffs/<page>/`). Each folder has `API-TODO.md` (the contract), `BACKEND-CONTEXT.md` (the why), and the design docs.

| page | status | route | updated |
|---|---|---|---|
| landing | backend-todo | / | 2026-12-13 |
| signup | backend-todo | /signup | 2026-12-13 |
| forgot-password | backend-todo | /forgot-password | 2026-12-13 |
| reset-password | backend-todo | /reset-password | 2026-12-13 |

Notes:
- `signup/API-TODO.md` owns the contract of the shared e-mail verification flow (verify-code, resend-code, change-email, pending, username-available); `landing` refers to it.
- `forgot-password` has no contract change; `reset-password` has one optional new endpoint.
- Until those endpoints ship the frontend runs on `src/api/services/auth.mock.ts` (code `123456`).
