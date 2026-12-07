"use client";

import Link from "next/link";
import { routes } from "@/config/routes";
import { useDraftLang } from "@/components/DraftLang";
import { LIVE_STATUS, STATE_TEXT, draftPageOf, shortDate } from "./DraftLiveStatus";

/** Active design drafts. Add a line when a draft is created; keep it after dev ships the page (designers still use the draft); remove it only when the dev team explicitly deletes the draft. */
const DRAFTS = [
  {
    label: "Account (profile picker + account settings)",
    draft: "/draft/account",
    live: routes.account,
  },
  {
    label: "สร้างตัวละคร (Character Create)",
    draft: "/draft/character-create",
    live: "/character-create",
  },
  {
    label: "หน้าหลักฟอรั่ม (Skeleton Mockup)",
    draft: "/draft/skeleton-mockup",
    live: "/skeleton-mockup",
  },
  { label: "หน้าแรก (Landing)", draft: "/draft/landing", live: routes.home },
  { label: "เข้าสู่ระบบ (Login)", draft: "/draft/login", live: routes.login },
  {
    label: "สมัครสมาชิก (Signup)",
    draft: "/draft/signup",
    live: routes.signup,
  },
  {
    label: "ลืมรหัสผ่าน (Forgot Password)",
    draft: "/draft/forgot-password",
    live: routes.forgotPassword,
  },
  {
    label: "รีเซ็ตรหัสผ่าน (Reset Password)",
    draft: "/draft/reset-password",
    live: routes.resetPassword,
  },
  {
    label: "ยืนยันอีเมล / เปลี่ยนอีเมล (Verify Email + Verify Email Change)",
    draft: "/draft/verify-email",
    live: routes.verifyEmail,
  },
];

/** The draft's state against its live page (from live-status.json; rule: docs/ai/DESIGN-RULES.md §9). */
function LiveState({ draft, lang }: { draft: string; lang: "th" | "en" }) {
  const page = draftPageOf(draft);
  const s = page ? LIVE_STATUS[page] : undefined;
  if (!s) return null;
  const text = STATE_TEXT[s.state];
  return (
    <div className={`pl-4 text-[12px] ${s.state === "drift" ? "text-[#a0521a]" : "text-[#8a7350]"}`}>
      {text.icon} {text[lang](shortDate(s.synced, lang))}
    </div>
  );
}

/**
 * Dev-tools draft page — draft hub and developer utilities.
 * Reached via the floating DraftBadge ("Go to Drafts") on every live page.
 */
export default function DevToolsPage() {
  const { lang, setLang } = useDraftLang();
  return (
    <div className="parch-bg min-h-screen">
      <div className="mx-auto max-w-2xl px-6 py-16 space-y-10">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-jimthompson text-3xl text-[#3a2c1a]">
              Dev Tools
            </h1>
            <p className="parch-label mt-1">
              Design drafts and internal developer utilities
            </p>
          </div>
          {/* Same language setting as the draft pages' Preview panel (remembered across drafts). */}
          <div
            role="group"
            aria-label="Language"
            className="flex shrink-0 overflow-hidden rounded-full border border-[#8a6a35] font-ui text-xs"
          >
            {(["th", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`px-3 py-1 transition ${lang === l ? "bg-[#8a6a35] text-[#f2e7cb]" : "text-[#5d4626] hover:bg-[#e8d9b4]"}`}
              >
                {l === "th" ? "ไทย" : "EN"}
              </button>
            ))}
          </div>
        </header>

        <section className="parch-sheet p-8 space-y-3">
          <h2 className="font-jimthompson text-xl text-[#3a2c1a]">Drafts</h2>
          <ul className="space-y-2 font-ui text-[13px] text-[#5d4626]">
            {DRAFTS.map((d) => (
              <li key={d.draft}>
                <Link
                  href={d.draft}
                  className="underline decoration-dotted hover:text-[#3a2c1a]"
                >
                  {d.label}
                </Link>
                <span className="text-[#a68d5f]"> · live: </span>
                <Link
                  href={d.live}
                  className="underline decoration-dotted hover:text-[#3a2c1a]"
                >
                  {d.live}
                </Link>
                <LiveState draft={d.draft} lang={lang} />
              </li>
            ))}
          </ul>
        </section>

        <section className="parch-sheet p-8 space-y-3">
          <h2 className="font-jimthompson text-xl text-[#3a2c1a]">
            Quick Links
          </h2>
          <ul className="space-y-2 font-ui text-[13px] text-[#5d4626]">
            <li>
              <Link
                href={routes.home}
                className="underline decoration-dotted hover:text-[#3a2c1a]"
              >
                Landing Page
              </Link>
            </li>
            <li>
              <Link
                href={routes.login}
                className="underline decoration-dotted hover:text-[#3a2c1a]"
              >
                Login
              </Link>
            </li>
            <li>
              <Link
                href={routes.dashboard}
                className="underline decoration-dotted hover:text-[#3a2c1a]"
              >
                Dashboard
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
