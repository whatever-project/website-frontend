"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { buttonClass } from "./previewStyles"

/** Draft pages the "Preview state" panel can jump between. Add a row here when a new draft should be reachable from the panel. */
const PAGES = [
  { href: "/draft/skeleton-mockup", label: "Example 1 (skeleton-mockup)" },
  { href: "/draft/skeleton-mockup/observatory-1", label: "Example 2 (celestial 1)" },
  { href: "/draft/skeleton-mockup/observatory-3", label: "Example 3 (celestial 2)" },
  { href: "/draft/skeleton-mockup/observatory-2", label: "Example 4 (newspaper)" },
  { href: "/draft/skeleton-mockup/observatory-4", label: "Example 5 (game hud)" },
  { href: "/draft/skeleton-mockup/observatory-5", label: "Example 6 (botanical)" },
  { href: "/draft/main-dashboard", label: "Main Dashboard" },
]

/** "เลือกหน้า" buttons for the shared draft Preview-state panel. Render it inside <PreviewExtras>. The device query is dropped on purpose (each page starts in desktop view). */
export default function PreviewPageSwitch() {
  const pathname = usePathname()
  return (
    <div className="grid gap-1.5">
      <span className="parch-label">เลือกหน้า</span>
      {PAGES.map((p) => (
        <Link key={p.href} href={p.href} aria-current={pathname === p.href ? "page" : undefined} className={`${buttonClass(pathname === p.href)} text-left`}>
          {p.label}
        </Link>
      ))}
    </div>
  )
}
