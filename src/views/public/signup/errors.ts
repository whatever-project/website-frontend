import { ApiError } from "@/api/client"

export type SignupErrorKey = "errorGeneric" | "errorConflict" | "errorRateLimited" | "errorNetwork"

/**
 * Picks the message key for a failed sign-up from its status, so the text is always in the page's language
 * (the server's own English text is not shown). 409 = the username or the e-mail is taken; the server cannot say which yet.
 */
export function signupErrorKey(err: unknown): SignupErrorKey {
  if (err instanceof ApiError) {
    if (err.status === 409) return "errorConflict"
    return err.status === 429 ? "errorRateLimited" : "errorGeneric"
  }
  // fetch() rejects with a TypeError when the server cannot be reached
  if (err instanceof TypeError) return "errorNetwork"
  return "errorGeneric"
}

/**
 * True when the server says the USERNAME is taken, with the `code` `username_taken` (proposed in docs/handoffs/signup/API-TODO.md, S3).
 * Today it sends no code, so this is false and the page shows the general "username or email already in use" message.
 * There is deliberately no e-mail variant: an address that already has an account must get the same answer as a new one (no account enumeration).
 */
export function isUsernameTaken(err: unknown): boolean {
  return err instanceof ApiError && err.code === "username_taken"
}
