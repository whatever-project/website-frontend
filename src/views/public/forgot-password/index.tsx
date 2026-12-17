"use client"

import { useRef, useState, FormEvent } from "react"
import { useLocale, useTranslations } from "next-intl"
import { authService } from "@/api/services/auth.service"
import { Link } from "@/i18n/navigation"
import { ParchShell, InkDivider, Flourish } from "@/components/Parchment"
import { routes } from "@/config/routes"
import ForgotSuccessCard from "./components/ForgotSuccessCard"
import { cooldownFrom, forgotErrorKey, type ForgotErrorKey } from "./errors"

export default function ForgotPasswordView() {
  const t = useTranslations("forgotPassword")
  const lang = useLocale()
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<ForgotErrorKey | null>(null)
  /** Resend wait from the server's answer, when it sent one (the card has its own default). */
  const [cooldown, setCooldown] = useState<number | undefined>()
  const emailRef = useRef<HTMLInputElement>(null)

  /** One request for both the form and "resend": the server answers the same whether or not the account exists, and enforces the real cooldown. */
  const sendLink = async () => cooldownFrom((await authService.forgotPassword({ email, locale: lang }))?.retryAfterSeconds)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      setCooldown(await sendLink())
      setSubmitted(true)
    } catch (err) {
      setError(forgotErrorKey(err))
    } finally {
      setLoading(false)
    }
  }

  // title="" hides the shell's page header: the card's own heading is the main header
  return (
    <ParchShell title="" backHref={routes.home} fill>
      <div lang={lang} className="auth-page relative z-20 mx-auto w-full max-w-[38rem] px-6 pt-12 pb-14">
        <div className="auth-view text-center">
          {submitted ? (
            <ForgotSuccessCard
              email={email}
              cooldownSeconds={cooldown}
              onResend={sendLink}
              onChangeEmail={() => {
                setSubmitted(false)
                requestAnimationFrame(() => emailRef.current?.focus())
              }}
            />
          ) : (
            <div className="auth-card parch-sheet relative w-full p-8 sm:p-10">
              <h1 className="auth-card-title font-jimthompson mt-4 text-center text-3xl text-[#3a2c1a]">{t("formHeading")}</h1>
              <InkDivider>
                <Flourish className="h-4 w-4" />
              </InkDivider>
              <p className="mb-6 whitespace-pre-line text-[15px] leading-relaxed text-[#4a3820]">{t("body")}</p>
              {error && (
                <div id="forgot-error" role="alert" className="mb-4 border border-[#8a2a1f]/40 bg-red-50/60 p-3 text-left text-[13px] text-[#8a2a1f]">
                  <span aria-hidden="true">⚠️ </span>
                  {t(error)}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                <div>
                  <label htmlFor="forgot-email" className="parch-label mb-1 block">{t("emailLabel")}</label>
                  <input
                    id="forgot-email"
                    ref={emailRef}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("emailPlaceholder")}
                    required
                    disabled={loading}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? "forgot-error" : undefined}
                    className="parch-input w-full"
                  />
                </div>
                <button id="forgot-submit" type="submit" disabled={loading} className="parch-btn auth-btn">
                  <span>{loading ? t("submitting") : t("submit")}</span>
                </button>
              </form>

              <div className="mt-6 text-[13px]">
                <Link href={routes.loginDialog} className="text-link">
                  {t("backToSignIn")}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </ParchShell>
  )
}
