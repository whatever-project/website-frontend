/* GENERATED from eg5/db/seed.ts + schema.ts (see the page's CONTEXT notes). Dates marked __d are ISO strings, re-anchored so "2026-12-03T14:00:00.000Z" means "now"; rows the seed gave no timestamp are staggered 47 min apart. */
export type UserRow = {
  id: number
  unionId: string
  name?: string | null
  email?: string | null
  avatar?: string | null
  role: "user" | "admin"
  createdAt: Date
  updatedAt?: Date | null
  lastSignInAt: Date
}
export type BulletinNoteRow = {
  id: number
  userId?: number | null
  title: string
  body: string
  category: "roleplay" | "shop" | "recruit"
  authorName: string
  tone: string
  rotation: number
  positionX: number
  positionY: number
  createdAt: Date
}
export type QuestRow = {
  id: number
  slug: string
  title: string
  description: string
  current: number
  target: number
  unit: string
  bloom: string
}
export type QuestActivitieRow = {
  id: number
  questId: number
  userId?: number | null
  userName: string
  action: string
  amount: number
  createdAt: Date
}
export type MagicalMomentRow = {
  id: number
  characterName: string
  characterTitle: string
  statusText: string
  location: string
  palette: string
  createdAt: Date
}
export type CommunityEventRow = {
  id: number
  title: string
  eventDate: string
  eventTime: string
  host: string
  location: string
  bloom: string
  description: string
}
export type PostRow = {
  id: number
  title: string
  category: string
  authorName: string
  excerpt: string
  replies: number
  lastActivity: Date
}
export type PatronRow = {
  id: number
  name: string
  title: string
  tier: string
  contribution: number
  rank: number
}
export type ArrivalRow = {
  id: number
  name: string
  role: string
  species: string
  joinedAt: Date
}

type RawDate = { __d: string }
const BASE = 1796306400000
const NOW = Date.now()
function hydrate<T>(rows: unknown[]): T[] {
  return rows.map((r) => Object.fromEntries(Object.entries(r as Record<string, unknown>).map(([k, v]) => [k, v && typeof v === "object" && "__d" in (v as RawDate) ? new Date(NOW + (Date.parse((v as RawDate).__d) - BASE)) : v]))) as T[]
}
const RAW = {
 "users": [],
 "bulletinNotes": [
  {
   "id": 1,
   "userId": null,
   "title": "หาคู่เขียน: จดหมายถึงผู้ไร้ชื่อ",
   "body": "โรลเพลย์จดหมายจังหวะช้า สัปดาห์ละ 1–2 ครั้ง ธีมความทรงจำและสวนลับ",
   "category": "roleplay",
   "authorName": "อีโวลีน",
   "tone": "sage",
   "rotation": -4,
   "positionX": 2,
   "positionY": 12,
   "createdAt": {
    "__d": "2026-12-03T13:00:00.000Z"
   }
  },
  {
   "id": 2,
   "userId": null,
   "title": "ร้าน ‘แก้ว & เกสร’ เปิดรับออเดอร์",
   "body": "ยาประจำตัว ของขวัญอาบมนตร์ และขวดแก้วสลักชื่อตัวละคร",
   "category": "shop",
   "authorName": "บราน",
   "tone": "amber",
   "rotation": 3,
   "positionX": 35,
   "positionY": 3,
   "createdAt": {
    "__d": "2026-12-03T11:00:00.000Z"
   }
  },
  {
   "id": 3,
   "userId": null,
   "title": "ตระกูลเวสเปอร์รับสมาชิกใหม่",
   "body": "มองหานักสืบและนักปรุงยาสายลับ ไม่จำกัดประสบการณ์ มีผู้ช่วยเริ่มต้น",
   "category": "recruit",
   "authorName": "คาสเซีย",
   "tone": "plum",
   "rotation": -2,
   "positionX": 68,
   "positionY": 14,
   "createdAt": {
    "__d": "2026-12-03T09:00:00.000Z"
   }
  },
  {
   "id": 4,
   "userId": null,
   "title": "แลกเปลี่ยนเมล็ดพันธุ์หายาก",
   "body": "เรามีเมล็ดเดซี่เสียงกระดิ่ง อยากแลกกับเฟิร์นเงินหรือมอสเรืองแสง",
   "category": "shop",
   "authorName": "นิม",
   "tone": "sage",
   "rotation": 5,
   "positionX": 8,
   "positionY": 54,
   "createdAt": {
    "__d": "2026-12-03T06:00:00.000Z"
   }
  },
  {
   "id": 5,
   "userId": null,
   "title": "ฉากสั้นใต้ฝน: รับ 2 คน",
   "body": "เหตุการณ์หนึ่งคืนที่โรงเตี๊ยมริมคลอง เล่นได้ทันที ไม่ต้องมีพื้นหลังมาก",
   "category": "roleplay",
   "authorName": "ธีโอ",
   "tone": "blue",
   "rotation": -3,
   "positionX": 38,
   "positionY": 48,
   "createdAt": {
    "__d": "2026-12-03T03:00:00.000Z"
   }
  },
  {
   "id": 6,
   "userId": null,
   "title": "ชมรมผู้พิทักษ์สวนกลางคืน",
   "body": "กำลังหาผู้เขียนสายผจญภัยร่วมสำรวจอุโมงค์รากไม้ทุกวันพฤหัสบดี",
   "category": "recruit",
   "authorName": "เวส",
   "tone": "amber",
   "rotation": 2,
   "positionX": 70,
   "positionY": 56,
   "createdAt": {
    "__d": "2026-12-02T22:00:00.000Z"
   }
  }
 ],
 "quests": [
  {
   "id": 1,
   "slug": "moonwort-ward",
   "title": "ฟื้นคืนเถามูนวอร์ทรอบหอระฆัง",
   "description": "รวบรวมหยาดแสงจันทร์เพื่อซ่อมแนวกั้นเวทก่อนพระจันทร์เต็มดวง",
   "current": 68,
   "target": 100,
   "unit": "หยาดแสง",
   "bloom": "sapphire"
  },
  {
   "id": 2,
   "slug": "prism-herbarium",
   "title": "สมุดพรรณไม้ปริซึมที่หายไป",
   "description": "ค้นคืนหน้ากระดาษจากตัวละครและสถานที่ต่าง ๆ ทั่วดินแดน",
   "current": 34,
   "target": 60,
   "unit": "หน้าตัวอย่าง",
   "bloom": "garnet"
  },
  {
   "id": 3,
   "slug": "glasswing-nursery",
   "title": "เรือนเพาะผีเสื้อปีกแก้ว",
   "description": "เลี้ยงหนอนน้อยให้ครบรุ่น ปลดล็อกสวนกลางคืนแห่งใหม่",
   "current": 81,
   "target": 120,
   "unit": "ตั๋วใบไม้",
   "bloom": "amber"
  }
 ],
 "questActivities": [
  {
   "id": 1,
   "questId": 1,
   "userId": null,
   "userName": "เอลิแวน",
   "action": "เก็บหยาดแสงที่ระเบียงเหนือ",
   "amount": 4,
   "createdAt": {
    "__d": "2026-12-03T13:48:00.000Z"
   }
  },
  {
   "id": 2,
   "questId": 2,
   "userId": null,
   "userName": "มาริกอลด์",
   "action": "ส่งคืนหน้า ‘เฟิร์นไร้เงา’",
   "amount": 1,
   "createdAt": {
    "__d": "2026-12-03T13:24:00.000Z"
   }
  },
  {
   "id": 3,
   "questId": 3,
   "userId": null,
   "userName": "เซราฟีน",
   "action": "ถักตั๋วจากใบหอมหวาน",
   "amount": 3,
   "createdAt": {
    "__d": "2026-12-03T12:54:00.000Z"
   }
  },
  {
   "id": 4,
   "questId": 1,
   "userId": null,
   "userName": "โอริน",
   "action": "เปิดทางน้ำใต้ซุ้มกระจก",
   "amount": 6,
   "createdAt": {
    "__d": "2026-12-03T11:36:00.000Z"
   }
  },
  {
   "id": 5,
   "questId": 2,
   "userId": null,
   "userName": "ลูเซีย",
   "action": "ถอดรอยประทับจากซองจดหมาย",
   "amount": 2,
   "createdAt": {
    "__d": "2026-12-03T10:48:00.000Z"
   }
  }
 ],
 "magicalMoments": [
  {
   "id": 1,
   "characterName": "เอลิแวน",
   "characterTitle": "ผู้เก็บหยาดจันทร์",
   "statusText": "ใบมูนวอร์ทตรงซุ้มที่เจ็ดเริ่มเปล่งเสียง…ใครได้ยินท่วงทำนองนี้บ้าง?",
   "location": "ระเบียงเหนือ",
   "palette": "sapphire",
   "createdAt": {
    "__d": "2026-12-03T13:30:00.000Z"
   }
  },
  {
   "id": 2,
   "characterName": "เซราฟีน",
   "characterTitle": "นักเลี้ยงผีเสื้อปีกแก้ว",
   "statusText": "รุ่นแรกออกจากดักแด้แล้ว! วันนี้เรือนเพาะจึงมีแสงระยิบกว่าทุกวัน",
   "location": "เรือนเพาะตะวันออก",
   "palette": "amber",
   "createdAt": {
    "__d": "2026-12-03T12:36:00.000Z"
   }
  },
  {
   "id": 3,
   "characterName": "โอริน",
   "characterTitle": "ช่างเหล็กประจำสวน",
   "statusText": "ซ่อมบานพับประตูเสร็จแล้ว แต่พบรอยสลักรูปกุญแจที่ไม่เคยเห็นมาก่อน",
   "location": "ประตูเหล็กชั้นล่าง",
   "palette": "garnet",
   "createdAt": {
    "__d": "2026-12-03T11:48:00.000Z"
   }
  },
  {
   "id": 4,
   "characterName": "มาริกอลด์",
   "characterTitle": "ภัณฑารักษ์สมุดพรรณไม้",
   "statusText": "หน้ากระดาษที่หายไปกลับมาอยู่ในตู้ B-17 พร้อมกลิ่นฝนและรอยเท้าเล็ก ๆ",
   "location": "ห้องสมุดสมุนไพร",
   "palette": "sage",
   "createdAt": {
    "__d": "2026-12-03T10:00:00.000Z"
   }
  },
  {
   "id": 5,
   "characterName": "ลูเซีย",
   "characterTitle": "นักอ่านแสงปริซึม",
   "statusText": "อย่ายืนใต้กระจกสีชมพูตอนเที่ยงตรง เว้นแต่อยากเห็นอนาคตของคนข้าง ๆ",
   "location": "แกลเลอรีปริซึม",
   "palette": "plum",
   "createdAt": {
    "__d": "2026-12-03T08:30:00.000Z"
   }
  }
 ],
 "communityEvents": [
  {
   "id": 1,
   "title": "ตลาดนัดเมล็ดพันธุ์ใต้แสงจันทร์",
   "eventDate": {
    "__d": "2026-12-05T00:00:00.000Z"
   },
   "eventTime": "19:30–22:00",
   "host": "สมาคมนักเพาะเมล็ด",
   "location": "ลานซุ้มกลาง",
   "bloom": "amber",
   "description": "แลกเปลี่ยนไอเทม พืชประจำตัวละคร และเปิดร้านเล็ก ๆ ในบรรยากาศโรลเพลย์อิสระ"
  },
  {
   "id": 2,
   "title": "ค่ำคืนนิทาน: เสียงจากใต้รากไม้",
   "eventDate": {
    "__d": "2026-12-07T00:00:00.000Z"
   },
   "eventTime": "20:00",
   "host": "กิลด์นักเล่าเรื่อง",
   "location": "ห้องสมุดวงกลม",
   "bloom": "plum",
   "description": "ผู้เข้าร่วมผลัดกันเล่านิทานต่อเนื่องทีละย่อหน้า พร้อมเสียงบรรเลงจากตัวละครนักดนตรี"
  },
  {
   "id": 3,
   "title": "ล่าหน้าสมุดพรรณไม้ปริซึม",
   "eventDate": {
    "__d": "2026-12-12T00:00:00.000Z"
   },
   "eventTime": "18:45–21:30",
   "host": "ภัณฑารักษ์มาริกอลด์",
   "location": "ทั่วเรือนกระจก",
   "bloom": "sapphire",
   "description": "กิจกรรมเควสต์รวม แบ่งทีมตามเบาะแสและปลดล็อกฉากใหม่เมื่อพบหน้ากระดาษครบแต่ละชุด"
  },
  {
   "id": 4,
   "title": "งานเลี้ยงชาและงานเต้ารับดอกหิมะ",
   "eventDate": {
    "__d": "2026-12-18T00:00:00.000Z"
   },
   "eventTime": "16:00",
   "host": "ตระกูลเวสเปอร์",
   "location": "เรือนกระจกฤดูหนาว",
   "bloom": "sage",
   "description": "งานสังสรรค์ในโลกเวทสำหรับตัวละครใหม่และเก่า มีช่วงแนะนำตัว การเต้นรำ และของขวัญลับ"
  }
 ],
 "posts": [
  {
   "id": 1,
   "title": "เสียงกระดิ่งใต้รากมูนวอร์ท",
   "category": "โรลเพลย์กลุ่ม",
   "authorName": "เอลิแวน",
   "excerpt": "เสียงที่ได้ยินไม่ได้มาจากหอระฆัง แต่ดังขึ้นใต้เท้าเรา—ใครจะลงไปดูก่อน?",
   "replies": 24,
   "lastActivity": {
    "__d": "2026-12-03T13:42:00.000Z"
   }
  },
  {
   "id": 2,
   "title": "แนวทางสร้างสมุนไพรประจำตัวละคร",
   "category": "คู่มือผู้เล่น",
   "authorName": "มาริกอลด์",
   "excerpt": "เริ่มจากกลิ่น ความทรงจำ และผลข้างเคียง แล้วค่อยตั้งชื่อพืชให้สอดคล้องกับอดีตตัวละคร",
   "replies": 18,
   "lastActivity": {
    "__d": "2026-12-03T13:00:00.000Z"
   }
  },
  {
   "id": 3,
   "title": "หลังฝนตก ประตูทางใต้เปิดเอง",
   "category": "ฉากเปิด",
   "authorName": "โอริน",
   "excerpt": "ไม่มีใครแตะบานพับ แต่กลิ่นลาเวนเดอร์ที่ไม่ควรบานในฤดูนี้ลอยออกมาจากความมืด",
   "replies": 9,
   "lastActivity": {
    "__d": "2026-12-03T12:12:00.000Z"
   }
  },
  {
   "id": 4,
   "title": "สำรวจความสัมพันธ์ตระกูลเวสเปอร์",
   "category": "วางแผนเรื่อง",
   "authorName": "คาสเซีย",
   "excerpt": "มาวางเส้นสัมพันธ์ที่ไม่ใช่แค่ศัตรูหรือพันธมิตร แต่เป็นหนี้สินและความลับร่วมกัน",
   "replies": 31,
   "lastActivity": {
    "__d": "2026-12-03T11:00:00.000Z"
   }
  },
  {
   "id": 5,
   "title": "แจกพรอมป์ต์: ของขวัญที่เติบโตได้",
   "category": "มุมผู้เขียน",
   "authorName": "นิม",
   "excerpt": "ห้าพรอมป์ต์สั้นสำหรับของขวัญที่เปลี่ยนรูปตามการกระทำของผู้ได้รับ",
   "replies": 12,
   "lastActivity": {
    "__d": "2026-12-03T09:48:00.000Z"
   }
  }
 ],
 "patrons": [
  {
   "id": 1,
   "name": "อีโวลีน แอชวู้ด",
   "title": "ผู้รักษาไฟประจำเรือนกระจก",
   "tier": "กุหลาบทอง",
   "contribution": 480,
   "rank": 1
  },
  {
   "id": 2,
   "name": "คาสเซีย เวสเปอร์",
   "title": "ผู้อุปถัมภ์แกลเลอรีปริซึม",
   "tier": "กุหลาบทอง",
   "contribution": 420,
   "rank": 2
  },
  {
   "id": 3,
   "name": "โอริน ธอร์น",
   "title": "ผู้บูรณะซุ้มเหล็ก",
   "tier": "ไอวี่เงิน",
   "contribution": 350,
   "rank": 3
  },
  {
   "id": 4,
   "name": "เซราฟีน วาเล",
   "title": "ผู้ดูแลเรือนเพาะ",
   "tier": "ไอวี่เงิน",
   "contribution": 290,
   "rank": 4
  },
  {
   "id": 5,
   "name": "มาริกอลด์ ฟินช์",
   "title": "ผู้สนับสนุนห้องสมุด",
   "tier": "ใบเฟิร์นทองแดง",
   "contribution": 240,
   "rank": 5
  },
  {
   "id": 6,
   "name": "ลูเซีย เรนส์",
   "title": "ผู้สนับสนุนคลังแสง",
   "tier": "ใบเฟิร์นทองแดง",
   "contribution": 180,
   "rank": 6
  },
  {
   "id": 7,
   "name": "บราน มอสส์",
   "title": "ผู้สนับสนุนตู้ยา",
   "tier": "เมล็ดอัลคาเนสต์",
   "contribution": 150,
   "rank": 7
  },
  {
   "id": 8,
   "name": "นิม วิลโลว์",
   "title": "ผู้สนับสนุนลานเมล็ดพันธุ์",
   "tier": "เมล็ดอัลคาเนสต์",
   "contribution": 120,
   "rank": 8
  }
 ],
 "arrivals": [
  {
   "id": 1,
   "name": "อาริส เฟิร์น",
   "role": "นักสะสมเสียง",
   "species": "มนุษย์",
   "joinedAt": {
    "__d": "2026-12-03T12:00:00.000Z"
   }
  },
  {
   "id": 2,
   "name": "ทาลอน",
   "role": "ผู้เฝ้าประตู",
   "species": "ชาเมเลียนเทียม",
   "joinedAt": {
    "__d": "2026-12-03T07:00:00.000Z"
   }
  },
  {
   "id": 3,
   "name": "มีราเบล",
   "role": "นักปรุงน้ำหอม",
   "species": "เฟย์",
   "joinedAt": {
    "__d": "2026-12-03T01:00:00.000Z"
   }
  },
  {
   "id": 4,
   "name": "โซล เบรมเบิล",
   "role": "นักวาดแผนที่",
   "species": "มนุษย์",
   "joinedAt": {
    "__d": "2026-12-02T17:00:00.000Z"
   }
  },
  {
   "id": 5,
   "name": "เอสเทล",
   "role": "นักอ่านดวงดาว",
   "species": "เอลฟ์",
   "joinedAt": {
    "__d": "2026-12-02T10:00:00.000Z"
   }
  }
 ]
}

export const USERS_ROWS = hydrate<UserRow>(RAW.users)
export const BULLETINNOTES_ROWS = hydrate<BulletinNoteRow>(RAW.bulletinNotes)
export const QUESTS_ROWS = hydrate<QuestRow>(RAW.quests)
export const QUESTACTIVITIES_ROWS = hydrate<QuestActivitieRow>(RAW.questActivities)
export const MAGICALMOMENTS_ROWS = hydrate<MagicalMomentRow>(RAW.magicalMoments)
export const COMMUNITYEVENTS_ROWS = hydrate<CommunityEventRow>(RAW.communityEvents)
export const POSTS_ROWS = hydrate<PostRow>(RAW.posts)
export const PATRONS_ROWS = hydrate<PatronRow>(RAW.patrons)
export const ARRIVALS_ROWS = hydrate<ArrivalRow>(RAW.arrivals)
