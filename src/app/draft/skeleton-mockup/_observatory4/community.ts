"use client"

import { useState } from "react"
import * as R from "./rows"

/**
 * Mock of the Aetherveil project's `trpc.community.*` (api/community-router.ts, `getWorld`): `World` is the `home` query, `useMockWorld()` holds it in state and
 * implements createNotice / contribute / createThread / toggleRsvp locally with the same validation messages. Seed data comes from rows.ts (generated from
 * the project's db/seed.ts; its relative dates are re-anchored to "now" when the page loads).
 */
export type Notice = R.NoticeRow
export type Moment = R.MomentRow
export type Thread = R.ThreadRow
export type WorldEvent = R.EventRow & { attending: number; viewerJoined: boolean }
export type World = {
  quest: R.QuestRow
  notices: Notice[]
  logs: R.QuestLogRow[]
  threads: Thread[]
  moments: Moment[]
  patrons: R.PatronRow[]
  events: WorldEvent[]
  members: R.UserRow[]
  stats: { totalMembers: number; onlineToday: number; onlineNow: number; mostOnlineEver: number }
}

const desc = <T,>(rows: T[], key: (r: T) => Date) => [...rows].sort((a, b) => key(b).getTime() - key(a).getTime())
const nextId = (rows: { id: number }[]) => Math.max(0, ...rows.map((r) => r.id)) + 1

export function useMockWorld() {
  const [notices, setNotices] = useState<Notice[]>(() => R.NOTICES_ROWS)
  const [quest, setQuest] = useState(() => R.QUESTS_ROWS[0])
  const [logs, setLogs] = useState<R.QuestLogRow[]>(() => R.QUESTLOGS_ROWS)
  const [threads, setThreads] = useState<Thread[]>(() => R.THREADS_ROWS)
  const [rsvps, setRsvps] = useState<number[]>([]) // events the (mock) viewer joined

  const [now] = useState(() => Date.now()) // fixed at mount (impure calls are not allowed during render)
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const users = desc(R.USERS_ROWS, (u) => u.createdAt)
  const onlineNow = users.filter((u) => now - u.lastSignInAt.getTime() < 15 * 60_000).length
  const onlineToday = users.filter((u) => u.lastSignInAt >= today).length
  const mostMeta = R.WORLDMETA_ROWS.find((m) => m.key === "mostOnlineEver")

  const data: World = {
    quest,
    notices: desc(notices, (r) => r.createdAt).slice(0, 12),
    logs: desc(logs, (r) => r.createdAt).slice(0, 8),
    threads: desc(threads, (r) => r.createdAt).slice(0, 10),
    moments: desc(R.MOMENTS_ROWS, (r) => r.createdAt).slice(0, 8),
    patrons: [...R.PATRONS_ROWS].sort((a, b) => a.rank - b.rank),
    events: [...R.EVENTS_ROWS]
      .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())
      .map((e) => ({ ...e, attending: rsvps.filter((id) => id === e.id).length, viewerJoined: rsvps.includes(e.id) })),
    members: users.slice(0, 30),
    stats: { totalMembers: users.length, onlineToday, onlineNow, mostOnlineEver: Math.max(Number(mostMeta?.value ?? 0), onlineNow) },
  }

  const authorName = "นักเดินทางนิรนาม"
  const min = (value: string, n: number, message: string) => {
    if (value.trim().length < n) throw new Error(message)
    return value.trim()
  }

  function createNotice(input: { title: string; body: string; category: string }) {
    const title = min(input.title, 4, "หัวข้อต้องมีอย่างน้อย 4 ตัวอักษร")
    const body = min(input.body, 10, "รายละเอียดต้องมีอย่างน้อย 10 ตัวอักษร")
    const category = min(input.category, 2, "หมวดหมู่ไม่ถูกต้อง")
    setNotices((list) => [{ id: nextId(list), title, body, category, authorName, authorId: null, tilt: Math.floor(Math.random() * 9) - 4, createdAt: new Date() }, ...list])
    return { ok: true }
  }

  function contribute(input: { text: string; amount: number }) {
    const text = min(input.text, 6, "เล่าผลงานอย่างน้อย 6 ตัวอักษร")
    const amount = Math.min(40, Math.max(1, Math.round(input.amount) || 1))
    setLogs((list) => [{ id: nextId(list), questId: quest.id, userId: null, memberName: authorName, text, amount, createdAt: new Date() }, ...list])
    setQuest((q) => ({ ...q, current: Math.min(q.target, q.current + amount) }))
    return { ok: true }
  }

  function createThread(input: { title: string; content: string }) {
    const title = min(input.title, 6, "ชื่อกระทู้ต้องมีอย่างน้อย 6 ตัวอักษร")
    const content = min(input.content, 20, "เนื้อเรื่องต้องมีอย่างน้อย 20 ตัวอักษร")
    setThreads((list) => [{ id: nextId(list), title, content, excerpt: content.slice(0, 180), authorName, authorId: null, createdAt: new Date() } as Thread, ...list])
    return { ok: true }
  }

  function toggleRsvp(input: { eventId: number }) {
    const joined = rsvps.includes(input.eventId)
    setRsvps((list) => (joined ? list.filter((id) => id !== input.eventId) : [...list, input.eventId]))
    return { joined: !joined }
  }

  return { data, createNotice, contribute, createThread, toggleRsvp }
}
