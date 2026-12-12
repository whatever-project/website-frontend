"use client"

import { Suspense } from "react"
import { authService } from "@/api/services/auth.service"
import TokenLinkRedirect from "@/components/TokenLinkRedirect"
import { routes } from "@/config/routes"

/**
 * No screen of its own any more: the link in the sign-up e-mail verifies the address, then the visitor lands on the login dialog on the
 * landing page. A link that no longer works lands there too: logging in with a still-unverified account opens the e-mail code dialog
 * (`VerifyEmailModal`), which sends a fresh code. The route stays because the back end still e-mails this link.
 */
export default function VerifyEmailView() {
  return (
    <Suspense fallback={null}>
      <TokenLinkRedirect confirm={authService.verifyEmail} successHref={routes.loginDialog} failureHref={routes.loginDialog} />
    </Suspense>
  )
}
