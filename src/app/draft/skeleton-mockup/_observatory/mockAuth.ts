"use client"

import { useSyncExternalStore } from "react"

/**
 * Mock of the attached project's `useAuth()` (Kimi OAuth). No network: "login" just flips a flag so the member-only flows (pin a notice, add to a quest, RSVP)
 * can be tried. Starts logged out, like a visitor. Not persisted.
 */
let signedIn = false
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
const set = (v: boolean) => {
  signedIn = v
  listeners.forEach((fn) => fn())
}

export function useMockAuth() {
  const isAuthenticated = useSyncExternalStore(subscribe, () => signedIn, () => false)
  return {
    isAuthenticated,
    isLoading: false,
    user: isAuthenticated ? { name: "นักเดินทางทดลอง" } : null,
    login: () => set(true),
    logout: () => set(false),
  }
}
