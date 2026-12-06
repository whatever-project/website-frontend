"use client"

import dynamic from "next/dynamic"
import PageSwitchExtras from "../_components/PageSwitchExtras"

/**
 * Aethermoor-family skeleton page #4. Ported from the attached project eg4 (Vite + tRPC) with mock data instead of the API:
 * see CONTEXT.md in the parent folder, section "Observatory pages". Separate route from /draft/skeleton-mockup (untouched).
 * The home component renders in the browser only (ssr: false): it uses the current time and random values, which would not match server HTML.
 */
const Home = dynamic(() => import("./_components/Home"), { ssr: false })

export default function ObservatorySkeletonPage4() {
  return (
    <div className="eg4-root">
      {/* Fonts of the original site (it @imported them from Google Fonts in its CSS). */}
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;500;600;700&family=Noto+Serif+Thai:wght@400;500;600;700;800&display=swap" />
      <Home />
      <PageSwitchExtras />
    </div>
  )
}
