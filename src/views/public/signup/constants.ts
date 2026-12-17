import type { UsernameError } from "@/utils/validation"

/** Message key (signup namespace) for each username validation error code. */
export const USERNAME_ERROR_KEYS = {
  spaces: "usernameErrSpaces",
  length: "usernameErrLength",
  language: "usernameErrLanguage",
  special: "usernameErrSpecial",
} as const satisfies Record<UsernameError, string>

/** How long the typed username must stay unchanged before the availability check runs. */
export const USERNAME_CHECK_DEBOUNCE_MS = 400

/** Version of the terms text (messages `signup.terms.*`) the user accepts; sent with the sign-up. Change it whenever the terms change. */
export const TERMS_VERSION = "2026-12"
