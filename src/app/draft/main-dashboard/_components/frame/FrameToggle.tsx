"use client"

import { useState } from "react"
import PreviewExtras, { PreviewSwitch } from "../../../landing/_components/draft-tools/PreviewExtras"
import { useDraftLang } from "@/components/DraftLang"
import { buttonClass } from "../../../landing/_components/draft-tools/previewStyles"
import PreviewPageSwitch from "../../../landing/_components/draft-tools/PreviewPageSwitch"
import { useFrameVisible } from "./useFrameVisible"
import { useShowDashboardContent } from "./useShowDashboardContent"
import { useShowEmergencyCard } from "./useShowEmergencyCard"
import { useShowChronicle } from "./useShowChronicle"
import { useShowBoard } from "./useShowBoard"
import { useShowHud } from "./useShowHud"
import { useShowArc } from "./useShowArc"
import { useDashboard3 } from "./useDashboard3"
import { NOTICE_STYLES, useNoticeStyle } from "./useNoticeStyle"
import { ACTIVITY_STYLES, useActivityStyle } from "./useActivityStyle"
import { DIVIDER_STYLES, useDividerStyle } from "./useDividerStyle"
import { REPLIER_STYLES, useReplierStyle } from "./useReplierStyle"
import { STAT_STYLES, useStatStyle } from "./useStatStyle"
import { useComparePatch } from "./useComparePatch"
import { useUnify } from "./useUnify"
import { ARC_COLORS, ARC_EDGES, ARC_RINGS, ARC_SHADOWS, CUSTOM_ID, DEFAULT_CUSTOM, customEdge, customLine, customRing, customShadow, lineSwatch, ringSwatch, useArcColor, useArcCustom, useArcEdge, useArcEdgeClear, useArcFill, useArcHidden, useArcRing, useArcSaved, useArcShadow } from "./useArcColor"

/**
 * TEMPORARY preview switches (to be replaced by the real player-settings screen): "frame" (frameVisible) and "dashboard content" (showDashboardContent).
 * They live in the shared draft "Preview state" panel (draggable, collapsible, above the page frame) instead of a dock of their own.
 */
export default function FrameToggle() {
  const [frameVisible, setFrameVisible] = useFrameVisible()
  const [showContent, setShowContent] = useShowDashboardContent()
  const [showEmergency, setShowEmergency] = useShowEmergencyCard()
  const [showChronicle, setShowChronicle] = useShowChronicle()
  const [showBoard, setShowBoard] = useShowBoard()
  const [showHud, setShowHud] = useShowHud()
  const [showArc, setShowArc] = useShowArc()
  const [dashboard3, setDashboard3] = useDashboard3()
  const [noticeStyle, setNoticeStyle] = useNoticeStyle()
  const [activityStyle, setActivityStyle] = useActivityStyle()
  const [dividerStyle, setDividerStyle] = useDividerStyle()
  const [replierStyle, setReplierStyle] = useReplierStyle()
  const [statStyle, setStatStyle] = useStatStyle()
  const [comparePatch, setComparePatch] = useComparePatch()
  const [unify, setUnify] = useUnify()
  const { lang, setLang } = useDraftLang()
  const [arc, setArcColor] = useArcColor()
  const [edge, setArcEdge] = useArcEdge()
  const [ring, setArcRing] = useArcRing()
  const [shadow, setArcShadow] = useArcShadow()
  const [edgeClear, setEdgeClear] = useArcEdgeClear()
  const [fill, setFill] = useArcFill()
  const [custom, setCustom] = useArcCustom()
  const saved = useArcSaved()
  // the colour editors are closed until the user asks for one ("ปรับเอง", or ✎ on a colour); picking another colour closes it again
  const [editing, setEditing] = useState({ line: false, edge: false, shadow: false, ring: false })
  const edit = (g: keyof typeof editing) => setEditing((e) => ({ ...e, [g]: true }))
  const stop = (g: keyof typeof editing) => setEditing((e) => ({ ...e, [g]: false }))
  const { hidden, hide, restore } = useArcHidden()
  return (
    <PreviewExtras>
      <div className="flex w-[39rem] max-w-[calc(100vw-3rem)] items-start gap-3">
        <div className="grid w-60 shrink-0 gap-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="parch-label mr-1">Language</span>
        {([["th", "ไทย"], ["en", "English"]] as const).map(([code, label]) => (
          <button key={code} type="button" onClick={() => setLang(code)} aria-pressed={lang === code} className={buttonClass(lang === code)}>
            {label}
          </button>
        ))}
      </div>
      <PreviewSwitch label="แสดงกรอบตกแต่ง" checked={frameVisible} onChange={setFrameVisible} />
      <PreviewSwitch label="แสดงแถบ HUD ด้านล่าง (task bar)" checked={showHud} onChange={setShowHud} />
      <PreviewSwitch label="แสดงโปรไฟล์สเตตัส" checked={showArc} onChange={setShowArc} />
      <PreviewSwitch label="Dashboard 1" checked={showContent} onChange={setShowContent} />
      <PreviewSwitch label="Dashboard 2" checked={showEmergency} onChange={setShowEmergency} />
      <PreviewSwitch label="Dashboard 3" checked={dashboard3} onChange={setDashboard3} />
      <PreviewSwitch label="แสดงหนังสือพิมพ์ (Chronicle)" checked={showChronicle} onChange={setShowChronicle} />
      <PreviewSwitch label="มีเงาไล่เฉดหลังการ์ด" checked={showBoard} onChange={setShowBoard} />
      <PreviewSwitch label="เชื่อมการ์ดให้เป็นชุดเดียวกัน" checked={unify} onChange={setUnify} />
      <PreviewSwitch label="เปรียบเทียบแพตช์ ดำ / ม่วง" checked={comparePatch} onChange={setComparePatch} />
      <div className="grid gap-1.5">
        <span className="parch-label">ประกาศแพตช์</span>
        <div className="grid grid-cols-3 gap-1.5">
          {NOTICE_STYLES.map(([code, label]) => (
            <button key={code} type="button" onClick={() => setNoticeStyle(code)} aria-pressed={noticeStyle === code} className={buttonClass(noticeStyle === code)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-1.5">
        <span className="parch-label">ความเคลื่อนไหวล่าสุด</span>
        <div className="grid grid-cols-2 gap-1.5">
          {ACTIVITY_STYLES.map(([code, label]) => (
            <button key={code} type="button" onClick={() => setActivityStyle(code)} aria-pressed={activityStyle === code} className={buttonClass(activityStyle === code)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-1.5">
        <span className="parch-label">เส้นแบ่งกระทู้ (แบบเส้นประ)</span>
        <div className="grid grid-cols-2 gap-1.5">
          {DIVIDER_STYLES.map(([code, label]) => (
            <button key={code} type="button" onClick={() => setDividerStyle(code)} aria-pressed={dividerStyle === code} className={buttonClass(dividerStyle === code)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-1.5">
        <span className="parch-label">ชื่อผู้ตอบ + เวลา</span>
        <div className="grid grid-cols-2 gap-1.5">
          {REPLIER_STYLES.map(([code, label]) => (
            <button key={code} type="button" onClick={() => setReplierStyle(code)} aria-pressed={replierStyle === code} className={buttonClass(replierStyle === code)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-1.5">
        <span className="parch-label">จำนวนตอบ + จำนวนคนดู</span>
        <div className="grid grid-cols-2 gap-1.5">
          {STAT_STYLES.map(([code, label]) => (
            <button key={code} type="button" onClick={() => setStatStyle(code)} aria-pressed={statStyle === code} className={buttonClass(statStyle === code)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <PreviewPageSwitch />
        </div>
        <div className="grid min-w-0 flex-1 content-start gap-6 border border-[#b89a63] bg-[#fbf3dc]/60 p-2.5">
          <span className="-mt-0.5 border-b border-[#c9ad77] pb-1 text-[12px] font-semibold text-[#5c1d17]">Profile Status</span>
      <ColorGroup title="สีเส้นโค้ง (ไล่สีได้)">
        <div className="col-span-6 grid grid-cols-6 gap-1.5"><Swatch label="กำหนดเอง" caption="ปรับเอง" bg={lineSwatch(customLine(custom.line))} on={arc.id === CUSTOM_ID} onClick={() => { setArcColor(CUSTOM_ID); edit("line") }} /></div>
        {editing.line && arc.id === CUSTOM_ID && (
          <Editor onClose={() => stop("line")} onSave={() => saved.add("line", custom.line)} onSurprise={() => setCustom((x) => ({ ...x, line: { ...x.line, colors: randomPastels(3) } }))} onReset={() => setCustom((x) => ({ ...x, line: DEFAULT_CUSTOM.line }))}>
            <ColorsEditor colors={custom.line.colors} onChange={(colors) => setCustom((x) => ({ ...x, line: { ...x.line, colors } }))} />
            <Slider label="Color Intensity" value={custom.line.intensity} min={10} max={100} unit="%" onChange={(intensity) => setCustom((x) => ({ ...x, line: { ...x.line, intensity } }))} />
          </Editor>
        )}
        {ARC_COLORS.filter((c) => c.id !== CUSTOM_ID && !hidden.line.includes(c.id)).map((c) => <Swatch key={c.id} label={c.label} bg={lineSwatch(c.id === CUSTOM_ID ? customLine(custom.line) : c)} on={arc.id === c.id} onClick={() => { setArcColor(c.id); stop("line") }} onDelete={() => hide("line", c.id)} onEdit={c.stops.length > 1 ? () => { setCustom((x) => ({ ...x, line: { colors: c.stops.slice(0, 6), intensity: Math.round((c.opacity ?? 0.95) * 100) } })); setArcColor(CUSTOM_ID); edit("line") } : undefined} />)}
        {saved.saved.line.map((v, i) => <Swatch key={`s${i}`} label="บันทึก" bg={lineSwatch(customLine(v))} on={arc.id === CUSTOM_ID && JSON.stringify(custom.line) === JSON.stringify(v)} onClick={() => { setCustom((x) => ({ ...x, line: v })); setArcColor(CUSTOM_ID) }} onEdit={() => { setCustom((x) => ({ ...x, line: v })); setArcColor(CUSTOM_ID); edit("line") }} onDelete={() => saved.remove("line", i)} />)}
        {hidden.line.length > 0 && <button type="button" onClick={() => restore("line")} className="col-span-6 text-left text-[11px] text-[#8a6a35] underline">กู้คืนสีที่ลบ ({hidden.line.length})</button>}
      </ColorGroup>
      <ColorGroup title="ขอบรอบรูป (ตอนนี้สีม่วง)">
        <div className="col-span-6 grid grid-cols-6 gap-1.5"><Swatch label="กำหนดเอง" caption="ปรับเอง" bg={customEdge(custom.edge).edge} on={edge.id === CUSTOM_ID} onClick={() => { setArcEdge(CUSTOM_ID); edit("edge") }} /><Swatch label="ขอบโปร่งใส (ไม่มีสีขอบ)" caption="โปร่งใส" bg={CLEAR_BG} on={edgeClear} onClick={() => setEdgeClear(!edgeClear)} /><Swatch label="รูปเต็มขอบวงกลม" caption="รูปเต็ม" bg="linear-gradient(90deg, #d8c9a4, #8a6a35)" on={fill} onClick={() => setFill(!fill)} /></div>
        {editing.edge && edge.id === CUSTOM_ID && (
          <Editor onClose={() => stop("edge")} onSave={() => saved.add("edge", custom.edge)} onSurprise={() => setCustom((x) => ({ ...x, edge: { ...x.edge, color: randomPastels(1)[0] } }))} onReset={() => setCustom((x) => ({ ...x, edge: DEFAULT_CUSTOM.edge }))}>
            <ColorsEditor colors={[custom.edge.color]} single onChange={(colors) => setCustom((x) => ({ ...x, edge: { ...x.edge, color: colors[0] } }))} />
            <Slider label="Color Intensity" value={custom.edge.intensity} min={10} max={100} unit="%" onChange={(intensity) => setCustom((x) => ({ ...x, edge: { ...x.edge, intensity } }))} />
          </Editor>
        )}
        {ARC_EDGES.filter((c) => c.id !== CUSTOM_ID && !hidden.edge.includes(c.id)).map((c) => <Swatch key={c.id} label={c.label} bg={c.edge === "transparent" ? CLEAR_BG : c.edge} on={edge.id === c.id} onClick={() => { setArcEdge(c.id); stop("edge") }} onDelete={() => hide("edge", c.id)} />)}
        {saved.saved.edge.map((v, i) => <Swatch key={`s${i}`} label="บันทึก" bg={customEdge(v).edge} on={edge.id === CUSTOM_ID && JSON.stringify(custom.edge) === JSON.stringify(v)} onClick={() => { setCustom((x) => ({ ...x, edge: v })); setArcEdge(CUSTOM_ID) }} onEdit={() => { setCustom((x) => ({ ...x, edge: v })); setArcEdge(CUSTOM_ID); edit("edge") }} onDelete={() => saved.remove("edge", i)} />)}
        {hidden.edge.length > 0 && <button type="button" onClick={() => restore("edge")} className="col-span-6 text-left text-[11px] text-[#8a6a35] underline">กู้คืนสีที่ลบ ({hidden.edge.length})</button>}
      </ColorGroup>
      <ColorGroup title="เงาหลังวงกลม (แยกจากขอบ)">
        <div className="col-span-6 grid grid-cols-6 gap-1.5"><Swatch label="กำหนดเอง" caption="ปรับเอง" bg={customShadow(custom.shadow).sh1} on={shadow.id === CUSTOM_ID} onClick={() => { setArcShadow(CUSTOM_ID); edit("shadow") }} /><Swatch label="ไม่มีเงา" caption="ไม่มีเงา" bg={CLEAR_BG} on={shadow.id === "none"} onClick={() => { setArcShadow("none"); stop("shadow") }} /></div>
        {editing.shadow && shadow.id === CUSTOM_ID && (
          <Editor onClose={() => stop("shadow")} onSave={() => saved.add("shadow", custom.shadow)} onSurprise={() => setCustom((x) => ({ ...x, shadow: { ...x.shadow, color: randomPastels(1)[0] } }))} onReset={() => setCustom((x) => ({ ...x, shadow: DEFAULT_CUSTOM.shadow }))}>
            <ColorsEditor colors={[custom.shadow.color]} single onChange={(colors) => setCustom((x) => ({ ...x, shadow: { ...x.shadow, color: colors[0] } }))} />
            <Slider label="Color Intensity" value={custom.shadow.intensity} min={0} max={100} unit="%" onChange={(intensity) => setCustom((x) => ({ ...x, shadow: { ...x.shadow, intensity } }))} />
          </Editor>
        )}
        {ARC_SHADOWS.filter((c) => c.id !== CUSTOM_ID && c.id !== "none" && !hidden.shadow.includes(c.id)).map((c) => <Swatch key={c.id} label={c.label} bg={c.sh1 === "transparent" ? CLEAR_BG : c.sh1} on={shadow.id === c.id} onClick={() => { setArcShadow(c.id); stop("shadow") }} onDelete={() => hide("shadow", c.id)} />)}
        {saved.saved.shadow.map((v, i) => <Swatch key={`s${i}`} label="บันทึก" bg={customShadow(v).sh1} on={shadow.id === CUSTOM_ID && JSON.stringify(custom.shadow) === JSON.stringify(v)} onClick={() => { setCustom((x) => ({ ...x, shadow: v })); setArcShadow(CUSTOM_ID) }} onEdit={() => { setCustom((x) => ({ ...x, shadow: v })); setArcShadow(CUSTOM_ID); edit("shadow") }} onDelete={() => saved.remove("shadow", i)} />)}
        {hidden.shadow.length > 0 && <button type="button" onClick={() => restore("shadow")} className="col-span-6 text-left text-[11px] text-[#8a6a35] underline">กู้คืนสีที่ลบ ({hidden.shadow.length})</button>}
      </ColorGroup>
      <ColorGroup title="วงแหวนรอบรูป (ตอนนี้สีทอง · ไล่สีโค้งรอบวงได้)">
        <div className="col-span-6 grid grid-cols-6 gap-1.5"><Swatch label="กำหนดเอง" caption="ปรับเอง" bg={ringSwatch(customRing(custom.ring))} on={ring.id === CUSTOM_ID} onClick={() => { setArcRing(CUSTOM_ID); edit("ring") }} /></div>
        {editing.ring && ring.id === CUSTOM_ID && (
          <Editor onClose={() => stop("ring")} onSave={() => saved.add("ring", custom.ring)} onSurprise={() => setCustom((x) => ({ ...x, ring: { ...x.ring, colors: randomPastels(3) } }))} onReset={() => setCustom((x) => ({ ...x, ring: DEFAULT_CUSTOM.ring }))}>
            <ColorsEditor colors={custom.ring.colors} onChange={(colors) => setCustom((x) => ({ ...x, ring: { ...x.ring, colors } }))} />
            <Slider label="Gradient Direction" value={custom.ring.angle} min={0} max={360} unit="°" onChange={(angle) => setCustom((x) => ({ ...x, ring: { ...x.ring, angle } }))} />
          </Editor>
        )}
        {ARC_RINGS.filter((c) => c.id !== CUSTOM_ID && !hidden.ring.includes(c.id)).map((c) => <Swatch key={c.id} label={c.label} bg={ringSwatch(c)} on={ring.id === c.id} onClick={() => { setArcRing(c.id); stop("ring") }} onDelete={() => hide("ring", c.id)} onEdit={c.stops.length > 1 ? () => { setCustom((x) => ({ ...x, ring: { colors: c.stops.slice(0, 6), angle: c.angle } })); setArcRing(CUSTOM_ID); edit("ring") } : undefined} />)}
        {saved.saved.ring.map((v, i) => <Swatch key={`s${i}`} label="บันทึก" bg={ringSwatch(customRing(v))} on={ring.id === CUSTOM_ID && JSON.stringify(custom.ring) === JSON.stringify(v)} onClick={() => { setCustom((x) => ({ ...x, ring: v })); setArcRing(CUSTOM_ID) }} onEdit={() => { setCustom((x) => ({ ...x, ring: v })); setArcRing(CUSTOM_ID); edit("ring") }} onDelete={() => saved.remove("ring", i)} />)}
        {hidden.ring.length > 0 && <button type="button" onClick={() => restore("ring")} className="col-span-6 text-left text-[11px] text-[#8a6a35] underline">กู้คืนสีที่ลบ ({hidden.ring.length})</button>}
      </ColorGroup>
        </div>
      </div>
    </PreviewExtras>
  )
}

function ColorGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <span className="parch-label">{title}</span>
      {/* 6 equal columns; more rows simply continue below (the panel body scrolls when it is resized smaller) */}
      <div className="grid grid-cols-6 gap-1.5 [&>.arc-editor]:col-span-6">{children}</div>
    </div>
  )
}

/** one colour: a bar of the colour (or gradient) over a short name; the full name, e.g. with the gradient's colours, is in the tooltip */
function Swatch({ label, bg, on, onClick, onDelete, onEdit, caption }: { label: string; bg: string; on: boolean; onClick: () => void; onDelete?: () => void; onEdit?: () => void; caption?: string }) {
  return (
    <div className="group relative">
      <button type="button" onClick={onClick} aria-pressed={on} title={label} className={`${buttonClass(on)} flex w-full min-w-0 flex-col items-stretch p-1.5`}>
        <span aria-hidden="true" style={{ height: 14, borderRadius: 999, background: bg, border: "1px solid rgba(255,255,255,.6)" }} />
        {caption && <span className="mt-0.5 whitespace-nowrap text-center text-[10px] leading-tight">{caption}</span>}
      </button>
      {/* the edit ✎ (gradients and saved colours: loads the colour into the custom editor) and the delete × show only while the swatch is hovered / focused */}
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`แก้ไขสี ${label}`}
          title="แก้ไขสีนี้ (เปิดในตัวปรับสี)"
          className="absolute -top-1.5 -left-1.5 hidden h-4 w-4 items-center justify-center rounded-full border border-[#8a6a35] bg-[#f6ecd2] text-[10px] leading-none text-[#5c1d17] group-focus-within:flex group-hover:flex hover:bg-[#5c1d17] hover:text-[#f6ecd2]"
        >
          ✎
        </button>
      )}
      {/* the delete × shows only while the swatch is hovered / focused, so it does not clutter the grid */}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`ลบสี ${label}`}
          title="ลบสีนี้"
          className="absolute -top-1.5 -right-1.5 hidden h-4 w-4 items-center justify-center rounded-full border border-[#8a6a35] bg-[#f6ecd2] text-[11px] leading-none text-[#5c1d17] group-focus-within:flex group-hover:flex hover:bg-[#5c1d17] hover:text-[#f6ecd2]"
        >
          ×
        </button>
      )}
    </div>
  )
}
/* ---- editor for the "กำหนดเอง" (custom) colours: colour chips with a picker and a hex field, "add colour", a slider, "Surprise Me!" and "Reset" ---- */
/** swatch background for "transparent": a light checkerboard-like stripe */
const CLEAR_BG = "repeating-linear-gradient(45deg, #fffaf0 0 3px, #d8c9a4 3px 6px)"
/** eyedropper: the browser's EyeDropper API (Chromium: Chrome / Edge); the button is hidden where it does not exist */
type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> }
const eyeDropper = () => (typeof window === "undefined" ? undefined : (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper)
const canPick = () => !!eyeDropper()
const pick = (apply: (hex: string) => void) => {
  const ED = eyeDropper()
  if (ED) new ED().open().then((r) => HEX.test(r.sRGBHex) && apply(r.sRGBHex.toLowerCase())).catch(() => {}) // cancelled with Esc
}
const HEX = /^#[0-9a-f]{6}$/i
/** a few soft pastel colours (random hue; HSL saturation 65%, lightness 82%) for "Surprise Me!" */
const randomPastels = (n: number) =>
  Array.from({ length: n }, () => {
    const h = Math.random() * 360
    const s = 0.65
    const l = 0.82
    const a = s * Math.min(l, 1 - l)
    const f = (m: number) => {
      const k = (m + h / 30) % 12
      return Math.round((l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, "0")
    }
    return `#${f(0)}${f(8)}${f(4)}`
  })
function Editor({ children, onSurprise, onReset, onSave, onClose }: { children: React.ReactNode; onSurprise: () => void; onReset: () => void; onSave: () => void; onClose: () => void }) {
  return (
    <div className="arc-editor grid gap-2 border border-[#c9ad77] bg-[#fbf3dc] p-2">
      {children}
      <button type="button" onClick={onSave} className={buttonClass(false)}>💾 Save to palette (บันทึกสีนี้)</button>
      <div className="grid grid-cols-2 gap-1.5">
        <button type="button" onClick={onSurprise} className={buttonClass(false)}>🎲 Surprise Me!</button>
        <button type="button" onClick={onReset} className={buttonClass(false)}>Reset</button>
      </div>
      <button type="button" onClick={onClose} className={buttonClass(false)}>ปิดตัวปรับสี</button>
    </div>
  )
}

function ColorsEditor({ colors, onChange, single = false }: { colors: string[]; onChange: (next: string[]) => void; single?: boolean }) {
  const set = (i: number, v: string) => onChange(colors.map((c, k) => (k === i ? v : c)))
  return (
    <div className="grid gap-1.5">
      <span className="parch-label">Colors</span>
      {colors.map((c, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <input type="color" value={c} onChange={(e) => set(i, e.target.value)} aria-label={`สีที่ ${i + 1}`} className="h-7 w-9 shrink-0 cursor-pointer border border-[#b89a63] bg-transparent p-0" />
          <input
            type="text"
            value={c.toUpperCase()}
            maxLength={7}
            spellCheck={false}
            onChange={(e) => HEX.test(e.target.value) && set(i, e.target.value.toLowerCase())}
            onBlur={(e) => (e.target.value = c.toUpperCase())}
            aria-label={`รหัสสีที่ ${i + 1}`}
            className="h-7 min-w-0 flex-1 border border-[#b89a63] bg-[#fffaf0] px-2 font-mono text-[11px]"
          />
          {canPick() && (
            <button type="button" onClick={() => pick((v) => set(i, v))} aria-label="ดูดสีจากหน้าจอ" title="ดูดสีจากหน้าจอ" className={`${buttonClass(false)} flex h-7 w-7 shrink-0 items-center justify-center p-0`}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m2 22 1-1h3l9-9M3 21v-3l9-9" /><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3z" />
              </svg>
            </button>
          )}
          {!single && colors.length > 1 && (
            <button type="button" onClick={() => onChange(colors.filter((_, k) => k !== i))} aria-label="ลบสีนี้" className={`${buttonClass(false)} h-7 w-7 shrink-0 p-0`}>
              −
            </button>
          )}
        </div>
      ))}
      {!single && colors.length < 6 && (
        <button type="button" onClick={() => onChange([...colors, colors[colors.length - 1]])} className={buttonClass(false)}>
          + Add Color
        </button>
      )}
    </div>
  )
}

function Slider({ label, value, min, max, unit, onChange }: { label: string; value: number; min: number; max: number; unit: string; onChange: (v: number) => void }) {
  return (
    <label className="grid gap-0.5">
      <span className="flex justify-between text-[11px] text-[#6b5533]">
        <span>{label}</span>
        <span>{Math.round(value)}{unit}</span>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-[#5c1d17]" />
    </label>
  )
}
