"use client"

import PreviewExtras from "../../landing/_components/draft-tools/PreviewExtras"
import PreviewPageSwitch from "../../landing/_components/draft-tools/PreviewPageSwitch"

/** Puts the "เลือกหน้า" buttons into the shared draft Preview-state panel (dev only; the panel does not exist in production). */
export default function PageSwitchExtras() {
  return (
    <PreviewExtras>
      <PreviewPageSwitch />
    </PreviewExtras>
  )
}
