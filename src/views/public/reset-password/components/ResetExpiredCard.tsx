"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { Flourish, InkDivider } from "@/components/Parchment";

/**
 * "Link expired" card: the centred parchment card shown when the reset link is missing, too old or already used.
 * Title, divider, a short explanation, then a text link to the forgot-password page.
 */
export default function ResetExpiredCard() {
  const t = useTranslations("resetPassword");
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <div className="auth-card parch-sheet relative w-full p-8 sm:p-10">
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="auth-card-title font-jimthompson mt-4 text-center text-3xl text-[#3a2c1a] outline-none"
      >
        {t("expiredHeading")}
      </h1>
      <InkDivider>
        <Flourish className="h-4 w-4" />
      </InkDivider>

      <p className="text-[15px] leading-relaxed text-[#4a3820]">{t("expiredBody")}</p>

      <div className="mt-6 text-[13px]">
        <Link href={routes.forgotPassword} className="text-link">
          {t("expiredBack")}
        </Link>
      </div>
    </div>
  );
}
