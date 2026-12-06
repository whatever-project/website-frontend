/* GENERATED from eg3/db/seed.ts + schema.ts (see the page's CONTEXT notes). Dates marked __d are ISO strings, absolute; rows the seed gave no timestamp are staggered 47 min apart. */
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
export type MomentRow = {
  id: number
  characterName: string
  playerName: string
  location: string
  updateText: string
  mood: string
  avatarMark: string
  createdAt: Date
}
export type ChronicleArticleRow = {
  id: number
  headline: string
  excerpt: string
  body: string
  category: string
  authorName: string
  isMain: number
  publishedAt: Date
}
export type QuestRow = {
  id: number
  title: string
  description: string
  current: number
  target: number
  phaseLabel: string
}
export type StarLogRow = {
  id: number
  questId?: number | null
  userName: string
  action: string
  createdAt: Date
}
export type NoticeRow = {
  id: number
  userId?: number | null
  title: string
  detail: string
  category: string
  authorName: string
  angle: number
  orbit: number
  createdAt: Date
}
export type DecreeRow = {
  id: number
  version: string
  title: string
  body: string
  publishedAt: Date
}
export type CelestialEventRow = {
  id: number
  title: string
  description: string
  location: string
  moonPhase: string
  eventDate: Date
}
export type ThreadRow = {
  id: number
  title: string
  excerpt: string
  authorName: string
  category: string
  replies: number
  lastActiveAt: Date
}
export type PatronRow = {
  id: number
  name: string
  tier: string
  dedication: string
  rank: number
  pointX: number
  pointY: number
}
export type ArrivalRow = {
  id: number
  name: string
  descriptor: string
  avatarMark: string
  joinedAt: Date
}
export type FactionRow = {
  id: number
  name: string
  kind: string
  crest: string
  motto: string
  memberCount: number
}
export type CommunityStatRow = {
  id: number
  totalMembers: number
  onlineToday: number
  onlineNow: number
  mostOnlineEver: number
  recordedAt: Date
}

type RawDate = { __d: string }
const BASE = 1796306400000
const NOW = BASE
function hydrate<T>(rows: unknown[]): T[] {
  return rows.map((r) => Object.fromEntries(Object.entries(r as Record<string, unknown>).map(([k, v]) => [k, v && typeof v === "object" && "__d" in (v as RawDate) ? new Date(NOW + (Date.parse((v as RawDate).__d) - BASE)) : v]))) as T[]
}
const RAW = {
 "users": [],
 "moments": [
  {
   "id": 1,
   "characterName": "Lyra Vey",
   "playerName": "Nell",
   "location": "ระเบียงสังเกตการณ์เหนือ",
   "updateText": "ฉันพบข้อความภาษาดาวบนกระจก มันปรากฏเฉพาะตอนหมอกกลืนแสงจันทร์",
   "mood": "ตื่นตระหนก",
   "avatarMark": "LV",
   "createdAt": {
    "__d": "2026-12-03T14:00:00.000Z"
   }
  },
  {
   "id": 2,
   "characterName": "Orin Ash",
   "playerName": "Poon",
   "location": "ตลาดเรือนแก้ว",
   "updateText": "ใครทำเข็มทิศทองแดงหล่นไว้ มันชี้ไปที่คนพูด ไม่ใช่ทิศเหนือ",
   "mood": "สงสัย",
   "avatarMark": "OA",
   "createdAt": {
    "__d": "2026-12-03T13:13:00.000Z"
   }
  },
  {
   "id": 3,
   "characterName": "Sera Noct",
   "playerName": "Milk",
   "location": "สวนดอกไม้ไร้เงา",
   "updateText": "ดอกไม้ทุกดอกหันหน้าเข้าหาความมืด คืนนี้อย่าเดินเพียงลำพัง",
   "mood": "หวั่นใจ",
   "avatarMark": "SN",
   "createdAt": {
    "__d": "2026-12-03T12:26:00.000Z"
   }
  },
  {
   "id": 4,
   "characterName": "Caelum Rook",
   "playerName": "Gun",
   "location": "หอสมุดวงแหวนที่เก้า",
   "updateText": "ต้องการผู้ถอดรหัสหนึ่งคน ค่าตอบแทนเป็นแผนที่ที่ยังไม่เคยเกิดขึ้น",
   "mood": "เร่งด่วน",
   "avatarMark": "CR",
   "createdAt": {
    "__d": "2026-12-03T11:39:00.000Z"
   }
  },
  {
   "id": 5,
   "characterName": "Mira Quill",
   "playerName": "Fah",
   "location": "ท่าเรือหมอกเงิน",
   "updateText": "เรือลำใหม่มาถึงโดยไม่มีลูกเรือ แต่ในห้องโดยสารยังมีชาอุ่นอยู่",
   "mood": "พิศวง",
   "avatarMark": "MQ",
   "createdAt": {
    "__d": "2026-12-03T10:52:00.000Z"
   }
  },
  {
   "id": 6,
   "characterName": "Thorne Vale",
   "playerName": "Oak",
   "location": "ซากประ塔สัมผัสดาว",
   "updateText": "เสียงระฆังดังสามครั้งจากใต้ดิน ทั้งที่ไม่เคยมีใครสร้างระฆังไว้ที่นั่น",
   "mood": "ระแวง",
   "avatarMark": "TV",
   "createdAt": {
    "__d": "2026-12-03T10:05:00.000Z"
   }
  }
 ],
 "chronicleArticles": [
  {
   "id": 1,
   "headline": "เงาดวงจันทร์เคลื่อนผิดวงโคจร ครั้งแรกในรอบสามร้อยปี",
   "excerpt": "หอดูดาวประกาศเฝ้าระวังระดับสูงสุด หลังวงแหวนเครื่องมือวินาศหมุนสวนทางกัน พร้อมกับรอยแยกแสงเหนือเขตเมืองเก่า",
   "body": "เมื่อเวลาเสียงระฆังที่สิบสาม นักดาราศาสตร์ของ Nocterra ตรวจพบว่าเงาของดวงจันทร์เคลื่อนจากซีกฟ้าตะวันออกไปทางเหนือ โดยไม่สอดคล้องกับตารางคำนวณใดในคลังจดหมายเหตุ สภาหอดูดาวขอให้ผู้เดินทางหลีกเลี่ยงการใช้คาถาเคลื่อนย้ายระหว่างสามนาฬิกาก่อนรุ่งสาง และรายงานแสงสีเงินที่มองเห็นผิดปกติต่อเจ้าหน้าที่ประจำวงแหวนใกล้บ้าน",
   "category": "ข่าวพาดหัว",
   "authorName": "อีลานอร์ วิสป์ ผู้จดบันทึกฟ้า",
   "isMain": 1,
   "publishedAt": {
    "__d": "2026-12-03T14:00:00.000Z"
   }
  },
  {
   "id": 2,
   "headline": "ร้านขายหมอกเปิดรับจองถึงเช้า",
   "excerpt": "หมอกชนิดฟังความลับมาถึงแล้ว ผู้ซื้อต้องนำเรื่องเล่าจริงหนึ่งเรื่องมาแลก",
   "body": "ร้าน Vial & Veil ประกาศรับจองหมอกสูตรใหม่จำนวนจำกัด ผู้สนใจสามารถปักประกาศไว้ที่จัตุรัสเพื่อนัดหมายกับเจ้าของร้าน",
   "category": "ชีวิตในนคร",
   "authorName": "โต้ง ขาเขียนข่าว",
   "isMain": 0,
   "publishedAt": {
    "__d": "2026-12-03T13:13:00.000Z"
   }
  },
  {
   "id": 3,
   "headline": "สมาคมนักเล่นแร่เสียหนังสือหาย",
   "excerpt": "ตำรา ‘เกลือที่จำความฝัน’ หายจากตู้ผนึก เบาะแสเพียงอย่างเดียวคือรอยเท้าเปียกน้ำ",
   "body": "สมาคมนักเล่นแร่แปรธาตุเปิดรับข้อมูลจากผู้พบเห็น และเตือนไม่ให้อ่านตำราดังกล่าวออกเสียงหากพบ",
   "category": "บันทึกสืบสวน",
   "authorName": "สำนักข่าววงใน",
   "isMain": 0,
   "publishedAt": {
    "__d": "2026-12-03T12:26:00.000Z"
   }
  }
 ],
 "quests": [
  {
   "id": 1,
   "title": "ปะรอยแยกเหนือหอนาฬิกา",
   "description": "รวบรวมเศษผ้าแผนที่ดาวจากผู้เล่นทุกเผ่าเพื่อผนึกรอยแยกก่อนสุริยุปราคา",
   "current": 74,
   "target": 100,
   "phaseLabel": "จันทร์ข้างขึ้น"
  },
  {
   "id": 2,
   "title": "จุดประทีปเจ็ดดวงแห่งอ่าวหมอก",
   "description": "พาแสงจากตะเกียงของแต่ละตระกูลไปยังสะพานทั้งเจ็ดโดยไม่ให้เปลวไฟดับ",
   "current": 43,
   "target": 70,
   "phaseLabel": "จันทร์กึ่งดวง"
  },
  {
   "id": 3,
   "title": "คลายผนึกคลังเสียงสูญ",
   "description": "บันทึกเสียงระฆังจากสามยามและถอดท่วงทำนองที่ซ่อนอยู่",
   "current": 18,
   "target": 60,
   "phaseLabel": "จันทร์เสี้ยว"
  }
 ],
 "starLogs": [
  {
   "id": 1,
   "questId": 1,
   "userName": "Sera Noct",
   "action": "ส่งเศษแผนที่ดาว 4 ชิ้น",
   "createdAt": {
    "__d": "2026-12-03T14:00:00.000Z"
   }
  },
  {
   "id": 2,
   "questId": 1,
   "userName": "Orin Ash",
   "action": "ถอดรหัสรอยต่อแห่งที่ 12",
   "createdAt": {
    "__d": "2026-12-03T13:13:00.000Z"
   }
  },
  {
   "id": 3,
   "questId": 1,
   "userName": "Mira Quill",
   "action": "จุดประทีปอ่าวใต้สำเร็จ",
   "createdAt": {
    "__d": "2026-12-03T12:26:00.000Z"
   }
  },
  {
   "id": 4,
   "questId": 1,
   "userName": "Caelum Rook",
   "action": "บริจาคน้ำยารักษาผนึก",
   "createdAt": {
    "__d": "2026-12-03T11:39:00.000Z"
   }
  }
 ],
 "notices": [
  {
   "id": 1,
   "userId": null,
   "title": "รับสมัครนักสำรวจรอยแยก",
   "detail": "ต้องการผู้ถือโล่ 2 คน และผู้ฟังเสียงดาว 1 คน พบกันยามระฆังสิบที่บันไดวนตะวันออก",
   "category": "ผจญภัย",
   "authorName": "Lyra Vey",
   "angle": -7,
   "orbit": 1,
   "createdAt": {
    "__d": "2026-12-03T14:00:00.000Z"
   }
  },
  {
   "id": 2,
   "userId": null,
   "title": "Vial & Veil เปิดร้านยามดึก",
   "detail": "ยาแห่งความทรงจำลดราคาสำหรับนักเขียนที่นำตอนจบของเรื่องตนเองมาแลก",
   "category": "ร้านค้า",
   "authorName": "Mira Quill",
   "angle": 6,
   "orbit": 2,
   "createdAt": {
    "__d": "2026-12-03T13:13:00.000Z"
   }
  },
  {
   "id": 3,
   "userId": null,
   "title": "ตามหาคู่ซ้อมเวทแข็งแรง",
   "detail": "ซ้อมดวลเวทไร้ความรุนแรงทุกวันจันทร์ มีชาและผ้าพันแผลให้ฟรี",
   "category": "สังสรรค์",
   "authorName": "Thorne Vale",
   "angle": -3,
   "orbit": 3,
   "createdAt": {
    "__d": "2026-12-03T12:26:00.000Z"
   }
  },
  {
   "id": 4,
   "userId": null,
   "title": "ชมรมนกฮูกจดหมายเหตุ",
   "detail": "เปิดสอนการเขียนจดหมายที่ส่งถึงผู้รับในอดีต เฉพาะผู้ที่ไม่กลัวคำตอบ",
   "category": "ชมรม",
   "authorName": "Sera Noct",
   "angle": 9,
   "orbit": 1,
   "createdAt": {
    "__d": "2026-12-03T11:39:00.000Z"
   }
  }
 ],
 "decrees": [
  {
   "id": 1,
   "version": "III.12",
   "title": "ปรับแกนสมดุลของห้องสนทนา",
   "body": "เพิ่มการค้นหาตามเผ่าและสถานะตัวละคร ปรับปรุงการแจ้งเตือนเมื่อมีผู้ตอบกลับบทสนทนา และลดเวลาโหลดคลังภาพประจำตัว",
   "publishedAt": {
    "__d": "2026-12-03T14:00:00.000Z"
   }
  },
  {
   "id": 2,
   "version": "III.11",
   "title": "กฎใหม่สำหรับพื้นที่สุริยุปราคา",
   "body": "เหตุการณ์ที่กระทบทั้งนครต้องระบุช่วงเวลาและขอบเขตอย่างชัดเจน สมาชิกสามารถเลือกไม่เข้าร่วมโดยไม่เสียสถานะตัวละคร",
   "publishedAt": {
    "__d": "2026-12-03T13:13:00.000Z"
   }
  },
  {
   "id": 3,
   "version": "III.10",
   "title": "ทะเบียนร้านค้าและการแลกเปลี่ยน",
   "body": "ประกาศร้านค้าบนเสาจัตุรัสสามารถติดป้ายหมวดหมู่ได้ และผู้เขียนสามารถแก้ไขรายละเอียดผ่านบัญชีของตน",
   "publishedAt": {
    "__d": "2026-12-03T12:26:00.000Z"
   }
  }
 ],
 "celestialEvents": [
  {
   "id": 1,
   "title": "คืนเทศกาลแก้วจับดาว",
   "description": "งานเล่นบทบาทกลางตลาดเรือนแก้ว พร้อมเวิร์กช็อปสร้างของประจำตัวละครและขบวนโคมไฟ",
   "location": "ตลาดเรือนแก้ว",
   "moonPhase": "ข้างขึ้น",
   "eventDate": {
    "__d": "2026-12-12T19:30:00.000Z"
   }
  },
  {
   "id": 2,
   "title": "คอนเสิร์ตเสียงจากห้องใต้ดิน",
   "description": "ค้นหาต้นเสียงลึกลับผ่านการสืบสวนแบบกลุ่ม เปิดรับตัวละครใหม่ที่ยังไม่มีพรรคพวก",
   "location": "หอนาฬิกาชั้นล่าง",
   "moonPhase": "เพ็ญ",
   "eventDate": {
    "__d": "2026-12-18T20:00:00.000Z"
   }
  },
  {
   "id": 3,
   "title": "สุริยุปราคา: บทแห่งวงแหวนแตก",
   "description": "เหตุการณ์หลักของชุมชน ทุกเควสต์ที่สำเร็จจะเปลี่ยนฉากและผลลัพธ์ของพิธีปิดรอยแยก",
   "location": "จัตุรัสหอดูดาว",
   "moonPhase": "มืดสนิท",
   "eventDate": {
    "__d": "2026-12-26T18:45:00.000Z"
   }
  },
  {
   "id": 4,
   "title": "งานต้อนรับดาวดวงใหม่",
   "description": "พบปะผู้เล่นใหม่ จับคู่ผู้แนะนำ และเดินชมเมืองผ่านบทสนทนาสั้นแบบไม่เร่งรีบ",
   "location": "ท่าเรือหมอกเงิน",
   "moonPhase": "แรม",
   "eventDate": {
    "__d": "2027-01-04T19:00:00.000Z"
   }
  }
 ],
 "threads": [
  {
   "id": 1,
   "title": "ใครเป็นเจ้าของเสียงกระซิบในกระจกชั้นเก้า",
   "excerpt": "Lyra ได้ยินชื่อของตัวเองจากกระจกที่ไม่สะท้อนใคร เธอจึงวางแก้วน้ำชาไว้เป็นสัญญาณ—และตอนนี้แก้วที่สองปรากฏขึ้น",
   "authorName": "Nell",
   "category": "เนื้อเรื่องหลัก",
   "replies": 24,
   "lastActiveAt": {
    "__d": "2026-12-03T14:00:00.000Z"
   }
  },
  {
   "id": 2,
   "title": "เปิดร้านซ่อมเข็มทิศที่จำทางกลับบ้านไม่ได้",
   "excerpt": "Orin เปิดร้านชั่วคราวใต้สะพาน รับซ่อมทุกอย่างที่หลงทาง ยกเว้นความสัมพันธ์",
   "authorName": "Poon",
   "category": "เปิดโลก",
   "replies": 11,
   "lastActiveAt": {
    "__d": "2026-12-03T13:13:00.000Z"
   }
  },
  {
   "id": 3,
   "title": "แลกเปลี่ยนชื่อเล่นสำหรับสิ่งที่ยังไม่มีรูปร่าง",
   "excerpt": "กระทู้สบาย ๆ สำหรับนักสร้างสรรค์ มาร่วมตั้งชื่อสิ่งมีชีวิตจากเสียง กลิ่น หรือความทรงจำเท่านั้น",
   "authorName": "Fah",
   "category": "นอกบทบาท",
   "replies": 38,
   "lastActiveAt": {
    "__d": "2026-12-03T12:26:00.000Z"
   }
  },
  {
   "id": 4,
   "title": "บันทึกสมุดพก: ดอกไม้ไร้เงาบอกอะไรเรา",
   "excerpt": "Sera รวบรวมข้อสังเกตจากสวนทั้งสี่ฤดู พร้อมช่องว่างให้ผู้อื่นเติมสิ่งที่พบด้วยหมึกของตัวเอง",
   "authorName": "Milk",
   "category": "คลังตำนาน",
   "replies": 17,
   "lastActiveAt": {
    "__d": "2026-12-03T11:39:00.000Z"
   }
  },
  {
   "id": 5,
   "title": "ต้องการคนเขียนฉากต่อสู้ที่ไม่มีผู้ชนะ",
   "excerpt": "มองหาคู่เขียนที่สนใจความขัดแย้งเชิงศีลธรรม มากกว่าการวัดพลัง ตัวละครทุกระดับยินดีต้อนรับ",
   "authorName": "Oak",
   "category": "หาคู่เล่น",
   "replies": 8,
   "lastActiveAt": {
    "__d": "2026-12-03T10:52:00.000Z"
   }
  }
 ],
 "patrons": [
  {
   "id": 1,
   "name": "Aster House",
   "tier": "ผู้ถือกุญแจเงิน",
   "dedication": "สนับสนุนห้องสมุดเสียงและค่าเซิร์ฟเวอร์",
   "rank": 1,
   "pointX": 18,
   "pointY": 64
  },
  {
   "id": 2,
   "name": "Ploy & the Comets",
   "tier": "ผู้พิทักษ์วงแหวน",
   "dedication": "อุปถัมภ์กิจกรรมต้อนรับสมาชิกใหม่",
   "rank": 2,
   "pointX": 35,
   "pointY": 27
  },
  {
   "id": 3,
   "name": "Sable Quill",
   "tier": "ผู้พิทักษ์วงแหวน",
   "dedication": "สนับสนุนรางวัลงานเขียนประจำเดือน",
   "rank": 3,
   "pointX": 58,
   "pointY": 46
  },
  {
   "id": 4,
   "name": "North Window",
   "tier": "ดาวผู้นำทาง",
   "dedication": "อุปถัมภ์ระบบแปลและการเข้าถึง",
   "rank": 4,
   "pointX": 77,
   "pointY": 18
  },
  {
   "id": 5,
   "name": "Juniper Moon",
   "tier": "ดาวผู้นำทาง",
   "dedication": "สนับสนุนภาพประกอบประจำฤดูกาล",
   "rank": 5,
   "pointX": 86,
   "pointY": 68
  },
  {
   "id": 6,
   "name": "Moth Atelier",
   "tier": "ผู้จุดประทีป",
   "dedication": "สนับสนุนชุดตราประจำเผ่า",
   "rank": 6,
   "pointX": 49,
   "pointY": 82
  },
  {
   "id": 7,
   "name": "Rin of the Vale",
   "tier": "ผู้จุดประทีป",
   "dedication": "อุปถัมภ์พื้นที่เล่าเรื่องสำหรับผู้เริ่มต้น",
   "rank": 7,
   "pointX": 12,
   "pointY": 24
  }
 ],
 "arrivals": [
  {
   "id": 1,
   "name": "Nox Aveline",
   "descriptor": "นักเก็บเสียงฝัน · มนุษย์",
   "avatarMark": "NA",
   "joinedAt": {
    "__d": "2026-12-03T14:00:00.000Z"
   }
  },
  {
   "id": 2,
   "name": "Ione Fenn",
   "descriptor": "ช่างแกะวงแหวน · เอลฟ์",
   "avatarMark": "IF",
   "joinedAt": {
    "__d": "2026-12-03T13:13:00.000Z"
   }
  },
  {
   "id": 3,
   "name": "Bramble",
   "descriptor": "คนเฝ้าประตู · สิ่งมีชีวิตหมอก",
   "avatarMark": "BR",
   "joinedAt": {
    "__d": "2026-12-03T12:26:00.000Z"
   }
  },
  {
   "id": 4,
   "name": "Yara Sol",
   "descriptor": "นักประวัติศาสตร์ · ทิดจันทรา",
   "avatarMark": "YS",
   "joinedAt": {
    "__d": "2026-12-03T11:39:00.000Z"
   }
  }
 ],
 "factions": [
  {
   "id": 1,
   "name": "ลำดับดาวตก",
   "kind": "ฝ่ายนักวิชาการ",
   "crest": "☄",
   "motto": "ทุกคำตอบเริ่มจากการจดบันทึกสิ่งที่ไม่มีใครเชื่อ",
   "memberCount": 318
  },
  {
   "id": 2,
   "name": "สัมพันธ์เกลือเงิน",
   "kind": "เผ่าทิดจันทรา",
   "crest": "☾",
   "motto": "เราฟังก่อนที่คำสาบานจะมีรูปร่าง",
   "memberCount": 274
  },
  {
   "id": 3,
   "name": "มือทองแดง",
   "kind": "กิลด์ช่างฝีมือ",
   "crest": "⚙",
   "motto": "สิ่งที่ซ่อมได้ไม่ควรถูกทอดทิ้ง รวมถึงคน",
   "memberCount": 241
  },
  {
   "id": 4,
   "name": "รัตติกาลไร้มงกุฎ",
   "kind": "กลุ่มอิสระ",
   "crest": "✧",
   "motto": "ไม่มีบัลลังก์ใดสูงกว่าท้องฟ้า",
   "memberCount": 196
  },
  {
   "id": 5,
   "name": "ตระกูลมงกุฎข้าม",
   "kind": "ตระกูลอภิสิทธิ์",
   "crest": "♄",
   "motto": "เวลาไม่ได้ยืนเคียงข้างเรา เราต่างหากที่ต้องเดินให้ทัน",
   "memberCount": 255
  }
 ],
 "communityStats": [
  {
   "id": 1,
   "totalMembers": 1284,
   "onlineToday": 196,
   "onlineNow": 42,
   "mostOnlineEver": 387,
   "recordedAt": {
    "__d": "2026-12-03T14:00:00.000Z"
   }
  }
 ]
}

export const USERS_ROWS = hydrate<UserRow>(RAW.users)
export const MOMENTS_ROWS = hydrate<MomentRow>(RAW.moments)
export const CHRONICLEARTICLES_ROWS = hydrate<ChronicleArticleRow>(RAW.chronicleArticles)
export const QUESTS_ROWS = hydrate<QuestRow>(RAW.quests)
export const STARLOGS_ROWS = hydrate<StarLogRow>(RAW.starLogs)
export const NOTICES_ROWS = hydrate<NoticeRow>(RAW.notices)
export const DECREES_ROWS = hydrate<DecreeRow>(RAW.decrees)
export const CELESTIALEVENTS_ROWS = hydrate<CelestialEventRow>(RAW.celestialEvents)
export const THREADS_ROWS = hydrate<ThreadRow>(RAW.threads)
export const PATRONS_ROWS = hydrate<PatronRow>(RAW.patrons)
export const ARRIVALS_ROWS = hydrate<ArrivalRow>(RAW.arrivals)
export const FACTIONS_ROWS = hydrate<FactionRow>(RAW.factions)
export const COMMUNITYSTATS_ROWS = hydrate<CommunityStatRow>(RAW.communityStats)
