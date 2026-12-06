/**
 * The painted sky of the home page (styles in _styles/sky-mist.css). It belongs to the page, not to the dashboard cards: it fills the whole <main> whether the cards are
 * rendered or not. Each entry is one band of the same painting (placement in % of the page width, flip / mirror / zoom, opacity): alternating orientation and zoom hide the
 * repetition, and  every band is fully opaque: the page background is just this painting.
 */
type Band = { y: number; o: number; sx?: number; sy?: number; w?: number; l?: number }
/* 24% of the width between bands (a band is 56% tall): each band's pale lower haze and blue middle sit under the next band's opaque part, so no wide blue area is left.
   Orientation alternates (flip / mirror) and every other band is a little wider and shifted, which hides the repetition. */
const STEP = 24
const COUNT = 14
const BANDS: Band[] = Array.from({ length: COUNT }, (_, i) => ({
  y: 19.7 + i * STEP,
  o: 1,
  sy: i % 2 ? -1 : 1,
  sx: i % 4 >= 2 ? -1 : 1,
  ...(i > 1 && i % 2 === 0 ? { w: 112, l: -6 } : null),
}))

export default function SkyBackdrop() {
  return (
    <div className="sk-backdrop" aria-hidden>
      {BANDS.map((b, i) => (
        <i
          key={i}
          className={`sk-band${i === 0 ? " sk-band-0" : ""}`}
          style={{ "--y": `${b.y}%`, "--o": b.o, "--sx": b.sx ?? 1, "--sy": b.sy ?? 1, "--w": `${b.w ?? 100}%`, "--l": `${b.l ?? 0}%` } as React.CSSProperties}
        />
      ))}
    </div>
  )
}