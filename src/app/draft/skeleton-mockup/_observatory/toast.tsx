"use client"

import { useSyncExternalStore } from "react"

/** Tiny replacement for `sonner` (not installed here): `toast.success/error(text)` and a `<Toaster />` that shows the last few for ~3 s. */
type Item = { id: number; text: string; kind: "success" | "error" }
const EMPTY: Item[] = []
let items: Item[] = []
let counter = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((fn) => fn())

function push(kind: Item["kind"], text: string) {
  const id = ++counter
  items = [...items.slice(-2), { id, text, kind }]
  emit()
  setTimeout(() => {
    items = items.filter((i) => i.id !== id)
    emit()
  }, 3200)
}

export const toast = {
  success: (text: string) => push("success", text),
  error: (text: string) => push("error", text),
}

const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

/** Accepts sonner's props; only `position` (top / bottom) and `toastOptions.className` are honoured. A page's own CSS class (e.g. `.chronicle-toast`) can restyle the box. */
export function Toaster({ position = "bottom-center", toastOptions }: { position?: string; toastOptions?: { className?: string }; richColors?: boolean; closeButton?: boolean }) {
  const className = toastOptions?.className ?? ""
  const list = useSyncExternalStore(subscribe, () => items, () => EMPTY)
  const top = position.startsWith("top")
  return (
    <div aria-live="polite" style={{ position: "fixed", [top ? "top" : "bottom"]: 24, left: "50%", transform: "translateX(-50%)", zIndex: 100, display: "grid", gap: 8, pointerEvents: "none" }}>
      {list.map((t) => (
        <div
          key={t.id}
          role="status"
          className={className}
          style={{ padding: "12px 18px", fontSize: 14, borderRadius: 8, background: "#241c38", color: "#f6efe0", boxShadow: "0 8px 24px rgba(0,0,0,.35)", borderStyle: "solid", borderWidth: 1, borderColor: t.kind === "error" ? "#c0504a" : "#d6b77b" }}
        >
          {t.text}
        </div>
      ))}
    </div>
  )
}
