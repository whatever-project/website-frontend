"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { DraftLang } from "@/components/DraftLang";
import { Flourish, InkDivider } from "@/components/Parchment";
import { COPY_BY_LANG } from "../_mock/copy";

/**
 * "Password changed!" card (round 28), laid out like the "link expired" card: title, divider,
 * a short text (the green note was removed in round 30), then a text link to sign in.
 */
export default function ForgotDoneCard({ lang, signInHref }: { lang: DraftLang; signInHref: string }) {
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
        {COPY.doneHeading}
      </h1>
      <InkDivider>
        <Flourish className="h-4 w-4" />
      </InkDivider>

      <p className="text-[15px] leading-relaxed text-[#4a3820]">{COPY.doneBody}</p>

      <div className="mt-6 text-[13px]">
        <Link
          href={signInHref}
          className="forgot-link"
        >
          {COPY.backToSignIn}
        </Link>
      </div>
    </div>
  );
}
