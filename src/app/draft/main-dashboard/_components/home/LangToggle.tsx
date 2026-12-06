"use client"

import { FaGlobe } from "react-icons/fa"
import { useDraftLang } from "@/components/DraftLang"

/**
 * Language button on the page (at the right side of the hero, level with the navigation): the same TH / EN toggle the landing, login and signup drafts have.
 * The draft language is shared (DraftLangProvider, remembered in localStorage), so it also switches the other drafts. Shows both codes (TH | EN) as a small gold-rimmed segmented pill like the bottom HUD; the current language is the lit one.
 */
export default function LangToggle() {
  const { lang, toggle } = useDraftLang()
  return (
    <button type="button" className="lang-toggle" onClick={toggle} aria-label={lang === "th" ? "Switch to English" : "เปลี่ยนเป็นภาษาไทย"}>
      <FaGlobe aria-hidden />
      <span className="lt-code" aria-hidden="true">
        {lang}
      </span>
    </button>
  )
}
