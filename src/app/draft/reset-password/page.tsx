"use client"

import { useDraftLang } from "@/components/DraftLang"
import { useState } from "react"
import { ParchShell } from "@/components/Parchment"
import { DRAFT_PREFIX } from "@/config/routes"
import { STATE_OPTIONS, type ResetState } from "./_mock/copy"
import { PreviewCollapsible } from "../landing/_components/draft-tools/PreviewCollapse"
import { buttonClass } from "../landing/_components/draft-tools/previewStyles"
import ResetNewPasswordCard from "./_components/ResetNewPasswordCard"
import ResetDoneCard from "./_components/ResetDoneCard"
import ResetExpiredCard from "./_components/ResetExpiredCard"

/** "Back to login": the login is the popup on the draft landing page (?open=1 opens it in development builds). */
const BACK_TO_LOGIN = `${DRAFT_PREFIX}/landing?open=1`
/** The top-left "back to welcome page" link: the landing page without the login dialog. */
const BACK_HOME = `${DRAFT_PREFIX}/landing`

/** Type and layout of the cards: copied from the forgot-password draft (its FORGOT_CSS), class names renamed to .reset-*. */
const RESET_CSS = `
.reset-page { font-family: 'IBM Plex Sans Thai', 'Google Sans', sans-serif; font-size: 14px; color: #4a3820; }
.reset-page .parch-label { font-family: 'IBM Plex Sans Thai', 'Google Sans', sans-serif; font-size: 13px; line-height: 1.5; letter-spacing: normal; text-transform: none; color: #6b5533; }
.reset-page .parch-input { font-family: 'IBM Plex Sans Thai', 'Google Sans', sans-serif; font-size: 15px; font-weight: 400; line-height: 1.5; letter-spacing: normal; }
/* primary button: the same rules as the signup verify dialog's .verify-btn (its "ส่งรหัสใหม่" / confirm button) */
.reset-page .reset-btn {
  display: block; width: 100%; min-height: 44px; text-align: center; text-decoration: none; cursor: pointer;
  font-family: 'Montserrat', 'Jim Thompson Roman', 'Google Sans', sans-serif;
  font-weight: 400; font-size: 16px; letter-spacing: 0.22em; line-height: 1.5; text-transform: uppercase;
  padding: 10px 0 12px;
  box-shadow: 0 3px 8px rgba(50, 36, 14, 0.22), inset 0 1px 0 rgba(233, 217, 174, 0.2);
}
.reset-page .reset-btn:disabled { cursor: not-allowed; }
.reset-page .reset-btn:hover:not(:disabled) { box-shadow: 0 4px 12px rgba(50, 36, 14, 0.3), 0 0 10px rgba(190, 150, 80, 0.2); }
.reset-page .reset-btn:focus-visible { outline: 2px solid #8a6a35; outline-offset: 3px; }
.reset-page .reset-btn:lang(th) { letter-spacing: normal; }
.reset-page .reset-btn:lang(en) { font-family: 'Magical Horison', 'Jim Thompson Roman', 'Google Sans', sans-serif; font-weight: 500; letter-spacing: 4px; }
.reset-page .reset-btn:lang(en) > span { display: inline-block; transform: scale(0.8); }
/* text links: the signup verify dialog's .verify-link (round 29): plain inline link that follows the surrounding font (13px from its line or wrapper),
   solid underline 3px below, #3a2c1a, hover #6b4f22, a focus ring, and a bigger tap target from an invisible ::after instead of padding */
.reset-page .reset-link {
  display: inline; position: relative; margin: 0; padding: 0; min-height: 0;
  font: inherit; line-height: inherit; color: #3a2c1a; text-decoration: underline; text-underline-offset: 3px;
  background: none; border: 0; cursor: pointer;
}
.reset-page .reset-link::after { content: ""; position: absolute; inset: -10px -6px; }
.reset-page .reset-link:hover:not(:disabled) { color: #6b4f22; }
.reset-page .reset-link:disabled { opacity: 0.5; cursor: not-allowed; }
.reset-page .reset-link:focus-visible { outline: 2px solid #8a6a35; outline-offset: 1px; }
@media (max-width: 479px) {
  .reset-page { font-size: 13px; }
  .reset-page .reset-btn { min-height: 42px; font-size: 14px; padding: 9px 0 11px; }
}
/* the form's card (round 18): the signup form's card (parch-sheet, p-8 / sm:p-10), with the signup page's phone padding */
@media (max-width: 639px) { .reset-page .reset-card { padding: 1.25rem; } }
/* the card's title: the signup form card's title sizes ("ลงทะเบียนนักเดินทาง": text-3xl, 1.75rem under 1024px, clamp on phones) */
@media (max-width: 1023px) { .reset-page .reset-card-title { font-size: 1.75rem; } }
@media (max-width: 639px) { .reset-page .reset-card-title { font-size: clamp(1.25rem, 6vw, 1.6rem); margin-top: 1.25rem; } }
/* Footer always at the bottom: the shell is a block, so with short content its footer would float up. Make the shell a column and let the content wrapper take the free height. */
/* The heading block and the part below it (.reset-body) stay together with a fixed gap (round 17; rounds 13-16 centred .reset-body in the free height, which left a large gap under the description). The free height falls below the content, so the footer still sits at the bottom. */
.reset-page { flex: 1 0 auto; display: flex; flex-direction: column; }
.reset-page .reset-view { flex: 1 0 auto; display: flex; flex-direction: column; }
.reset-page .reset-card { margin-block: auto; } /* the card (form view since round 22, success view since round 23) is centred in the free height; taller than the screen, it flows from the top */
`

/**
 * Reset-password draft: the page a reset link in the email opens. Three views: "set a new password", "password changed" and "link expired".
 * The cards were designed in the forgot-password draft (its rounds 26-30); this draft is their own page. Nothing is sent.
 */
export default function ResetPasswordDraft() {
  const { lang, setLang } = useDraftLang()
  const [state, setState] = useState<ResetState>("newPassword")

  return (
    <>
      {/* title="" hides the shell's page header: each card's own heading is the main header */}
      <ParchShell title="" backHref={BACK_HOME} fill>
        <style>{RESET_CSS}</style>
        <div lang={lang} className="reset-page relative z-20 mx-auto w-full max-w-[38rem] px-6 pt-12 pb-14">
          <div className="reset-view text-center">
            {state === "newPassword" || state === "error" || state === "errorRate" || state === "errorNetwork" ? (
              <ResetNewPasswordCard
                lang={lang}
                email=""
                error={state === "error" ? "errorGeneric" : state === "errorRate" ? "errorRateLimited" : state === "errorNetwork" ? "errorNetwork" : null}
                onDone={() => setState("done")}
              />
            ) : state === "done" ? (
              <ResetDoneCard lang={lang} signInHref={BACK_TO_LOGIN} />
            ) : (
              <ResetExpiredCard lang={lang} onBack={() => setState("newPassword")} />
            )}
          </div>
        </div>
      </ParchShell>

      {/* Preview state (draft only) */}
      <div className="fixed bottom-3 left-3 z-50 max-w-[calc(100vw-1.5rem)] border border-[#c9ad77] bg-[#f6ecd2]/95 p-3 font-ui text-[12px] text-[#3a2c1a] shadow">
        <PreviewCollapsible title="Preview state (draft only)">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <span className="parch-label mr-1">Language</span>
            {([["th", "ไทย"], ["en", "English"]] as const).map(([code, label]) => (
              <button key={code} type="button" onClick={() => setLang(code)} aria-pressed={lang === code} className={buttonClass(lang === code)}>
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="parch-label mr-1">State</span>
            {STATE_OPTIONS.map((o) => (
              <button key={o.value} type="button" onClick={() => setState(o.value)} aria-pressed={state === o.value} className={buttonClass(state === o.value)}>
                {o.label}
              </button>
            ))}
          </div>
        </PreviewCollapsible>
      </div>
    </>
  )
}
