"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, type PointerEvent, type MouseEvent } from "react"
import { routes, DRAFT_PREFIX, DRAFT_HUB } from "@/config/routes"

const POS_KEY = "draft-badge-pos"

/**
 * Floating button on every page.
 * Live page → "Go to Drafts" (draft hub). Draft page → "Back to Dev Tools" (draft hub).
 * Dev tools page itself → "Exit Drafts" (home).
 * On draft pages the button can be dragged out of the way (press and move; a click without moving still navigates). The position is remembered in localStorage
 * and kept inside the window. Applied straight to the element's style (no re-render).
 */
export default function DraftBadge() {
  const pathname = usePathname()
  const inDrafts = pathname === DRAFT_PREFIX || pathname.startsWith(`${DRAFT_PREFIX}/`)
  const onHub = pathname === DRAFT_HUB
  const ref = useRef<HTMLAnchorElement>(null)
  const drag = useRef<{ px: number; py: number; l: number; t: number; moved: boolean } | null>(null)
  const moved = useRef(false)

  const place = (l: number, t: number) => {
    const el = ref.current
    if (!el) return
    const left = Math.min(Math.max(0, l), Math.max(0, window.innerWidth - el.offsetWidth))
    const top = Math.min(Math.max(0, t), Math.max(0, window.innerHeight - el.offsetHeight))
    el.style.left = `${left}px`
    el.style.top = `${top}px`
    el.style.right = "auto"
    el.style.bottom = "auto"
  }

  useEffect(() => {
    if (!inDrafts) return
    try {
      const raw = window.localStorage.getItem(POS_KEY)
      const s = raw ? (JSON.parse(raw) as { l: number; t: number }) : null
      if (s && Number.isFinite(s.l) && Number.isFinite(s.t)) place(s.l, s.t)
    } catch {
      /* ignore */
    }
    const onResize = () => {
      const el = ref.current
      if (el?.style.left) place(parseFloat(el.style.left), parseFloat(el.style.top))
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [inDrafts, pathname])

  const href = onHub ? routes.home : DRAFT_HUB
  const label = onHub ? "✕ Exit Drafts" : inDrafts ? "↪ Back to Dev Tools" : "✎ Go to Drafts"

  const onDown = (e: PointerEvent<HTMLAnchorElement>) => {
    if (!inDrafts || e.button !== 0) return
    const r = e.currentTarget.getBoundingClientRect()
    drag.current = { px: e.clientX, py: e.clientY, l: r.left, t: r.top, moved: false }
    moved.current = false
  }
  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.px
    const dy = e.clientY - d.py
    if (!d.moved && Math.hypot(dx, dy) < 5) return
    if (!d.moved) {
      d.moved = true
      moved.current = true
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        /* pointer already gone */
      }
    }
    place(d.l + dx, d.t + dy)
  }
  const onUp = (e: PointerEvent<HTMLAnchorElement>) => {
    const d = drag.current
    drag.current = null
    if (d?.moved) {
      try {
        window.localStorage.setItem(POS_KEY, JSON.stringify({ l: parseFloat(e.currentTarget.style.left), t: parseFloat(e.currentTarget.style.top) }))
      } catch {
        /* ignore */
      }
    }
  }
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (moved.current) {
      e.preventDefault() // the click that ends a drag must not navigate
      moved.current = false
    }
  }

  return (
    <Link
      ref={ref}
      href={href}
      draggable={false}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onClick={onClick}
      title={inDrafts ? "ลากเพื่อย้ายตำแหน่งได้" : undefined}
      style={inDrafts ? { touchAction: "none", cursor: "grab" } : undefined}
      className="fixed right-4 bottom-4 z-50 rounded-full border border-[#8a6a35] bg-[#f2e7cb]/95 px-4 py-2 font-ui text-xs tracking-widest text-[#5d4626] uppercase shadow-[0_6px_18px_rgba(80,58,22,0.35)] transition hover:-translate-y-0.5 hover:text-[#3a2c1a]"
    >
      {label}
    </Link>
  )
}