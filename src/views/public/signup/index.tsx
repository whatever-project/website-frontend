"use client";

import { Fragment, useEffect, useRef, useState, FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  ParchShell,
  InkDivider,
  Flourish,
  PasswordInput,
} from "@/components/Parchment";
import LetterStack from "@/components/LetterStack";
import LoginModal from "@/components/LoginModal";
import VerifyEmailModal from "@/components/VerifyEmailModal";
import { routes } from "@/config/routes";
import { env } from "@/config/env";
import { authService } from "@/api/services/auth.service";
import type { PendingVerification } from "@/api/types/auth.types";
import { EMAIL_RE, getPasswordChecks, validateUsername } from "@/utils/validation";
import { maskEmail } from "@/utils/maskEmail";
import { TERMS_VERSION, USERNAME_CHECK_DEBOUNCE_MS, USERNAME_ERROR_KEYS } from "./constants";
import { isUsernameTaken, signupErrorKey, type SignupErrorKey } from "./errors";
import "./signup.css";

export default function SignupView() {
  const lang = useLocale();
  const t = useTranslations("signup");
  const tv = useTranslations("verifyCode");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [agree, setAgree] = useState(false);
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  const [passFocus, setPassFocus] = useState(false);
  // Result of the username availability check, for the username it was asked about.
  const [avail, setAvail] = useState<{ name: string; ok: boolean } | null>(null);
  const [touched, setTouched] = useState<{
    user?: boolean;
    email?: boolean;
    pass?: boolean;
  }>({});

  // Sign-up request state: the server error shown above the form, and the "creating account" state of the button.
  const [apiError, setApiError] = useState<SignupErrorKey | null>(null);
  const [loading, setLoading] = useState(false);

  // Step 3 popup (email verification modal). The address an unverified account is waiting on is set when the form is submitted, kept when the
  // modal is closed with "Later" (the account stays unverified, so step 2 shows a notice that reopens the modal), cleared once the code is accepted.
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingVerification | undefined>(undefined);
  // "มีบัญชีอยู่แล้ว? เข้าสู่ระบบ" opens the login dialog over this page instead of leaving it.
  const [loginOpen, setLoginOpen] = useState(false);

  // Terms must be read to the end before the checkbox / Next unlock. If the text already fits in the box (no scrolling
  // needed, e.g. wide desktop), it counts as read. Once read it stays read.
  const termsRef = useRef<HTMLOListElement>(null);
  const [readAll, setReadAll] = useState(false);
  const checkTermsEnd = () => {
    const el = termsRef.current;
    if (el && el.scrollTop + el.clientHeight >= el.scrollHeight - 4) setReadAll(true);
  };
  useEffect(() => {
    const el = termsRef.current;
    if (!el) return;
    checkTermsEnd();
    const ro = new ResizeObserver(checkTermsEnd);
    ro.observe(el);
    return () => ro.disconnect();
  }, [step, lang]);

  const userErrCode = validateUsername(form.username);
  const userErr = userErrCode ? t(USERNAME_ERROR_KEYS[userErrCode]) : null;
  // Ask "is it taken?" only once the username passes validation; debounced; a response for an older value is ignored (see userAvail).
  useEffect(() => {
    const name = form.username;
    // TODO(api): the availability endpoint is a mock for now (auth.mock.ts); without the mock no check runs and no availability is shown
    if (!env.MOCK_AUTH || name.length === 0 || validateUsername(name)) return;
    let stale = false;
    const timer = setTimeout(async () => {
      try {
        const { available } = await authService.usernameAvailable(name);
        if (!stale) setAvail({ name, ok: available });
      } catch {
        // the check is advisory (the sign-up itself is the authority): if it fails the plain hint stays
      }
    }, USERNAME_CHECK_DEBOUNCE_MS);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [form.username]);
  const userAvail =
    !userErr && form.username.length > 0 && avail?.name === form.username ? (avail.ok ? "available" : "taken") : null;
  const emailErr =
    form.email.length > 0 && !EMAIL_RE.test(form.email)
      ? t("emailErrFormat")
      : null;
  // What is shown under a field once it was left (or the form was submitted): "required" for an empty one, else the rule it breaks.
  const userMsg = userErr ?? (form.username.length === 0 ? t("fieldRequired") : null);
  const emailMsg =
    form.email.length === 0 ? t("fieldRequired") : emailErr;

  const checks = getPasswordChecks(form.password);
  const passRules = [
    { ok: checks.length, label: t("passRule1") },
    { ok: checks.digit, label: t("passRule2") },
    { ok: checks.mixedCase, label: t("passRule3") },
  ];
  const passOk = passRules.every((r) => r.ok);
  const formOk =
    !userErr &&
    userAvail !== "taken" &&
    form.username.length > 0 &&
    !emailErr &&
    form.email.length > 0 &&
    passOk;
  const showRules = passFocus || (touched.pass && !passOk);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ user: true, email: true, pass: true });
    if (!formOk || loading) {
      // the form has no native validation (noValidate): focus the first field with a message
      const firstBad = userMsg || userAvail === "taken" ? "signup-username" : emailMsg ? "signup-email" : !passOk ? "signup-password" : null;
      if (firstBad && !loading) document.getElementById(firstBad)?.focus();
      return;
    }
    setApiError(null);
    setLoading(true);
    try {
      await authService.signup({ username: form.username, email: form.email, password: form.password, termsVersion: TERMS_VERSION });
      setPendingEmail(form.email);
      // TODO(api): the signup response will carry the PendingVerification (and the masked address); until then, with the mock on, a fresh code is assumed.
      // Without the mock the server has sent a LINK: step 3 then says "check your email" (see MOCK_AUTH in config/env.ts).
      if (env.MOCK_AUTH) setPending(authService.beginVerification(form.email));
      setStep(3);
    } catch (err) {
      if (isUsernameTaken(err)) setAvail({ name: form.username, ok: false });
      else setApiError(signupErrorKey(err));
    } finally {
      setLoading(false);
    }
  };

  const shownStep = step === 3 ? 2 : step;

  // Going back to the terms (the stepper circle or "Back"): what was typed and the ticked box are kept, but the messages are cleared,
  // so coming forward again shows a clean form.
  const goToStep = (s: 1 | 2) => {
    if (s === 1) {
      setTouched({});
      setApiError(null);
    }
    setStep(s);
  };

  // "check your email" card (step 3 without the mock): move focus to its heading when it appears
  const linkTitleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (step === 3 && !env.MOCK_AUTH) linkTitleRef.current?.focus();
  }, [step]);

  return (
    <>
      <ParchShell title={t("pageTitle")} backHref={routes.home}>
        <div className="signup-scope" lang={lang}>
        {/* step indicator (step 3 is a popup over step 2, so step 2 stays highlighted) */}
        <div className="relative z-20 mx-auto signup-wizard mt-6 grid max-w-3xl grid-cols-[1fr_auto_1fr] items-start gap-3 px-4 sm:gap-4" inert={step === 3}>
            {[1, 2].map((s) => {
              // completed = the user is past this step; only completed steps can be clicked (back only, never forward), and not while the
              // step 3 modal is open (the whole indicator is inert then)
              const completed = step > s;
              const clickable = completed && step !== 3;
              const current = !completed && shownStep === s;
              const label = s === 1 ? t("stepTerms") : t("stepAccountInfo");
              const stepClass = `signup-wizard-step flex flex-col items-center gap-3.5 ${s === 1 ? "justify-self-end" : "col-start-3 justify-self-start"}`;
              const circle = (
                <>
                  <div
                    className={`signup-wizard-circle flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-ibmplexsansthai text-sm transition-all ${
                      completed
                        ? "signup-wizard-circle--check border-[#8a6a35] bg-[#8a6a35] text-[#f3e6c8] group-hover:bg-[#6b5033]"
                        : current
                          ? "border-[#4a3520] bg-[#4a3520] text-[#f3e6c8]"
                          : "border-[#b89a63] bg-transparent text-[#a68d5f]"
                    }`}
                  >
                    {completed ? (
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    ) : (
                      <span className="signup-wizard-num">{s}</span>
                    )}
                  </div>
                  <span
                    className={`parch-label signup-wizard-label ${current ? "text-[#3a2c1a]" : completed ? "text-[#6b5533] group-hover:text-[#3a2c1a]" : ""}`}
                  >
                    {label}
                  </span>
                </>
              );
              return (
                <Fragment key={s}>
                  {clickable ? (
                    <button
                      type="button"
                      onClick={() => goToStep(s as 1 | 2)}
                      aria-label={`${t("goBackToStep")}: ${label}`}
                      className={`${stepClass} group relative cursor-pointer after:absolute after:-inset-2 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a6a35]`}
                    >
                      {circle}
                    </button>
                  ) : (
                    <div className={stepClass} aria-current={current ? "step" : undefined}>
                      {circle}
                    </div>
                  )}
                  {s === 1 && (
                    <span
                      aria-hidden="true"
                      className={`signup-wizard-connector col-start-2 row-start-1 mt-4 flex h-px w-16 items-center sm:w-32 md:w-44 ${step > 1 ? "text-[#8a6a35]" : "text-[#b89a63]"}`}
                    >
                      <span className="h-px flex-1 bg-current" />
                    </span>
                  )}
                </Fragment>
              );
            })}
        </div>

        {/* ── Step 1: Terms ── */}
        {step === 1 && (
          <div className="signup-wrap relative z-20 mx-auto grid max-w-[84rem] grid-cols-1 items-center gap-20 px-6 py-12 sm:px-12 xl:grid-cols-[minmax(0,40rem)_minmax(0,30rem)] xl:justify-center xl:gap-13">
            <div className="parch-sheet relative p-8 max-xl:mx-auto max-xl:max-w-3xl sm:p-10">
              <h2 className="font-jimthompson signup-terms-title mt-4 text-center text-3xl text-[#3a2c1a]">
                {t("termsHeading")}
              </h2>
              <InkDivider>
                <Flourish className="h-4 w-4" />
              </InkDivider>

              <ol
                ref={termsRef}
                onScroll={checkTermsEnd}
                tabIndex={0}
                aria-label={t("termsHeading")}
                className="signup-terms my-5 max-h-[min(34rem,62vh)] space-y-3.5 overflow-y-auto p-5"
              >
                {Array.from({ length: 7 }, (_, i) => t(`terms.${i}` as Parameters<typeof t>[0])).map((term, i) => (
                  <li
                    key={i}
                    className="grid grid-cols-[2rem_1fr] gap-x-3 font-serif2 text-[#4a3820]"
                  >
                    <span className="term-num font-display text-[#8a6a35]">
                      {i + 1}.
                    </span>
                    {term}
                  </li>
                ))}
              </ol>

              <div
                aria-hidden="true"
                className="mb-5 h-px w-full bg-[linear-gradient(90deg,transparent,#b89a63_15%,#b89a63_85%,transparent)]"
              />

              {!readAll && (
                <p className="signup-agree signup-agree-hint mb-3 pl-5 font-ui text-[12px] text-[#8a2a1f]" role="status">
                  {t("scrollToAccept")}
                </p>
              )}
              <label
                className={`signup-agree mb-6 flex items-center gap-3 pl-5 font-ui text-sm text-[#3a2c1a] ${readAll ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}
              >
                <input
                  type="checkbox"
                  checked={agree}
                  disabled={!readAll}
                  onChange={(e) => setAgree(e.target.checked)}
                  className="parch-check"
                />
                <span>
                  {t("iAgree")}{" "}
                  <span className="text-[#a68d5f]">{t("iAgreeRequired")}</span>
                </span>
              </label>

              <button
                type="button"
                className="parch-btn signup-btn cursor-pointer"
                disabled={!agree || !readAll}
                onClick={() => setStep(2)}
              >
                <span>{t("next")}</span>
              </button>
            </div>

            <div className="signup-art relative hidden h-[460px] xl:block">
              <LetterStack />
            </div>
          </div>
        )}

        {/* ── Step 2: Account form (stays rendered behind the step 3 popup) ── */}
        {(step === 2 || (step === 3 && env.MOCK_AUTH)) && (
          <div
            className="signup-wrap relative z-20 mx-auto grid max-w-7xl grid-cols-1 items-center gap-20 px-6 py-12 sm:px-12 xl:grid-cols-[32rem_30rem] xl:justify-center xl:gap-13"
            inert={step === 3}
          >
            <div className="w-full max-w-md justify-self-center lg:max-xl:max-w-3xl xl:max-w-lg xl:justify-self-start">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="parch-sheet relative w-full p-8 sm:p-10"
            >
              <h2 className="font-jimthompson signup-terms-title mt-4 text-center text-3xl text-[#3a2c1a]">
                {t("formHeading")}
              </h2>
              <InkDivider>
                <Flourish className="h-4 w-4" />
              </InkDivider>

              {pendingEmail && step === 2 && (
                <div
                  role="status"
                  className="mb-4 border border-amber-700/60 bg-amber-100/60 p-3 font-ui text-sm text-amber-900"
                >
                  {tv("resumeBefore")}{" "}
                  <strong className="wrap-break-word font-medium">{maskEmail(pendingEmail)}</strong>{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setStep(3);
                    }}
                    className="cursor-pointer underline underline-offset-2 hover:text-amber-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a6a35]"
                  >
                    {tv("resumeAction")}
                  </button>
                </div>
              )}

              {apiError && (
                <div role="alert" className="mb-4 border border-[#8a2a1f]/40 bg-red-50/60 p-3 font-ui text-sm text-[#8a2a1f]">
                  <span aria-hidden="true">⚠️ </span>
                  {t(apiError)}
                </div>
              )}

              <label
                htmlFor="signup-username"
                className="parch-label signup-field-label mt-4 block"
              >
                {t("username")}
              </label>
              <input
                id="signup-username"
                className="parch-input w-full font-serithai"
                style={
                  (touched.user && userMsg) || userAvail === "taken"
                    ? { borderColor: "#8a2a1f" }
                    : undefined
                }
                value={form.username}
                maxLength={25}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, user: true }))}
                aria-invalid={(touched.user && userMsg) || userAvail === "taken" ? true : undefined}
                aria-describedby="signup-username-hint"
                required
              />
              {/* One-line helper, always visible: the rules hint; a rule broken -> red error message; valid and not taken -> green "available";
                  valid but taken -> red "already taken" (while the availability check is pending the plain hint stays). */}
              <p
                id="signup-username-hint"
                aria-live="polite"
                className={`mt-1.5 font-ui text-[12px] ${
                  touched.user && userMsg
                    ? "text-[#8a2a1f]"
                    : userAvail === "available"
                      ? "text-[#5b7a3d]"
                      : userAvail === "taken"
                        ? "text-[#8a2a1f]"
                        : "text-[#8a7350]"
                }`}
              >
                {touched.user && userMsg
                  ? userMsg
                  : userAvail === "available"
                    ? t("usernameAvailable")
                    : userAvail === "taken"
                      ? t("usernameTaken")
                      : t("usernameHint")}
              </p>

              <label
                htmlFor="signup-email"
                className="parch-label signup-field-label mt-5 block"
              >
                {t("email")}
              </label>
              <input
                id="signup-email"
                type="email"
                className="parch-input w-full font-serithai"
                style={
                  touched.email && emailMsg
                    ? { borderColor: "#8a2a1f" }
                    : undefined
                }
                placeholder={t("emailPlaceholder")}
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                aria-invalid={touched.email && emailMsg ? true : undefined}
                aria-describedby={touched.email && emailMsg ? "signup-email-error" : undefined}
                required
              />
              {touched.email && emailMsg && (
                <p id="signup-email-error" className="mt-1.5 font-ui text-[12px] text-[#8a2a1f]">
                  {emailMsg}
                </p>
              )}

              <label
                htmlFor="signup-password"
                className="parch-label signup-field-label mt-5 block"
              >
                {t("password")}
              </label>
              <div
                onFocus={() => setPassFocus(true)}
                onBlur={() => setPassFocus(false)}
              >
                <PasswordInput
                  id="signup-password"
                  className="parch-input w-full font-serithai"
                  placeholder={t("passwordPlaceholder")}
                  value={form.password}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, password: e.target.value }));
                    setTouched((t) => ({ ...t, pass: true }));
                  }}
                  minLength={8}
                  maxLength={128}
                  aria-invalid={touched.pass && !passOk ? true : undefined}
                  aria-describedby={showRules ? "signup-password-rules" : undefined}
                  required
                />
              </div>
              {showRules && (
                <ul id="signup-password-rules" className="mt-2 space-y-1 border border-[#c9ad77] bg-[rgba(255,250,235,0.45)] p-3 font-ui text-[12px]">
                  <li className="parch-label signup-hint-title mb-1">
                    {t("passwordRequirements")}
                  </li>
                  {passRules.map((r) => (
                    <li
                      key={r.label}
                      className={`flex items-center gap-2 ${r.ok ? "text-[#5b7a3d]" : "text-[#8a2a1f]"}`}
                    >
                      <span aria-hidden="true" className="w-4 text-center font-bold">
                        {r.ok ? "✓" : "✕"}
                      </span>
                      {r.label}
                      <span className="sr-only">: {r.ok ? t("ruleMet") : t("ruleNotMet")}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Back (outline, left) + submit (filled, right). Back returns to step 1; what was typed and the ticked checkbox are kept.
                  Below 640px they stack, submit on top. */}
              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  disabled={loading}
                  className="parch-btn-outline signup-btn signup-btn-back cursor-pointer sm:basis-2/5"
                >
                  <span>
                    {t("back")}
                  </span>
                </button>
                <button
                  id="signup-submit"
                  type="submit"
                  disabled={loading}
                  className="parch-btn signup-btn cursor-pointer sm:basis-3/5"
                >
                  <span>{loading ? t("submitting") : t("submit")}</span>
                </button>
              </div>

              <p className="mt-6 text-center font-ui text-[13px] text-[#8a7350]">
                {t("alreadyHaveAccount")}{" "}
                <button
                  type="button"
                  onClick={() => setLoginOpen(true)}
                  className="cursor-pointer font-medium text-[#3a2c1a] underline underline-offset-4 hover:text-[#6b4f22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a6a35]"
                >
                  {t("signIn")}
                </button>
              </p>
            </form>
            </div>

            <div className="signup-art relative hidden h-[460px] xl:block">
              <LetterStack />
            </div>
          </div>
        )}

        {/* ── Step 3: Email verification: a modal (paper letter) over the dimmed step 2 form. X / Esc ask "leave?" first; "Later" closes it
            back to step 2 (a notice there reopens it). The pending account is kept (re-submitting the form overwrites it). ── */}
        {step === 3 && !env.MOCK_AUTH && (
          // Without the mock: the e-mail the server sends carries a LINK (24 h), not a code. Says so, and points to the log-in (the account is
          // usable once the link was opened). Same card look as the forgot-password "check your email" card.
          <div className="signup-wrap relative z-20 mx-auto max-w-xl px-6 py-12 sm:px-12">
            <div className="parch-sheet relative w-full p-8 text-center sm:p-10">
              <h2
                ref={linkTitleRef}
                tabIndex={-1}
                className="font-jimthompson signup-terms-title mt-4 text-center text-3xl text-[#3a2c1a] outline-none"
              >
                {t("linkSentHeading")}
              </h2>
              <InkDivider>
                <Flourish className="h-4 w-4" />
              </InkDivider>
              <p className="text-[15px] leading-relaxed text-[#4a3820]">
                {t("linkSentBody", { email: maskEmail((pendingEmail ?? form.email).trim()) })}
              </p>
              <p className="mt-2.5 font-ui text-[13px] text-[#6b5533]">{t("linkSentExpires")}</p>
              <p className="mt-3 font-ui text-[13px] leading-relaxed text-[#8a7350]">{t("linkSentSpam")}</p>
              <button type="button" onClick={() => setLoginOpen(true)} className="parch-btn signup-btn mt-8 cursor-pointer">
                <span>{t("linkSentSignIn")}</span>
              </button>
            </div>
          </div>
        )}

        {step === 3 && env.MOCK_AUTH && (
          <VerifyEmailModal
            variant="signup"
            email={pendingEmail ?? form.email}
            pending={pending}
            onClose={() => setStep(2)}
            onVerified={() => setPendingEmail(null)}
            onEmailChanged={(next) => {
              setPendingEmail(next);
              setForm((f) => ({ ...f, email: next }));
            }}
          />
        )}
        </div>
      </ParchShell>

      {/* The login dialog. Its sign-up links close it (we are already on the signup page). */}
      {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} closeOnSignup />}

    </>
  );
}
