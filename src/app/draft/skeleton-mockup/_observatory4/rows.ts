/* GENERATED from eg4/db/seed.ts + schema.ts (see the page's CONTEXT notes). Dates marked __d are ISO strings, re-anchored so "2026-12-03T14:00:00.000Z" means "now"; rows the seed gave no timestamp are staggered 47 min apart. */
export type UserRow = {
  id: number
  unionId: string
  name?: string | null
  email?: string | null
  avatar?: string | null
  role: "user" | "admin"
  guild: "wanderer" | "arcane" | "warden" | "wild" | "artisan"
  createdAt: Date
  updatedAt: Date
  lastSignInAt: Date
}
export type NoticeRow = {
  id: number
  title: string
  body: string
  category: string
  authorName: string
  authorId?: number | null
  tilt: number
  createdAt: Date
}
export type QuestRow = {
  id: number
  title: string
  description: string
  target: number
  current: number
  chapter: string
  updatedAt: Date
}
export type QuestLogRow = {
  id: number
  questId: number
  userId?: number | null
  memberName: string
  text: string
  amount: number
  createdAt: Date
}
export type ThreadRow = {
  id: number
  title: string
  excerpt: string
  content: string
  authorName: string
  authorId?: number | null
  replies: number
  createdAt: Date
}
export type MomentRow = {
  id: number
  characterName: string
  role: string
  title: string
  body: string
  palette: string
  createdAt: Date
}
export type PatronRow = {
  id: number
  name: string
  title: string
  contribution: number
  rank: number
}
export type EventRow = {
  id: number
  title: string
  description: string
  location: string
  startsAt: Date
}
export type EventRsvpRow = {
  id: number
  eventId: number
  userId: number
  createdAt: Date
}
export type WorldMetaRow = {
  key: string
  value: string
}

type RawDate = { __d: string }
const BASE = 1796306400000
const NOW = Date.now()
function hydrate<T>(rows: unknown[]): T[] {
  return rows.map((r) => Object.fromEntries(Object.entries(r as Record<string, unknown>).map(([k, v]) => [k, v && typeof v === "object" && "__d" in (v as RawDate) ? new Date(NOW + (Date.parse((v as RawDate).__d) - BASE)) : v]))) as T[]
}
const RAW = {
 "users": [
  {
   "id": 1,
   "unionId": "seed:lyra",
   "name": "ไลร่า แสงเฟื่อง",
   "email": null,
   "avatar": null,
   "role": "user",
   "guild": "arcane",
   "createdAt": {
    "__d": "2026-12-03T12:00:00.000Z"
   },
   "updatedAt": {
    "__d": "2026-12-03T14:00:00.000Z"
   },
   "lastSignInAt": {
    "__d": "2026-12-03T13:58:12.000Z"
   }
  },
  {
   "id": 2,
   "unionId": "seed:brann",
   "name": "แบรนน์ โล่ห์แดง",
   "email": null,
   "avatar": null,
   "role": "user",
   "guild": "warden",
   "createdAt": {
    "__d": "2026-12-03T09:00:00.000Z"
   },
   "updatedAt": {
    "__d": "2026-12-03T13:13:00.000Z"
   },
   "lastSignInAt": {
    "__d": "2026-12-03T13:54:00.000Z"
   }
  },
  {
   "id": 3,
   "unionId": "seed:moss",
   "name": "มอสส์ใต้รากไม้",
   "email": null,
   "avatar": null,
   "role": "user",
   "guild": "wild",
   "createdAt": {
    "__d": "2026-12-03T05:00:00.000Z"
   },
   "updatedAt": {
    "__d": "2026-12-03T12:26:00.000Z"
   },
   "lastSignInAt": {
    "__d": "2026-12-03T13:48:00.000Z"
   }
  },
  {
   "id": 4,
   "unionId": "seed:piper",
   "name": "พิเปอร์ ฟองทอง",
   "email": null,
   "avatar": null,
   "role": "user",
   "guild": "artisan",
   "createdAt": {
    "__d": "2026-12-03T00:00:00.000Z"
   },
   "updatedAt": {
    "__d": "2026-12-03T11:39:00.000Z"
   },
   "lastSignInAt": {
    "__d": "2026-12-03T13:00:00.000Z"
   }
  },
  {
   "id": 5,
   "unionId": "seed:sef",
   "name": "เซฟ ผู้ฟังดาว",
   "email": null,
   "avatar": null,
   "role": "user",
   "guild": "arcane",
   "createdAt": {
    "__d": "2026-12-02T10:00:00.000Z"
   },
   "updatedAt": {
    "__d": "2026-12-03T10:52:00.000Z"
   },
   "lastSignInAt": {
    "__d": "2026-12-03T13:55:12.000Z"
   }
  },
  {
   "id": 6,
   "unionId": "seed:orin",
   "name": "โอริน กริ่งเงิน",
   "email": null,
   "avatar": null,
   "role": "user",
   "guild": "artisan",
   "createdAt": {
    "__d": "2026-12-02T00:00:00.000Z"
   },
   "updatedAt": {
    "__d": "2026-12-03T10:05:00.000Z"
   },
   "lastSignInAt": {
    "__d": "2026-12-03T13:36:00.000Z"
   }
  },
  {
   "id": 7,
   "unionId": "seed:ema",
   "name": "เอ็มมา ใบไม้ร่วง",
   "email": null,
   "avatar": null,
   "role": "user",
   "guild": "wild",
   "createdAt": {
    "__d": "2026-12-01T10:00:00.000Z"
   },
   "updatedAt": {
    "__d": "2026-12-03T09:18:00.000Z"
   },
   "lastSignInAt": {
    "__d": "2026-12-03T12:00:00.000Z"
   }
  },
  {
   "id": 8,
   "unionId": "seed:cael",
   "name": "คาเอล คมธนู",
   "email": null,
   "avatar": null,
   "role": "user",
   "guild": "warden",
   "createdAt": {
    "__d": "2026-11-30T16:00:00.000Z"
   },
   "updatedAt": {
    "__d": "2026-12-03T08:31:00.000Z"
   },
   "lastSignInAt": {
    "__d": "2026-12-03T10:00:00.000Z"
   }
  },
  {
   "id": 9,
   "unionId": "seed:nira",
   "name": "นิรา เงาจันทร์",
   "email": null,
   "avatar": null,
   "role": "user",
   "guild": "arcane",
   "createdAt": {
    "__d": "2026-11-29T20:00:00.000Z"
   },
   "updatedAt": {
    "__d": "2026-12-03T07:44:00.000Z"
   },
   "lastSignInAt": {
    "__d": "2026-12-03T07:00:00.000Z"
   }
  },
  {
   "id": 10,
   "unionId": "seed:tov",
   "name": "ทอฟ หม้อใหญ่",
   "email": null,
   "avatar": null,
   "role": "user",
   "guild": "artisan",
   "createdAt": {
    "__d": "2026-11-28T04:00:00.000Z"
   },
   "updatedAt": {
    "__d": "2026-12-03T06:57:00.000Z"
   },
   "lastSignInAt": {
    "__d": "2026-12-02T08:00:00.000Z"
   }
  },
  {
   "id": 11,
   "unionId": "seed:wren",
   "name": "เรน วนลม",
   "email": null,
   "avatar": null,
   "role": "user",
   "guild": "wanderer",
   "createdAt": {
    "__d": "2026-11-26T02:00:00.000Z"
   },
   "updatedAt": {
    "__d": "2026-12-03T06:10:00.000Z"
   },
   "lastSignInAt": {
    "__d": "2026-12-03T13:24:00.000Z"
   }
  },
  {
   "id": 12,
   "unionId": "seed:ash",
   "name": "แอช เถ้าฟืน",
   "email": null,
   "avatar": null,
   "role": "user",
   "guild": "warden",
   "createdAt": {
    "__d": "2026-11-23T14:00:00.000Z"
   },
   "updatedAt": {
    "__d": "2026-12-03T05:23:00.000Z"
   },
   "lastSignInAt": {
    "__d": "2026-11-29T20:00:00.000Z"
   }
  }
 ],
 "notices": [
  {
   "id": 1,
   "title": "ตามหาแมวเหมียวผู้กลืนกุญแจ",
   "body": "พบครั้งสุดท้ายบนหลังคาร้านขายไส้กรอก รางวัลขนมอบอุ่นหนึ่งตะกร้า และสิทธิ์ตั้งชื่อถนนหนึ่งวัน",
   "category": "ภารกิจย่อย",
   "authorName": "อุ้ย ผู้ดูแลโรงเตี๊ยม",
   "authorId": null,
   "tilt": -3,
   "createdAt": {
    "__d": "2026-12-03T13:00:00.000Z"
   }
  },
  {
   "id": 2,
   "title": "รับสมัครผู้ถือโคมคืนเทศกาล",
   "body": "ขอผู้ไม่กลัวความสูงและพูดกับประทีปได้อย่างสุภาพ ประชุมที่ท่าน้ำเก่าก่อนพระอาทิตย์ตก",
   "category": "อาสาสมัคร",
   "authorName": "สมาคมช่างประทีป",
   "authorId": null,
   "tilt": 2,
   "createdAt": {
    "__d": "2026-12-03T10:00:00.000Z"
   }
  },
  {
   "id": 3,
   "title": "เตือน: บ่อน้ำพุพูดตอบกลับ",
   "body": "อย่าอธิษฐานด้วยเรื่องที่ไม่อยากให้ทั้งเมืองรู้ ผู้เชี่ยวชาญคำสาปกำลังตรวจสอบเสียงก้อง",
   "category": "เรื่องแปลก",
   "authorName": "ยามหอนาฬิกา",
   "authorId": null,
   "tilt": -1,
   "createdAt": {
    "__d": "2026-12-03T06:00:00.000Z"
   }
  },
  {
   "id": 4,
   "title": "ซื้อรากมังกรหลับ ด่วน!",
   "body": "ต้องการสามรากสำหรับยาฟื้นหอคอย รับซื้อในราคาที่ทำให้คุณอุ่นใจทั้งสองฝ่าย",
   "category": "ตลาด",
   "authorName": "มาดามฟิกซ์",
   "authorId": null,
   "tilt": 4,
   "createdAt": {
    "__d": "2026-12-02T18:00:00.000Z"
   }
  }
 ],
 "quests": [
  {
   "id": 1,
   "title": "ปิดผนึกรอยแยกเหนือหอนาฬิกา",
   "description": "รวบรวมเศษแสงจากนิทานของสมาชิก เพื่อซ่อมเข็มนาฬิกาที่ทำให้เงาเมืองหลุดจากตัวตน",
   "target": 500,
   "current": 368,
   "chapter": "บทที่ IV · คืนที่เงาลืมทางกลับ",
   "updatedAt": {
    "__d": "2026-12-03T14:00:00.000Z"
   }
  }
 ],
 "questLogs": [
  {
   "id": 1,
   "questId": 1,
   "userId": null,
   "memberName": "ไลร่า แสงเฟื่อง",
   "text": "พบเศษแสงในหนังสือพยากรณ์เล่มที่หายไป",
   "amount": 24,
   "createdAt": {
    "__d": "2026-12-03T13:48:00.000Z"
   }
  },
  {
   "id": 2,
   "questId": 1,
   "userId": null,
   "memberName": "แบรนน์ โล่ห์แดง",
   "text": "นำสายโซ่รูนมาส่งที่หอนาฬิกาแล้ว",
   "amount": 18,
   "createdAt": {
    "__d": "2026-12-03T13:18:00.000Z"
   }
  },
  {
   "id": 3,
   "questId": 1,
   "userId": null,
   "memberName": "มอสส์ใต้รากไม้",
   "text": "ต้นไม้บรรทุกเปิดทางให้ทีมสำรวจ",
   "amount": 31,
   "createdAt": {
    "__d": "2026-12-03T12:36:00.000Z"
   }
  },
  {
   "id": 4,
   "questId": 1,
   "userId": null,
   "memberName": "พิเปอร์ ฟองทอง",
   "text": "ตีเข็มนาฬิกาชั่วคราวจากแก้วประทีป",
   "amount": 12,
   "createdAt": {
    "__d": "2026-12-03T11:48:00.000Z"
   }
  }
 ],
 "threads": [
  {
   "id": 1,
   "title": "[RP] เสียงเคาะประตูตอนตีสามไม่ได้มาจากข้างนอก",
   "excerpt": "เสียงดังมาจากผนังห้องเก็บของ ทั้งที่อีกฝั่งคือหน้าผา…",
   "content": "ตะเกียงในโรงเตี๊ยมดับลงพร้อมกันสามดวง ใครบางคนเคาะจากด้านในผนังสามครั้ง เมื่อแบรนน์เอาหูแนบไป เสียงของตัวเองกลับกระซิบว่า ‘อย่าเปิด’ ตอนนี้เรากำลังรอนักสำรวจที่กล้าพอจะตอบเคาะกลับ",
   "authorName": "แบรนน์ โล่ห์แดง",
   "authorId": null,
   "replies": 18,
   "createdAt": {
    "__d": "2026-12-03T13:36:00.000Z"
   }
  },
  {
   "id": 2,
   "title": "แลกเปลี่ยนแผนที่ทางลัดใต้คลองคริสตัล",
   "excerpt": "มีสามทางที่ไม่เปียกน้ำ แต่เหลือเพียงทางเดียวที่ปลอดภัยจากปลาร้องเพลง",
   "content": "ผมขีดเส้นทางจากโรงเตี๊ยมถึงหอสมุดจมน้ำไว้แล้ว ใครมีตราประทับของช่างท่อเก่าบ้าง อยากตรวจห้องที่ถูกลบออกจากแผนที่รุ่นใหม่",
   "authorName": "โอริน กริ่งเงิน",
   "authorId": null,
   "replies": 7,
   "createdAt": {
    "__d": "2026-12-03T12:48:00.000Z"
   }
  },
  {
   "id": 3,
   "title": "บันทึกตัวละคร: เหตุใดนิราจึงไม่มีเงาในกระจก",
   "excerpt": "คำตอบอาจอยู่ในคำสาบานก่อนเข้าร่วมหอดาราศาสตร์",
   "content": "นิราจำได้ว่าคืนที่เธอสาบาน ดาวทุกดวงหยุดเคลื่อนที่หนึ่งลมหายใจ ตั้งแต่นั้นกระจกจึงมองทะลุเธอ บันทึกนี้เปิดให้ผู้ร่วมหอดาราศาสตร์ช่วยเติมช่องว่างของความทรงจำ",
   "authorName": "นิรา เงาจันทร์",
   "authorId": null,
   "replies": 12,
   "createdAt": {
    "__d": "2026-12-03T10:30:00.000Z"
   }
  },
  {
   "id": 4,
   "title": "สูตรชาสำหรับคืนที่ฝันร้ายเป็นของจริง",
   "excerpt": "เพิ่มเกลือหนึ่งหยิบมือ แต่อย่าปั่นทวนเข็มนาฬิกาเด็ดขาด",
   "content": "ใบชาแห้งจากสวนหลังหอนาฬิกาช่วยให้ฝันร้ายลืมชื่อเรา สูตรนี้ทดลองกับอาสาสมัครสิบเอ็ดคนแล้ว คนที่สิบสองยังนอนอยู่แต่ยิ้มได้แล้ว",
   "authorName": "ทอฟ หม้อใหญ่",
   "authorId": null,
   "replies": 5,
   "createdAt": {
    "__d": "2026-12-03T08:00:00.000Z"
   }
  }
 ],
 "moments": [
  {
   "id": 1,
   "characterName": "ไลร่า",
   "role": "นักอ่านรูน",
   "title": "หนังสือเล่มนี้จำชื่อฉันได้",
   "body": "ระหว่างเก็บเศษแสง หน้าสุดท้ายของบันทึกโบราณเขียนชื่อไลร่าขึ้นมาเอง พร้อมวันที่ซึ่งยังมาไม่ถึง",
   "palette": "violet",
   "createdAt": {
    "__d": "2026-12-03T13:42:00.000Z"
   }
  },
  {
   "id": 2,
   "characterName": "แบรนน์",
   "role": "ยามประตูตะวันตก",
   "title": "โล่ยังอุ่น ทั้งที่ไม่มีไฟ",
   "body": "หลังเสียงระฆังฉุกเฉินจบลง รอยฝนบนโล่กลายเป็นแผนที่เส้นทางไปยังใต้หอนาฬิกา",
   "palette": "ember",
   "createdAt": {
    "__d": "2026-12-03T13:00:00.000Z"
   }
  },
  {
   "id": 3,
   "characterName": "มอสส์",
   "role": "ผู้ฟังรากไม้",
   "title": "ป่ากำลังเดินเข้าเมือง",
   "body": "รากไม้บอกว่าพวกมันไม่ได้บุกเมือง แค่ตามหาคนที่ปลูกมันไว้เมื่อสองร้อยปีก่อน",
   "palette": "moss",
   "createdAt": {
    "__d": "2026-12-03T11:30:00.000Z"
   }
  },
  {
   "id": 4,
   "characterName": "พิเปอร์",
   "role": "ช่างประทีป",
   "title": "ไฟดวงเล็กขอมีชื่อ",
   "body": "เปลวไฟในโคมดวงที่เจ็ดเริ่มตอบเมื่อเรียกว่า ‘จุล’ และปฏิเสธที่จะส่องทางให้คนโกหก",
   "palette": "gold",
   "createdAt": {
    "__d": "2026-12-03T10:00:00.000Z"
   }
  },
  {
   "id": 5,
   "characterName": "เรน",
   "role": "นักเดินทางใหม่",
   "title": "วันแรกที่เอเธอร์เวิล",
   "body": "เพิ่งผ่านประตูเมืองและได้รับคำเตือนสามข้อ: อย่าให้น้ำพุยืมเงิน อย่าเล่นไพ่กับกา และอย่าเชื่อกระจกหลังเที่ยงคืน",
   "palette": "sky",
   "createdAt": {
    "__d": "2026-12-03T09:00:00.000Z"
   }
  }
 ],
 "patrons": [
  {
   "id": 1,
   "name": "มาดามฟิกซ์",
   "title": "ผู้ประทับตราหอสมุด",
   "contribution": 12800,
   "rank": 1
  },
  {
   "id": 2,
   "name": "คาเอล คมธนู",
   "title": "ผู้คุ้มกันคาราวาน",
   "contribution": 9400,
   "rank": 2
  },
  {
   "id": 3,
   "name": "ทอฟ หม้อใหญ่",
   "title": "ผู้เลี้ยงดูนักเดินทาง",
   "contribution": 8150,
   "rank": 3
  },
  {
   "id": 4,
   "name": "เซฟ ผู้ฟังดาว",
   "title": "ผู้บริจาคแผนที่ดารา",
   "contribution": 6600,
   "rank": 4
  },
  {
   "id": 5,
   "name": "อุ้ย แห่งโรงเตี๊ยม",
   "title": "ผู้รักษาไฟในคืนพายุ",
   "contribution": 5200,
   "rank": 5
  },
  {
   "id": 6,
   "name": "เอ็มมา ใบไม้ร่วง",
   "title": "ผู้ฟื้นสวนลอยฟ้า",
   "contribution": 3900,
   "rank": 6
  },
  {
   "id": 7,
   "name": "เรน วนลม",
   "title": "ผู้สนับสนุนสะพานลม",
   "contribution": 2500,
   "rank": 7
  }
 ],
 "events": [
  {
   "id": 1,
   "title": "คืนปล่อยโคมพันคำอธิษฐาน",
   "description": "เขียนสิ่งที่อยากปล่อยไปบนโคม แล้วร่วมขบวนจากจัตุรัสสู่ท่าน้ำเก่า",
   "location": "ลานน้ำพุ · เริ่มทุ่มหนึ่ง",
   "startsAt": {
    "__d": "2026-12-04T12:00:00.000Z"
   }
  },
  {
   "id": 2,
   "title": "ตลาดมืดของของไม่มีเจ้าของ",
   "description": "ค้าขายวัตถุลึกลับภายใต้กฎข้อเดียว ห้ามถามว่าเจ้าของเดิมหายไปไหน",
   "location": "ซอยขวานค้างคาว · สองทุ่ม",
   "startsAt": {
    "__d": "2026-12-06T13:00:00.000Z"
   }
  },
  {
   "id": 3,
   "title": "มหกรรมเล่านิทานรอบไฟ",
   "description": "เปิดเวทีสำหรับตัวละครใหม่ นำเรื่องสั้นห้านาทีมาแบ่งปันโดยไม่ต้องจองล่วงหน้า",
   "location": "โรงเตี๊ยมกระดิ่งหยดน้ำ · หกโมงเย็น",
   "startsAt": {
    "__d": "2026-12-09T11:00:00.000Z"
   }
  }
 ],
 "eventRsvps": [],
 "worldMeta": [
  {
   "id": 1,
   "key": "mostOnlineEver",
   "value": "11"
  }
 ]
}

export const USERS_ROWS = hydrate<UserRow>(RAW.users)
export const NOTICES_ROWS = hydrate<NoticeRow>(RAW.notices)
export const QUESTS_ROWS = hydrate<QuestRow>(RAW.quests)
export const QUESTLOGS_ROWS = hydrate<QuestLogRow>(RAW.questLogs)
export const THREADS_ROWS = hydrate<ThreadRow>(RAW.threads)
export const MOMENTS_ROWS = hydrate<MomentRow>(RAW.moments)
export const PATRONS_ROWS = hydrate<PatronRow>(RAW.patrons)
export const EVENTS_ROWS = hydrate<EventRow>(RAW.events)
export const EVENTRSVPS_ROWS = hydrate<EventRsvpRow>(RAW.eventRsvps)
export const WORLDMETA_ROWS = hydrate<WorldMetaRow>(RAW.worldMeta)
