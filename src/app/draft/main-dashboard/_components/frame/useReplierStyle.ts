"use client"

import { useSyncExternalStore } from "react"

/**
 * Preview choice of the "last replier + time" line under each thread title in "Latest activity" (home/ChronicleNotices.tsx).
 * Kept as options so the other styles can be reused elsewhere later:
 *   "plain" = bold name, small dot, quiet 12px time (the chosen default), "ornate" = Jim Thompson name, gold diamond, time in a gold tag,
 *   "caps" = spaced capitals, short gold rule, time in Jim Thompson, "initial" = gold illuminated first letter, flat gold diamond, quiet time.
 * Same pattern as the other preview flags (external store; server render and first client render use DEFAULT; the saved choice in localStorage is applied after hydration).
 */
export type ReplierStyle = "plain" | "ornate" | "caps" | "initial"
export const REPLIER_STYLES: readonly [ReplierStyle, string][] = [["plain", "ธรรมดา"], ["ornate", "ป้ายเวลาทอง"], ["caps", "ตัวพิมพ์ใหญ่"], ["initial", "อักษรทองตัวแรก"]]
const DEFAULT: ReplierStyle = "plain"
const STORE_KEY = "md-replier-style"
let current: ReplierStyle | null = null
const listeners = new Set<() => void>()

function getSnapshot(): ReplierStyle {
  if (current === null) {
    try {
      const v = window.localStorage.getItem(STORE_KEY)
      current = v === "plain" || v === "ornate" || v === "caps" || v === "initial" ? v : DEFAULT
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

export function setReplierStyle(next: ReplierStyle) {
  current = next
  try {
    window.localStorage.setItem(STORE_KEY, next)
  } catch {
    /* blocked storage: lasts until reload */
  }
  listeners.forEach((fn) => fn())
}

export function useReplierStyle(): [ReplierStyle, (next: ReplierStyle) => void] {
  return [useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT), setReplierStyle]
}
