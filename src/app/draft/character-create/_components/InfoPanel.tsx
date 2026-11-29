import { useEffect, useRef, useState, type ReactNode } from "react"
import { Flourish } from "@/components/Parchment"
import {
  GUIDE_BACKSTORY,
  INFO_TOPICS,
  STORY_SECTIONS,
  type GuideSection,
  type InfoTopicKey,
} from "../_mock/guideContent"
import "./info-panel.css"

interface InfoPanelProps {
  open: boolean
  /** which guide to show (kept while the dialog fades out) */
  topic: InfoTopicKey
  onClose: () => void
}

interface PanelTab {
  key: string
  label: string
  sections: GuideSection[]
}

/** Inline line icons (the repo has no icon package). 24×24, stroke = currentColor. */
function Icon({ children, size = 18, stroke = 1.5 }: { children: ReactNode; size?: number; stroke?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

const TOPIC_META: Record<InfoTopicKey, { eyebrow: string; caption: string; volume: string }> = {
  calendar: { eyebrow: "THE WHEEL OF THE YEAR", caption: "Chronology & seasons", volume: "I" },
  bloodline: { eyebrow: "BLOOD & LINEAGE", caption: "Ancestry registry", volume: "II" },
  backstory: { eyebrow: "THE CHARACTER'S TALE", caption: "Narrative notes", volume: "III" },
  story: { eyebrow: "ECHOES OF THE DRIFT", caption: "World introduction", volume: "IV" },
}

/** Backstory shows two tabs (guide + Story Intro); the other topics show one page. */
function getTabs(topic: InfoTopicKey): PanelTab[] {
  if (topic === "backstory") {
    return [
      { key: "guide", label: "คำแนะนำประวัติตัวละคร", sections: GUIDE_BACKSTORY },
      { key: "story", label: "Story Intro", sections: STORY_SECTIONS },
    ]
  }
  const t = INFO_TOPICS.find((x) => x.key === topic) ?? INFO_TOPICS[0]
  return [{ key: t.key, label: t.label, sections: [...t.sections] }]
}

function PanelBody({ tabs }: { tabs: PanelTab[] }) {
  const [tab, setTab] = useState(tabs[0].key)
  const active = tabs.find((t) => t.key === tab) ?? tabs[0]
  const readingRef = useRef<HTMLDivElement>(null)

  const switchTab = (key: string) => {
    setTab(key)
    readingRef.current?.scrollTo({ top: 0 })
  }

  return (
    <>
      {tabs.length > 1 && (
        <div role="tablist" aria-label="หัวข้อในบันทึก" className="codex-tabs">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`codex-tab ${tab === t.key ? "is-active" : ""}`}
              onClick={() => switchTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
      <div ref={readingRef} className="codex-reading" tabIndex={0} aria-label={active.label}>
        {active.sections.map((s, i) => (
          <section key={s.heading} className="codex-section">
            <header className="codex-section-heading">
              <span className="codex-section-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <h3>{s.heading}</h3>
              <span className="codex-section-line" aria-hidden="true" />
              <span className="codex-section-star" aria-hidden="true">✦</span>
            </header>
            <div className="codex-section-body">
              {s.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
        <div className="codex-endmark" aria-hidden="true">
          <span />
          <Flourish className="h-4 w-4" />
          <span />
        </div>
      </div>
    </>
  )
}

/**
 * Centred "codex" dialog opened by the "รายละเอียด" pills: dark book spine on the left
 * (hidden on mobile), parchment page on the right, expand + close buttons. New element.
 */
export default function InfoPanel({ open, topic, onClose }: InfoPanelProps) {
  const [fullscreen, setFullscreen] = useState(false)
  const panelRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const title = INFO_TOPICS.find((t) => t.key === topic)?.label ?? ""
  const meta = TOPIC_META[topic]
  // page.tsx passes a new onClose every render; keep it in a ref so the effect below runs only when `open` changes
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  const close = () => {
    setFullscreen(false)
    onClose()
  }

  // While open: lock page scroll, focus the close button, Esc closes, Tab stays inside, focus returns on close.
  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus())

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFullscreen(false)
        onCloseRef.current()
        return
      }
      if (event.key !== "Tab" || !panelRef.current) return
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => el.offsetParent !== null)
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener("keydown", onKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus()
    }
  }, [open])

  return (
    <>
      <div className={`codex-backdrop ${open ? "is-open" : ""}`} aria-hidden="true" onClick={close} />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-panel-title"
        aria-hidden={!open}
        inert={!open}
        className={`codex-panel ${open ? "is-open" : ""} ${fullscreen ? "is-fullscreen" : ""}`}
      >
        <span className="codex-roller is-free" aria-hidden="true" />
        <span className="codex-roller is-hinge" aria-hidden="true" />
        <div className="codex-surface">
          <div className="codex-layout">
            <div className="codex-main">
              <header className="codex-header">
                <div className="min-w-0">
                  <p className="codex-eyebrow">
                    <span aria-hidden="true">✦</span> {meta.eyebrow}
                  </p>
                  <h2 id="info-panel-title">{title}</h2>
                  <p className="codex-caption">{meta.caption} · Arcane Vale Archive</p>
                </div>
                <div className="codex-actions">
                  <button
                    type="button"
                    aria-label={fullscreen ? "ย่อแผง" : "ขยายแผงเต็มจอ"}
                    aria-pressed={fullscreen}
                    onClick={() => setFullscreen((v) => !v)}
                    className="codex-icon-button"
                  >
                    {fullscreen ? (
                      <Icon size={17}>
                        <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />
                      </Icon>
                    ) : (
                      <Icon size={17}>
                        <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                      </Icon>
                    )}
                  </button>
                  <button
                    ref={closeRef}
                    type="button"
                    aria-label="ปิดแผงคำแนะนำ"
                    onClick={close}
                    className="codex-icon-button is-close"
                  >
                    <Icon size={18}>
                      <path d="M18 6 6 18M6 6l12 12" />
                    </Icon>
                  </button>
                </div>
              </header>

              <PanelBody key={topic} tabs={getTabs(topic)} />

              <footer className="codex-footer">
                <span>REGISTRY {meta.volume}</span>
                <p>✦ Arcane Vale — บันทึกแห่งหุบเขา ✦</p>
                <span>AV / {meta.volume}</span>
              </footer>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
