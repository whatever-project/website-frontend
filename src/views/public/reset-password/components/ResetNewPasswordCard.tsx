"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Flourish, InkDivider, PasswordInput } from "@/components/Parchment";
import { getPasswordChecks } from "@/utils/validation";
import { resetErrorKey, type ResetErrorKey } from "../errors";
import { maskEmail } from "@/utils/maskEmail";

/** The server rejects passwords over this length (backend `resetPasswordSchema`), so the inputs stop at it instead of sending something it will refuse. */
const MAX_PASSWORD_LENGTH = 128;

/**
 * "Set a new password" card: what opens after clicking the reset link in the email.
 * The account's email is shown as text (not a field) when the page knows it, then the new password with the signup page's requirement box,
 * the confirmation, and the button.
 */
export default function ResetNewPasswordCard({
  email,
  onSubmit,
}: {
  /** The account's address, if the API returned it for this token; the line is left out when it is empty. */
  email?: string;
  /** Sends the new password. Resolves when it was changed (the page then shows the "password changed" card); rejects with an ApiError otherwise. */
  onSubmit: (password: string) => Promise<void>;
}) {
  const t = useTranslations("resetPassword");
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [passFocus, setPassFocus] = useState(false);
  const [touched, setTouched] = useState({ pass: false, confirm: false });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ResetErrorKey | null>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  // same rules and order as the signup page
  const checks = getPasswordChecks(password);
  const passRules = [
    { ok: checks.length, label: t("passRule1") },
    { ok: checks.digit, label: t("passRule2") },
    { ok: checks.mixedCase, label: t("passRule3") },
  ];
  const passOk = passRules.every((r) => r.ok);
  const mismatch =
    touched.confirm && confirm.length > 0 && confirm !== password;
  const confirmEmpty = touched.confirm && confirm.length === 0;
  const showRules = passFocus || (touched.pass && !passOk);

  const handleSubmit = async (e: FormEvent) => {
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
    setError(null);
    try {
      await onSubmit(password);
    } catch (err) {
      setError(resetErrorKey(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-card parch-sheet relative w-full p-8 sm:p-10">
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="auth-card-title font-jimthompson mt-4 text-center text-3xl text-[#3a2c1a] outline-none"
      >
        {t("newPwHeading")}
      </h1>
      <InkDivider>
        <Flourish className="h-4 w-4" />
      </InkDivider>
      <p className="mb-6 text-[15px] leading-relaxed text-[#4a3820]">
        {t("newPwBody")}
      </p>

      <form onSubmit={handleSubmit} noValidate className="text-left">
        {error && (
          <div role="alert" className="mb-4 border border-[#8a2a1f]/40 bg-red-50/60 p-3 text-[13px] text-[#8a2a1f]">
            <span aria-hidden="true">⚠️ </span>
            {t(error)}
          </div>
        )}

        {/* the account's email: plain text, not a field */}
        {email && (
          <>
            <p className="parch-label mb-1 block">{t("newPwEmail")}</p>
            <p className="break-all text-[15px] font-semibold text-[#3a2c1a]">{maskEmail(email.trim())}</p>
          </>
        )}

        <label
          htmlFor="reset-new-password"
          className={`parch-label mb-1 block ${email ? "mt-5" : ""}`}
        >
          {t("newPassword")}
        </label>
        <div
          onFocus={() => setPassFocus(true)}
          onBlur={() => setPassFocus(false)}
        >
          <PasswordInput
            id="reset-new-password"
            className="parch-input w-full"
            placeholder={t("passwordPlaceholder")}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setTouched((t) => ({ ...t, pass: true }));
            }}
            autoComplete="new-password"
            maxLength={MAX_PASSWORD_LENGTH}
            aria-invalid={touched.pass && !passOk ? true : undefined}
            aria-describedby={showRules ? "reset-password-rules" : undefined}
            disabled={submitting}
            required
          />
        </div>
        {/* requirement box: same look and behaviour as the signup page (shown while typing, or while the password is not valid yet) */}
        {showRules && (
          <ul id="reset-password-rules" className="mt-2 space-y-1 border border-[#c9ad77] bg-[rgba(255,250,235,0.45)] p-3 text-[12px]">
            <li className="parch-label mb-1">{t("passwordRequirements")}</li>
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

        <label
          htmlFor="reset-confirm-password"
          className="parch-label mt-5 mb-1 block"
        >
          {t("confirmPassword")}
        </label>
        <PasswordInput
          id="reset-confirm-password"
          className="parch-input w-full"
          placeholder={t("passwordPlaceholder")}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
          autoComplete="new-password"
          maxLength={MAX_PASSWORD_LENGTH}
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
            {t("passwordMismatch")}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="parch-btn auth-btn mt-8"
        >
          <span>{submitting ? t("newPwSubmitting") : t("newPwSubmit")}</span>
        </button>
      </form>
    </div>
  );
}
