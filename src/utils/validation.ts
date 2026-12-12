/** Form validation helpers shared by signup and dashboard. Pure functions — no UI, no translations. */

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * "spaces": whitespace; "length": under 3 characters; "language": a letter or digit of another language or script (Thai, accented Latin, ...);
 * "special": a symbol such as ! = - . _ < or an emoji. (The 25-character maximum is the input's maxLength.)
 */
export type UsernameError = "spaces" | "length" | "language" | "special"

/**
 * Username rule: letters (A-Z, a-z) and digits only, no spaces, at least 3 characters.
 * Returns an error code for a non-empty username, or null when valid (empty input is not an error).
 */
export function validateUsername(v: string): UsernameError | null {
  if (v.length === 0) return null
  if (/\s/.test(v)) return "spaces"
  if (v.length < 3) return "length"
  if (/[^A-Za-z0-9]/.test(v)) {
    // Any letter, combining mark (Thai vowels / tone marks) or digit that is not A-Z / 0-9 counts as "another language".
    return /(?![A-Za-z0-9])[\p{L}\p{M}\p{N}]/u.test(v) ? "language" : "special"
  }
  return null
}

/** The three password rules shown in the UI: 8+ chars, a digit, upper + lower case. */
export function getPasswordChecks(v: string) {
  return {
    length: v.length >= 8,
    digit: /[0-9]/.test(v),
    mixedCase: /[A-Z]/.test(v) && /[a-z]/.test(v),
  }
}

export function isStrongPassword(v: string): boolean {
  const c = getPasswordChecks(v)
  return c.length && c.digit && c.mixedCase
}
