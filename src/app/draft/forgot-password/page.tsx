"use client"

import { useDraftLang } from "@/components/DraftLang";
import Link from "next/link"
import { useEffect, useRef, useState, FormEvent } from "react"
import { ParchShell, InkDivider, Flourish } from "@/components/Parchment"
import { DRAFT_PREFIX, routes } from "@/config/routes"
import { COPY_BY_LANG, STATE_OPTIONS, type ForgotState } from "./_mock/copy"
import { PreviewCollapsible } from "../landing/_components/draft-tools/PreviewCollapse"
import { DEV_PREVIEW_ENABLED } from "../landing/_components/draft-tools/devPreviewFlag"
import DeviceButtons from "../landing/_components/draft-tools/DeviceButtons"
import { buttonClass } from "../landing/_components/draft-tools/previewStyles"
import {
  replacePreviewSearch,
  usePreviewRoute,
  writeDeviceParams,
  type DeviceSpec,
} from "../landing/_components/draft-tools/previewRoute"
// the signup draft's draggable / resizable panel, reused as-is (round 31)
import DraggablePanel from "../signup/_components/DraggablePanel"
import DevicePreviewHost from "./_components/DevicePreviewHost"
import {
  FORGOT_PREVIEW_SET_EVENT,
  FORGOT_PREVIEW_STATUS_EVENT,
  readForgotState,
  writeForgotStateParams,
  type ForgotPreviewState,
} from "./_components/previewBridge"
import ForgotSuccessCard from "./_components/ForgotSuccessCard"
import ForgotExpiredCard from "./_components/ForgotExpiredCard"
import ForgotNewPasswordCard from "./_components/ForgotNewPasswordCard"
import ForgotDoneCard from "./_components/ForgotDoneCard"

/** "Back to login in": the login is the popup on the draft landing page (?open=1 opens it in development builds). */
const BACK_TO_LOGIN = `${DRAFT_PREFIX}/landing?open=1`

/**
 * Type for the content: card titles in Jim Thompson like the signup form card's title (.forgot-card-title, below; since round 23 both views are cards),
 * everything else in IBM Plex Sans Thai like the signup verify dialog (text 14-15px, the field like the signup form's inputs, label like the dialog's small text,
 * the button like its .verify-btn).
 */
const FORGOT_CSS = `
.forgot-page { font-family: 'IBM Plex Sans Thai', 'Google Sans', sans-serif; font-size: 14px; color: #4a3820; }
.forgot-page .parch-label { font-family: 'IBM Plex Sans Thai', 'Google Sans', sans-serif; font-size: 13px; line-height: 1.5; letter-spacing: normal; text-transform: none; color: #6b5533; }
.forgot-page .parch-input { font-family: 'IBM Plex Sans Thai', 'Google Sans', sans-serif; font-size: 15px; font-weight: 400; line-height: 1.5; letter-spacing: normal; }
/* primary button: the same rules as the signup verify dialog's .verify-btn (its "ส่งรหัสใหม่" / confirm button) */
.forgot-page .forgot-btn {
  display: block; width: 100%; min-height: 44px; text-align: center; text-decoration: none; cursor: pointer;
  font-family: 'Montserrat', 'Jim Thompson Roman', 'Google Sans', sans-serif;
  font-weight: 400; font-size: 16px; letter-spacing: 0.22em; line-height: 1.5; text-transform: uppercase;
  padding: 10px 0 12px;
  box-shadow: 0 3px 8px rgba(50, 36, 14, 0.22), inset 0 1px 0 rgba(233, 217, 174, 0.2);
}
.forgot-page .forgot-btn:disabled { cursor: not-allowed; }
.forgot-page .forgot-btn:hover:not(:disabled) { box-shadow: 0 4px 12px rgba(50, 36, 14, 0.3), 0 0 10px rgba(190, 150, 80, 0.2); }
.forgot-page .forgot-btn:focus-visible { outline: 2px solid #8a6a35; outline-offset: 3px; }
.forgot-page .forgot-btn:lang(th) { letter-spacing: normal; }
.forgot-page .forgot-btn:lang(en) { font-family: 'Magical Horison', 'Jim Thompson Roman', 'Google Sans', sans-serif; font-weight: 500; letter-spacing: 4px; }
.forgot-page .forgot-btn:lang(en) > span { display: inline-block; transform: scale(0.8); }
/* text links: the signup verify dialog's .verify-link (round 29): plain inline link that follows the surrounding font (13px from its line or wrapper),
   solid underline 3px below, #3a2c1a, hover #6b4f22, a focus ring, and a bigger tap target from an invisible ::after instead of padding */
.forgot-page .forgot-link {
  display: inline; position: relative; margin: 0; padding: 0; min-height: 0;
  font: inherit; line-height: inherit; color: #3a2c1a; text-decoration: underline; text-underline-offset: 3px;
  background: none; border: 0; cursor: pointer;
}
.forgot-page .forgot-link::after { content: ""; position: absolute; inset: -10px -6px; }
.forgot-page .forgot-link:hover:not(:disabled) { color: #6b4f22; }
.forgot-page .forgot-link:disabled { opacity: 0.5; cursor: not-allowed; }
.forgot-page .forgot-link:focus-visible { outline: 2px solid #8a6a35; outline-offset: 1px; }
@media (max-width: 479px) {
  .forgot-page { font-size: 13px; }
  .forgot-page .forgot-btn { min-height: 42px; font-size: 14px; padding: 9px 0 11px; }
}
/* the form's card (round 18): the signup form's card (parch-sheet, p-8 / sm:p-10), with the signup page's phone padding */
@media (max-width: 639px) { .forgot-page .forgot-card { padding: 1.25rem; } }
/* the card's title: the signup form card's title sizes ("ลงทะเบียนนักเดินทาง": text-3xl, 1.75rem under 1024px, clamp on phones) */
@media (max-width: 1023px) { .forgot-page .forgot-card-title { font-size: 1.75rem; } }
@media (max-width: 639px) { .forgot-page .forgot-card-title { font-size: clamp(1.25rem, 6vw, 1.6rem); margin-top: 1.25rem; } }
/* Footer always at the bottom: the shell is a block, so with short content its footer would float up. Make the shell a column and let the content wrapper take the free height. */
.parch-bg:has(> .relative.z-20 > .forgot-page) { display: flex; flex-direction: column; }
.parch-bg > .relative.z-20:has(> .forgot-page) { flex: 1 0 auto; display: flex; flex-direction: column; } /* only the content wrapper grows; the header and the footer stay their own height */
/* The heading block and the part below it (.forgot-body) stay together with a fixed gap (round 17; rounds 13-16 centred .forgot-body in the free height, which left a large gap under the description). The free height falls below the content, so the footer still sits at the bottom. */
.forgot-page { flex: 1 0 auto; display: flex; flex-direction: column; }
.forgot-page .forgot-view { flex: 1 0 auto; display: flex; flex-direction: column; }
.forgot-page .forgot-card { margin-block: auto; } /* the card (form view since round 22, success view since round 23) is centred in the free height; taller than the screen, it flows from the top */
`

export default function ForgotPasswordDraft() {
  const { lang, setLang } = useDraftLang();
  const COPY = COPY_BY_LANG[lang];
  const [email, setEmail] = useState("")
  const [state, setState] = useState<ForgotState>("idle")
  const emailRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setState("success")
  }

  // Developer device preview (dev builds only), same as the signup draft. The route (?device= &w= &h= &embed=) is the landing draft's;
  // this page's preview state (?view= &lang=) is ./_components/previewBridge. `device` => this page is the host; `embed` => it is inside its iframe.
  const preview = usePreviewRoute()
  const inHost = !!preview.device && !preview.embed
  useEffect(() => {
    if (!DEV_PREVIEW_ENABLED || inHost) return
    // Mount (normal page / embedded frame) and return from the host: adopt the preview state carried in the URL.
    const next = readForgotState(window.location.search)
    setState(next.view)
    setLang(next.lang)
  }, [inHost, setLang])
  // Host -> this page (embedded): preview selections arrive as events, so the page is never reloaded.
  useEffect(() => {
    if (!preview.embed) return
    const onSet = (event: Event) => {
      const d = (event as CustomEvent<Partial<ForgotPreviewState>>).detail
      if (d.view) setState(d.view)
      if (d.lang === "th" || d.lang === "en") setLang(d.lang)
    }
    window.addEventListener(FORGOT_PREVIEW_SET_EVENT, onSet)
    return () => window.removeEventListener(FORGOT_PREVIEW_SET_EVENT, onSet)
  }, [preview.embed, setLang])
  // This page (embedded) -> host: report the view so the host's State buttons follow submit / change email / ...
  useEffect(() => {
    if (!preview.embed || window.parent === window) return
    const parent = window.parent as Window & typeof globalThis
    parent.dispatchEvent(new parent.CustomEvent(FORGOT_PREVIEW_STATUS_EVENT, { detail: { view: state } }))
  }, [preview.embed, state])
  const enterDevice = (device: DeviceSpec) =>
    replacePreviewSearch((p) => {
      writeDeviceParams(p, device)
      writeForgotStateParams(p, { view: state, lang })
    })

  const success = state === "success" || state === "resend"
  const loading = state === "loading"
  const error = state === "error" ? COPY.sampleError : null

  // Preview host: the real page in a device-sized iframe (all hooks above have already run).
  if (preview.device && !preview.embed) {
    return <DevicePreviewHost device={preview.device} initial={readForgotState(window.location.search)} />
  }

  return (
    <>
      {preview.embed && (
        <style>{`a[href="/draft/dev-tools"] { display: none !important; }
/* inside the device frame the document scrolls like a phone: no visible page scrollbar, full-width content (still scrollable) */
html { scrollbar-width: none; }
html::-webkit-scrollbar { display: none; width: 0; height: 0; }`}</style>
      )}
      {/* title="" hides the shell's page header: the content's own heading is the main header (round 9) */}
      <ParchShell title="" backHref={BACK_TO_LOGIN}>
        <style>{FORGOT_CSS}</style>
        <div lang={lang} className="forgot-page relative z-20 mx-auto w-full max-w-[38rem] px-6 pt-12 pb-14">
          <div className="forgot-view text-center">
            {state === "newPassword" ? (
              <ForgotNewPasswordCard lang={lang} email={email} onDone={() => setState("done")} />
            ) : state === "done" ? (
              <ForgotDoneCard lang={lang} signInHref={BACK_TO_LOGIN} />
            ) : state === "expired" ? (
              <ForgotExpiredCard
                lang={lang}
                onBack={() => {
                  setState("idle")
                  requestAnimationFrame(() => emailRef.current?.focus())
                }}
              />
            ) : success ? (
              <ForgotSuccessCard
                lang={lang}
                state={state}
                email={email}
                onChangeEmail={() => {
                  setState("idle")
                  requestAnimationFrame(() => emailRef.current?.focus())
                }}
              />
            ) : (
              <>
                {/* round 22: no page heading above the card; the card is the whole form view, centred on the page (its title is the page's h1) */}
                <div className="forgot-body forgot-card parch-sheet relative w-full p-8 sm:p-10">
                <h1 className="forgot-card-title font-jimthompson mt-4 text-center text-3xl text-[#3a2c1a]">{COPY.formHeading}</h1>
                <InkDivider><Flourish className="h-4 w-4" /></InkDivider>
                <p className="mb-6 whitespace-pre-line text-[15px] leading-relaxed text-[#4a3820]">{COPY.body}</p>
                {error && (
                  <div className="mb-4 border border-[#8a2a1f]/40 bg-red-50/60 p-3 text-left text-[13px] text-[#8a2a1f]">
                    ⚠️ {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 text-left">
                  <div>
                    <label htmlFor="forgot-email" className="parch-label mb-1 block">{COPY.emailLabel}</label>
                    <input
                      id="forgot-email"
                      ref={emailRef}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={COPY.emailPlaceholder}
                      required
                      disabled={loading}
                      className="parch-input w-full"
                    />
                  </div>
                  <button id="forgot-submit" type="submit" disabled={loading} className="parch-btn forgot-btn">
                    <span>{loading ? COPY.submitting : COPY.submit}</span>
                  </button>
                </form>

                <div className="mt-6 text-[13px]">
                  <Link
                    href={BACK_TO_LOGIN}
                    className="forgot-link"
                  >
                    {COPY.backToSignIn}
                  </Link>
                </div>
                </div>
              </>
            )}
          </div>
        </div>
      </ParchShell>

      {/* Preview state (draft only), same panel as the signup draft (round 31): draggable / resizable, Device, Language and State rows.
          Hidden inside the device preview frame, whose host has its own controls. */}
      {!preview.embed && (
        <DraggablePanel className="fixed bottom-3 left-3 z-50 max-w-[calc(100vw-1.5rem)] border border-[#c9ad77] bg-[#f6ecd2]/95 p-3 font-ui text-[12px] text-[#3a2c1a] shadow">
          <PreviewCollapsible title="Preview state (draft only)">
            {DEV_PREVIEW_ENABLED && (
              <div className="mb-2 flex flex-wrap items-center gap-1.5">
                <span className="parch-label mr-1">Device</span>
                <DeviceButtons value="desktop" onSelect={(next) => next !== "desktop" && enterDevice(next)} />
              </div>
            )}
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <span className="parch-label mr-1">Language</span>
              {([["th", "ไทย"], ["en", "English"]] as const).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={buttonClass(lang === code)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="parch-label mr-1">State</span>
              {STATE_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => setState(o.value)}
                  aria-pressed={state === o.value}
                  className={buttonClass(state === o.value)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </PreviewCollapsible>
        </DraggablePanel>
      )}
    </>
  )
}
