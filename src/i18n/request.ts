import { getRequestConfig } from "next-intl/server"
import { routing } from "./routing"
import { TIME_ZONE } from "./timeZone"

export default getRequestConfig(async ({ requestLocale }) => {
  // Validate that the incoming locale is supported
  let locale = await requestLocale
  if (!locale || !routing.locales.includes(locale as (typeof routing.locales)[number])) {
    locale = routing.defaultLocale
  }

  const { messages } = await import(`@/messages/index`)

  return {
    locale,
    messages: messages[locale as keyof typeof messages],
    // Default time zone for date / time formatting (next-intl otherwise logs ENVIRONMENT_FALLBACK from ParchShell's translations)
    timeZone: TIME_ZONE,
  }
})
