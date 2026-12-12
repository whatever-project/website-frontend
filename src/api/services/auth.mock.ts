// TODO(api): delete this whole file when the endpoints below ship (then call request() with AUTH_ROUTES.* in auth.service.ts):
//   POST verify-code, POST resend-code, POST change-email, GET pending, GET username-available.
// Temporary stand-ins so signup and login stay usable: nothing is sent anywhere. Rules: docs/handoffs/signup/BACKEND-CONTEXT.md.
import { ApiError } from "@/api/client"
import { maskEmail } from "@/utils/maskEmail"
import {
  CODE_EXPIRY_SECONDS,
  FRESH_PENDING,
  MAX_ATTEMPTS,
  RESEND_COOLDOWN_SECONDS,
  type PendingVerification,
  type UsernameAvailability,
} from "@/api/types/auth.types"

/** The only correct code of the mock. */
export const MOCK_CODE = "123456"
const DELAY_MS = 600
const TAKEN_USERNAMES = ["admin", "test", "user", "whatever", "wanderer"]

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

let email = ""
let attemptsLeft = MAX_ATTEMPTS
let expiresAt = 0
let resendAt = 0

const snapshot = (): PendingVerification => {
  const now = Date.now()
  return {
    maskedEmail: maskEmail(email),
    attemptsLeft,
    expiresInSeconds: Math.max(0, Math.ceil((expiresAt - now) / 1000)),
    resendInSeconds: Math.max(0, Math.ceil((resendAt - now) / 1000)),
  }
}

const newCode = () => {
  attemptsLeft = MAX_ATTEMPTS
  expiresAt = Date.now() + CODE_EXPIRY_SECONDS * 1000
  resendAt = Date.now() + RESEND_COOLDOWN_SECONDS * 1000
}

/** Called by the pages when the sign-up / unverified login "sent" a code to this address. */
export function mockStartPending(address: string): PendingVerification {
  email = address
  newCode()
  return FRESH_PENDING(maskEmail(address))
}

export const authMock = {
  async verifyCode(code: string): Promise<void> {
    await wait(DELAY_MS)
    if (Date.now() > expiresAt) throw new ApiError("Code expired", 400, "expired_code", { ...snapshot() })
    if (attemptsLeft === 0) throw new ApiError("Too many attempts", 400, "too_many_attempts", { ...snapshot() })
    if (code === MOCK_CODE) return
    attemptsLeft -= 1
    throw new ApiError("Invalid code", 400, attemptsLeft === 0 ? "too_many_attempts" : "invalid_code", { ...snapshot() })
  },

  async resendCode(): Promise<PendingVerification> {
    await wait(DELAY_MS)
    const dead = Date.now() > expiresAt || attemptsLeft === 0
    if (!dead && Date.now() < resendAt) throw new ApiError("Cooldown", 429, "cooldown", { ...snapshot() })
    newCode()
    return snapshot()
  },

  async changeEmail(address: string): Promise<PendingVerification> {
    await wait(DELAY_MS)
    email = address
    newCode()
    return snapshot()
  },

  async pending(): Promise<PendingVerification> {
    await wait(0)
    return snapshot()
  },

  async usernameAvailable(name: string): Promise<UsernameAvailability> {
    await wait(400)
    return { available: !TAKEN_USERNAMES.includes(name.toLowerCase()) }
  },
}
