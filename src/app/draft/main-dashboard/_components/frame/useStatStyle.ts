"use client"

import { useSyncExternalStore } from "react"

/**
 * Preview choice of the reply-count / view-count pair at the right end of each thread in "Latest activity" (home/ChronicleNotices.tsx):
 *   "classic" = icon + number as now, "engraved" = icons and numbers engraved into the paper (Jim Thompson digits),
 *   "capsule" = each stat in a thin gold capsule, "stacked" = big number with a small caption (ตอบ / เข้าชม) under it.
 * Same pattern as the other preview flags (external store; server render and first client render use DEFAULT; the saved choice in localStorage is applied after hydration).
 */
export type StatStyle = "classic" | "engraved" | "capsule" | "stacked"
export const STAT_STYLES: readonly [StatStyle, string][] = [["classic", "แบบเดิม"], ["engraved", "สลักกระดาษ"], ["capsule", "แคปซูลทอง"], ["stacked", "เลขใหญ่+คำอธิบาย"]]
const DEFAULT: StatStyle = "classic"
const STORE_KEY = "md-stat-style"
let current: StatStyle | null = null
const listeners = new Set<() => void>()

function getSnapshot(): StatStyle {
  if (current === null) {
    try {
      const v = window.localStorage.getItem(STORE_KEY)
      current = v === "classic" || v === "engraved" || v === "capsule" || v === "stacked" ? v : DEFAULT
    } catch {
      current = DEFAULT
    }
  }
  return current
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function setStatStyle(next: StatStyle) {
  current = next
  try {
    window.localStorage.setItem(STORE_KEY, next)
  } catch {
    /* blocked storage: lasts until reload */
  }
  listeners.forEach((fn) => fn())
}

export function useStatStyle(): [StatStyle, (next: StatStyle) => void] {
  return [useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT), setStatStyle]
}
