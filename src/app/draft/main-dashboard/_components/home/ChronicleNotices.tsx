"use client"

import { useState } from "react"
import { TbCrystalBall } from "react-icons/tb"
import { ImQuill } from "react-icons/im"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../../../skeleton-mockup/_observatory/dialog"
import { INITIAL_COMMUNITY } from "../../../skeleton-mockup/_observatory/community"
import { useSkeleton } from "../SkeletonContext"
import { useNoticeStyle } from "../frame/useNoticeStyle"
import { useActivityStyle } from "../frame/useActivityStyle"
import { useDividerStyle } from "../frame/useDividerStyle"
import { useReplierStyle } from "../frame/useReplierStyle"
import { useStatStyle } from "../frame/useStatStyle"
import { PATCH_NOTES, type PatchNote } from "../../_mock/patchNotes"
import { formatDate } from "../../../skeleton-mockup/_observatory/chronicle"

/**
/**
/**
 * Two small papers under the Emergency card, side by side, equally wide and tall: "Patch update" (a Ministry-of-Magic style public notice listing the latest three patches, each its own button that opens that patch's notes in a dialog; data: _mock/patchNotes.ts)
 * and "From the inkwell" (newest threads, from Example 4; mock data from skeleton-mockup/_observatory/community.ts). Styles in _styles/chronicle-np.css (scoped to .md-np).
 */
function Heading({ eyebrow, title, centered }: { eyebrow?: string; title: string; centered?: boolean }) {
  return (
    <div className={`section-heading${centered ? " is-centered" : ""}`}>
      <div>
        {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
    </div>
  )
}

// mock engagement of the threads: who replied last, when (fixed text: a live clock would differ between server render and browser) and view count.
// The reply count comes from the post itself. Thread creator / created date are intentionally not shown.
// TODO(dev): format of the "last reply" time (the strings below are fixed mock text; build them from the real timestamp):
//   - 3 hours ago or less -> relative: "N นาทีที่แล้ว" (under 1 hour, e.g. "6 นาทีที่แล้ว") or "N ชม. ที่แล้ว" (1 to 3 hours, e.g. "1 ชม. ที่แล้ว")
//   - more than 3 hours ago but still today -> "วันนี้ HH:mm น."
//   - yesterday          -> "เมื่อวานนี้ HH:mm น."
//   - anything older (2 days ago or more) -> the date only, e.g. "28 พ.ย. 2569", with NO clock time.
// Only the forms above may appear. Never show "2 วันก่อน", "3 วันก่อน" or any other "N days ago" text.
// view count: below 10,000 shown in full without a comma ("1829"); from 10,000 up abbreviated to whole thousands ("12K", "128K"; rounded down, no decimals)
function formatViews(n: number | undefined) {
  if (n === undefined) return ""
  return n < 10000 ? String(n) : `${Math.floor(n / 1000)}K`
}

const THREAD_ACTIVITY = [
  { replier: "Lucian", ago: "6 นาทีที่แล้ว", views: 12480 },
  { replier: "Mira Wong", ago: "1 ชม. ที่แล้ว", views: 642 },
  { replier: "Seraphine", ago: "วันนี้ 09:12 น.", views: 128450 },
  { replier: "Bronn", ago: "เมื่อวานนี้ 18:58 น.", views: 976 },
  { replier: "Alden", ago: "28 พ.ย. 2569", views: 1204 },
]

// the shared mock community has only four threads; a fifth (draft-only) keeps the list at five rows
const EXTRA_THREAD = { id: 9005, title: "รวมเทคนิคจัดตารางเรียนเวทมนตร์ไม่ให้ชนกัน", board: "ห้องสนทนาทั่วไป", replyCount: 11 }

// board names shown on the five rows (in order); the shared mock community keeps its own names
const BOARD_NAMES = ["หอสมุดกลาง", "ร้านตัวบรรจงและหยดหมึก", "ตลาดกลาง", "คู่มือการเล่น", "ห้องนั่งเล่นลิธา"]


/** The two patch papers (black "notice" and lilac "poster", both on the announcement parchment). Shared by the main card and the side-by-side comparison. */
function LilacPaper({ onSelect, onMore, nudge }: { onSelect: (p: PatchNote) => void; onMore: () => void; nudge?: boolean }) {
  return (
    <div className={`decree paper is-lilac${nudge ? " is-nudge" : ""}`}>
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Anton&family=Rye&family=Noto+Serif+Thai:wght@600;900&display=swap" />
      <header className="lp-head">
        <span className="lp-team">OFFICIAL NOTICE</span>
        <h2 className="lp-title">PATCH UPDATE</h2>
        <p className="lp-lead">ประกาศปรับปรุงระบบ</p>
        <p className="lp-lead lp-lead--small">THE LATEST PATCHES ARE NOW LIVE IN THE REALM</p>
      </header>
      <div className="lp-dots" aria-hidden="true" />
      <div className="patch-list">
        {PATCH_NOTES.map((p, i) => (
          <button type="button" className="patch-item" key={p.id} onClick={() => onSelect(p)} aria-label={`อ่านรายละเอียด Patch ${p.version}`}>
            <span className="lp-num" aria-hidden="true">
              {i + 1}
            </span>
            <span className="patch-main">
              <span className="patch-title">
                <b>PATCH {p.version}</b>
                {p.title}
              </span>
              <span className="patch-count">
                {p.kind} · {formatDate(p.issuedAt)} · {p.changes.length} รายการ
              </span>
            </span>
          </button>
        ))}
      </div>
      <footer className="lp-foot">
        {/* TODO(dev): opens the full patch log. In the draft this is the "patchlog" panel (open("patchlog")); on the live page link to the main Patch Update page. */}
        <button type="button" className="lp-reward" onClick={onMore}><span className="lp-more-text">☛ READ MORE ☚</span></button>
        <b>แตะแต่ละประกาศเพื่ออ่านรายละเอียด</b>
        <small>PRINTED BY OFFICIAL NOTICE · ALL NOTICES ARE FINAL</small>
      </footer>
    </div>
  )
}

function BlackPaper({ onSelect }: { onSelect: (p: PatchNote) => void }) {
  return (
    <div className="decree paper">
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Anton&family=Rye&family=Noto+Serif+Thai:wght@700;900&display=swap" />
      <header className="pn-head">
        <span className="pn-ministry">OFFICIAL NOTICE</span>
        <h2 className="pn-title">PATCH UPDATE</h2>
      </header>
      <div className="pn-band">
        <span>ประกาศปรับปรุงระบบ</span>
      </div>
      <p className="pn-lead">แพตช์ล่าสุดสำหรับชาวเมืองทุกคน</p>
      <div className="patch-list">
        {PATCH_NOTES.map((p, i) => (
          <button type="button" className="patch-item" key={p.id} onClick={() => onSelect(p)} aria-label={`อ่านรายละเอียด Patch ${p.version}`}>
            <span className="pn-num" aria-hidden="true">
              {i + 1}
            </span>
            <span className="patch-main">
              <span className="patch-title">
                <b>PATCH {p.version}</b>
                {p.title}
              </span>
              <span className="patch-count">
                {p.kind}
                {i === 0 ? " · ฉบับล่าสุด" : ""} · {formatDate(p.issuedAt)} · {p.changes.length} รายการ
              </span>
            </span>
          </button>
        ))}
      </div>
      <footer className="pn-foot">
        <span className="pn-hand" aria-hidden="true">☛</span>
        <b>แตะแต่ละประกาศเพื่ออ่านรายละเอียด</b>
        <small>PRINTED BY OFFICIAL NOTICE</small>
      </footer>
    </div>
  )
}

/** Preview only: the black and lilac patch papers side by side, for comparing the two designs (switch "เปรียบเทียบแพตช์ ดำ / ม่วง" in the preview panel). */
export function PatchCompare() {
  const { open } = useSkeleton()
  const go = () => open("patchlog")
  return (
    <div className="md-compare">
      <div className="md-np md-np-notice decree-wrap">
        <div className="md-np-shadow">
          <BlackPaper onSelect={go} />
        </div>
        <span className="md-compare-label">ดำ</span>
      </div>
      <div className="md-np md-np-notice decree-wrap">
        <div className="md-np-shadow">
          <LilacPaper onSelect={go} onMore={go} />
        </div>
        <span className="md-compare-label">ม่วง</span>
      </div>
      <div className="md-np md-np-notice decree-wrap">
        <div className="md-np-shadow">
          <LilacPaper onSelect={go} onMore={go} nudge />
        </div>
        <span className="md-compare-label">ม่วง (READ MORE แค่ขยับตัวหนังสือ)</span>
      </div>
    </div>
  )
}

export default function ChronicleNotices() {
  const posts = [...INITIAL_COMMUNITY.posts.map(({ id, title, board, replyCount }) => ({ id, title, board, replyCount })), EXTRA_THREAD]
  const [selected, setSelected] = useState<PatchNote | null>(null)
  const [noticeStyle] = useNoticeStyle() // preview choice between the three designs of the patch paper
  const { open } = useSkeleton()
  const [dividerStyle] = useDividerStyle() // preview choice of the divider between threads (dashed design)
  const [replierStyle] = useReplierStyle() // preview choice of the replier + time line
  const [statStyle] = useStatStyle() // preview choice of the reply / view count design
  const [activityStyle] = useActivityStyle() // preview choice between four designs of the latest-activity paper
  const cert = noticeStyle === "cert"
  const lilac = noticeStyle === "lilac"

  return (
    <div className="md-notices">
      <div className="md-np md-np-notice decree-wrap">
        <div className="md-np-shadow">
          {lilac ? (
          <LilacPaper onSelect={setSelected} onMore={() => open("patchlog")} />
          ) : cert ? (
            <div className="decree paper is-cert">
              <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Special+Elite&display=swap" />
              <i className="cert-band cert-band--top" aria-hidden="true" />
              <svg className="cert-watermark" viewBox="0 0 200 200" aria-hidden="true">
                <defs>
                  <path id="cert-circle" d="M100 100 m-82 0 a82 82 0 1 1 164 0 a82 82 0 1 1 -164 0" />
                </defs>
                <text fontSize="11" letterSpacing="3.2" fill="currentColor"><textPath href="#cert-circle">THE MINISTRY OF MAGIC · THE MINISTRY OF MAGIC · THE MINISTRY OF MAGIC ·</textPath></text>
                <text x="100" y="128" textAnchor="middle" fontSize="110" fontWeight="700" fill="currentColor" fontFamily="Marcellus, serif">M</text>
              </svg>
              <header className="cert-head">
                <span className="cert-crest" aria-hidden="true">M</span>
                <span className="cert-ministry">MINISTRY OF MAGIC</span>
                <h2 className="cert-title">PATCH UPDATE</h2>
              </header>
              <div className="cert-rule" aria-hidden="true" />
              <div className="cert-wave" aria-hidden="true" />
              <p className="cert-red">ประกาศปรับปรุงระบบ</p>
              <p className="cert-sub">สำนักงานขอประกาศแพตช์ล่าสุด {PATCH_NOTES.length} ฉบับ ดังต่อไปนี้</p>
              <div className="patch-list">
                {PATCH_NOTES.map((p) => (
                  <button type="button" className="patch-item" key={p.id} onClick={() => setSelected(p)} aria-label={`อ่านรายละเอียด Patch ${p.version}`}>
                    <span className="patch-main">
                      <span className="patch-title">
                        <b>PATCH {p.version}</b>
                        {p.title}
                      </span>
                      <span className="patch-count">
                        {p.kind} · {formatDate(p.issuedAt)} · {p.changes.length} รายการ
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="cert-stamp" aria-hidden="true">
                <span>LATEST · {PATCH_NOTES[0]?.version}</span>
                <small>M.o.M. Administrative Registration Dept.</small>
              </div>
              <p className="cert-foot">DOCUMENT CERTIFIED BY M.O.M. ADMINISTRATIVE SERVICES</p>
              <i className="cert-band cert-band--bottom" aria-hidden="true" />
            </div>
          ) : (
            <BlackPaper onSelect={setSelected} />
          )}
        </div>

        <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
          <DialogContent className={`dialog-paper article-dialog patch-dialog${cert ? " is-cert" : ""}${lilac ? " is-lilac" : ""}`}>
            {selected && (
              <>
                <DialogHeader>
                  <span className="dialog-eyebrow">THE LOOM · {selected.kind}</span>
                  <DialogTitle>PATCH {selected.version}</DialogTitle>
                  <DialogDescription>{formatDate(selected.issuedAt)}</DialogDescription>
                </DialogHeader>
                <div className="pn-band">
                  <span>{selected.title}</span>
                </div>
                <ol className="patch-changes">
                  {selected.changes.map((line, k) => (
                    <li key={line} data-n={k + 1}>
                      {line}
                    </li>
                  ))}
                </ol>
                <p className="patch-effective">THE LOOM RESERVES THE RIGHT TO AMEND THIS NOTICE AS NECESSARY<br />ประกาศ ณ วันที่ {formatDate(selected.issuedAt)} · สำนักงานเวทมนตร์ดิจิทัล</p>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <div className="md-np md-np-notice">
        <div className="md-np-shadow">
          {/* TODO(dev): the act-* / div-* / rp-* / st-* classes below only exist for the designer's preview panel (frame/FrameToggle.tsx). Once a design is chosen, keep just that one in the CSS (_styles/chronicle-np.css) and drop these hooks and their switches. */}
          <div className={`latest-posts paper act-${activityStyle} div-${dividerStyle} rp-${replierStyle} st-${statStyle}`}>
            <Heading title="ความเคลื่อนไหวล่าสุด" />
            {/* TODO(dev): list rules. Show the 5 most recently active threads (newest reply first). Each row: avatar of the LAST replier, thread title, last replier's username (English letters only, no "ตอบล่าสุด" label), time of that reply (see the time rules above THREAD_ACTIVITY), board name, reply count (quill icon) and view count (crystal-ball icon). Never show the thread creator or the creation date. */}
            <div className="post-list">
              {posts.slice(0, 5).map((post, i) => {
                const act = THREAD_ACTIVITY[i]
                return (
                  /* TODO(dev): point href at the real thread route when it exists (draft has none yet) */
                  <a className="post-row" key={post.id} href={`#thread-${post.id}`} aria-label={`เปิดกระทู้ ${post.title}`}>
                    <span className="tr-node">
                      {/* eslint-disable-next-line @next/next/no-img-element -- static public asset (mock avatar of the latest replier) */}
                      <span className="tr-photo">
                        <img src={`/assets/avatars/avatar-${i + 6}.jpg`} alt="" />
                      </span>
                    </span>
                    <span className="tr-body">
                      <h3>{post.title}</h3>
                      <span className="tr-last">
                        <b>{act?.replier}</b>
                        <i className="tr-sep" aria-hidden="true" />
                        <time className="tr-time">{act?.ago}</time>
                      </span>
                      <span className="tr-meta">
                        <span className="post-board">✦ {BOARD_NAMES[i] ?? post.board}</span>
                        {/* TODO(dev): reply count shows the full number; view count follows formatViews() above (1829, then 12K from 10,000 up, no thousands comma). Keep the numbers in this order (replies, then views) and keep the title tooltips for screen readers. */}
                        <span className="tr-stat" data-label="ตอบ" title={`${post.replyCount} ตอบกลับ`}>
                          <ImQuill size={18} />
                          <b>{post.replyCount}</b>
                        </span>
                        <span className="tr-stat" data-label="เข้าชม" title={`${act?.views} ครั้ง`}>
                          <TbCrystalBall size={18} />
                          <b>{formatViews(act?.views)}</b>
                        </span>
                      </span>
                    </span>
                  </a>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
