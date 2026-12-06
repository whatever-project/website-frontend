"use client"

import dynamic from "next/dynamic"
import PageSwitchExtras from "../_components/PageSwitchExtras"
import "./_styles/observatory.css"

/**
 * Aethermoor-family skeleton page #3. Ported from the attached project eg3 (Vite + tRPC) with mock data instead of the API:
 * see CONTEXT.md in the parent folder, section "Observatory pages". Separate route from /draft/skeleton-mockup (untouched).
 * The home component renders in the browser only (ssr: false): it uses the current time and random values, which would not match server HTML.
 */
const Home = dynamic(() => import("./_components/Home"), { ssr: false })

export default function ObservatorySkeletonPage3() {
  return (
    <div className="eg3-root">
      {/* Fonts of the original site (it @imported them from Google Fonts in its CSS). */}
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Thai:wght@300;400;500;600&family=Noto+Serif+Thai:wght@400;500;600&display=swap" />
      <Home />
      <PageSwitchExtras />
    </div>
  )
}
