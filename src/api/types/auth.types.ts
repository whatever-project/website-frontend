/** State of a sign-up that is waiting for the e-mail code. Every pending-flow response (signup, unverified login, verify, resend, change email) and `GET /auth/pending` return it. */
export interface PendingVerification {
  /** The address, masked by the server ("wa******@example.com"). */
  maskedEmail: string
  /** Wrong guesses left for the current code. */
  attemptsLeft: number
  /** Seconds the current code is still valid. */
  expiresInSeconds: number
  /** Seconds until another code may be requested (0 = now). */
  resendInSeconds: number
}

/** Machine-readable `code` of a failed verification call (ApiError.code). The UI shows its own wording, never the server text. */
export type VerifyErrorCode =
  | "invalid_code"
  | "expired_code"
  | "too_many_attempts"
  | "cooldown"
  | "delivery_failed"
  | "rate_limited"
  | "pending_expired"

/** Answer of `login` for a correct password on an unverified account (no session is created). */
export interface VerificationRequired {
  result: "verification_required"
  pending: PendingVerification
}

export interface UsernameAvailability {
  available: boolean
}

/** What the back end is expected to enforce; the temporary mock (api/services/auth.mock.ts) uses the same numbers. */
export const CODE_LENGTH = 6
export const MAX_ATTEMPTS = 5
export const RESEND_COOLDOWN_SECONDS = 60
export const CODE_EXPIRY_SECONDS = 5 * 60

/** Pending state of a brand-new code (what `signup` / unverified `login` will return). */
export const FRESH_PENDING = (maskedEmail: string): PendingVerification => ({
  maskedEmail,
  attemptsLeft: MAX_ATTEMPTS,
  expiresInSeconds: CODE_EXPIRY_SECONDS,
  resendInSeconds: RESEND_COOLDOWN_SECONDS,
})
