// Mock data for the draft-only Season preview buttons (the Device pill on /draft/landing). NOT part of the live page:
// the live page picks its season on the server from the date (src/views/public/landing/constants.ts) and has no switcher.
import { BACKDROPS, type Season } from "../_utils/assets"

export interface SeasonOption {
  value: Season
  label: string
  /** Months (site time zone) that pick this season, same as SEASON_BY_MONTH in _utils/assets.ts. */
  months: string
  /** Backdrop file name, taken from BACKDROPS so it cannot drift from the real path. */
  file: string
}

const fileOf = (season: Season) => BACKDROPS[season].split("/").pop() ?? BACKDROPS[season]

export const SEASON_OPTIONS: SeasonOption[] = [
  { value: "spring", label: "Spring", months: "Mar-May", file: fileOf("spring") },
  { value: "summer", label: "Summer", months: "Jun-Aug", file: fileOf("summer") },
  { value: "autumn", label: "Autumn", months: "Sep-Nov", file: fileOf("autumn") },
  { value: "winter", label: "Winter", months: "Dec-Feb", file: fileOf("winter") },
]
