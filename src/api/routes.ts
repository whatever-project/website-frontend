// ─── API Endpoint Constants ───────────────────────────────────────────────────

export const AUTH_ROUTES = {
  signup: "/api/auth/signup",
  login: "/api/auth/login",
  logout: "/api/auth/logout",
  verifyEmail: "/api/auth/verify-email",
  forgotPassword: "/api/auth/forgot-password",
  resetPassword: "/api/auth/reset-password",
  // 6-digit code verification (not built on the back end yet, see docs/handoffs/signup/BACKEND-CONTEXT.md)
  verifyCode: "/api/auth/verify-code",
  resendCode: "/api/auth/resend-code",
  changeEmail: "/api/auth/change-email",
  pending: "/api/auth/pending",
  usernameAvailable: "/api/auth/username-available",
} as const

export const ACCOUNT_ROUTES = {
  me: "/api/account/me",
  username: "/api/account/username",
  email: "/api/account/email",
  verifyEmailChange: "/api/account/verify-email-change",
  password: "/api/account/password",
  account: "/api/account",
} as const

export const ADMIN_ROUTES = {
  logs: "/api/admin/logs",
  users: "/users",
} as const
