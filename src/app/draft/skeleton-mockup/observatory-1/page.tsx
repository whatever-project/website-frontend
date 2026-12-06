import PageSwitchExtras from "../_components/PageSwitchExtras"
import Home from "./_components/Home"

/**
 * Aethermoor — skeleton page #1. Ported from the attached project eg1 (Vite + tRPC) with mock data instead of the API:
 * see CONTEXT.md in the parent folder, section "Observatory pages". Separate route from /draft/skeleton-mockup (untouched).
 */
export default function ObservatorySkeletonPage1() {
  return (
    <div className="eg1-root">
      {/* Fonts of the original site (it used @fontsource; Google Fonts here, like the main skeleton page). */}
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Marcellus&family=Noto+Sans+Thai:wght@400;500;600;700&family=Noto+Serif+Thai:wght@500;600;700&display=swap"
      />
      <Home />
      <PageSwitchExtras />
    </div>
  )
}
