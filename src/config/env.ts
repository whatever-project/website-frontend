import { z } from "zod"

const envSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url({
    message: "NEXT_PUBLIC_API_URL must be a valid URL (e.g. https://api.example.com)",
  }),
  NEXT_PUBLIC_MOCK_AUTH: z.enum(["true", "false"]).optional(),
})

const parsed = envSchema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_MOCK_AUTH: process.env.NEXT_PUBLIC_MOCK_AUTH,
})

if (!parsed.success) {
  console.error("❌ Invalid environment variables:\n", parsed.error.flatten().fieldErrors)
  throw new Error("Invalid environment variables — check .env.example")
}

export const env = {
  API_URL: parsed.data.NEXT_PUBLIC_API_URL,
  /**
   * TODO(api): remove with src/api/services/auth.mock.ts once the verify-code / username-available endpoints ship.
   * true = the sign-up page uses the temporary mock (6-digit code popup that accepts only 123456, username availability from a fixed list).
   * false = it uses what the server really does today: the e-mail carries a LINK, so the page says "check your email" and shows no availability.
   * Default: on in development, off in a production build; NEXT_PUBLIC_MOCK_AUTH=true|false overrides.
   */
  MOCK_AUTH: parsed.data.NEXT_PUBLIC_MOCK_AUTH ? parsed.data.NEXT_PUBLIC_MOCK_AUTH === "true" : process.env.NODE_ENV !== "production",
} as const
