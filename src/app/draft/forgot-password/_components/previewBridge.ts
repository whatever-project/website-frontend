import { DEV_PREVIEW_ENABLED } from "../../landing/_components/draft-tools/devPreviewFlag"
import type { DraftLang } from "@/components/DraftLang"
import { STATE_OPTIONS, type ForgotState } from "../_mock/copy"

/**
 * Forgot-password's part of the developer device preview (round 31; same scheme as the signup draft's previewBridge). The device preview
 * itself (route params ?device= &w= &h= &embed=, usePreviewRoute, switchDevice, DeviceButtons, ...) is the landing draft's, reused as-is.
 * Only this page's "Preview state" lives here:
 *
 *   &view=<ForgotState> &lang=th|en
 *
 * (`view`, not `state`: the landing route already reads ?state= for its login dialog.)
 * Host -> embedded page travels as a CustomEvent on the iframe's window (same origin); the embedded page reports its view back.
 */

export interface ForgotPreviewState {
  view: ForgotState
  lang: DraftLang
}

export const FORGOT_PREVIEW_SET_EVENT = "draft-forgot-preview-set"
export const FORGOT_PREVIEW_STATUS_EVENT = "draft-forgot-preview-status"

const STATE_KEYS = ["view", "lang"]

/** &lang= if present, else the language the draft pages remember (DraftLang's localStorage key), else Thai. */
function readLang(p: URLSearchParams): DraftLang {
  const fromUrl = p.get("lang")
  if (fromUrl === "th" || fromUrl === "en") return fromUrl
  try {
    const saved = localStorage.getItem("draft-lang")
    if (saved === "th" || saved === "en") return saved
  } catch {}
  return "th"
}

export function readForgotState(search: string): ForgotPreviewState {
  const p = new URLSearchParams(search)
  return {
    view: STATE_OPTIONS.find((o) => o.value === p.get("view"))?.value ?? "idle",
    lang: readLang(p),
  }
}

export function writeForgotStateParams(p: URLSearchParams, s: ForgotPreviewState) {
  for (const key of STATE_KEYS) p.delete(key)
  if (s.view !== "idle") p.set("view", s.view)
  p.set("lang", s.lang)
}

/** The URL the host loads in its iframe: the real forgot-password route, flagged as embedded, with the current state (no device parameters). */
export function buildForgotEmbedUrl(s: ForgotPreviewState): string {
  const p = new URLSearchParams()
  p.set("embed", "1")
  writeForgotStateParams(p, s)
  return `/draft/forgot-password?${p.toString()}`
}

export { DEV_PREVIEW_ENABLED }
