"use client"

import { useEffect, useSyncExternalStore, type ReactNode } from "react"

/**
 * Page-specific switches for the draft "Preview state" panel (DevicePreviewBar). A page renders <PreviewExtras>...</PreviewExtras>; the content is handed to the panel
 * through this tiny store (no portal: the project has no react-dom types). The panel renders `usePreviewExtras()`; nothing shows where the panel does not exist.
 */
let extras: ReactNode = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((fn) => fn())

export function usePreviewExtras(): ReactNode {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
    () => extras,
    () => null,
  )
}

export default function PreviewExtras({ children }: { children: ReactNode }) {
  useEffect(() => {
    extras = children
    emit()
  }) // every render: the switches' own state changes the children
  useEffect(
    () => () => {
      extras = null
      emit()
    },
    [],
  )
  return null
}

/** A labelled on/off switch in the look of the preview panel (parchment, dark red when on). */
export function PreviewSwitch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex h-8 w-full cursor-pointer items-center justify-between gap-3 border border-[#b89a63] px-2.5 text-left text-[#6b5533] hover:border-[#8a6a35]"
    >
      <span>{label}</span>
      <span
        aria-hidden
        className={`relative inline-block h-3.5 w-7 shrink-0 rounded-full transition-colors ${checked ? "bg-[#5c1d17]" : "bg-[#c9ad77]"}`}
      >
        <span className={`absolute top-0.5 left-0.5 h-2.5 w-2.5 rounded-full bg-[#f6ecd2] transition-transform ${checked ? "translate-x-3.5" : ""}`} />
      </span>
    </button>
  )
}