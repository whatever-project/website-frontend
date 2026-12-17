import { ApiError } from "@/api/client"

export type ResetErrorKey = "errorGeneric" | "errorRateLimited" | "errorNetwork"

/**
 * Picks the message key for a failed reset request from its status, so the text is always in the page's language
 * (the server's own error text is English and is not shown).
 */
export function resetErrorKey(err: unknown): ResetErrorKey {
  if (err instanceof ApiError) return err.status === 429 ? "errorRateLimited" : "errorGeneric"
  // fetch() rejects with a TypeError when the server cannot be reached
  if (err instanceof TypeError) return "errorNetwork"
  return "errorGeneric"
}

/**
 * True when the server says the reset link itself is no good (unknown, used or expired), as opposed to a refused password.
 * 404 / 410 always mean the link. A 400 means the link too when it has no `code` (today's server sends none for either case, and the page checks
 * the password rules and the 128-character limit before sending) or the code `invalid_token` (proposed in docs/handoffs/reset-password/API-TODO.md, R1);
 * any other code on a 400 is a refused password and stays on the form.
 */
export function isTokenRejected(err: unknown): boolean {
  if (!(err instanceof ApiError)) return false
  if (err.status === 404 || err.status === 410) return true
  if (err.status !== 400) return false
  return err.code === undefined || err.code === "invalid_token"
}
