"use client"

import { useSyncExternalStore } from "react"

/**
 * Preview switch for the bottom HUD bar (the "task bar": player, wallet, HP / Mana, clock and menus). Off = the bar is not rendered at all (the page shows only the sky, cards and frame).
 * Same pattern as the other preview flags (external store; server render and first client render use DEFAULT; a saved choice in localStorage is applied after hydration). Not a player setting.
 */
const DEFAULT = true
const STORE_KEY = "md-show-hud"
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

export function setShowHud(next: boolean) {
  current = next
  try {
    window.localStorage.setItem(STORE_KEY, next ? "1" : "0")
  } catch {
    /* blocked storage: lasts until reload */
  }
  listeners.forEach((fn) => fn())
}

export function useShowHud(): [boolean, (next: boolean) => void] {
  return [useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT), setShowHud]
}