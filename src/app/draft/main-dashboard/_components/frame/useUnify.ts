"use client"

import { useSyncExternalStore } from "react"

/**
 * Preview switch to compare the middle of the page with and without a "one set" treatment: the Emergency card, the newspaper, the patch paper and the threads paper keep their own graphics,
 * but share one gold rim light + the same cast shadow, a gold pin on each paper, and the same slow floating motion (staggered). Off = the cards as they were.
 * Same pattern as the other preview flags (external store; server render and first client render use DEFAULT; a saved choice in localStorage is applied after hydration).
 */
const DEFAULT = false
const STORE_KEY = "md-unify"
let current: boolean | null = null
const listeners = new Set<() => void>()

function getSnapshot(): boolean {
  if (current === null) {
    try {
      const v = window.localStorage.getItem(STORE_KEY)
      current = v === null ? DEFAULT : v === "1"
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

export function setUnify(next: boolean) {
  current = next
  try {
    window.localStorage.setItem(STORE_KEY, next ? "1" : "0")
  } catch {
    /* blocked storage: lasts until reload */
  }
  listeners.forEach((fn) => fn())
}

export function useUnify(): [boolean, (next: boolean) => void] {
  return [useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT), setUnify]
}
