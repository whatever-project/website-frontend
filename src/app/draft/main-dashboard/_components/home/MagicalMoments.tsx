"use client"

import { useEffect, useRef, useState } from "react"
import { ringBackground, useArcColor, useArcEdge, useArcEdgeClear, useArcFill, useArcRing, useArcShadow } from "../frame/useArcColor"
import { LuChevronLeft as ChevronLeft, LuChevronRight as ChevronRight, LuMapPin as MapPin } from "react-icons/lu"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../../../skeleton-mockup/_observatory/dialog"
import { INITIAL_COMMUNITY } from "../../../skeleton-mockup/_observatory/community"
import { MOMENTS_ROWS as NOCTERRA_MOMENTS } from "../../../skeleton-mockup/_observatory3/rows"
import { MAGICALMOMENTS_ROWS as VERDANT_MOMENTS } from "../../../skeleton-mockup/_observatory5/rows"

/**
 * "Scrying orbs": round profile portraits along a wide, gentle arc under the hero (the line drawn in the design screenshot). The page shows the 5 most recent; the mouse wheel over the arc
 * slides the row along the arc (one profile per notch, new ones enter from the right), and the arrow keys do the same. A click opens that character's story in a dialog (previous / next).
 * The orb and dialog styles come from Example 2 (_styles/magical-moments.css); the arc, its colours and the placement are redesigned for this page (rules in _styles/moments-arc.css).
 * Profiles are mock data from the attached projects' seeds (the Aethermoor characters first, then the Nocterra and Verdant Veil ones); their portraits are avatar-1 … avatar-15 from public/assets/avatars.
 */
// every name is shown in English (the sources spell some in Thai: Latin transliteration of the Thai spelling, done for this draft; "Serafin" keeps Verdant Veil's Seraphine apart from Aethermoor's)
const ENGLISH_NAME: Record<string, string> = { "มิร่า": "Mira", "เซราฟีน": "Seraphine", "บรอนน์": "Bronn", "ไลแซนเดอร์": "Lysander", "เอลิแวน": "Elivan", "โอริน": "Orin", "มาริกอลด์": "Marigold", "ลูเซีย": "Lucia" }

type Profile = { id: string; name: string; role?: string; location: string; status: string; image?: string; mark: string }

const PEOPLE: Profile[] = [
  ...INITIAL_COMMUNITY.moments.map((m) => {
    const [name, role] = m.characterName.split(" · ")
    return { id: `a${m.id}`, name: ENGLISH_NAME[name] ?? name, role, location: m.location, status: m.status, mark: name.slice(0, 1) }
  }),
  ...NOCTERRA_MOMENTS.map((m) => ({ id: `n${m.id}`, name: m.characterName, role: m.mood, location: m.location, status: m.updateText, mark: m.avatarMark })),
  ...VERDANT_MOMENTS.map((m) => ({ id: `v${m.id}`, name: m.characterName === "เซราฟีน" ? "Serafin" : (ENGLISH_NAME[m.characterName] ?? m.characterName), role: m.characterTitle, location: m.location, status: m.statusText, mark: m.characterName.slice(0, 1) })),
]

/** the 15 portraits of public/assets/avatars (avatar-1 … avatar-15), one per profile in order; a profile without a picture would fall back to a monogram */
const PROFILES: Profile[] = PEOPLE.map((p, i) => ({ ...p, image: `/assets/avatars/avatar-${i + 1}.jpg` }))

const VISIBLE = 5
const MAX_POS = PROFILES.length - VISIBLE
// the arc: quadratic curve M0 195 Q500 -39 1000 195 in a 1000 x 260 box (ends low, peak in the middle); orbs sit at u = 0.1, 0.3 ... 0.9 of its width
const ARC_W = 1000
const ARC_H = 260
const arcY = (u: number) => 195 - 468 * u + 468 * u * u
// "x ago" in English for every profile, the newest included (the draft's own placeholder times: minutes for the first, then every 2 hours)
const when = (i: number) => {
  if (i === 0) return "12 min ago"
  const hours = i * 2 + 1
  if (hours < 24) return `${hours} hours ago`
  const days = Math.round(hours / 24)
  return `${days} day${days > 1 ? "s" : ""} ago`
}

function Portrait({ p, tone }: { p: Profile; tone: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- static import URL from the shared mock assets
  return p.image ? <img src={p.image} alt="" /> : <span className={`md-mono md-tone-${tone}`}>{p.mark}</span>
}

export default function MagicalMoments() {
  const [pos, setPos] = useState(0) // index of the first visible profile
  const [selected, setSelected] = useState<number | null>(null)
  const [color] = useArcColor()
  const [edge] = useArcEdge()
  const [shadow] = useArcShadow()
  const [edgeClear] = useArcEdgeClear()
  const [fill] = useArcFill()
  const [ring] = useArcRing()
  const ref = useRef<HTMLElement>(null)
  const lastMove = useRef(0)

  const move = (dir: number) => setPos((p) => Math.min(MAX_POS, Math.max(0, p + dir)))

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      const dir = Math.sign(e.deltaY || e.deltaX)
      if (!dir || (dir > 0 ? pos >= MAX_POS : pos <= 0)) return // at the end: let the page scroll
      e.preventDefault()
      const now = performance.now()
      if (now - lastMove.current < 160) return // one profile per notch, also for fast trackpads
      lastMove.current = now
      setPos((p) => Math.min(MAX_POS, Math.max(0, p + dir)))
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [pos])

  const open = (i: number) => setSelected(i)
  const active = selected !== null ? PROFILES[selected] ?? null : null
  const op = color.opacity ?? 0.95 // line intensity
  const path = `M0 195 Q500 -39 1000 195`
  return (
    <>
    <section
      ref={ref}
      className={`md-mo md-arc${fill ? " is-fill" : ""}`}
      style={{ "--md-line-2": color.line2, "--md-glow": color.glow, "--md-edge": edgeClear ? "transparent" : edge.edge, "--md-sh1": shadow.sh1, "--md-sh2": shadow.sh2, "--md-ring-bg": ringBackground(ring) } as React.CSSProperties}
      aria-label="ช่วงเวลาเวทมนตร์ ล่าสุด เลื่อนลูกกลิ้งเมาส์เพื่อดูคนอื่น"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1)
        if (e.key === "ArrowLeft") move(-1)
      }}
    >
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Noto+Serif+Thai:wght@400;500;600;700&display=swap" />
      <svg className="md-arc-line" viewBox={`0 0 ${ARC_W} ${ARC_H}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          {/* the line's colours run evenly from the left end to the middle and back (both ends have the same colour, the last colour of the list is in the middle), fully opaque; how it fades is a separate mask (transparent at both ends, rising to full towards the middle; the same at both ends),
              so a single colour and a gradient of several colours fade in exactly the same way */}
          <linearGradient id="md-arc-grad" x1="0" x2="1" y1="0" y2="0">
            {(color.stops.length === 1 ? [color.stops[0], color.stops[0]] : [...color.stops, ...color.stops.slice(0, -1).reverse()]).map((s, k, all) => (
              <stop key={k} offset={k / (all.length - 1)} stopColor={s} />
            ))}
          </linearGradient>
          <linearGradient id="md-arc-fade" gradientUnits="userSpaceOnUse" x1="0" x2={ARC_W} y1="0" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity={0} />
            <stop offset="0.3" stopColor="#fff" stopOpacity={op} />
            <stop offset="0.7" stopColor="#fff" stopOpacity={op} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <mask id="md-arc-mask" maskUnits="userSpaceOnUse" x="0" y="-200" width={ARC_W} height={ARC_H + 400}>
            <rect x="0" y="-200" width={ARC_W} height={ARC_H + 400} fill="url(#md-arc-fade)" />
          </mask>
          <linearGradient id="md-arc-grad2" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" style={{ stopColor: "var(--md-line-2)", stopOpacity: 0 }} />
            <stop offset="0.2" style={{ stopColor: "var(--md-line-2)", stopOpacity: 0.85 }} />
            <stop offset="0.8" style={{ stopColor: "var(--md-line-2)", stopOpacity: 0.85 }} />
            <stop offset="1" style={{ stopColor: "var(--md-line-2)", stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        <path className="md-arc-hit" d={path} />
        <path className="md-arc-main" d={path} stroke="url(#md-arc-grad)" mask="url(#md-arc-mask)" />
        <path className="md-arc-thin" d={path} stroke="url(#md-arc-grad2)" transform="translate(0 9)" />
      </svg>
      {[0, 0.5, 1].map((u) => (
        <i key={u} className="md-arc-star" style={{ left: `${u * 100}%`, top: `${(arcY(u) / ARC_H) * 100}%` }} aria-hidden="true">
          ✦
        </i>
      ))}
      <div role="list">
        {PROFILES.map((p, i) => {
          const s = i - pos
          const shown = s >= 0 && s < VISIBLE
          const u = 0.1 + 0.2 * s
          return (
            <button
              type="button"
              role="listitem"
              className={`moment-button md-arc-orb${shown ? "" : " is-away"}`}
              key={p.id}
              tabIndex={shown ? 0 : -1}
              style={{ left: `${u * 100}%`, top: `${(arcY(u) / ARC_H) * 100}%` }}
              onClick={() => open(i)}
              aria-hidden={!shown}
              aria-label={`อ่านสถานะของ ${p.name}`}
            >
              <span className="orb-assembly">
                <span className="mirror-frame">
                  <Portrait p={p} tone={i % 5} />
                  <span className="mirror-glint" aria-hidden="true" />
                </span>
                <span className="mirror-ring" aria-hidden="true" />
              </span>
              <span className="moment-name">{p.name}</span>
              <span className="moment-time">{when(i)}</span>
            </button>
          )
        })}
      </div>

    </section>
      <div className="md-mo md-dialog-host">
      <Dialog open={active !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="moment-dialog">
          {active && selected !== null && (
            <>
              <div className="moment-dialog-image">
                {active.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- static import URL from the shared mock assets
                  <img src={active.image} alt={`ภาพของ ${active.name}`} />
                ) : (
                  <span className={`md-mono md-mono-big md-tone-${selected % 5}`}>{active.mark}</span>
                )}
              </div>
              <div className="moment-dialog-copy">
                <DialogHeader>
                  <span className="dialog-eyebrow">SCRYING ORB · {when(selected)}</span>
                  <DialogTitle>{active.name}</DialogTitle>
                  <DialogDescription>
                    <MapPin size={14} /> {active.role ? `${active.role} · ` : ""}{active.location}
                  </DialogDescription>
                </DialogHeader>
                <blockquote>“{active.status}”</blockquote>
                <div className="moment-navigation">
                  <button type="button" onClick={() => setSelected((selected - 1 + PROFILES.length) % PROFILES.length)} aria-label="เรื่องก่อนหน้า">
                    <ChevronLeft size={20} /> ก่อนหน้า
                  </button>
                  <span>
                    {selected + 1} / {PROFILES.length}
                  </span>
                  <button type="button" onClick={() => setSelected((selected + 1) % PROFILES.length)} aria-label="เรื่องถัดไป">
                    ถัดไป <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      </div>
    </>
  )
}


