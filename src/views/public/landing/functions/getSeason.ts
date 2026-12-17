import { BACKDROPS, SEASON_BY_MONTH, type Season } from "../constants"

/** Season of `date` as seen in `timeZone` (the site time zone, not the visitor's): picks the landing backdrop. */
export function getSeason(date: Date, timeZone: string): Season {
  const month = Number(new Intl.DateTimeFormat("en-US", { timeZone, month: "numeric" }).format(date))
  return SEASON_BY_MONTH[month]
}

/** `?season=winter` override for designers; anything else is ignored. */
export function parseSeason(value: string | null): Season | null {
  return value !== null && Object.hasOwn(BACKDROPS, value) ? (value as Season) : null
}
