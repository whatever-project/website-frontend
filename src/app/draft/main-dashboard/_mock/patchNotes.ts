/**
 * Mock data for the "Patch update" paper (home/ChronicleNotices.tsx): the latest three patches, newest first.
 * Patch 4.7 is the one from Example 4's seed (skeleton-mockup/_observatory/community.ts); 4.6 and 4.5 are placeholder entries written for this draft.
 * A future Admin Backend can serve the same shape.
 */
export type PatchNote = { id: number; version: string; title: string; kind: string; issuedAt: string; changes: string[] }

export const PATCH_NOTES: PatchNote[] = [
  {
    id: 47,
    version: "4.7",
    title: "การปรับปรุงกระจกเรื่องเล่าและตราประทับประกาศ",
    kind: "ฟีเจอร์ใหม่",
    issuedAt: "2026-12-01T09:00:00.000Z",
    changes: [
      "เพิ่มกระจก Magical Moments ให้อ่านสถานะตัวละครด้วยปุ่มลัดบนแป้นพิมพ์",
      "ปรับกระดานประกาศให้ปักโน้ตจากบัญชีสมาชิกและบันทึกถาวร",
      "เพิ่มระบบลงชื่อเข้าร่วมงานเทศกาล",
      "ปรับตัวอักษรและพื้นที่สัมผัสสำหรับหน้าจอขนาดเล็ก",
    ],
  },
  {
    id: 46,
    version: "4.6",
    title: "ปรับสมดุลอาชีพและระบบภารกิจร่วม",
    kind: "ปรับสมดุล",
    issuedAt: "2026-11-17T09:00:00.000Z",
    changes: [
      "ปรับค่าพลังของอาชีพนักเล่นแร่ให้สมดุลกับอาชีพอื่น",
      "ภารกิจร่วมของชุมชนแสดงความคืบหน้าแบบเรียลไทม์",
      "ลดเวลารอรางวัลรายวันจาก 24 ชั่วโมงเหลือ 20 ชั่วโมง",
    ],
  },
  {
    id: 45,
    version: "4.5",
    title: "แก้ไขข้อผิดพลาดและเพิ่มความเสถียร",
    kind: "แก้ไขบั๊ก",
    issuedAt: "2026-11-03T09:00:00.000Z",
    changes: [
      "แก้ปัญหาการแจ้งเตือนซ้ำเมื่อเปิดหลายแท็บพร้อมกัน",
      "แก้ภาพโปรไฟล์ไม่แสดงในบางอุปกรณ์",
      "ปรับปรุงความเร็วการโหลดหน้าแรก",
    ],
  },
]
