"use client"

import dynamic from "next/dynamic"
import PageSwitchExtras from "../_components/PageSwitchExtras"

/**
 * Example 6 (botanical): skeleton page ported from the attached project eg5 (Vite + tRPC "The Verdant Veil" conservatory home) with mock data instead of the API:
 * see CONTEXT.md in the parent folder, section "Observatory pages". Separate route from /draft/skeleton-mockup (untouched).
 * The home component renders in the browser only (ssr: false): it uses the current time, which would not match server HTML.
 */
const Home = dynamic(() => import("./_components/Home"), { ssr: false })

export default function ObservatorySkeletonPage5() {
  return (
    <div className="eg5-root">
      {/* Fonts of the original site (it @imported them from Google Fonts in its CSS). */}
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Noto+Sans+Thai:wght@400;500;600&family=Noto+Serif+Thai:wght@400;500;600;700&display=swap"
      />
      <Home />
      <PageSwitchExtras />
    </div>
  )
}
