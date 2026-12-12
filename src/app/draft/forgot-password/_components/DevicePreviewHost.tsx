"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import DeviceButtons from "../../landing/_components/draft-tools/DeviceButtons"
import { buttonClass } from "../../landing/_components/draft-tools/previewStyles"
import {
  CUSTOM_LIMITS,
  exitDevicePreview,
  replacePreviewSearch,
  switchDevice,
  type DeviceSpec,
} from "../../landing/_components/draft-tools/previewRoute"
import { STATE_OPTIONS, type ForgotState } from "../_mock/copy"
import {
  FORGOT_PREVIEW_SET_EVENT,
  FORGOT_PREVIEW_STATUS_EVENT,
  buildForgotEmbedUrl,
  writeForgotStateParams,
  type ForgotPreviewState,
} from "./previewBridge"

const rowClass = "flex flex-wrap items-center gap-1.5"

/**
 * Developer-only host (round 31; same look and URL scheme as the signup and landing drafts): toolbar + an iframe of the REAL
 * /draft/forgot-password route at exactly the device's CSS size, so media queries respond to it. Preview state goes to the page as
 * events (the page is never reloaded) and the page reports its view back. Resizing never remounts the iframe, so what was typed stays.
 */
export default function DevicePreviewHost({ device, initial }: { device: DeviceSpec; initial: ForgotPreviewState }) {
  const [state, setState] = useState<ForgotPreviewState>(initial)
  const stateRef = useRef(initial)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [src] = useState(() => buildForgotEmbedUrl(initial))
  const [customWidth, setCustomWidth] = useState(String(device.width))
  const [customHeight, setCustomHeight] = useState(String(device.height))
  const [reported, setReported] = useState<[number, number] | null>(null)

  useEffect(() => {
    setCustomWidth(String(device.width))
    setCustomHeight(String(device.height))
  }, [device.width, device.height])

  const send = useCallback((detail: Partial<ForgotPreviewState>) => {
    const win = frameRef.current?.contentWindow as (Window & typeof globalThis) | null | undefined
    if (!win) return
    win.dispatchEvent(new win.CustomEvent(FORGOT_PREVIEW_SET_EVENT, { detail }))
  }, [])

  const apply = useCallback((next: ForgotPreviewState) => {
    stateRef.current = next
    setState(next)
    replacePreviewSearch((p) => writeForgotStateParams(p, next))
  }, [])

  const update = useCallback(
    (patch: Partial<ForgotPreviewState>) => {
      apply({ ...stateRef.current, ...patch })
      send(patch)
    },
    [apply, send],
  )

  // Page -> host: keep the State buttons in step with what the user does inside the frame (submit, change email, ...).
  useEffect(() => {
    const onStatus = (event: Event) => {
      const { view } = (event as CustomEvent<{ view: ForgotState }>).detail
      if (view !== stateRef.current.view) apply({ ...stateRef.current, view })
    }
    window.addEventListener(FORGOT_PREVIEW_STATUS_EVENT, onStatus)
    return () => window.removeEventListener(FORGOT_PREVIEW_STATUS_EVENT, onStatus)
  }, [apply])

  const applyCustom = () => {
    const width = Number(customWidth), height = Number(customHeight)
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return
    const clamp = (v: number) => Math.min(CUSTOM_LIMITS.max, Math.max(CUSTOM_LIMITS.min, Math.round(v)))
    switchDevice({ id: "custom", label: "Custom", width: clamp(width), height: clamp(height) })
  }
  const numberInput = "w-16 border border-[#b89a63] bg-white/60 px-1.5 py-0.5 text-[#3a2c1a]"

  return (
    <div data-dev-preview className="fixed inset-0 z-50 flex flex-col bg-[#14161f]">
      {/* Controls live OUTSIDE the simulated viewport. */}
      <div className="max-h-[45vh] shrink-0 space-y-2 overflow-y-auto border-b border-[#c9ad77] bg-[#f6ecd2] py-2.5 pr-3 pl-16 font-ui text-[12px] text-[#3a2c1a]">
        <div className={rowClass}>
          <span className="parch-label mr-1">Device</span>
          <DeviceButtons value={device.id} showSize onSelect={(next) => (next === "desktop" ? exitDevicePreview() : switchDevice(next))} />
          <span className="parch-label mr-1 ml-2">Custom</span>
          <input aria-label="Custom width" inputMode="numeric" className={numberInput} value={customWidth} onChange={(e) => setCustomWidth(e.target.value)} onKeyDown={(e) => e.key === "Enter" && applyCustom()} />
          <span>×</span>
          <input aria-label="Custom height" inputMode="numeric" className={numberInput} value={customHeight} onChange={(e) => setCustomHeight(e.target.value)} onKeyDown={(e) => e.key === "Enter" && applyCustom()} />
          <button type="button" onClick={applyCustom} aria-pressed={device.id === "custom"} className={buttonClass(device.id === "custom")}>
            Apply
          </button>
          <span className="ml-2 font-medium" data-testid="viewport-readout">
            Viewport {device.width} × {device.height}px
            {reported && (reported[0] !== device.width || reported[1] !== device.height) ? ` (iframe reports ${reported[0]} × ${reported[1]})` : ""}
          </span>
        </div>

        <div className={rowClass}>
          <span className="parch-label mr-1">Language</span>
          {([["th", "ไทย"], ["en", "English"]] as const).map(([code, label]) => (
            <button key={code} type="button" onClick={() => update({ lang: code })} aria-pressed={state.lang === code} className={buttonClass(state.lang === code)}>
              {label}
            </button>
          ))}
        </div>

        <div className={rowClass}>
          <span className="parch-label mr-1">State</span>
          {STATE_OPTIONS.map((o) => (
            <button key={o.value} type="button" onClick={() => update({ view: o.value })} aria-pressed={state.view === o.value} className={buttonClass(state.view === o.value)}>
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {/* The simulated viewport. If it is larger than the available area, this area scrolls: the viewport is never shrunk. */}
      <div className="flex flex-1 overflow-auto p-5">
        <div className="m-auto shrink-0 outline outline-1 outline-[#c9ad77]/60" style={{ width: device.width, height: device.height }}>
          <iframe
            ref={frameRef}
            src={src}
            title={`Forgot password preview ${device.width} × ${device.height}`}
            onLoad={() => {
              const win = frameRef.current?.contentWindow
              if (win) setReported([win.innerWidth, win.innerHeight])
            }}
            style={{ width: device.width, height: device.height, border: 0, display: "block", background: "#e0cfa5" }}
          />
        </div>
      </div>
    </div>
  )
}
