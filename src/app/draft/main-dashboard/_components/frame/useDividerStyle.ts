"use client"

import { useSyncExternalStore } from "react"

/**
 * Preview choice of the engraved divider between threads in "Latest activity" (home/ChronicleNotices.tsx, "เส้นประ" design):
 *   "long" = long dashes (12px dash, 6px gap), "tight" = long dashes with a smaller gap (12/3), "short" = small dashes (5/4), "solid" = a solid line.
 * Same pattern as the other preview flags (external store; server render and first client render use DEFAULT; the saved choice in localStorage is applied after hydration).
 */
export type DividerStyle = "long" | "tight" | "short" | "solid"
export const DIVIDER_STYLES: readonly [DividerStyle, string][] = [["long", "ประยาว"], ["tight", "ประยาว (ถี่)"], ["short", "ประสั้น"], ["solid", "เส้นทึบ"]]
const DEFAULT: DividerStyle = "long"
const STORE_KEY = "md-divider-style"
let current: DividerStyle | null = null
const listeners = new Set<() => void>()

function getSnapshot(): DividerStyle {
  if (current === null) {
    try {
      const v = window.localStorage.getItem(STORE_KEY)
      current = v === "long" || v === "tight" || v === "short" || v === "solid" ? v : DEFAULT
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

export function setDividerStyle(next: DividerStyle) {
  current = next
  try {
    window.localStorage.setItem(STORE_KEY, next)
  } catch {
    /* blocked storage: lasts until reload */
  }
  listeners.forEach((fn) => fn())
}

export function useDividerStyle(): [DividerStyle, (next: DividerStyle) => void] {
  return [useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT), setDividerStyle]
}
