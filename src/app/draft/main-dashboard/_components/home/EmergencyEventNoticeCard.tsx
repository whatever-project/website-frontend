import type { CSSProperties } from "react"
import type { EmergencyEventData } from "../../_mock/emergencyEvent"

/** The gold frame asset (transparent PNG, 1672 x 941). A separate layer from the artwork and the text. */
const FRAME_SRC = "/assets/main-dashboard/emergency-frame.png"

/**
 * Emergency Event Notice Card: three independent layers in a box that keeps the frame's aspect ratio (1672 : 941):
 *   1. artwork   <img src={imageUrl}> clipped to the frame's inner opening (object-fit: cover, object-position from data)
 *   2. content   HTML text, above the artwork (readable gradient behind the text only)
 *   3. frame     emergency-frame.png over everything, pointer-events: none
 * Everything comes from `data` (see _mock/emergencyEvent.ts); layout and styles (_styles/emergency-card.css) never change when the content does.
 * Independent of the original EmergencyCell. Renders nothing when `data.enabled` is false.
 */
export default function EmergencyEventNoticeCard({ data, onButtonClick }: { data: EmergencyEventData; onButtonClick?: () => void }) {
  if (!data.enabled) return null
  const style = { "--eec-pos": data.imagePosition ?? "50% 50%" } as CSSProperties
  // the whole card is the link / button (there is no separate button inside it)
  const activate = () => (data.buttonUrl ? window.location.assign(data.buttonUrl) : onButtonClick?.())
  const clickable = !!(data.buttonUrl || onButtonClick)
  return (
    <section className="eec-wrap" aria-label={data.title}>
      <div
        className={`eec${clickable ? " is-clickable" : ""}`}
        style={style}
        {...(clickable ? { role: "link", tabIndex: 0, onClick: activate, onKeyDown: (e: React.KeyboardEvent) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), activate()), "aria-label": data.buttonText ? `${data.title} — ${data.buttonText}` : data.title } : null)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- artwork URL comes from data (future admin upload), not a static import */}
        <img className="eec-art" src={data.imageUrl} alt="" draggable={false} />
        <div className="eec-shade" aria-hidden />
        {/* the red label at the top-left: emergency-tag.png is its border-image (3-slice, see emergency-card.css), so it widens with the category text */}
        <p className="eec-tag"><span className="eec-tag-text">{data.category}</span></p>
        <div className="eec-content">
          <h2 className="eec-title">{data.title}</h2>
          {data.subtitle && <p className="eec-sub">{data.subtitle}</p>}
          <p className="eec-desc">{data.description}</p>
          {data.details && data.details.length > 0 && (
            <ul className="eec-details">
              {data.details.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative overlay, sized by the card */}
        <img className="eec-frame" src={FRAME_SRC} alt="" aria-hidden draggable={false} />
      </div>
    </section>
  )
}