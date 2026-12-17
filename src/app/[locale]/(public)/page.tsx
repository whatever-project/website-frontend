import LandingView from "@/views/public/landing"
import { getSeason } from "@/views/public/landing/functions/getSeason"
import { TIME_ZONE } from "@/i18n/timeZone"

// The backdrop follows the season in the site time zone. A cached render is refreshed at most an hour after it was made, so a new
// season shows within an hour of its first day.
export const revalidate = 3600

export default function Page() {
  return <LandingView season={getSeason(new Date(), TIME_ZONE)} />
}
