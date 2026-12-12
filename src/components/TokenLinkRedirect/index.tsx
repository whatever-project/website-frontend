"use client"

import { useEffect, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/navigation"

/**
 * Landing spot of the links the backend e-mails (`/verify-email?token=…`, `/verify-email-change?token=…`).
 * It has no screen of its own: it confirms the token with `confirm`, then sends the visitor on (`router.replace`, so Back does not return here).
 * Render it inside a `<Suspense>` (it reads the query string).
 *
 * Where the visitor ends up is the new flow's job: `routes.loginDialog` for sign-up verification (an account that is still unverified opens
 * the code dialog there and gets a fresh code), `routes.dashboard` for an e-mail change.
 */
export default function TokenLinkRedirect({
  confirm,
  successHref,
  failureHref,
}: {
  /** Calls the backend with the `token` of the link; rejects when the token is unknown, used or expired. */
  confirm: (token: string) => Promise<unknown>
  successHref: string
  failureHref: string
}) {
  const t = useTranslations("common")
  const router = useRouter()
  const token = useSearchParams().get("token")
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return // a token works once: do not confirm it twice (React Strict Mode runs effects twice in development)
    started.current = true
    if (!token) {
      router.replace(failureHref)
      return
    }
    confirm(token)
      .then(() => router.replace(successHref))
      .catch(() => router.replace(failureHref))
  }, [token, confirm, successHref, failureHref, router])

  return (
    <main className="parch-bg flex min-h-screen items-center justify-center">
      <p className="parch-label animate-pulse">{t("loading")}</p>
    </main>
  )
}
