"use client"

import { useState } from "react"
import * as R from "./rows"

/**
 * Mock of the Conservatory project's `trpc.community.*` (api/queries/community.ts): `HomeData` is what `getConservatoryHome` returned, `useMockConservatory()` holds it in state
 * and implements `contribute` / `createNote` locally with the same validation messages; `patrons` is the full register (`community.patrons`). Seed data comes from rows.ts
 * (generated from the project's db/seed.ts; its relative dates are re-anchored to "now" when the page loads).
 */
export type Note = R.BulletinNoteRow
export type Quest = R.QuestRow
export type Activity = R.QuestActivitieRow & { questTitle: string }
export type Moment = R.MagicalMomentRow
export type CommunityEvent = R.CommunityEventRow
export type Post = R.PostRow
export type Patron = R.PatronRow
export type Arrival = R.ArrivalRow
export type HomeData = {
  notes: Note[]
  quests: Quest[]
  activities: Activity[]
  moments: Moment[]
  events: CommunityEvent[]
  posts: Post[]
  patrons: Patron[]
  arrivals: Arrival[]
  stats: { totalMembers: number; onlineToday: number; onlineNow: number; mostOnlineEver: number }
}

const time = (v: Date | string) => new Date(v).getTime()
const NOTE_SLOTS = [[2, 12], [35, 3], [68, 14], [8, 54], [38, 48], [70, 56]]
const TONES = { roleplay: "sage", shop: "amber", recruit: "plum" } as const

export function useMockConservatory() {
  const [notes, setNotes] = useState<Note[]>(() => R.BULLETINNOTES_ROWS)
  const [quests, setQuests] = useState<Quest[]>(() => R.QUESTS_ROWS)
  const [activities, setActivities] = useState<R.QuestActivitieRow[]>(() => R.QUESTACTIVITIES_ROWS)

  const data: HomeData = {
    notes: [...notes].sort((a, b) => time(b.createdAt) - time(a.createdAt)).slice(0, 6),
    quests: [...quests].sort((a, b) => a.id - b.id),
    activities: [...activities]
      .sort((a, b) => time(b.createdAt) - time(a.createdAt))
      .slice(0, 5)
      .map((a) => ({ ...a, questTitle: quests.find((q) => q.id === a.questId)?.title ?? "เควสต์ชุมชน" })),
    moments: [...R.MAGICALMOMENTS_ROWS].sort((a, b) => time(b.createdAt) - time(a.createdAt)).slice(0, 5),
    events: [...R.COMMUNITYEVENTS_ROWS].sort((a, b) => time(a.eventDate) - time(b.eventDate)).slice(0, 4),
    posts: [...R.POSTS_ROWS].sort((a, b) => time(b.lastActivity) - time(a.lastActivity)).slice(0, 5),
    patrons: [...R.PATRONS_ROWS].sort((a, b) => a.rank - b.rank).slice(0, 5),
    arrivals: [...R.ARRIVALS_ROWS].sort((a, b) => time(b.joinedAt) - time(a.joinedAt)).slice(0, 5),
    stats: { totalMembers: 1284, onlineToday: 216, onlineNow: 37, mostOnlineEver: 402 },
  }
  const allPatrons = [...R.PATRONS_ROWS].sort((a, b) => a.rank - b.rank)

  function contribute(input: { questId: number; amount: number }, userName = "สมาชิกนิรนาม") {
    const quest = quests.find((q) => q.id === input.questId)
    if (!quest) throw new Error("ไม่พบเควสต์นี้")
    const next = Math.min(quest.target, quest.current + input.amount)
    const accepted = next - quest.current
    if (accepted === 0) return { quest, acceptedAmount: 0 }
    setQuests((list) => list.map((q) => (q.id === quest.id ? { ...q, current: next } : q)))
    setActivities((list) => [{ id: Math.max(0, ...list.map((a) => a.id)) + 1, questId: quest.id, userId: null, userName, action: `มอบ ${quest.unit} เพิ่ม ${accepted} หน่วย`, amount: accepted, createdAt: new Date() }, ...list])
    return { quest: { ...quest, current: next }, acceptedAmount: accepted }
  }

  function createNote(input: { title: string; body: string; category: "roleplay" | "shop" | "recruit" }, authorName = "สมาชิกเรือนกระจก"): Note {
    const title = input.title.trim()
    const body = input.body.trim()
    if (title.length < 3) throw new Error("ชื่อประกาศต้องมีอย่างน้อย 3 ตัวอักษร")
    if (body.length < 10) throw new Error("รายละเอียดต้องมีอย่างน้อย 10 ตัวอักษร")
    const slot = NOTE_SLOTS[notes.length % NOTE_SLOTS.length]
    const note: Note = {
      id: Math.max(0, ...notes.map((n) => n.id)) + 1, userId: null, title, body, category: input.category, authorName,
      tone: TONES[input.category], rotation: (notes.length % 7) - 3, positionX: slot[0], positionY: slot[1], createdAt: new Date(),
    }
    setNotes((list) => [note, ...list])
    return note
  }

  return { data, patrons: allPatrons, contribute, createNote }
}
