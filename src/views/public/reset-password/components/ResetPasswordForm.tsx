"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { authService } from "@/api/services/auth.service"
import { ApiError } from "@/api/client"
import ResetExpiredCard from "./ResetExpiredCard"
import ResetNewPasswordCard from "./ResetNewPasswordCard"
import ResetDoneCard from "./ResetDoneCard"

/**
 * The reset-password page's content, by state: no token or a token the server rejects (expired, already used, unknown) -> "link expired";
 * a token -> "set a new password"; after a successful change -> "password changed".
 */
export default function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""
  const [done, setDone] = useState(false)
  const [expired, setExpired] = useState(false)

  if (!token || expired) return <ResetExpiredCard />
  if (done) return <ResetDoneCard />

  return (
    <ResetNewPasswordCard
      // TODO(api): pass `email` (the account's address for this token) when the API returns it; the card leaves the line out until then
      onSubmit={async (newPassword) => {
        try {
          await authService.resetPassword({ token, newPassword })
          setDone(true)
        } catch (err) {
          // 400 / 404 / 410: the token is no longer valid, so the link-expired card replaces the form; anything else stays on the form as an error
          if (err instanceof ApiError && [400, 404, 410].includes(err.status)) {
            setExpired(true)
            return
          }
          throw err
        }
      }}
    />
  )
}
