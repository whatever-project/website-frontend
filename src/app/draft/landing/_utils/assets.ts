// Every asset URL the landing draft uses, in one place.
//
//  Static images in public/assets, referenced by URL:
//   /assets/landing/quill/      the Midnight Arcane quill
//   /assets/landing-<season>.webp  the backdrop, one per season (same picture repainted), as on the live page
//
//  The parchment model is a BUNDLER asset, not a public/ file: it is resolved relative to this file with import.meta.url and
//  emitted with a hashed name. It cannot live in public/assets because src/proxy.ts (shared, outside this folder) routes every
//  request whose extension is not in its static list through i18n, and .glb is not in that list: /assets/....glb would be
//  rewritten to /en/assets/....glb and 404 (verified). Its Blender sources, older exports and previews are NOT here any more:
//  they were removed (recoverable from git history) and are not referenced by any code.

export type Season = "spring" | "summer" | "autumn" | "winter"

export const BACKDROPS: Record<Season, string> = {
  spring: "/assets/landing-spring.webp",
  summer: "/assets/landing-summer.webp",
  autumn: "/assets/landing-autumn.webp",
  winter: "/assets/landing-winter.webp",
}

/** Month (1-12, in the site time zone) -> season, as on the live page (src/views/public/landing/constants.ts). */
const SEASON_BY_MONTH: Record<number, Season> = {
  1: "winter", 2: "winter", 3: "spring", 4: "spring", 5: "spring", 6: "summer",
  7: "summer", 8: "summer", 9: "autumn", 10: "autumn", 11: "autumn", 12: "winter",
}

/** Season of `date` in `timeZone` (the site time zone, not the visitor's). */
export function getSeason(date: Date, timeZone: string): Season {
  return SEASON_BY_MONTH[Number(new Intl.DateTimeFormat("en-US", { timeZone, month: "numeric" }).format(date))]
}

/** `?season=winter` previews another backdrop; anything else is ignored. */
export function parseSeason(value: string | null): Season | null {
  return value !== null && Object.hasOwn(BACKDROPS, value) ? (value as Season) : null
}

export const QUILL_SRC = "/assets/landing/quill/midnight-arcane-quill.png"

export const PARCHMENT_GLB_URL = new URL("../_assets/scroll/Parchment_Rolling_Animation.glb", import.meta.url).href
