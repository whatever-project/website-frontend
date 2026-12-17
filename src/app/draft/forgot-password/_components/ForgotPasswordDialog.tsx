"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { DraftLang } from "@/components/DraftLang";
import { Flourish, InkDivider } from "@/components/Parchment";
import PaperLetter from "../../signup/_components/verify/PaperLetter";
import { COPY_BY_LANG, type ForgotState } from "../_mock/copy";
import { maskEmail } from "../_utils/maskEmail";

/** Draft only: how long until "resend email" is possible again (the real server must enforce it; same value as the verification dialog). */
const RESEND_COOLDOWN_SECONDS = 60;
/** Fake network delay of "resend email", in ms. */
const RESEND_DELAY_MS = 600;
/** Shown in the success view when it is opened from the Preview panel before an address was typed. */
const SAMPLE_EMAIL = "wanderer@example.com";

function formatTime(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/*
 * Forgot-password dialog: the same paper-letter dialog as the email-verification dialog (signup/_components/verify/VerifyEmailModal.tsx).
 * Draft only: nothing is sent. The styles are a copy of the rules that dialog uses (its VERIFY_CSS is not exported), scoped under .forgot-modal.
 * X, Esc and the "back to login in" link all close the dialog (nothing is mandatory here, so there is no "exit?" confirmation).
 */
const FORGOT_CSS = `
.forgot-modal { font-family: 'IBM Plex Sans Thai', 'Google Sans', sans-serif; font-size: 14px; color: #4a3820; user-select: text; -webkit-user-select: text; }
.forgot-modal .forgot-title { font-size: clamp(1.45rem, 6vw, 1.875rem); line-height: 1.25; }
.forgot-modal .forgot-text { font-size: 15px; line-height: 1.6; }
.forgot-modal .forgot-small { font-size: 13px; line-height: 1.5; color: #6b5533; }
.forgot-modal .forgot-label { display: block; margin-bottom: 8px; font-size: 13px; line-height: 1.5; color: #6b5533; }

.forgot-modal .forgot-btn {
  display: block; width: 100%; min-height: 44px; text-align: center; text-decoration: none; cursor: pointer;
  font-family: 'Montserrat', 'Jim Thompson Roman', 'Google Sans', sans-serif;
  font-weight: 400; font-size: 16px; letter-spacing: 0.22em; line-height: 1.5; text-transform: uppercase;
  padding: 10px 0 12px;
  box-shadow: 0 3px 8px rgba(50, 36, 14, 0.22), inset 0 1px 0 rgba(233, 217, 174, 0.2);
}
.forgot-modal .forgot-btn:disabled { cursor: not-allowed; }
.forgot-modal .forgot-btn:hover:not(:disabled) { box-shadow: 0 4px 12px rgba(50, 36, 14, 0.3), 0 0 10px rgba(190, 150, 80, 0.2); }
.forgot-modal .forgot-btn:focus-visible { outline: 2px solid #8a6a35; outline-offset: 3px; }
.forgot-modal .parch-input { font-family: 'IBM Plex Sans Thai', 'Google Sans', sans-serif; font-size: 15px; font-weight: 400; line-height: 1.5; letter-spacing: normal; }
.forgot-modal .forgot-btn:lang(th) { letter-spacing: normal; }
.forgot-modal .forgot-btn:lang(en) { font-family: 'Magical Horison', 'Jim Thompson Roman', 'Google Sans', sans-serif; font-weight: 500; letter-spacing: 4px; }
.forgot-modal .forgot-btn:lang(en) > span { display: inline-block; transform: scale(0.8); }

.forgot-modal .forgot-link {
  display: inline; position: relative; margin: 0; padding: 0; min-height: 0;
  font: inherit; line-height: inherit; color: #3a2c1a; text-decoration: underline; text-underline-offset: 3px;
  background: none; border: 0; cursor: pointer;
}
.forgot-modal .forgot-link::after { content: ""; position: absolute; inset: -10px -6px; }
.forgot-modal .forgot-link:hover:not(:disabled) { color: #6b4f22; }
.forgot-modal .forgot-link:disabled { opacity: 0.5; cursor: not-allowed; }
.forgot-modal .forgot-link:focus-visible { outline: 2px solid #8a6a35; outline-offset: 1px; }
.forgot-modal .forgot-close {
  position: absolute; top: 10px; right: 10px; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;
  color: rgba(107, 85, 51, 0.65); background: none; border: 0; cursor: pointer; transition: color 0.2s;
}
.forgot-modal .forgot-close:hover { color: #3a2c1a; }
.forgot-modal .forgot-close:focus-visible { outline: 2px solid #8a6a35; outline-offset: -4px; }
.forgot-modal .forgot-title:focus { outline: none; }
@keyframes forgot-fade-in { from { opacity: 0; } to { opacity: 1; } }
.forgot-modal .forgot-fade { animation: forgot-fade-in 180ms ease-out; }
@media (prefers-reduced-motion: reduce) { .forgot-modal .forgot-fade { animation: none; } }
.forgot-modal .ink-divider { margin: 0.6rem 0 1.15rem; }

/* phones (<480px): everything a step smaller so the content keeps a margin from the paper's edge */
@media (max-width: 479px) {
  .forgot-modal { font-size: 13px; }
  .forgot-modal .forgot-title { font-size: clamp(1.2rem, 5.4vw, 1.45rem); }
  .forgot-modal .forgot-text { font-size: 13.5px; line-height: 1.55; }
  .forgot-modal .forgot-small, .forgot-modal .forgot-label { font-size: 12px; }
  .forgot-modal .forgot-btn { min-height: 42px; font-size: 14px; padding: 9px 0 11px; }
  .forgot-modal .forgot-close { top: 6px; right: 6px; width: 40px; height: 40px; }
  .forgot-modal .ink-divider { margin: 0.45rem 0 0.9rem; }
}
`;

export default function ForgotPasswordDialog({
  lang,
  state,
  email,
  onEmailChange,
  onSubmit,
  onChangeEmail,
  onClose,
}: {
  lang: DraftLang;
  state: ForgotState;
  email: string;
  onEmailChange: (email: string) => void;
  onSubmit: () => void;
  /** Success view, "wrong email? change it": the parent goes back to the form (state "idle"); the typed address stays in the field. */
  onChangeEmail: () => void;
  /** X, Esc and "back to login in" (form view): the dialog is dismissed. */
  onClose: () => void;
}) {
  const COPY = COPY_BY_LANG[lang];
  const uid = useId();
  const titleId = `${uid}-title`;
  const emailRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const success = state === "success" || state === "resend";
  const loading = state === "loading";
  const error = state === "error" ? COPY.errorGeneric : null;

  // focus the email field when the form is shown, the heading when the success view replaces it (same as the verify dialog's title focus)
  useEffect(() => {
    if (success) titleRef.current?.focus();
    else emailRef.current?.focus();
  }, [success]);

  // Success view: "resend email" is throttled by a deadline (not by counting ticks), like the verification dialog's resend.
  const [now, setNow] = useState(() => Date.now());
  const [resendAt, setResendAt] = useState(() => Date.now() + RESEND_COOLDOWN_SECONDS * 1000);
  const [resending, setResending] = useState(false);
  const [sent, setSent] = useState(false);
  const resendTimer = useRef<number | undefined>(undefined);
  const maskedEmail = maskEmail(email.trim() || SAMPLE_EMAIL);
  const resendLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));
  // entering the success view (submit, or a Preview state) restarts the clock; "resend" starts with the countdown already over
  useEffect(() => {
    if (state !== "success" && state !== "resend") return;
    const t = Date.now();
    setNow(t);
    setResendAt(state === "resend" ? t : t + RESEND_COOLDOWN_SECONDS * 1000);
    setResending(false);
    setSent(false);
  }, [state]);
  useEffect(() => {
    if (!success) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [success]);
  useEffect(() => () => window.clearTimeout(resendTimer.current), []);
  const resend = () => {
    if (resending || resendLeft > 0) return;
    setResending(true);
    setSent(false);
    resendTimer.current = window.setTimeout(() => {
      const t = Date.now();
      setNow(t);
      setResendAt(t + RESEND_COOLDOWN_SECONDS * 1000);
      setResending(false);
      setSent(true);
    }, RESEND_DELAY_MS);
  };

  // Esc closes the dialog wherever the focus is (the email field is disabled while sending, which drops the focus to the page).
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div lang={lang} className="forgot-modal">
      <style>{FORGOT_CSS}</style>

      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#2a1f10]/45 backdrop-blur-[2px]">
        <div className="flex min-h-full items-center justify-center px-4 py-8">
          <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="w-full max-w-[37.8rem]">
            <PaperLetter>
              <button type="button" className="forgot-close" onClick={onClose} aria-label={COPY.close}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>

              {/* keyed by the state so only the content fades in on a switch (paper, backdrop and X stay still) */}
              <div key={success ? "success" : "form"} className="forgot-fade text-center">
                {success && (
                  /* same wax seal as the verification dialog's "verified" view: /assets/email-verified.png is 1254x1254 with transparent margins;
                     the seal itself is the 927x962 box at (163,147), so the image is offset / oversized inside a box of exactly that size. */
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
                <h2 id={titleId} ref={titleRef} tabIndex={-1} className="font-jimthompson forgot-title text-[#3a2c1a]">
                  {success ? COPY.successHeading : COPY.heading}
                </h2>
                <InkDivider>
                  <Flourish className="h-4 w-4" />
                </InkDivider>

                {success ? (
                  <>
                    {/* the address and the expiry are bold; long addresses wrap, "30 นาที" never breaks in the middle */}
                    <p className="forgot-text">
                      {COPY.successBodyBefore}{" "}
                      <strong className="wrap-break-word font-medium text-[#3a2c1a]">{maskedEmail}</strong>{" "}
                      {COPY.successBodyMiddle}{" "}
                      <strong className="inline-block font-medium text-[#3a2c1a]">{COPY.successBodyExpiry}</strong>
                      {COPY.successBodyEnd}
                    </p>

                    {/* One centred stack with an even 12px rhythm, like the verification dialog; the link sits inside the sentence. */}
                    <div className="mt-5 space-y-3 text-center">
                      <p className="forgot-small">
                        {COPY.noEmail}{" "}
                        {resendLeft > 0 ? (
                          COPY.resendIn(formatTime(resendLeft))
                        ) : (
                          <button type="button" className="forgot-link" onClick={resend} disabled={resending}>
                            {resending ? COPY.submitting : COPY.resend}
                          </button>
                        )}
                      </p>
                      <div role="status" className="text-[#4d6b32]">
                        {sent && <p className="text-[13px]">✓ {COPY.resent}</p>}
                      </div>
                      <p className="forgot-small">{COPY.spamHint}</p>
                      <p className="forgot-small">
                        {COPY.changeBefore}{" "}
                        <button
                          type="button"
                          className="forgot-link"
                          onClick={() => {
                            if (resending) return; // not `disabled`: it must not dim while the resend is in flight
                            onChangeEmail();
                          }}
                          aria-disabled={resending || undefined}
                        >
                          {COPY.changeLink}
                        </button>
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="forgot-text">{COPY.body}</p>

                    <form onSubmit={handleSubmit} className="mt-5 text-left">
                      <label htmlFor={`${uid}-email`} className="forgot-label">
                        {COPY.emailLabel}
                      </label>
                      <input
                        id={`${uid}-email`}
                        ref={emailRef}
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => onEmailChange(e.target.value)}
                        placeholder={COPY.emailPlaceholder}
                        required
                        disabled={loading}
                        className="parch-input w-full font-serithai"
                      />
                      <div role="alert">
                        {error && <p className="mt-1.5 text-[13px] text-[#8a2a1f]">✕ {error}</p>}
                      </div>

                      <button id="forgot-submit" type="submit" disabled={loading} className="parch-btn forgot-btn mt-5">
                        <span>{loading ? COPY.submitting : COPY.submit}</span>
                      </button>
                      <div className="forgot-small mt-5 flex justify-center">
                        <button type="button" className="forgot-link" onClick={onClose}>
                          {COPY.backToSignIn}
                        </button>
                      </div>
                    </form>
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
