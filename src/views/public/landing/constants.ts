import type { CSSProperties } from "react"

export type Season = "spring" | "summer" | "autumn" | "winter"

/**
 * One backdrop per season: the same 1670 x 941 picture (wayfarer walking up to the arch), repainted. The time of day is not a separate
 * picture: the colour grade from `getTimeState` tints it. Swapped by deploy for now (admin-managed later, see docs/handoffs/landing/API-TODO.md).
 */
export const BACKDROPS: Record<Season, string> = {
  spring: "/assets/landing-spring.webp",
  summer: "/assets/landing-summer.webp",
  autumn: "/assets/landing-autumn.webp",
  winter: "/assets/landing-winter.webp",
}

/** Month (1-12, in the site time zone `TIME_ZONE`) -> season. Northern-hemisphere meteorological seasons; change the months here. */
export const SEASON_BY_MONTH: Record<number, Season> = {
  1: "winter",
  2: "winter",
  3: "spring",
  4: "spring",
  5: "spring",
  6: "summer",
  7: "summer",
  8: "summer",
  9: "autumn",
  10: "autumn",
  11: "autumn",
  12: "winter",
}

/** Hour drawn before the visitor's clock is known (server render): only used for the slider position, which is hidden until then. */
export const FALLBACK_HOUR = 12

/** How often the device clock is read (Real Time label and, while live, the sky). */
export const CLOCK_TICK_MS = 5_000

// Both auth buttons share one size; nowrap keeps the label on a single line.
// Font, weight, letter-spacing and the text scale come from data-typo="auth" in src/styles/globals.css (".landing-typography", it wins over `.gallery-btn`'s own
// font-family); no inline fontFamily and no tracking utility here. The label must sit in a <span>: the scale is applied to it.
export const AUTH_BTN =
  "gallery-btn inline-flex h-12 w-52 items-center justify-center whitespace-nowrap px-4 uppercase text-center text-base"
export const AUTH_BTN_STYLE: CSSProperties = {
  background: "rgba(12, 14, 22, 0.55)", // darker than .gallery-btn so labels stay legible on a bright backdrop
  textShadow: "0 1px 10px rgba(0,0,0,.8)",
}

export const MIST_STYLE: CSSProperties = {
  background:
    "radial-gradient(60% 100% at 30% 100%, rgba(200,220,255,.35), transparent 70%), radial-gradient(50% 100% at 75% 100%, rgba(210,225,255,.28), transparent 70%)",
  animation: "mist-drift 26s ease-in-out infinite alternate",
}

/** Soft dark scrim behind the title block so text stays readable on the bright daytime backdrop. */
export const TITLE_SCRIM_BG =
  "radial-gradient(55% 45% at 50% 52%, rgba(10,12,22,.62) 0%, rgba(10,12,22,.35) 55%, transparent 100%)"

/** Warm glows at night, in % of the viewport (`l`, `t`) and px (`s`). Placed for the old village backdrop. */
export const WINDOW_GLOWS = [
  { l: "56%", t: "62%", s: 90 },
  { l: "79%", t: "66%", s: 120 },
  { l: "87%", t: "60%", s: 80 },
  { l: "41%", t: "70%", s: 70 },
]
export const WINDOW_GLOW_BG = "radial-gradient(circle, rgba(255,178,80,.55) 0%, rgba(255,150,50,.22) 45%, transparent 70%)"
