"use client";

import { useLocale } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Flourish, InkDivider } from "@/components/Parchment";
import { routes } from "@/config/routes";
import { ApiError } from "@/api/client";
import { authService } from "@/api/services/auth.service";
import {
  CODE_LENGTH,
  FRESH_PENDING,
  type PendingVerification,
} from "@/api/types/auth.types";
import { EMAIL_RE } from "@/utils/validation";
import { maskEmail } from "@/utils/maskEmail";
import CodeInput from "./CodeInput";
import PaperLetter from "./PaperLetter";
import { useVerifyCopy } from "./useVerifyCopy";
import "./VerifyEmailModal.css";

type VerifyView = "code" | "change" | "verified";
type VerifyError = "wrong" | "expired" | null;

/*
 * Email-verification modal, shared by signup step 3 and the "log in with an unverified email" path (LoginModal).
 * The code is checked by authService.verifyCode / resendCode / changeEmail (TODO(api): temporary mock until the endpoints ship, see api/services/auth.mock.ts).
 * Styles: VerifyEmailModal.css (scoped under .verify-modal) and PaperLetter.css; text links use the shared .text-link class.
 *
 * Leaving: verification is mandatory but the dialog is dismissible. X and Esc open an "exit?" confirmation (stay / later); the backdrop does
 * nothing. "Later" calls `onClose`, which keeps the account unverified (the page decides how the user comes back).
 */

function formatTime(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const FOCUSABLE =
  'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])';

/** Where the verified screen leads (automatically after REDIRECT_SECONDS, or at once with X / Esc). The copy says "Character Selection". */
const AFTER_VERIFY_HREF = routes.dashboard; // TODO: the character-selection route does not exist on the live site yet
const REDIRECT_SECONDS = 3;
/** If navigation has not happened this long after the countdown ended, a fallback link appears. */
const REDIRECT_STALL_MS = 4000;

const blankDigits = () => Array<string>(CODE_LENGTH).fill("");

export default function VerifyEmailModal({
  email: initialEmail,
  variant,
  pending: initialPending,
  onClose,
  onUseDifferentAccount,
  onVerified,
  onEmailChanged,
}: {
  email: string;
  variant: "signup" | "login";
  /** Timers and attempts of the code that was just sent (from the signup / login response). Defaults to a fresh code. */
  pending?: PendingVerification;
  /** The user chose "Later" in the exit confirmation. The account stays unverified. */
  onClose: () => void;
  /** Login variant only: "Use a different account" (back to the login form). */
  onUseDifferentAccount?: () => void;
  /** The code was accepted (the "Email verified" view is shown). */
  onVerified?: () => void;
  /** The pending address was changed in the "Change email" view. */
  onEmailChanged?: (email: string) => void;
}) {
  const lang = useLocale();
  const COPY = useVerifyCopy();
  const start = initialPending ?? FRESH_PENDING(initialEmail);
  const router = useRouter();
  const uid = useId();
  const titleId = `${uid}-title`;
  const codeLabelId = `${uid}-code-label`;
  const confirmBodyId = `${uid}-confirm-body`;
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const newEmailRef = useRef<HTMLInputElement>(null);

  const [view, setView] = useState<VerifyView>("code");
  const [email, setEmail] = useState(initialEmail);
  const [digits, setDigits] = useState<string[]>(blankDigits);
  const [attemptsLeft, setAttemptsLeft] = useState(start.attemptsLeft);
  const [error, setError] = useState<VerifyError>(null);
  const [verifying, setVerifying] = useState(false);
  const [sent, setSent] = useState(false);
  // Two different clocks, both measured against a deadline (not by counting ticks) so they stay right after the tab was in the background:
  // how long the CURRENT code is valid, and when another code may be requested.
  const [expiresAt, setExpiresAt] = useState(() => Date.now() + start.expiresInSeconds * 1000);
  const [resendAt, setResendAt] = useState(() => Date.now() + start.resendInSeconds * 1000);
  const [now, setNow] = useState(() => Date.now());
  const [resending, setResending] = useState(false);
  const [changing, setChanging] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [focusSignal, setFocusSignal] = useState(0);
  // which code box takes focus when `focusSignal` changes (0 = the first; the "incomplete code" message points at the first empty one)
  const [focusIndex, setFocusIndex] = useState(0);
  const [incomplete, setIncomplete] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newEmailTouched, setNewEmailTouched] = useState(false);
  // The exit confirmation is a state of THIS dialog (not another dialog).
  const [confirmExit, setConfirmExit] = useState(false);
  // Verified view: auto-redirect countdown. `redirected` makes the navigation happen exactly once whatever triggers it (countdown, X, Esc).
  const [redirectIn, setRedirectIn] = useState(REDIRECT_SECONDS);
  const [navStalled, setNavStalled] = useState(false);
  const redirected = useRef(false);

  // What had focus before the modal opened (read during the first render, i.e. before the first digit box takes focus).
  const [opener] = useState<HTMLElement | null>(() =>
    typeof document === "undefined"
      ? null
      : (document.activeElement as HTMLElement | null),
  );

  const expiresLeft = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const resendLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const attemptsExhausted = error === "wrong" && attemptsLeft === 0;
  const locked = error === "expired" || attemptsExhausted;
  // A dead code (expired / out of attempts) may be replaced at once; the cooldown only throttles resends of a code that is still alive.
  const canResend = locked || resendLeft === 0;
  const busy = verifying || resending || changing;

  const goToCharacterCreate = () => {
    if (redirected.current) return;
    redirected.current = true;
    router.push(AFTER_VERIFY_HREF);
  };
  const requestExit = () => {
    // Nothing is left to confirm once the email is verified: leaving then goes where the countdown is going anyway.
    if (view === "verified") goToCharacterCreate();
    else setConfirmExit(true);
  };
  // Back to the verification: only the rendered content changes (digits, attempts, timers and errors are kept, nothing is resent).
  const stay = () => {
    setFocusIndex(Math.max(0, digits.findIndex((d) => d === "")));
    setConfirmExit(false);
  };
  const leave = () => {
    setConfirmExit(false);
    onClose();
  };

  // The window-level Esc listener is registered once, so it reads the latest handlers through a ref.
  const latest = useRef({ confirmExit, requestExit, stay });
  useEffect(() => {
    latest.current = { confirmExit, requestExit, stay };
  });

  // Esc asks (or, inside the confirmation, stays); the page behind must not scroll; focus goes back to whatever opened the dialog.
  useEffect(() => {
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    // Capture phase + stopPropagation: Esc belongs to this dialog alone, so a dialog underneath (the landing login sheet) never also
    // closes, whatever the order its own window listener was registered in.
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      if (latest.current.confirmExit) latest.current.stay();
      else latest.current.requestExit();
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      root.style.overflow = prevOverflow;
      opener?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clock tick. Also on visibilitychange: timers are throttled in background tabs, so re-read the clock when the user comes back from the mail app.
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  // A code is valid for a limited time (the server's expiresInSeconds), then it is dead and the user must request a new one.
  useEffect(() => {
    if (view === "verified" || expiresLeft > 0) return;
    setDigits(blankDigits());
    setError("expired");
  }, [expiresLeft, view]);

  // Announced once (not every second) so a screen reader user hears that resending is possible again.
  const prevResendLeft = useRef(resendLeft);
  useEffect(() => {
    if (prevResendLeft.current > 0 && resendLeft === 0) setAnnounce(COPY.resendReady);
    prevResendLeft.current = resendLeft;
  }, [resendLeft, COPY.resendReady]);

  // Focus: the first digit box is handled by CodeInput; the other views (and the locked state, whose boxes are disabled) focus their own control.
  useEffect(() => {
    if (view === "change") newEmailRef.current?.focus();
    else if (view === "verified" || locked) titleRef.current?.focus();
  }, [view, locked]);

  // The confirmation moves focus to its heading (not to a button, so no button shows a focus ring on its own; the heading has no outline and
  // keeps focus inside the dialog for keyboard / screen reader users). When the user goes back, the code view refocuses its first empty box
  // by itself (CodeInput mounts again, see `stay`); the other views focus their own control.
  const wasConfirming = useRef(false);
  useEffect(() => {
    if (confirmExit) titleRef.current?.focus();
    else if (wasConfirming.current) {
      if (view === "change") newEmailRef.current?.focus();
      else if (locked) titleRef.current?.focus();
    }
    wasConfirming.current = confirmExit;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmExit]);

  // Verified: count 3 -> 2 -> 1, then navigate once. One timeout per step, cleared on every re-run and on unmount.
  useEffect(() => {
    if (view !== "verified") return;
    if (redirectIn <= 0) {
      goToCharacterCreate();
      return;
    }
    const t = window.setTimeout(() => setRedirectIn((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, redirectIn]);

  // Only if navigation did not happen shortly after the countdown ended: offer a plain link instead of leaving the user stuck.
  useEffect(() => {
    if (view !== "verified" || redirectIn > 0) return;
    const t = window.setTimeout(() => setNavStalled(true), REDIRECT_STALL_MS);
    return () => window.clearTimeout(t);
  }, [view, redirectIn]);

  const trapTab = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return;
    const root = dialogRef.current;
    const nodes = Array.from(root?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !root?.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !root?.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  };

  /** A new code is in force (the server's answer): both clocks restart, the old code is dead, attempts are back to the maximum. */
  const freshCode = useCallback((p: PendingVerification) => {
    const t = Date.now();
    setNow(t);
    setExpiresAt(t + p.expiresInSeconds * 1000);
    setResendAt(t + p.resendInSeconds * 1000);
    setDigits(blankDigits());
    setError(null);
    setAttemptsLeft(p.attemptsLeft);
    setSendError(false);
    setSent(true);
    setAnnounce("");
    setIncomplete(false);
    setFocusIndex(0);
    setFocusSignal((n) => n + 1);
  }, []);

  const resend = async () => {
    if (busy || !canResend) return;
    setResending(true);
    setSendError(false);
    setSent(false);
    try {
      freshCode(await authService.resendCode());
    } catch (err) {
      // a cooldown answer carries the seconds left; anything else: nothing was sent, timers are NOT restarted
      if (err instanceof ApiError && err.code === "cooldown" && typeof err.data?.resendInSeconds === "number") {
        setResendAt(Date.now() + err.data.resendInSeconds * 1000);
        setNow(Date.now());
      } else {
        setSendError(true);
      }
    } finally {
      setResending(false);
    }
  };

  /** The Verify button / Enter: the code is normally submitted by itself on the 6th digit, so this mostly meets an incomplete code. */
  const handleSubmit = () => {
    if (busy || locked) return;
    if (digits.some((d) => d === "")) {
      setIncomplete(true);
      setFocusIndex(digits.findIndex((d) => d === ""));
      setFocusSignal((n) => n + 1);
      return;
    }
    submitCode(digits.join(""));
  };

  const submitCode = (code: string) => {
    if (busy || locked || code.length !== CODE_LENGTH) return;
    setIncomplete(false);
    setVerifying(true);
    setError(null);
    setSendError(false);
    setSent(false);
    authService
      .verifyCode(code)
      .then(() => {
        setConfirmExit(false); // a verification that finishes behind the exit confirmation still wins
        setView("verified");
        onVerified?.();
      })
      .catch((err: unknown) => {
        const left = err instanceof ApiError && typeof err.data?.attemptsLeft === "number" ? err.data.attemptsLeft : null;
        if (err instanceof ApiError && err.code === "expired_code") {
          setError("expired");
        } else if (err instanceof ApiError && (err.code === "invalid_code" || err.code === "too_many_attempts")) {
          setAttemptsLeft(err.code === "too_many_attempts" ? 0 : (left ?? Math.max(0, attemptsLeft - 1)));
          setError("wrong");
        } else {
          setSendError(true); // network / server failure: not a wrong code, no attempt is used
        }
        setDigits(blankDigits());
        setFocusIndex(0);
        setFocusSignal((n) => n + 1);
      })
      .finally(() => setVerifying(false));
  };

  const handleChangeDigits = (next: string[]) => {
    setDigits(next);
    setIncomplete(false);
    if (error === "wrong" && attemptsLeft > 0) setError(null);
    setSendError(false);
    setSent(false);
  };

  const trimmedNewEmail = newEmail.trim();
  const newEmailErr = !trimmedNewEmail
    ? null
    : !EMAIL_RE.test(trimmedNewEmail)
      ? COPY.emailErrFormat
      : trimmedNewEmail.toLowerCase() === email.toLowerCase()
        ? COPY.emailErrSame
        : null;
  const submitNewEmail = async (e: FormEvent) => {
    e.preventDefault();
    setNewEmailTouched(true);
    if (!trimmedNewEmail || newEmailErr || changing) return;
    setChanging(true);
    setSendError(false);
    try {
      const next = await authService.changeEmail(trimmedNewEmail);
      setEmail(trimmedNewEmail);
      onEmailChanged?.(trimmedNewEmail);
      setNewEmail("");
      setNewEmailTouched(false);
      setView("code");
      freshCode(next);
    } catch {
      setSendError(true);
    } finally {
      setChanging(false);
    }
  };

  const errorText =
    error === "expired"
      ? COPY.expired
      : error === "wrong"
        ? attemptsLeft === 0
          ? COPY.locked
          : COPY.wrongCode(attemptsLeft)
        : "";

  // The exit confirmation replaces the content of this same dialog (never shown once verified).
  const exiting = confirmExit && view !== "verified";
  const heading = exiting
    ? COPY.confirmTitle
    : view === "change"
      ? COPY.changeTitle
      : view === "verified"
        ? COPY.verifiedTitle
        : COPY.title;

  return (
    <div lang={lang} className="verify-modal" onKeyDown={trapTab}>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#2a1f10]/45 backdrop-blur-[2px]">
        <div className="flex min-h-full items-center justify-center px-4 py-8">
          {/* ONE dialog. X / Esc switch its content to the exit confirmation ("exiting") and back; nothing is stacked on top of it. */}
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={exiting ? confirmBodyId : undefined}
            className="w-full max-w-[37.8rem]"
          >
            <PaperLetter>
              {/* No X once verified (the page moves on by itself; Esc still works as an invisible shortcut to the next page) and none on the
                  exit confirmation, where the two buttons are the only choices (Esc goes back). */}
              {view !== "verified" && !exiting && (
                <button
                  type="button"
                  className="verify-close"
                  onClick={requestExit}
                  aria-label={COPY.close}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              )}
              {/* keyed by the state so only the content fades in on a switch (paper, backdrop and X stay still) */}
              <div key={exiting ? "exit" : "main"} className="verify-fade text-center">
                {view === "verified" && (
                  /* /assets/email-verified.png is 1254x1254 with transparent margins; the wax seal itself is the 927x962 box at
                     (163,147), so the image is offset/oversized inside a box of exactly that size (nothing cropped or stretched). */
                  <div className="relative mx-auto mb-4 aspect-[927/962] w-20" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/email-verified.png"
                      alt=""
                      draggable={false}
                      className="absolute top-[-15.28%] left-[-17.58%] w-[135.28%] max-w-none select-none [filter:drop-shadow(0_4px_6px_rgba(60,20,12,.35))]"
                    />
                  </div>
                )}
                <h2
                  id={titleId}
                  ref={titleRef}
                  tabIndex={-1}
                  className="font-jimthompson verify-title text-[#3a2c1a]"
                >
                  {heading}
                </h2>
                <InkDivider>
                  <Flourish className="h-4 w-4" />
                </InkDivider>

                {/* ── exit confirmation (same dialog) ── */}
                {exiting && (
                  <>
                    <p id={confirmBodyId} className="verify-text whitespace-pre-line">
                      {COPY.confirmBody}
                      {COPY.confirmBodyTail && <span className="verify-tail">{COPY.confirmBodyTail}</span>}
                    </p>
                    <button
                      type="button"
                      className="parch-btn verify-btn mt-5"
                      onClick={stay}
                    >
                      <span>{COPY.confirmStay}</span>
                    </button>
                    <div className="verify-small mt-4 flex justify-center">
                      <button type="button" className="text-link" onClick={leave}>
                        {COPY.confirmLeave}
                      </button>
                    </div>
                  </>
                )}

                {/* ── code ── */}
                {!exiting && view === "code" && (
                  <>
                    {/* same layout for the signup and the unverified-login variants; only the first sentence differs */}
                    <p className="verify-text">
                      {variant === "login"
                        ? COPY.loginNoticeBefore
                        : COPY.sentBefore}{" "}
                      <strong className="wrap-break-word font-medium text-[#3a2c1a]">
                        {email ? maskEmail(email) : COPY.yourEmail}
                      </strong>
                      {attemptsExhausted ? (
                        <>
                          <br />
                          {COPY.codeInvalid}
                        </>
                      ) : (
                        expiresLeft > 0 && (
                          <>
                            <br />
                            {/* how long THIS code is valid (not the resend cooldown, which is the separate line under the button) */}
                            <span role="timer">{COPY.validFor(formatTime(expiresLeft))}</span>
                          </>
                        )
                      )}
                    </p>

                    <form
                      className="mt-5"
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmit();
                      }}
                      noValidate
                    >
                      <span id={codeLabelId} className="sr-only">
                        {COPY.codeLabel}
                      </span>
                      <CodeInput
                        digits={digits}
                        onChange={handleChangeDigits}
                        onComplete={submitCode}
                        disabled={locked || busy}
                        invalid={error !== null || incomplete}
                        groupLabelId={codeLabelId}
                        digitLabel={COPY.digitLabel}
                        focusSignal={focusSignal}
                        focusIndex={focusIndex}
                      />

                      {/* Messages sit tight under the boxes, like the error under the email field in the change-email view: nothing is
                          reserved, so the paper grows a little when one appears. The two wrappers stay mounted for screen readers. */}
                      <div role="alert" className="text-left text-[#8a2a1f]">
                        {errorText && (
                          <p className="mt-1.5 text-[13px]">✕ {errorText}</p>
                        )}
                        {incomplete && !error && (
                          <p className="mt-1.5 text-[13px]">✕ {COPY.codeIncomplete}</p>
                        )}
                        {sendError && (
                          <p className="mt-1.5 text-[13px]">✕ {COPY.sendFailed}</p>
                        )}
                      </div>
                      <div role="status" className="text-left text-[#4d6b32]">
                        {sent && !error && (
                          <p className="mt-1.5 text-[13px]">
                            ✓ {COPY.newCodeSent}
                          </p>
                        )}
                      </div>

                      {locked ? (
                        // expired or out of attempts: the way forward is a new code, so that is the primary action
                        <button
                          type="button"
                          className="parch-btn verify-btn mt-5"
                          onClick={resend}
                          disabled={busy}
                        >
                          <span>{resending ? COPY.resending : COPY.newCodeCta}</span>
                        </button>
                      ) : (
                        <button
                          type="submit"
                          className="parch-btn verify-btn mt-5"
                          disabled={busy}
                        >
                          <span>
                            {verifying
                              ? COPY.verifying
                              : variant === "login"
                                ? COPY.verifyLogin
                                : COPY.verify}
                          </span>
                        </button>
                      )}
                    </form>

                    {/* One centred stack with an even 12px rhythm, the same in every state (when locked the resend line is simply absent:
                        the primary button is the resend). The links sit inside the text like normal hyperlinks. */}
                    <div className="mt-5 space-y-3 text-center">
                      {!locked && (
                        <p className="verify-small">
                          {COPY.noEmail}{" "}
                          {resendLeft > 0 ? (
                            COPY.resendIn(formatTime(resendLeft))
                          ) : (
                            <button
                              type="button"
                              className="text-link"
                              onClick={resend}
                              disabled={busy}
                            >
                              {resending ? COPY.resending : COPY.resend}
                            </button>
                          )}
                        </p>
                      )}
                      <p className="verify-small">{COPY.spamHint}</p>
                      <p className="verify-small">
                        {COPY.changeBefore}{" "}
                        <button
                          type="button"
                          className="text-link"
                          onClick={() => {
                            if (busy) return; // not `disabled`: it must not dim while another control (resend) is busy
                            setSendError(false);
                            setView("change");
                          }}
                          aria-disabled={busy || undefined}
                        >
                          {COPY.changeLink}
                        </button>
                        {variant === "login" && onUseDifferentAccount && (
                          <>
                            <span aria-hidden="true" className="mx-2">
                              ·
                            </span>
                            <button
                              type="button"
                              className="text-link"
                              onClick={onUseDifferentAccount}
                            >
                              {COPY.useDifferent}
                            </button>
                          </>
                        )}
                      </p>
                    </div>
                    <span role="status" className="sr-only">
                      {announce}
                    </span>
                  </>
                )}

                {/* ── change email ── */}
                {!exiting && view === "change" && (
                  <form
                    onSubmit={submitNewEmail}
                    noValidate
                    className="text-left"
                  >
                    <p className="verify-small text-center">{COPY.currentEmail}</p>
                    <p className="verify-text mb-4 text-center wrap-break-word font-medium text-[#3a2c1a]">
                      {maskEmail(email)}
                    </p>

                    <label htmlFor={`${uid}-new-email`} className="verify-label">
                      {COPY.newEmail}
                    </label>
                    <input
                      id={`${uid}-new-email`}
                      ref={newEmailRef}
                      type="email"
                      autoComplete="email"
                      className="parch-input w-full font-serithai"
                      style={
                        newEmailTouched && newEmailErr
                          ? { borderColor: "#8a2a1f" }
                          : undefined
                      }
                      placeholder={COPY.newEmailPlaceholder}
                      value={newEmail}
                      disabled={changing}
                      aria-invalid={newEmailTouched && !!newEmailErr}
                      aria-describedby={
                        newEmailTouched && newEmailErr
                          ? `${uid}-new-email-err`
                          : undefined
                      }
                      onChange={(e) => {
                        setNewEmail(e.target.value);
                        setSendError(false);
                      }}
                      onBlur={() => setNewEmailTouched(true)}
                    />
                    <div role="alert" id={`${uid}-new-email-err`}>
                      {newEmailTouched && newEmailErr && (
                        <p className="mt-1.5 text-[13px] text-[#8a2a1f]">
                          ✕ {newEmailErr}
                        </p>
                      )}
                      {sendError && (
                        <p className="mt-1.5 text-[13px] text-[#8a2a1f]">
                          ✕ {COPY.sendFailed}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="parch-btn verify-btn mt-5"
                      disabled={!trimmedNewEmail || !!newEmailErr || changing}
                    >
                      <span>{changing ? COPY.resending : COPY.sendNewCode}</span>
                    </button>
                    <div className="verify-small mt-5 flex justify-center">
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => {
                          if (changing) return; // not `disabled`: it must not dim while the new-address code is being sent
                          setSendError(false);
                          setView("code");
                        }}
                        aria-disabled={changing || undefined}
                      >
                        {COPY.backToCode}
                      </button>
                    </div>
                  </form>
                )}

                {/* ── verified ── */}
                {view === "verified" && (
                  <>
                    <p className="verify-text mb-2">
                      {/* both parts are inline-blocks: on a narrow screen the sentence moves down as a whole instead of being split mid-phrase,
                          and only an address longer than the screen is broken */}
                      <strong className="inline-block max-w-full wrap-break-word font-medium text-[#3a2c1a]">
                        {email ? maskEmail(email) : COPY.yourEmail}
                      </strong>{" "}
                      <span className="inline-block">{COPY.verifiedBody}</span>
                    </p>
                    {/* Announced once for screen readers; the ticking number below is hidden from them so it is not read every second. */}
                    <span role="status" className="sr-only">
                      {COPY.redirectingSr}
                    </span>
                    {navStalled ? (
                      <>
                        <p className="verify-text">{COPY.redirectFallbackText}</p>
                        <div className="verify-small mt-3 flex justify-center">
                          <Link href={AFTER_VERIFY_HREF} className="text-link">
                            {COPY.redirectFallback}
                          </Link>
                        </div>
                      </>
                    ) : (
                      <p className="verify-text" aria-hidden="true">
                        {COPY.redirecting(Math.max(1, redirectIn))}
                      </p>
                    )}
                  </>
                )}
              </div>
            </PaperLetter>
          </div>
        </div>
      </div>
    </div>
  );
}
