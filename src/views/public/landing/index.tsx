"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { getTimeState } from "@/utils/timeOfDay";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import LoginModal, {
  preloadLoginAssets,
  preloadScrollLogin,
  releaseScrollLogin,
} from "@/components/LoginModal";
import Stars from "./components/Stars";
import TimeSlider from "./components/TimeSlider";
import {
  AUTH_BTN,
  AUTH_BTN_STYLE,
  BACKDROPS,
  CLOCK_TICK_MS,
  FALLBACK_HOUR,
  MIST_STYLE,
  TITLE_SCRIM_BG,
  WINDOW_GLOWS,
  WINDOW_GLOW_BG,
  type Season,
} from "./constants";
import { dateToHour, formatClock, hourToClock } from "./functions/formatClock";
import { parseSeason } from "./functions/getSeason";

/** `season` comes from the route (server, site time zone), so the right backdrop is already in the server HTML. */
export default function LandingView({
  season: siteSeason,
}: {
  season: Season;
}) {
  // Runs during server rendering too: React writes <link rel="preload"> for the model and the quill into the HTML head, so they start
  // downloading before hydration instead of after the engine chunk has loaded.
  preloadLoginAssets();

  const t = useTranslations("landing");
  const tSite = useTranslations("site");
  const locale = useLocale();

  // Device clock. null on the server and on the first client render: the server does not know the visitor's time zone, so nothing
  // that depends on the hour is drawn until the browser has read its own clock.
  const [now, setNow] = useState<Date | null>(null);
  // Hour picked with the slider or `?t=`; null = live (follows `now`).
  const [manualHour, setManualHour] = useState<number | null>(null);
  // `?season=winter` previews another backdrop (designers).
  const [seasonOverride, setSeasonOverride] = useState<Season | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const loginButtonRef = useRef<HTMLButtonElement>(null);
  const closeLogin = useCallback(() => {
    setLoginOpen(false);
    window.requestAnimationFrame(() => loginButtonRef.current?.focus());
  }, []);

  // Build the login parchment (download, parse, GPU upload), decode the quill and load the login fonts as soon as the browser is idle
  // (at most 1 s after mount), so it is ready before the visitor clicks Login. Waiting for idle keeps it out of the first paint.
  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => preloadScrollLogin(), {
        timeout: 1000,
      });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(preloadScrollLogin, 150);
    return () => clearTimeout(id);
  }, []);
  // Free the warm WebGL context (and its GPU memory) when the landing page unmounts.
  useEffect(() => releaseScrollLogin, []);

  // Query parameters, read once on arrival:
  // - `?login=1` opens the login dialog (target of the "back to log in" links on forgot / reset password, `routes.loginDialog`); it is
  //   removed at once so a refresh does not reopen the dialog.
  // - `?t=<hour>` forces a time of day (designers: /?t=21). The clock ticker never writes the hour (the live hour is derived from `now`
  //   at render time), so it cannot overwrite the forced one.
  // - `?season=<season>` previews another backdrop.
  useEffect(() => {
    const url = new URL(window.location.href);
    const forced = parseFloat(url.searchParams.get("t") ?? "");
    if (Number.isFinite(forced)) setManualHour(((forced % 24) + 24) % 24);
    setSeasonOverride(parseSeason(url.searchParams.get("season")));
    if (url.searchParams.get("login") === "1") {
      url.searchParams.delete("login");
      window.history.replaceState(
        null,
        "",
        url.pathname + url.search + url.hash,
      );
      setLoginOpen(true);
    }
  }, []);

  // One ticker for both the Real Time label and the live sky.
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, CLOCK_TICK_MS);
    return () => clearInterval(id);
  }, []);

  const live = manualHour === null;
  const liveHour = now ? dateToHour(now) : null;
  const hour = manualHour ?? liveHour; // null until the device clock is known
  const ready = hour !== null;
  const ts = getTimeState(hour ?? FALLBACK_HOUR);
  const clock = now
    ? `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    : "";
  const sliderHour = hour ?? FALLBACK_HOUR;

  return (
    <div
      lang={locale}
      className="landing-typography relative h-dvh w-full overflow-hidden bg-[#10131f] select-none"
    >
      {/* backdrop: decorative (the title carries the meaning). The crop shifts left on phones and tablets so the wayfarer stays in view. */}
      <Image
        src={BACKDROPS[seasonOverride ?? siteSeason]}
        alt=""
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className="object-cover max-sm:object-[74%_50%] sm:max-[979px]:object-[65%_50%]"
        draggable={false}
      />

      {/* drifting mist layers */}
      <div
        className="landing-ambient pointer-events-none absolute inset-x-[-10%] bottom-0 h-[38vh] opacity-40 mix-blend-screen"
        style={MIST_STYLE}
      />

      {/* Everything that depends on the visitor's hour. Hidden until the device clock is known, then fades in once, so the first paint
          never shows the server's hour. */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
      >
        {ready && (
          <>
            {/* time-of-day colour grade */}
            <div
              className="absolute inset-0 transition-all duration-1000"
              style={{ background: ts.grade }}
            />
            <div
              className="absolute inset-0 transition-all duration-1000"
              style={{ background: ts.wash }}
            />

            {/* stars */}
            <Stars opacity={ts.stars} />

            {/* warm glows at night */}
            <div
              className="absolute inset-0 transition-opacity duration-1000"
              style={{ opacity: ts.windowGlow }}
            >
              {WINDOW_GLOWS.map((w, i) => (
                <div
                  key={i}
                  className="landing-ambient absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    left: w.l,
                    top: w.t,
                    width: w.s,
                    height: w.s,
                    background: WINDOW_GLOW_BG,
                    animation: `candle-flicker ${3 + i * 1.3}s ease-in-out ${i * 0.7}s infinite`,
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* bottom vignette */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/60 to-transparent" />

      {/* top bar */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-5 sm:px-10">
        <Link
          href={routes.home}
          data-typo="brand"
          className="text-[11px] tracking-[0.5em] text-amber-100/80 uppercase transition hover:text-amber-100"
        >
          {tSite("whatever")}
        </Link>
        <LanguageSwitcher tone="night" />
      </header>

      <div
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{ background: TITLE_SCRIM_BG }}
      />

      {/* centre title */}
      <main className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
        <p
          data-typo="welcome"
          className="rise-in leading-8 tracking-[0.55em] text-[#f1e8d8]/85 uppercase sm:leading-9"
          style={{
            textShadow: "0 2px 6px rgba(0,0,0,.7), 0 2px 24px rgba(0,0,0,.7)",
          }}
        >
          {t("welcome")}
        </p>
        <h1
          data-typo="title"
          className="rise-in-1 mt-3 text-[13vw] leading-[1.05] tracking-[0.06em] text-[#f2ead9] uppercase sm:text-[9vw] lg:text-[6vw]"
          style={{
            textShadow:
              "0 2px 8px rgba(0,0,0,.75), 0 2px 34px rgba(0,0,0,.7), 0 0 60px rgba(233,196,106,.18)",
          }}
        >
          {t("title")}
        </h1>
        <p
          data-typo="subtitle"
          className="rise-in-2 mt-6 text-xs font-normal tracking-[0.20em] text-amber-50 uppercase"
          style={{
            textShadow: "0 1px 6px rgba(0,0,0,.85), 0 1px 14px rgba(0,0,0,.7)",
          }}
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
          <Link
            href={routes.signup}
            data-typo="auth"
            className={AUTH_BTN}
            style={AUTH_BTN_STYLE}
          >
            <span>{t("signUp")}</span>
          </Link>
        </div>
      </main>

      {/* time scrubber (fades in with the sky: its position and icon depend on the visitor's hour) */}
      <footer
        className={`absolute inset-x-0 bottom-0 z-20 px-6 pb-7 transition-opacity duration-700 sm:px-10 ${ready ? "opacity-100" : "opacity-0"}`}
      >
        <div className="mx-auto flex max-w-xl flex-col gap-2">
          {/* relative z-10: stays above the slider's enlarged click area, which reaches a few px up */}
          <div
            data-typo="realtime"
            className="relative z-10 flex items-center justify-center text-[10px] font-light tracking-[0.25em] text-amber-100/40 uppercase"
          >
            <button
              type="button"
              aria-pressed={live}
              // Turning live off keeps the sky where it is; turning it on follows the device clock again.
              onClick={() =>
                setManualHour(live ? (liveHour ?? FALLBACK_HOUR) : null)
              }
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1 transition ${
                live
                  ? "text-amber-100/90"
                  : "text-amber-100/45 hover:text-amber-100/80"
              }`}
            >
              {t("realTime", { time: formatClock(clock, locale) }).trimEnd()}
            </button>
          </div>
          <TimeSlider
            hour={sliderHour}
            label={t("timeLabel")}
            valueText={formatClock(hourToClock(sliderHour), locale)}
            onChange={setManualHour}
          />
        </div>
      </footer>

      {loginOpen && <LoginModal onClose={closeLogin} />}
    </div>
  );
}
