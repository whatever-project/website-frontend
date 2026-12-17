import { request } from "@/api/client"
import { AUTH_ROUTES } from "@/api/routes"
import type { PendingVerification, UsernameAvailability } from "@/api/types/auth.types"
import { authMock, mockStartPending } from "@/api/services/auth.mock"

export const authService = {
  /** `termsVersion` is the version of the terms the user accepted (the current backend ignores it, see docs/handoffs/signup/API-TODO.md). */
  signup: (data: { username: string; email: string; password: string; termsVersion?: string }) =>
    request(AUTH_ROUTES.signup, { method: "POST", body: JSON.stringify(data) }),

  login: (data: { usernameOrEmail: string; password: string }) =>
    request(AUTH_ROUTES.login, { method: "POST", body: JSON.stringify(data) }),

  logout: () =>
    request(AUTH_ROUTES.logout, { method: "POST" }),

  verifyEmail: (token: string) =>
    request(`${AUTH_ROUTES.verifyEmail}?token=${encodeURIComponent(token)}`),

  /**
   * `locale` is for the mail's language and link; the current backend ignores it.
   * `retryAfterSeconds` is optional in the answer (proposed, see docs/handoffs/forgot-password/API-TODO.md): the page falls back to its own default when it is missing.
   */
  forgotPassword: (data: { email: string; locale?: string }) =>
    request<{ message?: string; retryAfterSeconds?: number } | undefined>(AUTH_ROUTES.forgotPassword, { method: "POST", body: JSON.stringify(data) }),

  resetPassword: (data: { token: string; newPassword: string }) =>
    request(AUTH_ROUTES.resetPassword, { method: "POST", body: JSON.stringify(data) }),

  // ── 6-digit code verification and username check: TODO(api) temporary mock, see auth.mock.ts ──
  // Real calls (when the endpoints ship): request(AUTH_ROUTES.verifyCode, { method: "POST", body: JSON.stringify({ code }) }) etc.
  // TODO(api): remove. The real signup / unverified-login responses carry the PendingVerification themselves.
  beginVerification: (email: string): PendingVerification => mockStartPending(email),

  verifyCode: (code: string): Promise<void> => authMock.verifyCode(code),

  resendCode: (): Promise<PendingVerification> => authMock.resendCode(),

  changeEmail: (email: string): Promise<PendingVerification> => authMock.changeEmail(email),

  pending: (): Promise<PendingVerification> => authMock.pending(),

  usernameAvailable: (username: string): Promise<UsernameAvailability> => authMock.usernameAvailable(username),
}
