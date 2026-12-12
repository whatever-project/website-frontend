/** "14:07" -> "14:07" (Thai, 24 h) or "02:07 PM" (English, 12 h; hour always two digits). Formatted by hand: toLocaleTimeString differs between runtimes. */
export function formatClock(time24: string, locale: string): string {
  if (locale !== "en") return time24
  const match = /^(\d{1,2}):(\d{2})$/.exec(time24)
  if (!match) return time24
  const hour = Number(match[1])
  return `${String(hour % 12 || 12).padStart(2, "0")}:${match[2]} ${hour < 12 ? "AM" : "PM"}`
}
