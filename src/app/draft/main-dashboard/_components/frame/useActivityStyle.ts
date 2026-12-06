"use client"

import { useSyncExternalStore } from "react"

/**
 * Preview choice to compare four designs of the "Latest activity" paper (home/ChronicleNotices.tsx):
 *   "dashed" = the first design (dashed dividers, outlined pill for the board), "ledger" = no frames or dividers, plain type like a ledger,
 *   
 * Same pattern as the other preview flags (external store; server render and first client render use DEFAULT; the saved choice in localStorage is applied after hydration).
 */
export type ActivityStyle = "dashed" | "ledger" | "mix" | "mix2"
export const ACTIVITY_STYLES: readonly [ActivityStyle, string][] = [["dashed", "เส้นประ"], ["ledger", "บัญชี"], ["mix", "เมนู"], ["mix2", "เมนู (ไม่มีเงา)"]]
const DEFAULT: ActivityStyle = "ledger"
const STORE_KEY = "md-activity-style"
let current: ActivityStyle | null = null
const listeners = new Set<() => void>()

function getSnapshot(): ActivityStyle {
  if (current === null) {
    try {
      const v = window.localStorage.getItem(STORE_KEY)
      current = v === "ledger" || v === "mix" || v === "mix2" || v === "dashed" ? v : DEFAULT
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

export function setActivityStyle(next: ActivityStyle) {
  current = next
  try {
    window.localStorage.setItem(STORE_KEY, next)
  } catch {
    /* blocked storage: lasts until reload */
  }
  listeners.forEach((fn) => fn())
}

export function useActivityStyle(): [ActivityStyle, (next: ActivityStyle) => void] {
  return [useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT), setActivityStyle]
}
