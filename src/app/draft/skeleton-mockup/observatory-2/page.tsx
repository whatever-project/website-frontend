import PageSwitchExtras from "../_components/PageSwitchExtras"
import Home from "./_components/Home"

/**
 * Aethermoor — skeleton page #2. Ported from the attached project eg2 (Vite + tRPC) with mock data instead of the API:
 * see CONTEXT.md in the parent folder, section "Observatory pages". Separate route from /draft/skeleton-mockup (untouched).
 */
export default function ObservatorySkeletonPage2() {
  return (
    <div className="eg2-root">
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
