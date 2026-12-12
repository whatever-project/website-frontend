"use client"

import { Suspense } from "react"
import { useLocale, useTranslations } from "next-intl"
import { ParchShell } from "@/components/Parchment"
import { routes } from "@/config/routes"
import ResetPasswordForm from "./components/ResetPasswordForm"

export default function ResetPasswordView() {
  const tCommon = useTranslations("common")
  const lang = useLocale()
  // title="" hides the shell's page header: each card has its own heading
  return (
    <ParchShell title="" backHref={routes.loginDialog} fill>
      <div lang={lang} className="auth-page relative z-20 mx-auto w-full max-w-[38rem] px-6 pt-12 pb-14">
        <div className="auth-view text-center">
          <Suspense fallback={<p className="parch-label animate-pulse text-center">{tCommon("loading")}</p>}>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </ParchShell>
  )
}
