import { ApiError } from "@/api/client"

export type ForgotErrorKey = "errorGeneric" | "errorRateLimited" | "errorNetwork"

/**
 * Picks the message key for a failed forgot-password request from its status, so the text is always in the page's language.
 * The server's own error text is not shown (it is English and may change).
 */
export function forgotErrorKey(err: unknown): ForgotErrorKey {
  if (err instanceof ApiError) return err.status === 429 ? "errorRateLimited" : "errorGeneric"
  // fetch() rejects with a TypeError when the server cannot be reached
  if (err instanceof TypeError) return "errorNetwork"
  return "errorGeneric"
}

/** Seconds from the server's optional `retryAfterSeconds`; anything that is not a sensible number is ignored (the page then uses its own default). */
export function cooldownFrom(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value > 0 && value <= 3600 ? Math.ceil(value) : undefined
}
