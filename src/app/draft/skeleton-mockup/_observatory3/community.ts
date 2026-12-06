"use client"

import { useState } from "react"
import * as R from "./rows"

/**
 * Mock of the Nocterra project's `trpc.community.*` (api/community-router.ts): `HomeData` is the `home` query, `useMockHome()` holds it in state and
 * implements `pinNotice` / `contribute` locally with the same validation messages. Seed data comes from rows.ts (generated from the project's db/seed.ts).
 */
export type Moment = R.MomentRow
export type Article = R.ChronicleArticleRow
export type Quest = R.QuestRow
export type Notice = R.NoticeRow
export type CelestialEvent = R.CelestialEventRow
export type Thread = R.ThreadRow
export type Patron = R.PatronRow
export type Arrival = R.ArrivalRow
export type Faction = R.FactionRow
export type CommunityStats = R.CommunityStatRow
export type HomeData = {
  moments: Moment[]
  articles: Article[]
  quests: Quest[]
  logs: R.StarLogRow[]
  notices: Notice[]
  decrees: R.DecreeRow[]
  events: CelestialEvent[]
  threads: Thread[]
  patrons: Patron[]
  arrivals: Arrival[]
  factions: Faction[]
  stats: CommunityStats | null
}

const byDate = <T,>(rows: T[], key: (r: T) => Date) => [...rows].sort((a, b) => key(b).getTime() - key(a).getTime())
const CATEGORIES = ["ผจญภัย", "ร้านค้า", "สังสรรค์", "ชมรม", "อื่น ๆ"]

export function useMockHome() {
  const [notices, setNotices] = useState<Notice[]>(() => R.NOTICES_ROWS)
  const [quests, setQuests] = useState<Quest[]>(() => R.QUESTS_ROWS)
  const [logs, setLogs] = useState<R.StarLogRow[]>(() => R.STARLOGS_ROWS)

  const data: HomeData = {
    moments: byDate(R.MOMENTS_ROWS, (r) => r.createdAt).slice(0, 8),
    articles: [...R.CHRONICLEARTICLES_ROWS].sort((a, b) => b.isMain - a.isMain || b.publishedAt.getTime() - a.publishedAt.getTime()),
    quests: [...quests].sort((a, b) => a.id - b.id),
    logs: byDate(logs, (r) => r.createdAt).slice(0, 8),
    notices: byDate(notices, (r) => r.createdAt).slice(0, 12),
    decrees: [...R.DECREES_ROWS].sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime() || b.id - a.id),
    events: [...R.CELESTIALEVENTS_ROWS].sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime()),
    threads: byDate(R.THREADS_ROWS, (r) => r.lastActiveAt).slice(0, 8),
    patrons: [...R.PATRONS_ROWS].sort((a, b) => a.rank - b.rank).slice(0, 5),
    arrivals: byDate(R.ARRIVALS_ROWS, (r) => r.joinedAt).slice(0, 6),
    factions: [...R.FACTIONS_ROWS].sort((a, b) => b.memberCount - a.memberCount),
    stats: R.COMMUNITYSTATS_ROWS[0] ?? null,
  }
  const allPatrons = [...R.PATRONS_ROWS].sort((a, b) => a.rank - b.rank)

  function pinNotice(input: { title: string; detail: string; category: string }, authorName = "นักเดินทางนิรนาม"): Notice {
    const title = input.title.trim()
    const detail = input.detail.trim()
    if (title.length < 3) throw new Error("ชื่อประกาศต้องมีอย่างน้อย 3 ตัวอักษร")
    if (detail.length < 10) throw new Error("รายละเอียดต้องมีอย่างน้อย 10 ตัวอักษร")
    if (!CATEGORIES.includes(input.category)) throw new Error("หมวดหมู่ไม่ถูกต้อง")
    const notice: Notice = {
      id: Math.max(0, ...notices.map((n) => n.id)) + 1, userId: null, title, detail, category: input.category, authorName,
      angle: Math.floor(Math.random() * 17) - 8, orbit: Math.floor(Math.random() * 3) + 1, createdAt: new Date(),
    }
    setNotices((list) => [notice, ...list])
    return notice
  }

  function contribute(input: { questId: number; amount: number }, userName = "นักเดินทางนิรนาม") {
    const quest = quests.find((q) => q.id === input.questId)
    if (!quest) throw new Error("ไม่พบเควสต์นี้")
    const next = Math.min(quest.target, quest.current + input.amount)
    const actual = next - quest.current
    if (actual === 0) return { quest, contributed: 0 }
    setQuests((list) => list.map((q) => (q.id === quest.id ? { ...q, current: next } : q)))
    setLogs((list) => [{ id: Math.max(0, ...list.map((l) => l.id)) + 1, questId: quest.id, userName, action: `ส่งแสง ${actual} หน่วยให้ “${quest.title}”`, createdAt: new Date() }, ...list])
    return { quest: { ...quest, current: next }, contributed: actual }
  }

  return { data, patrons: allPatrons, pinNotice, contribute }
}
