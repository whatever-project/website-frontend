"use client"

import { useSyncExternalStore } from "react"

/**
 * Preview choice to compare three designs of the "Patch update" paper under the Emergency card:
 *   "notice" = the Ministry public notice (black ink on the announcement parchment), "cert" = the Ministry certificate (cream paper, gold crest, red stamp),
 *   "lilac"  = the lilac "BEWARE" poster (lilac paper, gold foil title, outlined headline).
 * Same pattern as the other preview flags (external store; server render and first client render use DEFAULT; a saved choice in localStorage is applied after hydration).
 */
export type NoticeStyle = "notice" | "cert" | "lilac"
export const NOTICE_STYLES: readonly [NoticeStyle, string][] = [["notice", "ดำ"], ["cert", "ใบรับรอง"], ["lilac", "ม่วง"]]
const DEFAULT: NoticeStyle = "notice"
const STORE_KEY = "md-notice-style"
let current: NoticeStyle | null = null
const listeners = new Set<() => void>()

function getSnapshot(): NoticeStyle {
  if (current === null) {
    try {
      const v = window.localStorage.getItem(STORE_KEY)
      current = v === "cert" || v === "lilac" || v === "notice" ? v : DEFAULT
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

export function setNoticeStyle(next: NoticeStyle) {
  current = next
  try {
    window.localStorage.setItem(STORE_KEY, next)
  } catch {
    /* blocked storage: lasts until reload */
  }
  listeners.forEach((fn) => fn())
}

export function useNoticeStyle(): [NoticeStyle, (next: NoticeStyle) => void] {
  return [useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT), setNoticeStyle]
}
