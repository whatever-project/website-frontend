"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { useRouter } from "@/i18n/navigation"
import { routes } from "@/config/routes"
import { ApiError } from "@/api/client"
import { authService } from "@/api/services/auth.service"
import { FRESH_PENDING, type PendingVerification } from "@/api/types/auth.types"
import { EMAIL_RE } from "@/utils/validation"
import VerifyEmailModal from "@/components/VerifyEmailModal"
import type { LoginCopy, LoginState } from "./types"
import { useScrollLoginAnimation } from "./scroll/useScrollLoginAnimation"
import QuillBackdropShadow from "./quill/QuillBackdropShadow"
import QuillFeather from "./quill/QuillFeather"
import QuillShadow from "./quill/QuillShadow"
import { useQuillAnchor } from "./quill/useQuillAnchor"
import { useQuillWanted } from "./quill/useQuillWanted"
import { useNoticeExtra } from "./shared/useNoticeExtra"
import { useFlatSheetSize } from "./shared/useFlatSheetSize"
import LoginForm from "./shared/LoginForm"
import LoginNotice from "./shared/LoginNotice"
import styles from "./LoginModal.module.css"
import "./shared/LoginFontFaces.module.css"
import classicStyles from "./classic/ClassicLogin.module.css"
import classicLayout from "./classic/ClassicLoginLayout.module.css"
import classicTypography from "./classic/ClassicLoginTypography.module.css"

// For the page that opens the dialog: start the heavy downloads / warm the 3D engine before the visitor clicks, and free it afterwards.
export { preloadScrollLogin, releaseScrollLogin } from "./scroll/useScrollLoginAnimation"
export { preloadLoginAssets } from "./scroll/preloadLoginAssets"

/**
 * The login dialog: the dimmed backdrop, the transparent 3D parchment canvas, the form on the sheet, the decorative quill,
 * and the verification dialog for an unverified account. Form logic is in LoginForm; the UI is in classic/ (shared login pieces: shared/).
 * Typography is owned by classic/ClassicLoginTypography.module.css: this file only puts its `.typography` class on the form box
 * and on the notice. Layout (size / spacing / gaps) works the same way: classic/ClassicLoginLayout.module.css;
 * this file keeps only the shared modal behaviour.
 */
export default function LoginModal({
  onClose,
  closeOnSignup = false,
}: {
  onClose: () => void
  /** Used on the signup page itself: the "sign up" links close the dialog (the sheet rolls up) instead of navigating to the page the user is already on. */
  closeOnSignup?: boolean
}) {
  const t = useTranslations("login")
  const router = useRouter()
  // `lang` on the root drives every :lang(th) / :lang(en) rule of the classic CSS; the dialog follows the site language.
  const uiLang = useLocale()
  const [state, setState] = useState<LoginState>("idle")
  const [closing, setClosing] = useState(false)
  const closingRef = useRef(false)

  // Email-verification dialog: a correct password with an unverified e-mail opens it over the login sheet. Closing it keeps the "unverified"
  // notice in the form (with an "Enter verification code" button).
  const [verifyOpen, setVerifyOpen] = useState(false)
  const [verifyEmail, setVerifyEmail] = useState("")
  const [verifyPending, setVerifyPending] = useState<PendingVerification | undefined>(undefined)
  const verifyOpenRef = useRef(verifyOpen)
  useEffect(() => {
    verifyOpenRef.current = verifyOpen
  }, [verifyOpen])
  const openVerify = useCallback((email: string, pending?: PendingVerification) => {
    setVerifyEmail(email)
    setVerifyPending(pending)
    setState("unverified")
    setVerifyOpen(true)
  }, [])
  const stageRef = useRef<HTMLDivElement>(null)
  const identifierRef = useRef<HTMLInputElement>(null)
  const { error: sceneError, formActive, quillVisible, close, setContentExtra } = useScrollLoginAnimation(stageRef)
  // The flat fallback card is shown when the 3D scene failed.
  const flat = sceneError
  // The dialog box that tracks the 3D paper. The quill's nib is kept on the sign-up line by measuring that line (useQuillAnchor).
  const sheetBoxRef = useRef<HTMLDivElement>(null)
  useQuillAnchor(sheetBoxRef, !flat)
  // The quill (and its two shadow copies) is only rendered on windows where it can be seen: no image download on tablets and phones.
  const showQuill = useQuillWanted()
  // The login message makes the form taller; the 3D paper (and the flat card, which has the paper's exact size) grows by the same
  // amount, so the gaps around the form stay what they are without a message. See useNoticeExtra / sheetLayout.ts.
  const rootRef = useRef<HTMLDivElement>(null)
  const noticeExtra = useNoticeExtra(rootRef, `${state}|${uiLang}|${flat}`)
  useEffect(() => {
    setContentExtra(noticeExtra)
  }, [noticeExtra, setContentExtra])
  useFlatSheetSize(rootRef, flat, noticeExtra)

  // The sheet rolls back up first, then the dialog is dismissed.
  const requestClose = useCallback(async () => {
    if (closingRef.current) return
    closingRef.current = true
    setClosing(true)
    if (!sceneError) await close()
    onClose()
  }, [close, onClose, sceneError])

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus()
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // While the verification dialog is open, Esc closes only that dialog (its own handler), not the login sheet.
      if (event.key === "Escape" && !verifyOpenRef.current) void requestClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [requestClose])

  // Flat fallback is interactive straight away; the 3D sheet waits until it has unrolled and settled.
  const interactive = flat ? !closing : formActive && !closing
  useEffect(() => {
    if (interactive) identifierRef.current?.focus()
  }, [interactive])

  const copy: LoginCopy = {
    formHeading: t("dialogHeading"),
    identifier: t("identifier"),
    identifierPlaceholder: t("dialogIdentifierPlaceholder"),
    password: t("password"),
    passwordPlaceholder: t("passwordPlaceholder"),
    rememberMe: t("rememberMe"),
    forgotPassword: t("forgotPassword"),
    submit: t("dialogSubmit"),
    submitting: t("dialogSubmitting"),
    noAccount: t("noAccount"),
    createOne: t("createOne"),
    errorUnverified: t("dialogErrorUnverified"),
    errorGeneric: t("errorGeneric"),
    enterCode: t("enterCode"),
    errorInvalid: t("errorInvalid"),
  }
  // The UI's classes: typography, its non-typography styles (e.g. the button shadow) and layout (size / spacing / gaps):
  // `.layout` carries the layout variables, `.sheetBox` is the form box on the sheet.
  const typographyClass = classicTypography.typography
  const variantClass = classicStyles.classic
  const layoutClass = classicLayout.layout
  const sheetBoxClass = classicLayout.sheetBox

  // Sign-up links: normally real links; with `closeOnSignup` they close this dialog instead (see the prop).
  const onSignupClick = closeOnSignup ? () => void requestClose() : undefined

  // The login notice is rendered INSIDE the form (above the first label) through LoginForm's `notice` slot, on the 3D sheet and on the
  // flat fallback card alike; the form grows to fit it. It carries the same typography / layout classes as the box that wraps it.
  const notice = (
    <LoginNotice
      state={state}
      copy={copy}
      visible={interactive}
      className={`${classicTypography.typography} ${classicLayout.layout}`}
      onEnterCode={() => setVerifyOpen(true)}
    />
  )

  // Real login. Wrong credentials: the red notice. 403 / "verify": the account exists but is unverified, so the code dialog opens (the server
  // sends a fresh code). Anything else: the general error. Success: on to the dashboard.
  const handleLogin = async (values: { usernameOrEmail: string; password: string }) => {
    if (state === "loading") return
    setState("loading")
    try {
      await authService.login(values)
      router.push(routes.dashboard)
    } catch (err) {
      if (err instanceof ApiError && (err.status === 403 || err.message.toLowerCase().includes("verify"))) {
        const email = EMAIL_RE.test(values.usernameOrEmail) ? values.usernameOrEmail : ""
        // TODO(api): the unverified-login response will carry the PendingVerification (and the masked address); until then a fresh code is assumed.
        openVerify(email, authService.beginVerification(email))
      } else if (err instanceof ApiError && (err.status === 400 || err.status === 401)) {
        setState("error")
      } else {
        setState("generic")
      }
    }
  }

  const form = (
    <LoginForm
      state={state}
      onSubmit={handleLogin}
      interactive={interactive}
      identifierRef={identifierRef}
      copy={copy}
      notice={notice}
      onSignupClick={onSignupClick}
    />
  )

  return (
    // `lang` on the root: every `:lang(th)` / `:lang(en)` rule in the classic CSS (and the notice) follows the dialog language from here.
    <div
      ref={rootRef}
      lang={uiLang}
      className={`${styles.backdrop} fixed inset-0 z-50 overflow-hidden bg-[#10131f]/65 backdrop-blur-[2px]`}
      onClick={() => void requestClose()}
    >
      {/* The quill's cast shadow on the backdrop: BEFORE the canvas, so the 3D paper covers it wherever the sheet is. */}
      {showQuill && !flat && <QuillBackdropShadow visible={quillVisible} />}

      {/* Three.js canvas: transparent, so the dimmed village stays visible around the sheet */}
      <div
        ref={stageRef}
        className={`${styles.stage} pointer-events-none absolute inset-0`}
      />

      {flat ? (
        <div className={classicLayout.flatPage}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="landing-login-title"
            className={`${styles.sheet} ${classicTypography.typography} ${classicStyles.classic} ${classicLayout.layout} ${classicLayout.flatCard} parch-sheet`}
            inert={verifyOpen}
            onClick={(event) => event.stopPropagation()}
          >
            {form}
          </div>
        </div>
      ) : (
        <div
          ref={sheetBoxRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="landing-login-title"
          // Box tracks the parchment's on-screen size (--sheet-w / --sheet-h are set by the 3D engine).
          style={{ width: "var(--sheet-w, 74%)", height: "var(--sheet-h, 84%)" }}
          className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
        >
          {/* The quill's cast shadow on the paper: before the form, so the form paints above it. */}
          {showQuill && <QuillShadow visible={quillVisible} />}

          <div
            inert={!interactive || verifyOpen}
            className={`${styles.formReveal} ${layoutClass} ${sheetBoxClass} ${typographyClass} ${variantClass} ${interactive ? "" : styles.formHidden} overflow-y-auto`}
            onClick={(event) => event.stopPropagation()}
          >
            {form}
          </div>

          {showQuill && <QuillFeather visible={quillVisible} />}
        </div>
      )}

      {/* Email-verification dialog over the login sheet. Clicks must not reach the backdrop above, which closes the login sheet. */}
      {verifyOpen && (
        <div onClick={(event) => event.stopPropagation()}>
          <VerifyEmailModal
            variant="login"
            email={verifyEmail}
            pending={verifyPending ?? FRESH_PENDING(verifyEmail)}
            onClose={() => setVerifyOpen(false)}
            onUseDifferentAccount={() => {
              setVerifyOpen(false)
              setState("idle")
            }}
          />
        </div>
      )}
    </div>
  )
}
