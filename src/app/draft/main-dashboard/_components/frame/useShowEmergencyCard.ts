"use client"

import { useSyncExternalStore } from "react"

/**
 * Preview switch for the NEW Emergency Event Notice Card ("แสดงการ์ด Emergency Event (ใหม่)"). Independent of the original emergency cell and of
 * `showDashboardContent`. Same pattern as the other preview flags (external store; server render and first client render use DEFAULT; a saved
 * choice in localStorage is applied after hydration). Not a player setting.
 */
const DEFAULT = true
const STORE_KEY = "md-show-emergency-card"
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

export function setShowEmergencyCard(next: boolean) {
  current = next
  try {
    window.localStorage.setItem(STORE_KEY, next ? "1" : "0")
  } catch {
    /* blocked storage: lasts until reload */
  }
  listeners.forEach((fn) => fn())
}

export function useShowEmergencyCard(): [boolean, (next: boolean) => void] {
  return [useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT), setShowEmergencyCard]
}