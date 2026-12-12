"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { getTimeState } from "@/utils/timeOfDay"
import { Link } from "@/i18n/navigation"
import { useLocale, useTranslations } from "next-intl"
import { routes } from "@/config/routes"
import LanguageSwitcher from "@/components/LanguageSwitcher"
import LoginModal, { preloadLoginAssets, preloadScrollLogin, releaseScrollLogin } from "@/components/LoginModal"
import Stars from "./components/Stars"
import TimeSlider from "./components/TimeSlider"
import { BACKDROP_SRC } from "./constants"
import { formatClock } from "./functions/formatClock"

// Both auth buttons share one size; nowrap keeps the label on a single line.
// Font, weight, letter-spacing and the text scale come from data-typo="auth" in src/styles/globals.css (".landing-typography", it wins over `.gallery-btn`'s own
// font-family); no inline fontFamily and no tracking utility here. The label must sit in a <span>: the scale is applied to it.
const AUTH_BTN =
  "gallery-btn inline-flex h-12 w-52 items-center justify-center whitespace-nowrap px-4 uppercase text-center text-base"
const AUTH_BTN_STYLE = {
  background: "rgba(12, 14, 22, 0.55)", // darker than .gallery-btn so labels stay legible on a bright backdrop
  textShadow: "0 1px 10px rgba(0,0,0,.8)",
}

export default function LandingView() {
  // Runs during server rendering too: React writes <link rel="preload"> for the model and the quill into the HTML head, so they start
  // downloading before hydration instead of after the engine chunk has loaded.
  preloadLoginAssets()

  const t = useTranslations("landing")
  const tSite = useTranslations("site")
  const locale = useLocale()

  const nowHour = () => {
    const d = new Date()
    return d.getHours() + d.getMinutes() / 60
  }

  const [hour, setHour] = useState(nowHour())
  const [live, setLive] = useState(true)
  const [loginOpen, setLoginOpen] = useState(false)
  const loginButtonRef = useRef<HTMLButtonElement>(null)
  const closeLogin = useCallback(() => {
    setLoginOpen(false)
    window.requestAnimationFrame(() => loginButtonRef.current?.focus())
  }, [])

  // Build the login parchment (download, parse, GPU upload), decode the quill and load the login fonts as soon as the browser is idle
  // (at most 1 s after mount), so it is ready before the visitor clicks Login. Waiting for idle keeps it out of the first paint.
  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => preloadScrollLogin(), { timeout: 1000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(preloadScrollLogin, 150)
    return () => clearTimeout(id)
  }, [])
  // Free the warm WebGL context (and its GPU memory) when the landing page unmounts.
  useEffect(() => releaseScrollLogin, [])

  // `?login=1` opens the login dialog on arrival (target of the "back to log in" links on forgot / reset password, `routes.loginDialog`).
  // The parameter is removed at once so a refresh does not reopen the dialog.
  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.get("login") !== "1") return
    url.searchParams.delete("login")
    window.history.replaceState(null, "", url.pathname + url.search + url.hash)
    setLoginOpen(true)
  }, [])

  // `?t=<hour>` forces a time of day (handy for designers: /?t=21)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const forced = parseFloat(params.get("t") ?? "")
    if (Number.isFinite(forced)) {
      setHour(((forced % 24) + 24) % 24)
      setLive(false)
    }
  }, [])

  useEffect(() => {
    if (!live) return
    const id = setInterval(() => setHour(nowHour()), 30_000)
    setHour(nowHour())
    return () => clearInterval(id)
  }, [live])

  // Device clock for the toggle label. Starts empty so server and first client render match.
  const [clock, setClock] = useState("")
  useEffect(() => {
    const tick = () => {
      const d = new Date()
      setClock(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`)
    }
    tick()
    const id = setInterval(tick, 5_000)
    return () => clearInterval(id)
  }, [])

  const ts = getTimeState(hour)

  return (
    <div lang={locale} className="landing-typography relative h-screen w-full overflow-hidden bg-[#10131f] select-none">
      {/* backdrop (the crop shifts left on phones and tablets so the man stays in view) */}
      <img
        src={BACKDROP_SRC}
        alt="Whatever Village"
        className="absolute inset-0 h-full w-full object-cover max-sm:object-[74%_50%] sm:max-[979px]:object-[65%_50%]"
        draggable={false}
      />

      {/* drifting mist layers */}
      <div
        className="pointer-events-none absolute inset-x-[-10%] bottom-0 h-[38vh] opacity-40 mix-blend-screen"
        style={{
          background:
            "radial-gradient(60% 100% at 30% 100%, rgba(200,220,255,.35), transparent 70%), radial-gradient(50% 100% at 75% 100%, rgba(210,225,255,.28), transparent 70%)",
          animation: "mist-drift 26s ease-in-out infinite alternate",
        }}
      />

      {/* time-of-day colour grade */}
      <div className="pointer-events-none absolute inset-0 transition-all duration-1000" style={{ background: ts.grade }} />
      <div className="pointer-events-none absolute inset-0 transition-all duration-1000" style={{ background: ts.wash }} />

      {/* stars */}
      <Stars opacity={ts.stars} />

      {/* warm window glows at night */}
      <div className="pointer-events-none absolute inset-0 transition-opacity duration-1000" style={{ opacity: ts.windowGlow }}>
        {[
          { l: "56%", t: "62%", s: 90 },
          { l: "79%", t: "66%", s: 120 },
          { l: "87%", t: "60%", s: 80 },
          { l: "41%", t: "70%", s: 70 },
        ].map((w, i) => (
          <div
            key={i}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              left: w.l,
              top: w.t,
              width: w.s,
              height: w.s,
              background: "radial-gradient(circle, rgba(255,178,80,.55) 0%, rgba(255,150,50,.22) 45%, transparent 70%)",
              animation: `candle-flicker ${3 + i * 1.3}s ease-in-out ${i * 0.7}s infinite`,
            }}
          />
        ))}
      </div>

      {/* bottom vignette */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/60 to-transparent" />

      {/* top bar */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-5 sm:px-10">
        <div data-typo="brand" className="text-[11px] tracking-[0.5em] text-amber-100/80 uppercase">
          {tSite("whatever")}
        </div>
        <LanguageSwitcher tone="night" />
      </header>

      {/* soft dark scrim behind the title block so text stays readable on the bright daytime backdrop */}
      <div
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{
          background: "radial-gradient(55% 45% at 50% 52%, rgba(10,12,22,.62) 0%, rgba(10,12,22,.35) 55%, transparent 100%)",
        }}
      />

      {/* centre title */}
      <main className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
        <p
          data-typo="welcome"
          className="rise-in leading-8 tracking-[0.55em] text-[#f1e8d8]/85 uppercase sm:leading-9"
          style={{ textShadow: "0 2px 6px rgba(0,0,0,.7), 0 2px 24px rgba(0,0,0,.7)" }}
        >
          {t("welcome")}
        </p>
        <h1
          data-typo="title"
          className="rise-in-1 mt-3 text-[13vw] leading-[1.05] tracking-[0.06em] text-[#f2ead9] uppercase sm:text-[9vw] lg:text-[6vw]"
          style={{ textShadow: "0 2px 8px rgba(0,0,0,.75), 0 2px 34px rgba(0,0,0,.7), 0 0 60px rgba(233,196,106,.18)" }}
        >
          {t("title")}
        </h1>
        <p
          data-typo="subtitle"
          className="rise-in-2 mt-6 text-xs font-normal tracking-[0.20em] text-amber-50 uppercase"
          style={{ textShadow: "0 1px 6px rgba(0,0,0,.85), 0 1px 14px rgba(0,0,0,.7)" }}
        >
          {t("subtitle")}
        </p>

        <div className="rise-in-3 mt-12 flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
          <button
            ref={loginButtonRef}
            type="button"
            onClick={() => setLoginOpen(true)}
            onPointerEnter={preloadScrollLogin}
            onFocus={preloadScrollLogin}
            data-typo="auth"
            className={`${AUTH_BTN} cursor-pointer`}
            style={AUTH_BTN_STYLE}
          >
            <span>{t("logIn")}</span>
          </button>
          <Link href={routes.signup} data-typo="auth" className={AUTH_BTN} style={AUTH_BTN_STYLE}>
            <span>{t("signUp")}</span>
          </Link>
        </div>
      </main>

      {/* time scrubber */}
      <footer className="absolute inset-x-0 bottom-0 z-20 px-6 pb-7 sm:px-10">
        <div className="mx-auto flex max-w-xl flex-col gap-2">
          {/* relative z-10: stays above the slider's enlarged click area, which reaches a few px up */}
          <div data-typo="realtime" className="relative z-10 flex items-center justify-center text-[10px] font-light tracking-[0.25em] text-amber-100/40 uppercase">
            <button
              type="button"
              onClick={() => setLive((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1 transition ${
                live ? "text-amber-100/90" : "text-amber-100/45 hover:text-amber-100/80"
              }`}
            >
              {t("realTime", { time: formatClock(clock, locale) }).trimEnd()}
            </button>
          </div>
          <TimeSlider
            hour={hour}
            label={t("timeLabel")}
            onChange={(h) => {
              setLive(false)
              setHour(h)
            }}
          />
        </div>
      </footer>

      {loginOpen && <LoginModal onClose={closeLogin} />}
    </div>
  )
}
