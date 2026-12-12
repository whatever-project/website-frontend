"use client";

import { useEffect, useRef } from "react";
import type { DraftLang } from "@/components/DraftLang";
import { Flourish, InkDivider } from "@/components/Parchment";
import { COPY_BY_LANG } from "../_mock/copy";

/**
 * "Link expired" card (round 26): the same centred parchment card as the form and the success view.
 * Title, divider, a short explanation (the red error banner was removed in round 30),
 * then a text link back to the forgot-password form. Draft only: in the live app this is what an expired
 * or already-used reset link should show (the reset-password page with a bad token), linking to /forgot-password.
 */
export default function ForgotExpiredCard({
  lang,
  onBack,
}: {
  lang: DraftLang;
  /** "Back to forgot password": the page shows the form again. */
  onBack: () => void;
}) {
  const COPY = COPY_BY_LANG[lang];
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <div className="forgot-card parch-sheet relative w-full p-8 sm:p-10">
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="forgot-card-title font-jimthompson mt-4 text-center text-3xl text-[#3a2c1a] outline-none"
      >
        {COPY.expiredHeading}
      </h1>
      <InkDivider>
        <Flourish className="h-4 w-4" />
      </InkDivider>

      <p className="text-[15px] leading-relaxed text-[#4a3820]">{COPY.expiredBody}</p>

      <div className="mt-6 text-[13px]">
        <button
          type="button"
          onClick={onBack}
          className="forgot-link"
        >
          {COPY.expiredBack}
        </button>
      </div>
    </div>
  );
}
