"use client"

import { Suspense } from "react"
import { accountService } from "@/api/services/account.service"
import TokenLinkRedirect from "@/components/TokenLinkRedirect"
import { routes } from "@/config/routes"

/**
 * No screen of its own any more: the link in the "confirm your new e-mail" message confirms the change, then the visitor lands on the
 * dashboard (which sends a visitor without a session to the login dialog). The route stays because the back end e-mails this link.
 */
export default function VerifyEmailChangeView() {
  return (
    <Suspense fallback={null}>
      <TokenLinkRedirect confirm={accountService.verifyEmailChange} successHref={routes.dashboard} failureHref={routes.dashboard} />
    </Suspense>
  )
}
