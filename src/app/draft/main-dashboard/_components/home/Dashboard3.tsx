"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { LuChevronLeft as ChevronLeft, LuChevronRight as ChevronRight, LuHouse as Home, LuNewspaper as Newspaper, LuUsers as Users } from "react-icons/lu"
import { useDraftLang } from "@/components/DraftLang"
import { useSkeleton } from "../SkeletonContext"
import { EMERGENCY_EVENT_BY_LANG } from "../../_mock/emergencyEvent"
import EmergencyEventNoticeCard from "./EmergencyEventNoticeCard"
import ChronicleNotices from "./ChronicleNotices"
import ChronicleNewspaper from "./ChronicleNewspaper"
import MagicalMoments from "./MagicalMoments"

/**
 * "Dashboard 3": ONE fixed game-like screen instead of a scrolling page. The cards made for Dashboard 1-2 are re-composed into three pages
 * (1: a scene like a game hub: the newspaper on a desk | the emergency card on a pedestal | the notice board with the patch and activity papers pinned; 2: the newspaper in full; 3: the arc of latest repliers); the next / previous buttons (or the arrow keys,
 * or the tabs at the bottom) slide the whole row of cards to the next page. It is rendered inside the Hero (`overlay` slot), so the painted sky,
 * the navigation and the frame are the same as the rest of the page. Styles: _styles/dashboard3.css (scoped to .d3). Preview switch "Dashboard 3".
 */
const PAGES = [
  { id: "scene", icon: Home, en: "Main Hall", th: "ลานประกาศ", sub: { en: "Notices · Emergency · News", th: "ประกาศ · เหตุการณ์ · ข่าว" } },
  { id: "chronicle", icon: Newspaper, en: "Chronicle", th: "หนังสือพิมพ์", sub: { en: "Read the full paper", th: "อ่านฉบับเต็ม" } },
  { id: "folk", icon: Users, en: "Townsfolk", th: "ชาวเมือง", sub: { en: "Latest replies", th: "ผู้ตอบล่าสุด" } },
] as const

/** Shrinks its content (CSS zoom, never enlarges) so a page always fits the area between the navigation and the dock, whatever the window height. */
function Fit({ children, paper }: { children: ReactNode; paper?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const o = box.current
    const i = inner.current
    if (!o || !i) return
    // paper: the newspaper is laid out by its width (zoom or a narrower box would make it re-flow), so it keeps its design width and is scaled with transform; other pages are shrunk as a whole with zoom
    const apply = (v: string) => (paper ? (i.style.transform = `scale(${v})`) : (i.style.zoom = v))
    const run = () => {
      apply("1")
      const f = Math.min(1, o.clientHeight / Math.max(1, i.offsetHeight), paper ? 1 : o.clientWidth / Math.max(1, i.scrollWidth))
      apply(String(Math.max(0.35, f)))
    }
    run()
    const ro = new ResizeObserver(run)
    ro.observe(o)
    document.fonts?.ready.then(run)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="d3-fit" ref={box}>
      <div className="d3-fit-in" ref={inner}>
        {children}
      </div>
    </div>
  )
}

export default function Dashboard3() {
  const { open } = useSkeleton()
  const { lang } = useDraftLang()
  const [page, setPage] = useState(0)
  const last = PAGES.length - 1
  const go = useCallback((n: number) => setPage(Math.max(0, Math.min(last, n))), [last])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return
      if (document.querySelector('[role="dialog"]')) return // a dialog is open: leave the keys to it
      setPage((p) => Math.max(0, Math.min(last, p + (e.key === "ArrowRight" ? 1 : -1))))
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [last])

  return (
    <div className="d3" data-page={page}>
      <div className="d3-viewport">
        <div className="d3-track" style={{ "--d3-page": page } as React.CSSProperties}>
          <section className={`d3-page d3-page--scene${page === 0 ? " is-active" : ""}`} aria-hidden={page !== 0} inert={page !== 0}>
            <Fit>
              <div className="d3-scene">
                {/* left: the newspaper lying on a reading desk */}
                <div className="d3-desk">
                  <div className="d3-desk-np md-feature-np">
                    <ChronicleNewspaper />
                  </div>
                  <i className="d3-desk-top" aria-hidden />
                  <i className="d3-desk-leg d3-desk-leg--l" aria-hidden />
                  <i className="d3-desk-leg d3-desk-leg--r" aria-hidden />
                </div>
                {/* centre: the emergency card hovering over a pedestal under a gold ring with floating crystals */}
                <div className="d3-stage">
                  <div className="d3-halo" aria-hidden>
                    <i className="d3-ring" />
                    <i className="d3-gem d3-gem--1" />
                    <i className="d3-gem d3-gem--2" />
                    <i className="d3-gem d3-gem--3" />
                    <i className="d3-gem d3-gem--4" />
                  </div>
                  <div className="d3-emg">
                    <EmergencyEventNoticeCard data={EMERGENCY_EVENT_BY_LANG[lang]} onButtonClick={() => open("emergency")} />
                  </div>
                  <div className="d3-pedestal" aria-hidden>
                    <i className="d3-beam" />
                    <i className="d3-disc d3-disc--top" />
                    <i className="d3-disc d3-disc--base" />
                  </div>
                </div>
                {/* right: a wooden notice board with the two papers pinned on it */}
                <div className="d3-board">
                  <header className="d3-board-sign">
                    <span aria-hidden>✦</span>
                    <b>{lang === "en" ? "Notice & Quest" : "ประกาศ & ภารกิจ"}</b>
                    <small>{lang === "en" ? "THE NOTICE BOARD" : "NOTICE & QUEST"}</small>
                  </header>
                  <div className="d3-board-panel">
                    <div className="d3-board-in">
                      <ChronicleNotices />
                    </div>
                  </div>
                  <i className="d3-board-post d3-board-post--l" aria-hidden />
                  <i className="d3-board-post d3-board-post--r" aria-hidden />
                </div>
              </div>
            </Fit>
          </section>
          <section className={`d3-page d3-page--chronicle${page === 1 ? " is-active" : ""}`} aria-hidden={page !== 1} inert={page !== 1}>
            <Fit paper>
              <div className="d3-np md-feature-np">
                <ChronicleNewspaper />
              </div>
            </Fit>
          </section>
          <section className={`d3-page d3-page--folk${page === 2 ? " is-active" : ""}`} aria-hidden={page !== 2} inert={page !== 2}>
            <div className="d3-folk">
              <div className="md-arc-zone">
                <MagicalMoments />
              </div>
            </div>
          </section>
        </div>
      </div>

      <button type="button" className="d3-arrow d3-arrow--prev" onClick={() => go(page - 1)} disabled={page === 0} aria-label={lang === "en" ? "Previous page" : "หน้าก่อนหน้า"}>
        <ChevronLeft aria-hidden />
      </button>
      <button type="button" className="d3-arrow d3-arrow--next" onClick={() => go(page + 1)} disabled={page === last} aria-label={lang === "en" ? "Next page" : "หน้าถัดไป"}>
        <ChevronRight aria-hidden />
      </button>

      <nav className="d3-dock" aria-label={lang === "en" ? "Dashboard pages" : "หน้าของแดชบอร์ด"}>
        <div className="d3-tabs">
          {PAGES.map((p, i) => {
            const Icon = p.icon
            return (
              <button type="button" key={p.id} className={`d3-tab${i === page ? " is-on" : ""}`} onClick={() => go(i)} aria-current={i === page ? "page" : undefined}>
                <Icon aria-hidden />
                <span>
                  <b>{lang === "en" ? p.en : p.th}</b>
                  <small>{p.sub[lang]}</small>
                </span>
              </button>
            )
          })}
        </div>
        <div className="d3-pager" aria-live="polite">
          <i aria-hidden>◆</i>
          <span>
            {page + 1} / {PAGES.length}
          </span>
          <i aria-hidden>◆</i>
        </div>
      </nav>
    </div>
  )
}
