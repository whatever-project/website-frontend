"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { DraftLang } from "@/components/DraftLang";
import { Flourish, InkDivider, PasswordInput } from "@/components/Parchment";
import { getPasswordChecks } from "@/utils/validation";
import { COPY_BY_LANG } from "../_mock/copy";

/** Which red banner the Preview panel shows above the form (round 3); the live page shows one when the request fails. */
export type ResetBannerKey = "errorGeneric" | "errorRateLimited" | "errorNetwork";
import { maskEmail } from "../_utils/maskEmail";

/** Fake network delay of "change password", in ms. */
const SUBMIT_DELAY_MS = 600;
/** Shown when the card is opened from the Preview panel before an address was typed. */
const SAMPLE_EMAIL = "wanderer@example.com";

/**
 * "Set a new password" card (round 28): what opens after clicking the reset link in the email.
 * Same centred parchment card as the other views. The account's email is shown as text (not a field),
 * then the new password with the signup page's requirement box, the confirmation, and the button.
 * Draft only: nothing is sent; a valid submit shows the "password changed" card.
 */
export default function ResetNewPasswordCard({
  lang,
  email,
  error,
  onDone,
}: {
  lang: DraftLang;
  email: string;
  /** Red banner above the form (Preview states "error" / "errorRate" / "errorNetwork"); none when null. */
  error: ResetBannerKey | null;
  /** Called after the (mock) change: the page shows the "password changed" card. */
  onDone: () => void;
}) {
  const COPY = COPY_BY_LANG[lang];
  const titleRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [passFocus, setPassFocus] = useState(false);
  const [touched, setTouched] = useState({ pass: false, confirm: false });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    titleRef.current?.focus();
    return () => window.clearTimeout(timer.current);
  }, []);

  // same rules and order as the signup page
  const checks = getPasswordChecks(password);
  const passRules = [
    { ok: checks.length, label: COPY.passRules[0] },
    { ok: checks.digit, label: COPY.passRules[1] },
    { ok: checks.mixedCase, label: COPY.passRules[2] },
  ];
  const passOk = passRules.every((r) => r.ok);
  const mismatch =
    touched.confirm && confirm.length > 0 && confirm !== password;
  const confirmEmpty = touched.confirm && confirm.length === 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setTouched({ pass: true, confirm: true });
    if (!passOk) {
      // PasswordInput (shared) does not forward a ref, so focus by id
      document.getElementById("reset-new-password")?.focus();
      return;
    }
    if (confirm !== password) {
      document.getElementById("reset-confirm-password")?.focus();
      return;
    }
    setSubmitting(true);
    timer.current = window.setTimeout(onDone, SUBMIT_DELAY_MS);
  };

  return (
    <div className="reset-card parch-sheet relative w-full p-8 sm:p-10">
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="reset-card-title font-jimthompson mt-4 text-center text-3xl text-[#3a2c1a] outline-none"
      >
        {COPY.newPwHeading}
      </h1>
      <InkDivider>
        <Flourish className="h-4 w-4" />
      </InkDivider>
      <p className="mb-6 text-[15px] leading-relaxed text-[#4a3820]">
        {COPY.newPwBody}
      </p>

      <form onSubmit={handleSubmit} noValidate className="text-left">
        {error && (
          <div role="alert" className="mb-4 border border-[#8a2a1f]/40 bg-red-50/60 p-3 text-[13px] text-[#8a2a1f]">
            ⚠️ {COPY[error]}
          </div>
        )}

        {/* the account's email: plain text, not a field */}
        <p className="parch-label mb-1 block">{COPY.newPwEmail}</p>
        <p className="break-all text-[15px] font-semibold text-[#3a2c1a]">
          {maskEmail(email.trim() || SAMPLE_EMAIL)}
        </p>

        <label
          htmlFor="reset-new-password"
          className="parch-label mt-5 mb-1 block"
        >
          {COPY.newPassword}
        </label>
        <div
          onFocus={() => setPassFocus(true)}
          onBlur={() => setPassFocus(false)}
        >
          <PasswordInput
            id="reset-new-password"
            className="parch-input w-full"
            placeholder={COPY.passwordPlaceholder}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setTouched((t) => ({ ...t, pass: true }));
            }}
            autoComplete="new-password"
            disabled={submitting}
            required
          />
        </div>
        {/* requirement box: same look and behaviour as the signup page (shown while typing, or while the password is not valid yet) */}
        {(passFocus || (touched.pass && !passOk)) && (
          <ul className="mt-2 space-y-1 border border-[#c9ad77] bg-[rgba(255,250,235,0.45)] p-3 text-[12px]">
            <li className="parch-label mb-1">{COPY.passwordRequirements}</li>
            {passRules.map((r) => (
              <li
                key={r.label}
                className={`flex items-center gap-2 ${r.ok ? "text-[#5b7a3d]" : "text-[#8a2a1f]"}`}
              >
                <span className="w-4 text-center font-bold">
                  {r.ok ? "✓" : "✕"}
                </span>
                {r.label}
              </li>
            ))}
          </ul>
        )}

        <label
          htmlFor="reset-confirm-password"
          className="parch-label mt-5 mb-1 block"
        >
          {COPY.confirmPassword}
        </label>
        <PasswordInput
          id="reset-confirm-password"
          className="parch-input w-full"
          placeholder={COPY.passwordPlaceholder}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
          autoComplete="new-password"
          aria-invalid={mismatch || confirmEmpty || undefined}
          aria-describedby={
            mismatch || confirmEmpty ? "reset-confirm-error" : undefined
          }
          disabled={submitting}
          required
        />
        {(mismatch || confirmEmpty) && (
          <p
            id="reset-confirm-error"
            className="mt-1.5 text-[12px] text-[#8a2a1f]"
          >
            {COPY.passwordMismatch}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="parch-btn reset-btn mt-8"
        >
          <span>{submitting ? COPY.newPwSubmitting : COPY.newPwSubmit}</span>
        </button>
      </form>
    </div>
  );
}
