"use client"

import { useSyncExternalStore } from "react"

/**
 * Preview choices for the colours of the scrying-orb arc (MagicalMoments). Not player settings. Three independent choices:
 *   line  - the arc line (a plain colour or a gradient of several colours)
 *   edge  - the dark edge around each portrait and the shadow behind the orb (violet by default)
 *   ring  - the rings around each portrait (gold by default)
 * Same pattern as the other preview flags: external store, server render and first client render use the default, a saved choice in localStorage is applied after hydration.
 */
export type ArcColor = { id: string; label: string; stops: string[]; line2: string; glow: string; opacity?: number }
export type ArcEdge = { id: string; label: string; edge: string; sh1: string; sh2: string }
/** ring: one colour, or several (a conic gradient that runs round the ring, starting at `angle` degrees) */
export type ArcRing = { id: string; label: string; stops: string[]; angle: number }

const c = (id: string, label: string, line: string, line2: string, glow: string): ArcColor => ({ id, label, stops: [line], line2, glow })
export const CUSTOM_ID = "custom"
export const ARC_COLORS: ArcColor[] = [
  c("violet", "ม่วง", "#8f6fe0", "#ffffff", "rgba(110,80,210,.7)"),
  c("gold", "ทอง", "#e4c47a", "#fff6dc", "rgba(150,110,30,.6)"),
  c("peach", "พีช", "#f0a88e", "#fff1e8", "rgba(190,90,60,.55)"),
  c("pearl", "ไข่มุก", "#ffffff", "#ffe9b0", "rgba(80,60,150,.75)"),
  c("blue", "ฟ้าเข้ม", "#4f7fd0", "#ffffff", "rgba(40,80,170,.6)"),
  c("teal", "เขียวน้ำทะเล", "#238a98", "#e6fbff", "rgba(20,110,125,.6)"),
  c("rose", "ชมพูไวน์", "#b0467a", "#ffeaf3", "rgba(150,40,100,.55)"),
  c("sapphire", "ไพลิน", "#2f4fb0", "#eaf0ff", "rgba(30,50,150,.6)"),
  c("aqua", "อควา", "#6cc3e8", "#f2fbff", "rgba(60,150,210,.7)"),
  c("pink", "ชมพูอ่อน", "#f0a8d0", "#fff3fa", "rgba(210,100,170,.65)"),
  // gradients (several colours along the line), picked to go with the lilac / gold sky
  { id: "g-dawn", label: "รุ่งอรุณ (ม่วง→ชมพู→ทอง)", stops: ["#8f6fe0", "#e58bc0", "#f0c070"], line2: "#fff6ea", glow: "rgba(170,100,190,.6)" },
  { id: "g-aurora", label: "ออโรรา (เขียวน้ำทะเล→ม่วง→ชมพู)", stops: ["#3bb8c4", "#8f6fe0", "#f0a8d0"], line2: "#f2fbff", glow: "rgba(90,120,210,.65)" },
  { id: "g-sunset", label: "อาทิตย์อัสดง (ทอง→พีช→ไวน์)", stops: ["#f0c870", "#f0a08a", "#b0467a"], line2: "#fff1e8", glow: "rgba(190,100,80,.55)" },
  { id: "g-sky", label: "ท้องฟ้า (อควา→ลาเวนเดอร์→ไข่มุก)", stops: ["#6cc3e8", "#a99be8", "#ffffff"], line2: "#ffffff", glow: "rgba(90,120,200,.6)" },
  { id: "g-twilight", label: "สนธยา (ไพลิน→ม่วง→ชมพู)", stops: ["#2f4fb0", "#8f6fe0", "#f08cc0"], line2: "#eaf0ff", glow: "rgba(70,70,190,.6)" },
  { id: "g-rainbow", label: "สายรุ้งอ่อน", stops: ["#f08cb0", "#f0c070", "#7fd8b0", "#6cc3e8", "#a99be8"], line2: "#ffffff", glow: "rgba(120,110,190,.55)" },
  // cotton candy: soft pastel gradients (after the colour chips of the Discord-style picker the designer pointed to); a darker glow keeps the pale line visible on the sky
  { id: "p-candy", label: "คอตตอนแคนดี้ (ชมพู→ลาเวนเดอร์)", stops: ["#f7c6dc", "#e3c8f2", "#c9c8f4"], line2: "#ffffff", glow: "rgba(150,110,180,.7)" },
  { id: "p-mintpeach", label: "มินต์พีช (เขียวมินต์→พีช)", stops: ["#a6dcb9", "#f6e2b0", "#f8c4a6"], line2: "#ffffff", glow: "rgba(150,130,110,.65)" },
  { id: "p-sherbet", label: "ซอร์เบต (เหลืองอ่อน→พีช)", stops: ["#fbd78f", "#f8c09a", "#f4aea4"], line2: "#fff8ee", glow: "rgba(170,110,80,.6)" },
  { id: "p-lavsky", label: "ลาเวนเดอร์ฟ้า (ม่วงอ่อน→ฟ้า)", stops: ["#bcb0dc", "#a8bcdc", "#98c4d6"], line2: "#ffffff", glow: "rgba(90,90,160,.65)" },
  { id: "p-rosegold", label: "โรสทอง (ชมพูมอส→ทองอ่อน)", stops: ["#cc92b4", "#d9b3a0", "#d8c890"], line2: "#fff6ec", glow: "rgba(130,80,100,.6)" },
  { id: "p-icemint", label: "น้ำแข็งมินต์ (ฟ้า→มินต์)", stops: ["#c6d6f8", "#c8e8ee", "#c4f0dc"], line2: "#ffffff", glow: "rgba(80,120,150,.65)" },
]

/** colour presets shared by the two lists below (ARC_EDGES uses `edge`, ARC_SHADOWS uses `sh1` / `sh2`) */
const TINTS: ArcEdge[] = [
  { id: "violet", label: "ม่วงเข้ม", edge: "rgba(40,26,76,.9)", sh1: "rgba(30,18,62,.75)", sh2: "rgba(36,22,74,.6)" },
  { id: "navy", label: "กรมท่า", edge: "rgba(18,32,66,.92)", sh1: "rgba(10,20,48,.75)", sh2: "rgba(14,28,70,.6)" },
  { id: "wine", label: "ไวน์", edge: "rgba(66,20,48,.92)", sh1: "rgba(50,12,34,.75)", sh2: "rgba(70,18,50,.6)" },
  { id: "forest", label: "เขียวป่า", edge: "rgba(18,52,44,.92)", sh1: "rgba(8,36,30,.75)", sh2: "rgba(14,54,44,.6)" },
  { id: "brown", label: "น้ำตาลเข้ม", edge: "rgba(58,38,22,.92)", sh1: "rgba(40,24,12,.75)", sh2: "rgba(60,38,20,.6)" },
  { id: "charcoal", label: "เทาถ่าน", edge: "rgba(30,28,38,.92)", sh1: "rgba(14,12,22,.75)", sh2: "rgba(20,18,30,.6)" },
  { id: "teal", label: "เขียวน้ำทะเล", edge: "rgba(14,60,70,.92)", sh1: "rgba(6,42,52,.75)", sh2: "rgba(10,60,74,.6)" },
  // cotton candy (pastel): a light edge with a soft, tinted shadow
  { id: "p-pink", label: "ชมพูพาสเทล", edge: "rgba(248,208,226,.95)", sh1: "rgba(170,110,150,.55)", sh2: "rgba(160,110,170,.4)" },
  { id: "p-lav", label: "ลาเวนเดอร์พาสเทล", edge: "rgba(218,208,242,.95)", sh1: "rgba(120,110,170,.55)", sh2: "rgba(130,110,180,.4)" },
  { id: "p-mint", label: "มินต์พาสเทล", edge: "rgba(200,238,216,.95)", sh1: "rgba(90,140,120,.55)", sh2: "rgba(100,150,130,.4)" },
  { id: "p-peach", label: "พีชพาสเทล", edge: "rgba(252,216,192,.95)", sh1: "rgba(170,120,90,.55)", sh2: "rgba(180,120,100,.4)" },
  { id: "p-sky", label: "ฟ้าพาสเทล", edge: "rgba(200,220,248,.95)", sh1: "rgba(100,120,170,.55)", sh2: "rgba(100,130,180,.4)" },
  { id: "p-cream", label: "ครีม", edge: "rgba(246,238,214,.95)", sh1: "rgba(150,130,90,.55)", sh2: "rgba(160,140,100,.4)" },
]
/** the dark edge round each portrait (its colour; making it transparent is a separate switch, useArcEdgeClear) */
export const ARC_EDGES: ArcEdge[] = [...TINTS]
/** the shadow behind each orb, independent of the edge */
/** light shadows (a soft pale glow instead of a dark shadow) */
const LIGHT_SHADOWS: ArcEdge[] = [
  { id: "l-white", label: "ขาวนวล", edge: "transparent", sh1: "rgba(255,255,255,.5)", sh2: "rgba(255,255,255,.3)" },
  { id: "l-pink", label: "ชมพูอ่อน", edge: "transparent", sh1: "rgba(255,200,226,.5)", sh2: "rgba(255,190,222,.3)" },
  { id: "l-lav", label: "ลาเวนเดอร์อ่อน", edge: "transparent", sh1: "rgba(222,208,255,.5)", sh2: "rgba(214,198,255,.3)" },
  { id: "l-mint", label: "มินต์อ่อน", edge: "transparent", sh1: "rgba(196,246,222,.5)", sh2: "rgba(184,242,214,.3)" },
  { id: "l-peach", label: "พีชอ่อน", edge: "transparent", sh1: "rgba(255,218,190,.5)", sh2: "rgba(255,208,176,.3)" },
  { id: "l-sky", label: "ฟ้าอ่อน", edge: "transparent", sh1: "rgba(200,226,255,.5)", sh2: "rgba(188,218,255,.3)" },
  { id: "l-gold", label: "ทองอ่อน", edge: "transparent", sh1: "rgba(255,236,170,.5)", sh2: "rgba(255,226,150,.3)" },
]
export const ARC_SHADOWS: ArcEdge[] = [...TINTS, ...LIGHT_SHADOWS, { id: "none", label: "ไม่มีเงา", edge: "transparent", sh1: "transparent", sh2: "transparent" }]

export const ARC_RINGS: ArcRing[] = [
  { id: "gold", label: "ทอง", stops: ["#ecd49a"], angle: 0 },
  { id: "silver", label: "เงิน", stops: ["#e6ecf5"], angle: 0 },
  { id: "rosegold", label: "โรสโกลด์", stops: ["#f0b8a8"], angle: 0 },
  { id: "violet", label: "ม่วง", stops: ["#b9a2f0"], angle: 0 },
  { id: "aqua", label: "อควา", stops: ["#8fd8f0"], angle: 0 },
  { id: "pink", label: "ชมพู", stops: ["#f4b0d4"], angle: 0 },
  { id: "emerald", label: "มรกต", stops: ["#8fe0b8"], angle: 0 },
  { id: "white", label: "ขาว", stops: ["#ffffff"], angle: 0 },
  // cotton candy (pastel)
  { id: "p-pink", label: "ชมพูพาสเทล", stops: ["#f8c6dc"], angle: 0 },
  { id: "p-lav", label: "ลาเวนเดอร์พาสเทล", stops: ["#d4c8f2"], angle: 0 },
  { id: "p-mint", label: "มินต์พาสเทล", stops: ["#b6e8cc"], angle: 0 },
  { id: "p-peach", label: "พีชพาสเทล", stops: ["#fbcaa8"], angle: 0 },
  { id: "p-sky", label: "ฟ้าพาสเทล", stops: ["#bcd8f8"], angle: 0 },
  { id: "p-cream", label: "ครีม", stops: ["#f6ecc8"], angle: 0 },
  // curved gradients: the colours run round the ring
  { id: "r-candy", label: "คอตตอนแคนดี้ (ชมพู→ลาเวนเดอร์→มินต์)", stops: ["#f8c6dc", "#d4c8f2", "#b6e8cc"], angle: 30 },
  { id: "r-aurora", label: "ออโรรา (เขียวน้ำทะเล→ม่วง→ชมพู)", stops: ["#6fd6d6", "#a99be8", "#f4b0d4"], angle: 0 },
  { id: "r-sunset", label: "อาทิตย์อัสดง (ทอง→พีช→ชมพูไวน์)", stops: ["#f3d58f", "#f4a98f", "#d27aa6"], angle: 45 },
  { id: "r-pearl", label: "ไข่มุก (ขาว→ฟ้า→ลาเวนเดอร์)", stops: ["#ffffff", "#bcd8f8", "#d4c8f2"], angle: 0 },
  { id: "r-goldrose", label: "ทองโรสโกลด์ (ทอง→โรสโกลด์)", stops: ["#ecd49a", "#f0b8a8"], angle: 60 },
  { id: "r-rainbow", label: "สายรุ้งอ่อน", stops: ["#f4a8c4", "#f6d890", "#9ee0bc", "#8fd0f0", "#b9a2f0"], angle: 0 },
]

/** one persisted choice from a list (first item = default) */
function makeStore<T extends { id: string }>(key: string, list: T[]) {
  let current: string | null = null
  const listeners = new Set<() => void>()
  const DEFAULT = list[0].id
  const getSnapshot = () => {
    if (current === null) {
      try {
        const v = window.localStorage.getItem(key)
        current = v && list.some((x) => x.id === v) ? v : DEFAULT
      } catch {
        current = DEFAULT
      }
    }
    return current
  }
  const subscribe = (fn: () => void) => {
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  }
  const set = (next: string) => {
    current = next
    try {
      window.localStorage.setItem(key, next)
    } catch {
      /* blocked storage: lasts until reload */
    }
    listeners.forEach((fn) => fn())
  }
  return function useChoice(): [T, (next: string) => void] {
    const id = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT)
    return [list.find((x) => x.id === id) ?? list[0], set]
  }
}

const useBaseColor = makeStore("md-arc-color", ARC_COLORS)
const useBaseEdge = makeStore("md-arc-edge", ARC_EDGES)
const useBaseShadow = makeStore("md-arc-shadow", ARC_SHADOWS)
const useBaseRing = makeStore("md-arc-ring", ARC_RINGS)

/** swatch background for the Preview panel */
export const lineSwatch = (a: ArcColor) => (a.stops.length > 1 ? `linear-gradient(90deg, ${a.stops.join(", ")})` : a.stops[0])


/* ---------- "custom" (กำหนดเอง): colours picked by hand in the panel, saved in localStorage ---------- */
export type ArcCustom = {
  line: { colors: string[]; intensity: number } // intensity 10..100 (% opacity of the line)
  edge: { color: string; intensity: number } // intensity 10..100 (% opacity of the edge)
  shadow: { color: string; intensity: number } // the shadow behind the orb
  ring: { colors: string[]; angle: number } // angle 0..360: where the gradient starts round the ring
}
export const DEFAULT_CUSTOM: ArcCustom = {
  line: { colors: ["#9af0e0", "#f7c6dc"], intensity: 95 },
  edge: { color: "#f8d0e2", intensity: 95 },
  shadow: { color: "#b08ac8", intensity: 60 },
  ring: { colors: ["#f8c6dc", "#d4c8f2", "#b6e8cc"], angle: 30 },
}
const CUSTOM_KEY = "md-arc-custom"
let customCur: ArcCustom | null = null
const customListeners = new Set<() => void>()
const isHex = (s: unknown): s is string => typeof s === "string" && /^#[0-9a-f]{6}$/i.test(s)
function readCustom(): ArcCustom {
  try {
    const p = JSON.parse(window.localStorage.getItem(CUSTOM_KEY) ?? "null") as Partial<ArcCustom> | null
    if (p) {
      const colors = (a: unknown, d: string[]) => (Array.isArray(a) && a.length > 0 && a.every(isHex) ? (a as string[]).slice(0, 6) : d)
      const num = (n: unknown, d: number, lo: number, hi: number) => (typeof n === "number" ? Math.min(hi, Math.max(lo, n)) : d)
      return {
        line: { colors: colors(p.line?.colors, DEFAULT_CUSTOM.line.colors), intensity: num(p.line?.intensity, 95, 10, 100) },
        edge: { color: isHex(p.edge?.color) ? p.edge.color : DEFAULT_CUSTOM.edge.color, intensity: num(p.edge?.intensity, 95, 10, 100) },
        shadow: { color: isHex(p.shadow?.color) ? p.shadow.color : DEFAULT_CUSTOM.shadow.color, intensity: num(p.shadow?.intensity, 60, 0, 100) },
        ring: { colors: colors(p.ring?.colors, DEFAULT_CUSTOM.ring.colors), angle: num(p.ring?.angle, 30, 0, 360) },
      }
    }
  } catch {
    /* fall through to the default */
  }
  return DEFAULT_CUSTOM
}
export function useArcCustom(): [ArcCustom, (update: (c: ArcCustom) => ArcCustom) => void] {
  const cur = useSyncExternalStore(
    (fn) => {
      customListeners.add(fn)
      return () => {
        customListeners.delete(fn)
      }
    },
    () => (customCur ??= readCustom()),
    () => DEFAULT_CUSTOM,
  )
  const set = (update: (c: ArcCustom) => ArcCustom) => {
    customCur = update(customCur ?? readCustom())
    try {
      window.localStorage.setItem(CUSTOM_KEY, JSON.stringify(customCur))
    } catch {
      /* blocked storage: lasts until reload */
    }
    customListeners.forEach((fn) => fn())
  }
  return [cur, set]
}

const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
}
const dark = (hex: string, a: number) => `color-mix(in srgb, color-mix(in srgb, ${hex} 40%, #1a1030) ${Math.round(a * 100)}%, transparent)`

// the "custom" entry of each list is a placeholder (so the saved id is valid); the hooks below build the real value from the saved custom colours
ARC_COLORS.push({ id: CUSTOM_ID, label: "กำหนดเอง", stops: DEFAULT_CUSTOM.line.colors, line2: "#ffffff", glow: "rgba(90,90,150,.6)" })
ARC_SHADOWS.push({ id: CUSTOM_ID, label: "กำหนดเอง", edge: "transparent", sh1: "rgba(60,40,80,.5)", sh2: "rgba(60,40,80,.4)" })
ARC_EDGES.push({ id: CUSTOM_ID, label: "กำหนดเอง", edge: hexA(DEFAULT_CUSTOM.edge.color, 0.95), sh1: "rgba(60,40,80,.5)", sh2: "rgba(60,40,80,.4)" })
ARC_RINGS.push({ id: CUSTOM_ID, label: "กำหนดเอง", stops: DEFAULT_CUSTOM.ring.colors, angle: DEFAULT_CUSTOM.ring.angle })

export const customLine = (c: ArcCustom["line"]): ArcColor => ({ id: CUSTOM_ID, label: "กำหนดเอง", stops: c.colors, line2: "#ffffff", glow: dark(c.colors[0], 0.7), opacity: c.intensity / 100 })
export const customEdge = (c: ArcCustom["edge"]): ArcEdge => ({ id: CUSTOM_ID, label: "กำหนดเอง", edge: hexA(c.color, c.intensity / 100), sh1: "transparent", sh2: "transparent" })
export const customRing = (c: ArcCustom["ring"]): ArcRing => ({ id: CUSTOM_ID, label: "กำหนดเอง", stops: c.colors, angle: c.angle })

export function useArcColor(): [ArcColor, (next: string) => void] {
  const [base, set] = useBaseColor()
  const [custom] = useArcCustom()
  return [base.id === CUSTOM_ID ? customLine(custom.line) : base, set]
}
export const customShadow = (c: ArcCustom["shadow"]): ArcEdge => ({ id: CUSTOM_ID, label: "กำหนดเอง", edge: "transparent", sh1: hexA(c.color, c.intensity / 100), sh2: hexA(c.color, (c.intensity / 100) * 0.75) })
export function useArcShadow(): [ArcEdge, (next: string) => void] {
  const [base, set] = useBaseShadow()
  const [custom] = useArcCustom()
  return [base.id === CUSTOM_ID ? customShadow(custom.shadow) : base, set]
}
export function useArcEdge(): [ArcEdge, (next: string) => void] {
  const [base, set] = useBaseEdge()
  const [custom] = useArcCustom()
  return [base.id === CUSTOM_ID ? customEdge(custom.edge) : base, set]
}
export function useArcRing(): [ArcRing, (next: string) => void] {
  const [base, set] = useBaseRing()
  const [custom] = useArcCustom()
  return [base.id === CUSTOM_ID ? customRing(custom.ring) : base, set]
}

/** the CSS `background` of a ring (border-box layer): a plain colour, or a conic gradient that closes on its first colour */
export const ringBackground = (r: ArcRing) =>
  r.stops.length === 1 ? `linear-gradient(${r.stops[0]}, ${r.stops[0]})` : `conic-gradient(from ${r.angle}deg, ${[...r.stops, r.stops[0]].join(", ")})`
export const ringSwatch = (r: ArcRing) => (r.stops.length === 1 ? r.stops[0] : `linear-gradient(90deg, ${r.stops.join(", ")})`)

/** switch: the edge round each portrait is transparent (no edge colour at all; ring and shadow stay). Independent of the chosen edge colour, which is kept. */
let clearCur: boolean | null = null
const clearListeners = new Set<() => void>()
export function useArcEdgeClear(): [boolean, (next: boolean) => void] {
  const cur = useSyncExternalStore(
    (fn) => {
      clearListeners.add(fn)
      return () => {
        clearListeners.delete(fn)
      }
    },
    () => (clearCur ??= (() => {
      try {
        return window.localStorage.getItem("md-arc-edge-clear") === "1"
      } catch {
        return false
      }
    })()),
    () => false,
  )
  const set = (next: boolean) => {
    clearCur = next
    try {
      window.localStorage.setItem("md-arc-edge-clear", next ? "1" : "0")
    } catch {
      /* blocked storage: lasts until reload */
    }
    clearListeners.forEach((fn) => fn())
  }
  return [cur, set]
}

/** switch: the portrait fills the whole circle, right up to the ring (no gap / edge colour between picture and ring) */
let fillCur: boolean | null = null
const fillListeners = new Set<() => void>()
export function useArcFill(): [boolean, (next: boolean) => void] {
  const cur = useSyncExternalStore(
    (fn) => {
      fillListeners.add(fn)
      return () => {
        fillListeners.delete(fn)
      }
    },
    () => (fillCur ??= (() => {
      try {
        return window.localStorage.getItem("md-arc-fill") === "1"
      } catch {
        return false
      }
    })()),
    () => false,
  )
  const set = (next: boolean) => {
    fillCur = next
    try {
      window.localStorage.setItem("md-arc-fill", next ? "1" : "0")
    } catch {
      /* blocked storage: lasts until reload */
    }
    fillListeners.forEach((fn) => fn())
  }
  return [cur, set]
}

/* ---------- saved palette: custom colours the user keeps (one list per group), shown as extra swatches that can be deleted ---------- */
export type ArcSaved = { line: ArcCustom["line"][]; edge: ArcCustom["edge"][]; shadow: ArcCustom["shadow"][]; ring: ArcCustom["ring"][] }
const EMPTY_SAVED: ArcSaved = { line: [], edge: [], shadow: [], ring: [] }
const SAVED_KEY = "md-arc-saved"
let savedCur: ArcSaved | null = null
const savedListeners = new Set<() => void>()
function readSaved(): ArcSaved {
  try {
    const p = JSON.parse(window.localStorage.getItem(SAVED_KEY) ?? "null") as Partial<ArcSaved> | null
    if (p) {
      const list = <T,>(a: unknown, ok: (x: T) => boolean): T[] => (Array.isArray(a) ? (a as T[]).filter(ok).slice(0, 24) : [])
      const cols = (x: unknown) => Array.isArray(x) && x.length > 0 && x.every(isHex)
      return {
        line: list<ArcCustom["line"]>(p.line, (x) => !!x && cols(x.colors) && typeof x.intensity === "number"),
        edge: list<ArcCustom["edge"]>(p.edge, (x) => !!x && isHex(x.color) && typeof x.intensity === "number"),
        shadow: list<ArcCustom["shadow"]>(p.shadow, (x) => !!x && isHex(x.color) && typeof x.intensity === "number"),
        ring: list<ArcCustom["ring"]>(p.ring, (x) => !!x && cols(x.colors) && typeof x.angle === "number"),
      }
    }
  } catch {
    /* fall through to empty */
  }
  return EMPTY_SAVED
}
export function useArcSaved() {
  const saved = useSyncExternalStore(
    (fn) => {
      savedListeners.add(fn)
      return () => {
        savedListeners.delete(fn)
      }
    },
    () => (savedCur ??= readSaved()),
    () => EMPTY_SAVED,
  )
  const write = (next: ArcSaved) => {
    savedCur = next
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(next))
    } catch {
      /* blocked storage: lasts until reload */
    }
    savedListeners.forEach((fn) => fn())
  }
  const add = <K extends keyof ArcSaved>(group: K, value: ArcSaved[K][number]) => {
    const cur = savedCur ?? readSaved()
    if (JSON.stringify(cur[group]).includes(JSON.stringify(value))) return // already saved
    write({ ...cur, [group]: [...cur[group], value].slice(-24) })
  }
  const remove = (group: keyof ArcSaved, index: number) => {
    const cur = savedCur ?? readSaved()
    write({ ...cur, [group]: cur[group].filter((_, i) => i !== index) })
  }
  return { saved, add, remove }
}

/* ---------- hidden presets: ready-made colours the user deleted from a group (can be restored) ---------- */
export type ArcHidden = { line: string[]; edge: string[]; shadow: string[]; ring: string[] }
const NONE_HIDDEN: ArcHidden = { line: [], edge: [], shadow: [], ring: [] }
const HIDDEN_KEY = "md-arc-hidden"
let hiddenCur: ArcHidden | null = null
const hiddenListeners = new Set<() => void>()
function readHidden(): ArcHidden {
  try {
    const p = JSON.parse(window.localStorage.getItem(HIDDEN_KEY) ?? "null") as Partial<ArcHidden> | null
    if (p) {
      const ids = (a: unknown) => (Array.isArray(a) ? (a as unknown[]).filter((x): x is string => typeof x === "string") : [])
      return { line: ids(p.line), edge: ids(p.edge), shadow: ids(p.shadow), ring: ids(p.ring) }
    }
  } catch {
    /* fall through to none */
  }
  return NONE_HIDDEN
}
export function useArcHidden() {
  const hidden = useSyncExternalStore(
    (fn) => {
      hiddenListeners.add(fn)
      return () => {
        hiddenListeners.delete(fn)
      }
    },
    () => (hiddenCur ??= readHidden()),
    () => NONE_HIDDEN,
  )
  const write = (next: ArcHidden) => {
    hiddenCur = next
    try {
      window.localStorage.setItem(HIDDEN_KEY, JSON.stringify(next))
    } catch {
      /* blocked storage: lasts until reload */
    }
    hiddenListeners.forEach((fn) => fn())
  }
  const hide = (group: keyof ArcHidden, id: string) => {
    const cur = hiddenCur ?? readHidden()
    if (!cur[group].includes(id)) write({ ...cur, [group]: [...cur[group], id] })
  }
  const restore = (group: keyof ArcHidden) => write({ ...(hiddenCur ?? readHidden()), [group]: [] })
  return { hidden, hide, restore }
}