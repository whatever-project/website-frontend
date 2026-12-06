"use client"

import { useState } from "react"
import { INITIAL_COMMUNITY, type CommunityData, type NoticeCategory } from "./community"

/**
 * Mock of the attached project's `trpc.community.*` calls: `data` is the home query, the three actions mirror createNotice / contributeQuest / toggleRsvp
 * (same validation messages) but only change local state. Each action returns an error message string, or null on success.
 */
export function useMockCommunity() {
  const [data, setData] = useState<CommunityData>(INITIAL_COMMUNITY)

  function createNotice(input: { title: string; body: string; category: NoticeCategory }, authorName: string): string | null {
    const title = input.title.trim()
    const body = input.body.trim()
    if (title.length < 4) return "หัวข้อต้องมีอย่างน้อย 4 ตัวอักษร"
    if (body.length < 12) return "รายละเอียดต้องมีอย่างน้อย 12 ตัวอักษร"
    setData((d) => ({ ...d, notices: [{ id: Math.max(0, ...d.notices.map((n) => n.id)) + 1, authorName, title, body, category: input.category, createdAt: new Date() }, ...d.notices] }))
    return null
  }

  function contributeQuest(questId: number, contribution: string, memberName: string): string | null {
    const text = contribution.trim()
    const quest = data.quests.find((q) => q.id === questId)
    if (!quest) return "ไม่พบเควสต์นี้"
    if (quest.current >= quest.target) return "เควสต์นี้สมบูรณ์แล้ว ขอบคุณนักผจญภัย"
    if (text.length < 8) return "เล่าส่วนที่คุณเพิ่มอย่างน้อย 8 ตัวอักษร"
    setData((d) => ({
      ...d,
      quests: d.quests.map((q) => (q.id === questId ? { ...q, current: Math.min(q.current + 1, q.target) } : q)),
      activities: [{ id: Math.max(0, ...d.activities.map((a) => a.id)) + 1, questId, memberName, contribution: text, createdAt: new Date() }, ...d.activities].slice(0, 6),
    }))
    return null
  }

  /** Returns `{ attending }` or `{ error }`. */
  function toggleRsvp(eventId: number): { attending: boolean } | { error: string } {
    const event = data.events.find((e) => e.id === eventId)
    if (!event) return { error: "ไม่พบกิจกรรมนี้" }
    const joined = data.myRsvps.includes(eventId)
    const count = data.attendance.find((a) => a.eventId === eventId)?.value ?? 0
    if (!joined && count >= event.capacity) return { error: "กิจกรรมนี้เต็มแล้ว" }
    setData((d) => ({
      ...d,
      myRsvps: joined ? d.myRsvps.filter((id) => id !== eventId) : [...d.myRsvps, eventId],
      attendance: d.attendance.some((a) => a.eventId === eventId)
        ? d.attendance.map((a) => (a.eventId === eventId ? { ...a, value: a.value + (joined ? -1 : 1) } : a))
        : [...d.attendance, { eventId, value: 1 }],
    }))
    return { attending: !joined }
  }

  return { data, createNotice, contributeQuest, toggleRsvp }
}
