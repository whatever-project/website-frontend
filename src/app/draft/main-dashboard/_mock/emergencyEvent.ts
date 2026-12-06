/**
 * Data for the Emergency Event Notice Card (home/EmergencyEventNoticeCard.tsx). The component renders ONLY from this shape, so a future Admin Backend can
 * replace the object (image upload + text) without touching the component's layout or CSS.
 *  - imageUrl:      artwork shown inside the gold frame (any URL / path; the frame itself is a separate asset)
 *  - imagePosition: CSS `object-position` of the artwork (e.g. "50% 30%", "left top") to re-frame different artworks
 *  - buttonUrl:     if set, the button is a link; otherwise the card calls its `onButtonClick` prop
 */
export interface EmergencyEventData {
  enabled: boolean
  imageUrl: string
  imagePosition?: string
  category: string
  title: string
  subtitle?: string
  description: string
  details?: string[]
  buttonText?: string
  buttonUrl?: string
}

/** Initial (sample) content: the existing emergency artwork and copy. */
export const EMERGENCY_EVENT_SAMPLE: EmergencyEventData = {
  enabled: true,
  imageUrl: "/assets/main-dashboard/emergency-event.png",
  imagePosition: "50% 50%",
  category: "เหตุการณ์ฉุกเฉิน",
  title: "แผ่นดินไหวแห่งวอร์ด VII",
  subtitle: "เขตตะวันตกสั่นสะเทือน",
  description: "พื้นตลาดยกตัวขึ้นเหมือนลมหายใจที่สุด เข้า และทุกเทียนในหอจดหมายเหตุเอนตัวไปทางวอร์ด VII พร้อมกัน เบื้องล่างมีบางสิ่งเก่าแก่กำลังพลิกตัวในหลับใหล",
  details: ["รายงานเมื่อ 2 ชม.ที่แล้ว", "เขตที่ได้รับผลกระทบ 3 เขต"],
  buttonText: "เข้าสู่กระทู้เหตุการณ์",
}
/** English version for the draft language switch (draft translation of the Thai sample above; the real text comes from the admin per language). */
export const EMERGENCY_EVENT_SAMPLE_EN: EmergencyEventData = {
  ...EMERGENCY_EVENT_SAMPLE,
  category: "EMERGENCY EVENT",
  title: "Earthquake in Ward VII",
  subtitle: "The western district trembles",
  description: "The market floor heaved like a deep breath drawn in, and every candle in the archive leaned toward Ward VII at once. Beneath, something ancient is turning in its sleep.",
  details: ["Reported 2 hours ago", "3 districts affected"],
  buttonText: "Enter the event thread",
}

export const EMERGENCY_EVENT_BY_LANG = { th: EMERGENCY_EVENT_SAMPLE, en: EMERGENCY_EVENT_SAMPLE_EN } as const
