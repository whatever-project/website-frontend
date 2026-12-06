/*
 * Mock data for the two Aethermoor observatory skeleton pages (/draft/skeleton-mockup/observatory-1 and -2).
 * Copied verbatim from the attached project's db/seed.ts (eg1 and eg2 share the same seed); the `community.home` tRPC query is replaced by this object.
 * Source text typos are kept as in the seed. Dates are ISO strings turned into Date objects below.
 */
export type Article = { id: number; headline: string; excerpt: string; body: string; category: string; authorName: string; isMain: boolean; publishedAt: Date }
export type Moment = { id: number; memberName: string; characterName: string; avatarKey: string; status: string; location: string; createdAt: Date }
export type Quest = { id: number; title: string; description: string; current: number; target: number; unit: string }
export type Activity = { id: number; questId: number; memberName: string; contribution: string; createdAt: Date }
export type NoticeCategory = "plot" | "shop" | "recruit" | "other"
export type Notice = { id: number; authorName: string; title: string; body: string; category: NoticeCategory; createdAt: Date }
export type EventItem = { id: number; title: string; description: string; location: string; startsAt: Date; capacity: number }
export type Post = { id: number; title: string; excerpt: string; authorName: string; board: string; replyCount: number; createdAt: Date }
export type Patron = { id: number; displayName: string; tier: string; months: number; message: string | null }
export type Role = { id: number; name: string; crest: string; color: string; memberCount: number }
export type Member = { id: number; name: string; avatarKey: string; roleName: string; joinedAt: Date }
export type Emergency = { id: number; title: string; summary: string; instructions: string; location: string; issuedAt: Date }
export type Patch = { id: number; version: string; title: string; body: string; issuedAt: Date }
export type CommunityData = {
  emergency: Emergency | null
  articles: Article[]
  moments: Moment[]
  quests: Quest[]
  activities: Activity[]
  notices: Notice[]
  events: EventItem[]
  posts: Post[]
  patrons: Patron[]
  roles: Role[]
  members: Member[]
  recentAccounts: Array<{ id: number; name: string | null; avatar: string | null }>
  stats: { totalMembers: number; onlineToday: number; onlineNow: number; mostOnlineEver: number }
  patch: Patch | null
  attendance: Array<{ eventId: number; value: number }>
  myRsvps: number[]
}

const d = (iso: string) => new Date(iso)
const dates = <T extends Record<string, unknown>>(row: T, keys: string[]) =>
  Object.fromEntries(Object.entries(row).map(([k, v]) => [k, keys.includes(k) && typeof v === "string" ? d(v) : v])) as T

const RAW = {
  "emergency": {
    "id": 1,
    "title": "หมอกแห่งการลืมเลือนปกคลุมย่านสะพานทองเหลือง",
    "summary": "สำนักอารักขาประกาศระดับเตือนภัยสีแดง ชาวเมืองที่ยังไม่มีนาฬิกาทรายติดตัว โปรดเลี่ยงเส้นทางเหนือสะพานจนกว่าหมอกจะจาง",
    "instructions": "ปิดหน้าต่าง จุดเทียนสีครามไว้หนึ่งเล่ม และอย่าตอบเมื่อมีเสียงเรียกชื่อคุณจากในหมอก ผู้เล่นที่ต้องการร่วมเหตุการณ์สามารถเขียนฉากรอบสะพานได้โดยใช้แท็ก #หมอกแห่งการลืมเลือน",
    "location": "สะพานทองเหลือง · นครเอเธอร์มัวร์",
    "issuedAt": "2026-12-03T14:42:00.000Z"
  },
  "articles": [
    {
      "id": 1,
      "headline": "กวางเรืองรองเหนือหอนาฬิกา ท้องฟ้าเอเธอร์มัวร์เปลี่ยนเป็นสีเงิน",
      "excerpt": "ปรากฏการณ์ประหลาดเกิดขึ้นพร้อมเสียงระฆังครั้งที่สิบสาม ชาวเมืองกว่าพันคนพากันออกมาดู ขณะที่เหล่านักเล่นแร่เชื่อว่านี่คือลางบอกเหตุของ ‘คืนที่แผนที่เดินเอง’",
      "body": "เมื่อเวลาสามทุ่มของคืนวันที่สอง ธันวาคม หอนาฬิกากลางนครส่งเสียงครั้งที่สิบสาม ก่อนเงาร่างของกวางสีเงินจะปรากฏเหนือหลังคา พยานหลายคนระบุว่าขนนกจากฝูงนกเค้าส่งจดหมายเปลี่ยนเป็นสีทองชั่วครู่\n\nทางสมาคมนักเล่นแร่แปรธาตุยังไม่ยืนยันสาเหตุ แต่เปิดให้นักผจญภัยเข้าร่วมสำรวจตำแหน่งที่กวางยืนอยู่ในคืนถัดไป หนังสือพิมพ์ฉบับนี้จะติดตามรายงานอย่างใกล้ชิด",
      "category": "ข่าวพาดหัว",
      "authorName": "อิโมเจน วิลโลว์ · ผู้สื่อข่าวภาคกลางคืน",
      "isMain": true,
      "publishedAt": "2026-12-03T12:30:00.000Z"
    },
    {
      "id": 2,
      "headline": "ชาใบไม้พยากรณ์ขายหมดในเจ็ดนาที",
      "excerpt": "ร้านเตาทองประกาศรับจองรอบใหม่ พร้อมคำเตือน: อย่าดื่มก่อนออกเดินทาง",
      "body": "ชารุ่นใหม่จากสวนดอกจันทร์ได้รับความสนใจอย่างสูง ร้านเตาทองจึงเปิดรับจองรอบถัดไปผ่านกระดานประกาศชุมชน",
      "category": "ชีวิตในนคร",
      "authorName": "แกซette คณะตลาด",
      "isMain": false,
      "publishedAt": "2026-12-03T10:00:00.000Z"
    },
    {
      "id": 3,
      "headline": "นกเค้าส่งจดหมายประท้วงเส้นทางใหม่",
      "excerpt": "สหภาพผู้ส่งสารเรียกร้องที่พักบนหอคอยฝั่งตะวันตก",
      "body": "ตัวแทนนกเค้าส่งจดหมายยื่นข้อเรียกร้องเรื่องที่พักและเวลาพักระหว่างเส้นทาง การเจรจาจะเริ่มในสัปดาห์หน้า",
      "category": "เรื่องเล่าสั้น",
      "authorName": "โต๊ะข่าวนกหูก",
      "isMain": false,
      "publishedAt": "2026-12-03T09:00:00.000Z"
    },
    {
      "id": 4,
      "headline": "พบบันไดที่ไม่เคยมีอยู่ในร้านหนังสือเก่า",
      "excerpt": "บันไดวนสีเขียวปรากฏขึ้นหลังชั้นบทกวี และจมหายไปตอนรุ่งสาง",
      "body": "เจ้าของร้านหนังสือเก่าเปิดท้ายร้านให้นักสำรวจจดบันทึก โดยยังไม่อนุญาตให้ผู้มาเยือนปีนขึ้นไปจนกว่าจะทราบจุดหมาย",
      "category": "เรื่องลี้ลับ",
      "authorName": "คอลัมน์เรื่องเล่าจากชั้นใต้ดิน",
      "isMain": false,
      "publishedAt": "2026-12-02T16:00:00.000Z"
    }
  ],
  "moments": [
    {
      "id": 1,
      "memberName": "มิร่า วงศ์",
      "characterName": "มิร่า · นักเขียนแผนที่",
      "avatarKey": "mira",
      "status": "เส้นหมึกบนแผนที่เพิ่งขยับเอง! ใครว่างคืนนี้มาสำรวจตรอกหลังร้านชาด้วยกัน",
      "location": "ห้องสมุดทิศเหนือ",
      "createdAt": "2026-12-03T14:00:00.000Z"
    },
    {
      "id": 2,
      "memberName": "เซราฟีน",
      "characterName": "เซราฟีน · แม่มดสมุนไพร",
      "avatarKey": "seraphine",
      "status": "ต้มยาหม้อใหม่สำเร็จแล้ว กลิ่นเหมือนฝนในเดือนพฤษภาคม แต่ยังห้ามดื่ม",
      "location": "ร้านเตาทอง",
      "createdAt": "2026-12-03T14:00:00.000Z"
    },
    {
      "id": 3,
      "memberName": "บรอนน์",
      "characterName": "บรอนน์ · ช่างประดิษฐ์",
      "avatarKey": "bronn",
      "status": "ซ่อมนาฬิกาทรายให้ฟรีสำหรับใครก็ตามที่เข้าย่านสะพานคืนนี้",
      "location": "อู่ทองแดง",
      "createdAt": "2026-12-03T14:00:00.000Z"
    },
    {
      "id": 4,
      "memberName": "ไลแซนเดอร์",
      "characterName": "ไลแซนเดอร์ · นักไวโอลิน",
      "avatarKey": "lysander",
      "status": "บทเพลงใหม่มีเพียงสิบสามท่อน และท่อนสุดท้ายห้ามเล่นในกระจก",
      "location": "โรงละครจันทร์ครึ่งดวง",
      "createdAt": "2026-12-03T14:00:00.000Z"
    }
  ],
  "quests": [
    {
      "id": 1,
      "title": "ตามรอยกวางเงินเหนือหอนาฬิกา",
      "description": "รวบรวมเบาะแสจากทั้งเจ็ดย่าน ก่อนหอนาฬิกาจะตีครั้งที่สิบสามอีกครั้ง",
      "current": 47,
      "target": 70,
      "unit": "เบาะแส"
    },
    {
      "id": 2,
      "title": "บูรณะแผนที่นครที่ถูกลบ",
      "description": "ร่วมเขียนชื่อถนน ร้านค้า และเรื่องเล่าที่หายไปจากหมอกแห่งการลืมเลือน",
      "current": 29,
      "target": 45,
      "unit": "บันทึก"
    }
  ],
  "activities": [
    {
      "id": 1,
      "questId": 1,
      "memberName": "มิร่า วงศ์",
      "contribution": "ส่งแผนที่รอยเท้ากวางจากดาดฟ้าหอคอย",
      "createdAt": "2026-12-03T14:31:00.000Z"
    },
    {
      "id": 2,
      "questId": 1,
      "memberName": "บรอนน์",
      "contribution": "ประดิษฐ์เลนส์ที่มองเห็นแสงเงินในหมอก",
      "createdAt": "2026-12-03T14:18:00.000Z"
    },
    {
      "id": 3,
      "questId": 2,
      "memberName": "เซราฟีน",
      "contribution": "คืนชื่อ ‘ตรอกนักปรุงยา’ ให้แผนที่ส่วนกลาง",
      "createdAt": "2026-12-03T13:54:00.000Z"
    },
    {
      "id": 4,
      "questId": 1,
      "memberName": "ไลแซนเดอร์",
      "contribution": "ถอดเสียงระฆังครั้งที่สิบสามเป็นบันทึกเสียง",
      "createdAt": "2026-12-03T13:40:00.000Z"
    }
  ],
  "notices": [
    {
      "id": 1,
      "authorName": "มิร่า วงศ์",
      "title": "รับสมัครนักสำรวจคืนวันศุกร์",
      "body": "ต้องการผู้เล่น 2 คน สายสืบสวน/เจรจา เล่นยาวประมาณ 3 กระทู้ ไม่ต้องมีพรสวรรค์ด้านเวทมนตร์ก็ได้",
      "category": "plot",
      "createdAt": "2026-12-03T13:20:00.000Z"
    },
    {
      "id": 2,
      "authorName": "บรอนน์",
      "title": "อู่ทองแดงเปิดรับงานซ่อม",
      "body": "นาฬิกาทราย เข็มทิศ และไม้กายสิทธิ์ที่ชอบทำงานผิดเวลา แลกเป็นเรื่องเล่าจากการเดินทางได้",
      "category": "shop",
      "createdAt": "2026-12-03T11:15:00.000Z"
    },
    {
      "id": 3,
      "authorName": "ไลแซนเดอร์",
      "title": "ตามหานักดนตรีประจำคาเฟ่",
      "body": "ร้านกาแฟจันทร์ครึ่งดวงต้องการนักดนตรีคืนเสาร์ เล่นเป็นตัวละครในกระทู้ร้าน ไม่จำเป็นต้องเล่นดนตรีจริง",
      "category": "recruit",
      "createdAt": "2026-12-02T15:00:00.000Z"
    },
    {
      "id": 4,
      "authorName": "เซราฟีน",
      "title": "แลกเมล็ดพืชจันทรา",
      "body": "มีเมล็ดมินต์เงินเกิน 6 ถุง อยากแลกกับสมุนไพรที่เติบโตในที่มืด หรือข้อมูลจากสวนหลังสำนัก",
      "category": "other",
      "createdAt": "2026-12-02T09:00:00.000Z"
    }
  ],
  "events": [
    {
      "id": 1,
      "title": "ตลาดนัดโคมลอยคืนพระจันทร์เต็มดวง",
      "description": "ร้านค้าของชาวเมือง การแสดงดนตรี และฉากพบปะตัวละครแบบเปิด",
      "location": "จัตุรัสนกหูก",
      "startsAt": "2026-12-05T12:00:00.000Z",
      "capacity": 40
    },
    {
      "id": 2,
      "title": "เวิร์กช็อปเขียนเวทมนตร์ให้มีน้ำหนัก",
      "description": "เวิร์กช็อป 90 นาทีสำหรับนักเขียนใหม่ วางเดิมพันและผลลัพธ์ของคาถาให้น่าเชื่อ",
      "location": "ห้องประชุมนักเล่นแร่",
      "startsAt": "2026-12-12T13:00:00.000Z",
      "capacity": 18
    },
    {
      "id": 3,
      "title": "งานเต้นรำหน้ากากแห่งหมอก",
      "description": "กิจกรรมโรลเพลย์ประจำเดือน แต่งกายด้วยสีประจำตระกูลหรือกลุ่มของตัวละคร",
      "location": "โถงใหญ่เอเธอร์มัวร์",
      "startsAt": "2026-12-19T14:00:00.000Z",
      "capacity": 60
    }
  ],
  "posts": [
    {
      "id": 1,
      "title": "[เปิดเรื่อง] เสียงเคาะใต้พื้นห้องสมุดตอนเที่ยงคืน",
      "excerpt": "ตัวละครของคุณได้ยินเสียงสามครั้งจากใต้ชั้นหนังสือห้องสมุด จะเปิดฝาพื้นหรือเรียกบรรณารักษ์ดี?",
      "authorName": "มิร่า วงศ์",
      "board": "โรลเพลย์เปิด",
      "replyCount": 14,
      "createdAt": "2026-12-03T14:05:00.000Z"
    },
    {
      "id": 2,
      "title": "แชร์วิธีเขียนบทสนทนาตัวละครที่มีความลับ",
      "excerpt": "เทคนิคปล่อยข้อมูลให้ผู้อ่านรู้มากกว่าตัวละคร พร้อมตัวอย่างจากฉากร้านชา",
      "authorName": "อีลีน",
      "board": "ห้องนักเขียน",
      "replyCount": 8,
      "createdAt": "2026-12-03T12:45:00.000Z"
    },
    {
      "id": 3,
      "title": "ตั้งกระทู้แลกเปลี่ยนไอเทมประจำตัวละคร",
      "excerpt": "ของสะสมเล็ก ๆ ที่ช่วยบอกประวัติตัวละครได้โดยไม่ต้องอธิบายยาว",
      "authorName": "บรอนน์",
      "board": "ตลาดเรื่องเล่า",
      "replyCount": 21,
      "createdAt": "2026-12-03T11:40:00.000Z"
    },
    {
      "id": 4,
      "title": "สรุป Lore หมอกแห่งการลืมเลือนฉบับคนเพิ่งเข้าเมือง",
      "excerpt": "รวมสิ่งที่รู้แน่ชัด สิ่งที่เป็นข่าวลือ และสิ่งที่ผู้เล่นกำลังค้นพบร่วมกัน",
      "authorName": "เซราฟีน",
      "board": "คลังความรู้",
      "replyCount": 5,
      "createdAt": "2026-12-03T10:20:00.000Z"
    }
  ],
  "patrons": [
    {
      "id": 1,
      "displayName": "เอลิออต เฟิร์น",
      "tier": "ผู้พิทักษ์หอสมุด",
      "months": 28,
      "message": "ขอให้ทุกเรื่องเล่ามีที่ให้เติบโต"
    },
    {
      "id": 2,
      "displayName": "อมรา จันทร์",
      "tier": "ผู้ถือตะเกียงทอง",
      "months": 24,
      "message": "สำหรับคืนที่อยากหลงทางในเมืองนี้"
    },
    {
      "id": 3,
      "displayName": "คีรัน โอ๊ค",
      "tier": "ผู้ถือตะเกียงทอง",
      "months": 19,
      "message": "เพราะชุมชนคือเวทมนตร์ที่ดีที่สุด"
    },
    {
      "id": 4,
      "displayName": "ลิลลี่ แบล็ควู้ด",
      "tier": "ผู้สนับสนุนนักเขียน",
      "months": 15,
      "message": "เก็บหมึกไว้ให้นักเขียนรุ่นต่อไป"
    },
    {
      "id": 5,
      "displayName": "โนอาห์ วงศ์",
      "tier": "ผู้สนับสนุนนักเขียน",
      "months": 12,
      "message": "แล้วพบกันในหน้าถัดไป"
    },
    {
      "id": 6,
      "displayName": "ราวี อินทรา",
      "tier": "เพื่อนของเอเธอร์มัวร์",
      "months": 9,
      "message": "ขอบคุณที่สร้างพื้นที่อบอุ่น"
    },
    {
      "id": 7,
      "displayName": "เซเลสต์",
      "tier": "เพื่อนของเอเธอร์มัวร์",
      "months": 7,
      "message": "ให้กระดานประกาศมีเรื่องใหม่อ่านทุกวัน"
    }
  ],
  "roles": [
    {
      "id": 1,
      "name": "นักผจญภัย",
      "crest": "compass",
      "color": "#bc773f",
      "memberCount": 386
    },
    {
      "id": 2,
      "name": "นักเล่นแร่แปรธาตุ",
      "crest": "flask",
      "color": "#71806b",
      "memberCount": 247
    },
    {
      "id": 3,
      "name": "ผู้พิทักษ์",
      "crest": "shield",
      "color": "#4a1a2c",
      "memberCount": 193
    },
    {
      "id": 4,
      "name": "ชาวเมือง",
      "crest": "home",
      "color": "#8b6848",
      "memberCount": 458
    }
  ],
  "members": [
    {
      "id": 1,
      "name": "มิร่า วงศ์",
      "avatarKey": "mira",
      "roleName": "นักเขียนแผนที่",
      "joinedAt": "2026-12-03T08:00:00.000Z"
    },
    {
      "id": 2,
      "name": "เซราฟีน",
      "avatarKey": "seraphine",
      "roleName": "แม่มดสมุนไพร",
      "joinedAt": "2026-12-02T16:00:00.000Z"
    },
    {
      "id": 3,
      "name": "บรอนน์",
      "avatarKey": "bronn",
      "roleName": "ช่างประดิษฐ์",
      "joinedAt": "2026-12-02T12:00:00.000Z"
    },
    {
      "id": 4,
      "name": "ไลแซนเดอร์",
      "avatarKey": "lysander",
      "roleName": "นักไวโอลิน",
      "joinedAt": "2026-12-01T18:00:00.000Z"
    }
  ],
  "stats": {
    "id": 1,
    "totalMembers": 1284,
    "onlineToday": 216,
    "onlineNow": 38,
    "mostOnlineEver": 402
  },
  "patch": {
    "id": 1,
    "version": "พระราชกฤษฎีกา 4.7",
    "title": "การปรับปรุงกระจกเรื่องเล่าและตราประทับประกาศ",
    "body": "• เพิ่มกระจก Magical Moments ให้อ่านสถานะตัวละครด้วยปุ่มลัดบนแป้นพิมพ์\n• ปรับกระดานประกาศให้ปักโน้ตจากบัญชีสมาชิกและบันทึกถาวร\n• เพิ่มระบบลงชื่อเข้าร่วมงานเทศกาล\n• ปรับตัวอักษรและพื้นที่สัมผัสสำหรับหน้าจอขนาดเล็ก",
    "issuedAt": "2026-12-01T09:00:00.000Z"
  }
}

export const INITIAL_COMMUNITY: CommunityData = {
  emergency: dates(RAW.emergency, ["issuedAt"]) as unknown as Emergency,
  articles: RAW.articles.map((r) => dates(r, ["publishedAt"])) as unknown as Article[],
  moments: RAW.moments.map((r) => dates(r, ["createdAt"])) as unknown as Moment[],
  quests: RAW.quests as Quest[],
  activities: RAW.activities.map((r) => dates(r, ["createdAt"])) as unknown as Activity[],
  notices: RAW.notices.map((r) => dates(r, ["createdAt"])) as unknown as Notice[],
  events: RAW.events.map((r) => dates(r, ["startsAt"])) as unknown as EventItem[],
  posts: RAW.posts.map((r) => dates(r, ["createdAt"])) as unknown as Post[],
  patrons: RAW.patrons as Patron[],
  roles: RAW.roles as Role[],
  members: RAW.members.map((r) => dates(r, ["joinedAt"])) as unknown as Member[],
  recentAccounts: [],
  stats: { totalMembers: RAW.stats.totalMembers, onlineToday: RAW.stats.onlineToday, onlineNow: RAW.stats.onlineNow, mostOnlineEver: RAW.stats.mostOnlineEver },
  patch: dates(RAW.patch, ["issuedAt"]) as unknown as Patch,
  attendance: [],
  myRsvps: [],
}
