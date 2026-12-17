"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { getTimeState } from "@/utils/timeOfDay";
import { routes, DRAFT_PREFIX } from "@/config/routes";
import { FaGlobe } from "react-icons/fa";
import { MdSunny } from "react-icons/md";
import { BsMoonStarsFill } from "react-icons/bs";
import Stars from "./_components/landing/Stars";
import LoginModal from "./_components/login-ui/LoginModal";
import { preloadScrollLogin, releaseScrollLogin } from "./_components/login-ui/scroll/useScrollLoginAnimation";
import { preloadLoginAssets } from "./_components/login-ui/scroll/preloadLoginAssets";
import sliderStyles from "./_components/landing/TimeSlider.module.css";
import { COPY_BY_LANG, type DraftLang } from "./_mock/copy";
import { BACKDROPS, getSeason, parseSeason, type Season } from "./_utils/assets";
import { TIME_ZONE } from "@/i18n/timeZone";
import DevicePreviewHost from "./_components/draft-tools/DevicePreviewHost";
import DevicePreviewLauncher from "./_components/draft-tools/DevicePreviewLauncher";
import { DEV_PREVIEW_ENABLED } from "./_components/draft-tools/devPreviewFlag";
import { listenPreviewCommands, mergeCurrentSnapshot, reportPreviewStatus, setCurrentSnapshot, setEmbedded } from "./_components/draft-tools/previewBridge";
import { DEFAULT_SNAPSHOT, clearSnapshotParams, parsePreviewRoute, replacePreviewSearch, usePreviewRoute } from "./_components/draft-tools/previewRoute";

// Both auth buttons share one size; nowrap keeps the label on a single line.
// Font, weight, letter-spacing and the text scale come from data-typo="auth" in src/styles/globals.css (".landing-typography", it wins over `.gallery-btn`'s own
// font-family); no inline fontFamily and no tracking utility here. The label must sit in a <span>: the scale is applied to it.
const AUTH_BTN =
  "gallery-btn inline-flex h-12 w-52 items-center justify-center whitespace-nowrap px-4 uppercase text-center text-base";
const AUTH_BTN_STYLE = {
  background: "rgba(12, 14, 22, 0.55)", // darker than .gallery-btn so labels stay legible on a bright backdrop
  textShadow: "0 1px 10px rgba(0,0,0,.8)",
};

/**
 * The landing route. Normally it is just the landing page. In a development build only, the URL can switch it into the developer DEVICE
 * PREVIEW (see draft-tools/previewRoute.ts):
 *   ?device=...  the host: a toolbar plus an iframe of THIS SAME route at an exact device size (the landing page itself is not mounted
 *                in the host, so there is only ever one 3D engine: the one inside the iframe);
 *   ?embed=1     this is the real page inside that iframe: no preview chrome, driven by the host.
 */
export default function LandingDraftRoute() {
  // Runs during server rendering too: React writes <link rel="preload"> for the 53 MB model and the quill into the HTML head, so they start
  // downloading before hydration instead of after the engine chunk has loaded.
  preloadLoginAssets();
  const route = usePreviewRoute();
  if (route.device && !route.embed) return <DevicePreviewHost device={route.device} snapshot={route.snapshot} />;
  return <LandingDraft embed={route.embed} />;
}

/** 14.5 -> "14:30" (rounded to the minute first, so float steps do not come out one minute short). */
function hourToClock(hour: number) {
  const minutes = Math.round(hour * 60) % (24 * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Hour shown before the visitor's clock is known (server render): only places the slider, which is hidden until then. */
const FALLBACK_HOUR = 12;

function LandingDraft({ embed }: { embed: boolean }) {
  // Backdrop season from the site time zone (as the live page does on the server); `?season=winter` previews another one.
  const [siteSeason] = useState<Season>(() => getSeason(new Date(), TIME_ZONE));
  const [seasonOverride, setSeasonOverride] = useState<Season | null>(null);
  // Device clock: null on the server and the first client render, so nothing that depends on the visitor's hour is drawn until the
  // browser has read its own clock.
  const [now, setNow] = useState<Date | null>(null);
  // Hour picked with the slider or `?t=`; null = live (follows `now`).
  const [manualHour, setManualHour] = useState<number | null>(null);
  const [lang, setLang] = useState<DraftLang>("th");
  const COPY = COPY_BY_LANG[lang];
  const [loginOpen, setLoginOpen] = useState(false);
  const loginButtonRef = useRef<HTMLButtonElement>(null);
  const closeLogin = useCallback(() => {
    setLoginOpen(false);
    // On the normal page the preview selections carried over from a device preview apply to that one opening only.
    if (!parsePreviewRoute(window.location.search).embed) setCurrentSnapshot(null);
    window.requestAnimationFrame(() => loginButtonRef.current?.focus());
  }, []);

  // Draft-only Season buttons (Device pill): preview another backdrop. Written to `?season=` so it survives a reload and reaches the
  // device-preview iframe (the embed URL copies the query string); null = Auto (season of the site date).
  const changeSeason = useCallback((next: Season | null) => {
    setSeasonOverride(next);
    replacePreviewSearch((p) => (next ? p.set("season", next) : p.delete("season")));
  }, []);

  // Developer device preview only (a no-op in a production build and on a plain /draft/landing URL).
  //  - embedded (?embed=1): this page is the real page inside the host's iframe: apply the host's selections, report back, obey commands.
  //  - normal page opened with selections in the URL (coming back from a device): apply them once, then clean the URL.
  // The route is read from the URL here (not from props) because the first hydration pass always sees the neutral route.
  useEffect(() => {
    if (!DEV_PREVIEW_ENABLED) return;
    const route = parsePreviewRoute(window.location.search);
    if (route.device && !route.embed) return; // the host is about to replace this page
    if (route.embed) {
      setEmbedded(true);
      setCurrentSnapshot(route.snapshot);
      const open = route.snapshot.loginOpen ? window.setTimeout(() => setLoginOpen(true), 0) : undefined;
      reportPreviewStatus({ ready: true });
      const stop = listenPreviewCommands((command) => {
        mergeCurrentSnapshot(command);
        if (command.loginOpen === true) setLoginOpen(true);
        if (command.season !== undefined) changeSeason(command.season);
      });
      return () => {
        window.clearTimeout(open);
        stop();
        setEmbedded(false);
        setCurrentSnapshot(null);
      };
    }
    if (route.hasSnapshot) {
      setCurrentSnapshot(route.snapshot);
      // Applied from a timer, and the URL is cleaned in that same timer: React StrictMode runs this effect twice in development (run,
      // cleanup, run), so the second run must still find the URL untouched and schedule the same thing again.
      const apply = window.setTimeout(() => {
        if (route.snapshot.loginOpen) setLoginOpen(true);
        replacePreviewSearch(clearSnapshotParams);
      }, 0);
      return () => window.clearTimeout(apply);
    }
  }, [changeSeason]);

  // Build the login parchment (download, parse, GPU upload), decode the quill and load the login fonts as soon as the browser is idle
  // (at most 1 s after mount), so it is ready before the visitor clicks Login. Waiting for idle keeps it out of the first paint.
  // The raw downloads of the model and the quill already started at HTML time (preloadLoginAssets, called in LandingDraftRoute).
  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => preloadScrollLogin(), { timeout: 1000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(preloadScrollLogin, 150);
    return () => clearTimeout(id);
  }, []);
  // Free the warm WebGL context (and its GPU memory) when the landing page unmounts.
  useEffect(() => releaseScrollLogin, []);

  // `?t=<hour>` forces a time of day (designers: /draft/landing?t=21); `?season=<season>` previews another backdrop.
  // The clock below never writes the hour (the live hour is derived from `now`), so it cannot overwrite the forced one.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forced = parseFloat(params.get("t") ?? "");
    if (Number.isFinite(forced)) setManualHour(((forced % 24) + 24) % 24);
    setSeasonOverride(parseSeason(params.get("season")));
  }, []);

  // One ticker for the Real Time label and the live sky.
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 5_000);
    return () => clearInterval(id);
  }, []);

  const live = manualHour === null;
  const liveHour = now ? now.getHours() + now.getMinutes() / 60 : null;
  const hour = manualHour ?? liveHour; // null until the device clock is known
  const ready = hour !== null;
  const sliderHour = hour ?? FALLBACK_HOUR;
  const ts = getTimeState(sliderHour);
  const clock = now ? `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}` : "";

  return (
    <div lang={lang} className="landing-typography relative h-dvh w-full overflow-hidden bg-[#10131f] select-none">
      {/* backdrop, one per season: decorative (the title carries the meaning) */}
      <img
        src={BACKDROPS[seasonOverride ?? siteSeason]}
        alt=""
        className="absolute inset-0 h-full w-full object-cover max-sm:object-[74%_50%] sm:max-[979px]:object-[65%_50%]"
        draggable={false}
      />

      {/* drifting mist layers */}
      <div
        className="landing-ambient pointer-events-none absolute inset-x-[-10%] bottom-0 h-[38vh] opacity-40 mix-blend-screen"
        style={{
          background:
            "radial-gradient(60% 100% at 30% 100%, rgba(200,220,255,.35), transparent 70%), radial-gradient(50% 100% at 75% 100%, rgba(210,225,255,.28), transparent 70%)",
          animation: "mist-drift 26s ease-in-out infinite alternate",
        }}
      />

      {/* Everything that depends on the visitor's hour: hidden until the device clock is known, then fades in once. */}
      <div className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
        {ready && (
          <>
            {/* time-of-day colour grade */}
            <div
              className="pointer-events-none absolute inset-0 transition-all duration-1000"
              style={{ background: ts.grade }}
            />
            <div
              className="pointer-events-none absolute inset-0 transition-all duration-1000"
              style={{ background: ts.wash }}
            />

            {/* stars */}
            <Stars opacity={ts.stars} />

            {/* warm window glows at night */}
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
              style={{ opacity: ts.windowGlow }}
            >
              {[
                { l: "56%", t: "62%", s: 90 },
                { l: "79%", t: "66%", s: 120 },
                { l: "87%", t: "60%", s: 80 },
                { l: "41%", t: "70%", s: 70 },
              ].map((w, i) => (
                <div
                  key={i}
                  className="landing-ambient absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    left: w.l,
                    top: w.t,
                    width: w.s,
                    height: w.s,
                    background:
                      "radial-gradient(circle, rgba(255,178,80,.55) 0%, rgba(255,150,50,.22) 45%, transparent 70%)",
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

      {/* Developer device preview (dev builds only, normal page only, hidden while the login is open: its Preview panel has the same buttons).
          In the embedded page the host's own "Back to Dev Tools" badge is hidden so the simulated viewport shows the page, not dev chrome. */}
      {!embed && !loginOpen && (
        <DevicePreviewLauncher
          snapshot={{ ...DEFAULT_SNAPSHOT, uiLang: lang }}
          season={seasonOverride}
          siteSeason={siteSeason}
          onSeasonChange={changeSeason}
        />
      )}
      {embed && <style>{`a[href="/draft/dev-tools"] { display: none !important; }`}</style>}

      {/* top bar */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href={`${DRAFT_PREFIX}/landing`} data-typo="brand" className="text-[11px] tracking-[0.5em] text-amber-100/80 uppercase transition hover:text-amber-100">
          {COPY.whatever}
        </Link>
        {/* Draft-local toggle: the shared LanguageSwitcher renders nothing on /draft/*, so it swaps mock copy instead */}
        <button
          type="button"
          onClick={() => setLang((l) => (l === "th" ? "en" : "th"))}
          aria-label={
            lang === "th" ? "Switch to English" : "เปลี่ยนเป็นภาษาไทย"
          }
          data-typo="langtoggle"
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-amber-100/30 px-3 py-1 text-[11px] tracking-[0.2em] whitespace-nowrap text-amber-100/80 uppercase transition hover:border-amber-100/60 hover:text-amber-50"
        >
          <span aria-hidden className="text-sm leading-none tracking-normal">
            <FaGlobe />
          </span>
          {lang}
        </button>
      </header>

      {/* soft dark scrim behind the title block so text stays readable on the bright daytime backdrop */}
      <div
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{
          background:
            "radial-gradient(55% 45% at 50% 52%, rgba(10,12,22,.62) 0%, rgba(10,12,22,.35) 55%, transparent 100%)",
        }}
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
          {COPY.welcome}
        </p>
        <h1
          data-typo="title"
          className="rise-in-1 mt-3 text-[13vw] leading-[1.05] tracking-[0.06em] text-[#f2ead9] uppercase sm:text-[9vw] lg:text-[6vw]"
          style={{
            textShadow:
              "0 2px 8px rgba(0,0,0,.75), 0 2px 34px rgba(0,0,0,.7), 0 0 60px rgba(233,196,106,.18)",
          }}
        >
          {COPY.title}
        </h1>
        <p
          data-typo="subtitle"
          className="rise-in-2 mt-6 text-xs font-normal tracking-[0.20em] text-amber-50 uppercase"
          style={{
            textShadow: "0 1px 6px rgba(0,0,0,.85), 0 1px 14px rgba(0,0,0,.7)",
          }}
        >
          {COPY.subtitle}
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
            <span>{COPY.logIn}</span>
          </button>
          <Link
            href={`${DRAFT_PREFIX}${routes.signup}`}
            data-typo="auth"
            className={AUTH_BTN}
            style={AUTH_BTN_STYLE}
          >
            <span>{COPY.signUp}</span>
          </Link>
        </div>
      </main>

      {/* time scrubber (fades in with the sky: its position and icon depend on the visitor's hour) */}
      <footer
        className={`absolute inset-x-0 bottom-0 z-20 px-6 pb-7 transition-opacity duration-700 sm:px-10 ${ready ? "opacity-100" : "opacity-0"}`}
      >
        <div className="mx-auto flex max-w-xl flex-col gap-2">
          {/* relative z-10: stays above the slider's enlarged click area, which reaches a few px up */}
          <div data-typo="realtime" className="relative z-10 flex items-center justify-center text-[10px] font-light tracking-[0.25em] text-amber-100/40 uppercase">
            <button
              type="button"
              aria-pressed={live}
              // Turning live off keeps the sky where it is; turning it on follows the device clock again.
              onClick={() => setManualHour(live ? (liveHour ?? FALLBACK_HOUR) : null)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1 transition ${
                live
                  ? "text-amber-100/90"
                  : "text-amber-100/45 hover:text-amber-100/80"
              }`}
            >
              {COPY.realTime(clock)}
            </button>
          </div>
          <div className={sliderStyles.wrap}>
            <input
              type="range"
              min={0}
              max={24}
              step={0.05}
              value={sliderHour}
              onChange={(e) => setManualHour(parseFloat(e.target.value))}
              className={`sun-slider ${sliderStyles.timeSlider}`}
              aria-label={COPY.timeLabel}
              aria-valuetext={hourToClock(sliderHour)}
            />
            {/* Icon follows the thumb: sun 06:00-18:00, moon 18:01-05:59 */}
            {sliderHour >= 6 && sliderHour <= 18 ? (
              <MdSunny
                aria-hidden
                className={`${sliderStyles.icon} ${sliderStyles.sun}`}
                style={{ "--pos": sliderHour / 24 } as CSSProperties}
              />
            ) : (
              <BsMoonStarsFill
                aria-hidden
                className={`${sliderStyles.icon} ${sliderStyles.moon}`}
                style={{ "--pos": sliderHour / 24 } as CSSProperties}
              />
            )}
          </div>
        </div>
      </footer>

      {loginOpen && <LoginModal onClose={closeLogin} lang={lang} />}
    </div>
  );
}
