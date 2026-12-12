"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Flourish, InkDivider } from "@/components/Parchment";
import { maskEmail } from "@/utils/maskEmail";

/** How long the "resend email" link stays disabled after a send. Display only: the server enforces the real cooldown (TODO(api): read it from the answer). */
const RESEND_COOLDOWN_SECONDS = 60;

function formatTime(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * The "check your email" content of the forgot-password page (inside the page's parchment card), in four groups:
 * header (wax seal, heading, divider) / email information (description + card) / resend / change email.
 * About 28px between the groups, 8-12px inside a group.
 */
export default function ForgotSuccessCard({
  email,
  onResend,
  onChangeEmail,
}: {
  email: string;
  /** Asks the server to send the link again (same request as the form). Rejects when it failed. */
  onResend: () => Promise<void>;
  /** "Wrong email? Change it": the page goes back to the form (the typed address stays in the field). */
  onChangeEmail: () => void;
}) {
  const t = useTranslations("forgotPassword");
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [now, setNow] = useState(() => Date.now());
  const [resendAt, setResendAt] = useState(
    () => Date.now() + RESEND_COOLDOWN_SECONDS * 1000,
  );
  const [resending, setResending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState(false);
  const resendLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const resend = async () => {
    if (resending || resendLeft > 0) return;
    setResending(true);
    setSent(false);
    setSendError(false);
    try {
      await onResend();
      const now = Date.now();
      setNow(now);
      setResendAt(now + RESEND_COOLDOWN_SECONDS * 1000);
      setSent(true);
    } catch {
      setSendError(true); // nothing was sent: the clock is not restarted
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="forgot-success auth-card parch-sheet relative w-full p-8 sm:p-10">
      {/* round 23: the success view is the same centred card as the form view (parch-sheet, title styled like the signup card title) */}
      {/* 1. header (round 12: no wax seal image any more) */}
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="auth-card-title font-jimthompson mt-4 text-center text-3xl text-[#3a2c1a] outline-none"
      >
        {t("successHeading")}
      </h1>
      <InkDivider>
        <Flourish className="h-4 w-4" />
      </InkDivider>

      {/* 2. email information: description, then the address and the expiry in their own subtle parchment card */}
      <p className="text-[15px] leading-relaxed text-[#4a3820]">
        {t("successBody")}
      </p>
      {/* everything below the description is .forgot-body (a grouping hook; since round 17 it follows the description at a fixed gap, see FORGOT_CSS in page.tsx) */}
      <div className="forgot-body">
        <div className="mx-auto mt-5 w-full max-w-md border-2 border-[#c9ad77]/70 bg-[#efe0b8]/45 px-5 py-4 shadow-[inset_0_0_0_3px_rgba(255,252,240,0.35)]">
          <p className="text-[13px] tracking-wide text-[#8a7350]">
            {t("sentTo")}
          </p>
          <p className="mt-1.5 break-all text-xl font-semibold text-[#3a2c1a]">
            {maskEmail(email.trim())}
          </p>
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[13px] text-[#6b5533]">
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            {t("expiresNote")}
          </p>
        </div>

        {/* "new link sent" note: right under the address card (round 26), left-aligned on the card's left edge (same box: mx-auto w-full max-w-sm; round 27) */}
        <div role="status" className="mx-auto min-h-0 w-full max-w-sm text-left text-[13px] text-[#4d6b32]">
          {sent && <p className="mt-3">✓ {t("resent")}</p>}
        </div>
        <div role="alert" className="mx-auto w-full max-w-sm text-left text-[13px] text-[#8a2a1f]">
          {sendError && <p className="mt-3">✕ {t("errorGeneric")}</p>}
        </div>

        {/* 3. resend: plain text, not a button: the question, then "send again" as an underlined link (counting-down / sending text while it cannot be used), then the spam reminder */}
        <div className="mt-7">
          <p className="text-[13px] text-[#6b5533]">
            {t("noEmail")}{" "}
            {resending ? (
              <span>{t("submitting")}</span>
            ) : resendLeft > 0 ? (
              <span>{t("resendIn", { time: formatTime(resendLeft) })}</span>
            ) : (
              <button
                type="button"
                onClick={resend}
                className="text-link"
              >
                {t("resend")}
              </button>
            )}
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-[#8a7350]">
            {t("spamHint")}
          </p>
        </div>

        {/* 4. change email: a secondary text link under a decorative divider */}
        <div className="mt-7">
          <InkDivider />
          <p className="text-[13px] text-[#6b5533]">
            {t("changeBefore")}{" "}
            <button
              type="button"
              onClick={() => {
                if (resending) return; // not `disabled`: it must not dim while the resend is in flight
                onChangeEmail();
              }}
              aria-disabled={resending || undefined}
              className="text-link"
            >
              {t("changeLink")}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
