/** "14:07" -> "14:07" (Thai, 24 h) or "02:07 PM" (English, 12 h; hour always two digits). Formatted by hand: toLocaleTimeString differs between runtimes. */
export function formatClock(time24: string, locale: string): string {
  if (locale !== "en") return time24
  const match = /^(\d{1,2}):(\d{2})$/.exec(time24)
  if (!match) return time24
  const hour = Number(match[1])
  return `${String(hour % 12 || 12).padStart(2, "0")}:${match[2]} ${hour < 12 ? "AM" : "PM"}`
}

/** 14.5 -> "14:30". Rounds to the minute first, so float steps such as 7 + 7/60 do not come out one minute short. */
export function hourToClock(hour: number): string {
  const minutes = Math.round(hour * 60) % (24 * 60)
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`
}

/** Hour of the day as a fraction, from the device clock: 14:30 -> 14.5. */
export function dateToHour(date: Date): number {
  return date.getHours() + date.getMinutes() / 60
}
