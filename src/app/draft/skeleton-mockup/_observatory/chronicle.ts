import dispatch from "./assets/aethermoor-dispatch.webp"
import bronn from "./assets/bronn.webp"
import lysander from "./assets/lysander.webp"
import mira from "./assets/mira.webp"
import seraphine from "./assets/seraphine.webp"

/** Image URLs of the attached project's /images/*.webp, imported statically (drafts never use public/). */
export const DISPATCH_IMAGE = dispatch.src

const avatarPaths: Record<string, string> = {
  mira: mira.src,
  seraphine: seraphine.src,
  bronn: bronn.src,
  lysander: lysander.src,
}

export function avatarFor(key: string) {
  return avatarPaths[key] ?? DISPATCH_IMAGE
}

export function formatDate(date: Date | string, withTime = false) {
  return new Intl.DateTimeFormat("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(date))
}

export function relativeTime(date: Date | string) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(date).getTime()) / 60000))
  if (minutes < 1) return "เมื่อครู่"
  if (minutes < 60) return `${minutes} นาทีที่แล้ว`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`
  return `${Math.floor(hours / 24)} วันที่แล้ว`
}

export const noticeLabels = {
  all: "ประกาศทั้งหมด",
  plot: "พล็อตเรื่อง",
  shop: "ร้านค้า",
  recruit: "รับสมัคร",
  other: "ทั่วไป",
} as const
