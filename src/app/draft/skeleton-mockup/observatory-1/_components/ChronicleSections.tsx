"use client";

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { LuArrowRight as ArrowRight, LuArrowUpRight as ArrowUpRight, LuCheck as Check, LuClock3 as Clock3, LuCompass as Compass, LuCrown as Crown, LuFlaskConical as FlaskConical, LuHouse as HomeIcon, LuMapPin as MapPin, LuMessageCircle as MessageCircle, LuMoon as Moon, LuPause as Pause, LuPin as Pin, LuPlay as Play, LuPlus as Plus, LuScrollText as ScrollText, LuShield as Shield, LuSkipForward as SkipForward, LuSparkles as Sparkles, LuUsersRound as UsersRound } from "react-icons/lu";
import type { Article, CommunityData, Moment, Notice, Post, Quest } from "../../_observatory/community";
import { DISPATCH_IMAGE, avatarFor, formatDate, noticeLabels, relativeTime } from "../../_observatory/chronicle";
import { AstrolabeSigil, EventDial, LunarProgress, PopulationDial } from "./CelestialInstruments";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  aside?: ReactNode;
  light?: boolean;
};

export function SectionHeading({ eyebrow, title, aside, light = true }: SectionHeadingProps) {
  return (
    <div className={`section-heading ${light ? "section-heading--light" : ""}`}>
      <div>
        <span className="section-eyebrow"><i aria-hidden="true" />{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {aside}
    </div>
  );
}

export function MomentsSection({ moments, onSelect }: { moments: Moment[]; onSelect: (index: number) => void }) {
  return (
    <section className="moments-observatory" aria-labelledby="moments-title">
      <svg className="moments-arc" viewBox="0 0 1000 180" preserveAspectRatio="none" aria-hidden="true">
        <path d="M8 142Q490-55 992 142" /><path d="M8 153Q490-44 992 153" />
      </svg>
      <div className="moments-intro">
        <span className="section-eyebrow">SCRYING ARRAY · 04 LENSES</span>
        <h2 id="moments-title">ช่วงเวลาเวทมนตร์</h2>
        <p>แตะลูกแก้วเพื่อมองเข้าไปในเรื่องราวประจำวัน</p>
      </div>
      <div className="moments-strip" role="list" aria-label="สถานะล่าสุดของตัวละคร">
        {moments.map((moment, index) => (
          <button
            type="button"
            role="listitem"
            className="moment-button"
            key={moment.id}
            onClick={() => onSelect(index)}
            aria-label={`อ่านสถานะของ ${moment.characterName}`}
          >
            <span className="orb-assembly">
              <span className="mirror-frame">
                <img src={avatarFor(moment.avatarKey)} alt="" />
                <span className="mirror-glint" aria-hidden="true" />
              </span>
              <span className="orb-coordinate" aria-hidden="true">0{index + 1}</span>
            </span>
            <span className="moment-name">{moment.characterName.split(" · ")[0]}</span>
            <span className="moment-time">{index === 0 ? "● เรื่องใหม่" : `${index * 2 + 1} ชม.ที่แล้ว`}</span>
          </button>
        ))}
        {moments.length === 0 && <p className="empty-ink">ลูกแก้วยังนิ่งสงบ ไม่มีเรื่องเล่าใหม่ในวันนี้</p>}
      </div>
      <span className="arc-caption" aria-hidden="true">CELESTIAL LATITUDE · 51° 28′ 40″ N</span>
    </section>
  );
}

export function NewspaperSection({ articles, onSelect }: { articles: Article[]; onSelect: (article: Article) => void }) {
  const [living, setLiving] = useState(true);
  const main = articles.find((article) => article.isMain) ?? articles[0];
  const substories = articles.filter((article) => article.id !== main?.id).slice(0, 3);

  if (!main) {
    return <section className="newspaper paper"><p className="empty-ink">ฉบับพิมพ์ใหม่กำลังรอหมึกแห้ง</p></section>;
  }

  return (
    <div className="newspaper-assembly">
      <span className="reading-stand-ring" aria-hidden="true" />
      <span className="stand-joint stand-joint--left" aria-hidden="true" />
      <span className="stand-joint stand-joint--right" aria-hidden="true" />
      <article className="newspaper paper" aria-labelledby="main-headline">
        <div className="newspaper-masthead">
          <span>ฉบับที่ ๑๒๘ · ราตรีที่ ๓ ธันวาคม</span>
          <span className="masthead-title">The Celestial Chronicle</span>
          <span>จดหมายเหตุแห่งหอดูดาว</span>
        </div>
        <div className="headline-block">
          <span className="news-category">{main.category} · ASTRAL DISPATCH</span>
          <button type="button" className="headline-link" onClick={() => onSelect(main)}>
            <h1 id="main-headline">{main.headline}</h1>
          </button>
          <p className="article-byline">เรื่องโดย {main.authorName} <span>✦</span> หอสังเกตการณ์ชั้นบน</p>
        </div>
        <div className="main-story-grid">
          <div className={`living-illustration ${living ? "is-living" : ""}`}>
            <button type="button" className="illustration-button" onClick={() => onSelect(main)} aria-label="เปิดอ่านข่าวพาดหัว">
              <img src={DISPATCH_IMAGE} alt="ภาพแกะสลักกวางเงินเหนือหอนาฬิกาและนครเอเธอร์มัวร์" />
              <svg className="etching-constellation" viewBox="0 0 600 340" fill="none" aria-hidden="true">
                <path d="M64 86 184 54 280 130 408 72 532 148" />
                <circle cx="64" cy="86" r="4" /><circle cx="184" cy="54" r="4" /><circle cx="280" cy="130" r="4" /><circle cx="408" cy="72" r="4" /><circle cx="532" cy="148" r="4" />
              </svg>
            </button>
            <span className="image-caption">แผนภาพหมึกมีชีวิต · บันทึกจากผู้พบเห็นบนหอนาฬิกา</span>
            <button type="button" className="living-toggle" onClick={() => setLiving((value) => !value)} aria-pressed={living}>
              {living ? <Pause size={14} /> : <Play size={14} />}
              {living ? "หยุดหมึก" : "ปลุกหมึก"}
            </button>
          </div>
          <div className="story-lede">
            <p>{main.excerpt}</p>
            <p className="dropcap">{main.body.split("\n")[0].slice(0, 220)}…</p>
            <button type="button" className="ink-link" onClick={() => onSelect(main)}>
              อ่านแฟ้มรายงานฉบับเต็ม <ArrowUpRight size={17} />
            </button>
          </div>
        </div>
        <div className="substories">
          {substories.map((article, index) => (
            <button type="button" className="substory" key={article.id} onClick={() => onSelect(article)}>
              <span>0{index + 2} · {article.category}</span>
              <h3>{article.headline}</h3>
              <p>{article.excerpt}</p>
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          ))}
        </div>
      </article>
      <div className="reading-stand-base" aria-hidden="true"><i /><span>OBSERVATORY READING ENGINE · No. 07</span><i /></div>
    </div>
  );
}

export function QuestSection({ data, onContribute }: { data: CommunityData; onContribute: (quest: Quest) => void }) {
  const [activityIndex, setActivityIndex] = useState(0);
  const [tickerPlaying, setTickerPlaying] = useState(true);
  const activities = data.activities;

  useEffect(() => {
    if (!tickerPlaying || activities.length < 2) return;
    const timer = window.setInterval(() => setActivityIndex((index) => (index + 1) % activities.length), 4600);
    return () => window.clearInterval(timer);
  }, [activities.length, tickerPlaying]);

  const activeActivity = activities[activityIndex % Math.max(activities.length, 1)];

  return (
    <aside className="quest-orbit" id="quests" aria-label="ภารกิจร่วมของชุมชน">
      <AstrolabeSigil className="quest-armillary" />
      <SectionHeading eyebrow="COMMUNITY MAIN QUEST" title="ภารกิจบนวงโคจร" />
      <p className="ledger-intro">ทุกเรื่องที่สมาชิกเพิ่มเข้ามา ทำให้ดวงจันทร์บนสายสัมพันธ์สว่างขึ้นอีกหนึ่งข้าง</p>
      <div className="quest-list">
        {data.quests.map((quest, index) => {
          const percent = Math.min(100, Math.round((quest.current / quest.target) * 100));
          return (
            <section className="quest-item" key={quest.id}>
              <span className="quest-number">QUEST ORBIT · 0{index + 1}</span>
              <h3>{quest.title}</h3>
              <p>{quest.description}</p>
              <div className="quest-count"><strong>{quest.current}</strong><span>/ {quest.target} {quest.unit}</span><em>{percent}%</em></div>
              <LunarProgress quest={quest} />
              <button type="button" className="ink-link ink-link--light" onClick={() => onContribute(quest)} disabled={quest.current >= quest.target}>
                {quest.current >= quest.target ? "วงโคจรสมบูรณ์แล้ว" : "เพิ่มบันทึกของคุณ"} <Plus size={16} />
              </button>
            </section>
          );
        })}
      </div>
      <div className="activity-ink">
        <div className="activity-title">
          <span><i className="live-ink-dot" /> LIVE STAR-LOG</span>
          <div>
            <button type="button" onClick={() => setTickerPlaying((value) => !value)} aria-label={tickerPlaying ? "หยุดบันทึกดาวอัตโนมัติ" : "เล่นบันทึกดาวอัตโนมัติ"}>{tickerPlaying ? <Pause size={14} /> : <Play size={14} />}</button>
            <button type="button" onClick={() => setActivityIndex((index) => (index + 1) % Math.max(activities.length, 1))} aria-label="บันทึกดาวถัดไป" disabled={activities.length < 2}><SkipForward size={14} /></button>
          </div>
        </div>
        {activeActivity ? (
          <div className="activity-row activity-row--ticker" key={activeActivity.id}>
            <span className="activity-star" aria-hidden="true">✦</span>
            <div><strong>{activeActivity.memberName}</strong><p>{activeActivity.contribution}</p><time>{relativeTime(activeActivity.createdAt)}</time></div>
          </div>
        ) : <p className="empty-ink">ยังไม่มีการเคลื่อนไหวบน Star-Log</p>}
        <span className="ticker-coordinate">LOG {String(activityIndex + 1).padStart(2, "0")} / {String(activities.length).padStart(2, "0")}</span>
      </div>
    </aside>
  );
}

const noticePositions = [
  { x: "2%", y: "16%", r: "-5deg" },
  { x: "31%", y: "1%", r: "3deg" },
  { x: "68%", y: "13%", r: "-2deg" },
  { x: "14%", y: "55%", r: "4deg" },
  { x: "47%", y: "48%", r: "-4deg" },
  { x: "73%", y: "57%", r: "5deg" },
];

export function BulletinSection({ notices, onPin, onSelect }: { notices: Notice[]; onPin: () => void; onSelect: (notice: Notice) => void }) {
  const [filter, setFilter] = useState<keyof typeof noticeLabels>("all");
  const filtered = useMemo(() => filter === "all" ? notices : notices.filter((notice) => notice.category === filter), [filter, notices]);

  return (
    <section className="bulletin-section" id="bulletin" aria-labelledby="bulletin-title">
      <SectionHeading
        eyebrow="TOWN SQUARE NOTICE PILLAR"
        title="วงแหวนประกาศสาธารณะ"
        aside={<button type="button" className="seal-button" onClick={onPin}><Pin size={17} /> แขวนประกาศของคุณ</button>}
      />
      <div className="bulletin-filter" role="group" aria-label="กรองประเภทประกาศ">
        {(Object.keys(noticeLabels) as Array<keyof typeof noticeLabels>).map((key) => (
          <button type="button" key={key} className={filter === key ? "active" : ""} onClick={() => setFilter(key)} aria-pressed={filter === key}>
            <span aria-hidden="true">✦</span>{noticeLabels[key]}
          </button>
        ))}
      </div>
      <div className="notice-orrery">
        <svg className="orrery-rings" viewBox="0 0 1200 620" fill="none" preserveAspectRatio="none" aria-hidden="true">
          <ellipse cx="600" cy="310" rx="570" ry="255" /><ellipse cx="600" cy="310" rx="430" ry="292" transform="rotate(-12 600 310)" />
          <ellipse cx="600" cy="310" rx="260" ry="292" transform="rotate(48 600 310)" />
          <circle cx="600" cy="310" r="122" /><path d="M30 310h1140M600 18v584" />
          <path d="m600 50 7 14-7 14-7-14 7-14ZM1120 310l-14 7-14-7 14-7 14 7ZM600 570l-7-14 7-14 7 14-7 14ZM80 310l14-7 14 7-14 7-14-7Z" />
        </svg>
        <button type="button" className="orrery-core" onClick={onPin}>
          <Plus size={24} /><strong>PIN TO THE ETHER</strong><span>เริ่มเรื่องใหม่บนวงแหวน</span>
        </button>
        {filtered.map((notice, index) => {
          const position = noticePositions[index % noticePositions.length];
          return (
            <button
              type="button"
              className={`pinned-note note-${notice.category}`}
              key={notice.id}
              onClick={() => onSelect(notice)}
              style={{ "--note-x": position.x, "--note-y": position.y, "--tilt": position.r } as CSSProperties}
            >
              <span className="note-chain" aria-hidden="true" />
              <span className="note-pin" aria-hidden="true" />
              <span className="note-category">{noticeLabels[notice.category]} · No. {String(notice.id).padStart(3, "0")}</span>
              <h3>{notice.title}</h3>
              <p>{notice.body}</p>
              <span className="note-author">— {notice.authorName}</span>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div className="orrery-empty">
            <Sparkles size={28} /><p>วงแหวนนี้ยังว่างอยู่ เป็นคนแรกที่แขวน{noticeLabels[filter]}</p>
            <button type="button" className="ink-link ink-link--light" onClick={onPin}>เขียนประกาศ <ArrowRight size={16} /></button>
          </div>
        )}
      </div>
      <div className="bulletin-legend" aria-hidden="true"><span>ROTATION: FREE</span><span>ACCESS: ALL MEMBERS</span><span>ARCHIVE: PERMANENT</span></div>
    </section>
  );
}

export function AlmanacSection({ data, onRsvp, onPost }: { data: CommunityData; onRsvp: (eventId: number) => void; onPost: (post: Post) => void }) {
  const [selectedEventId, setSelectedEventId] = useState<number | null>(data.events[0]?.id ?? null);
  const attending = new Set(data.myRsvps);
  const selectedEvent = data.events.find((event) => event.id === selectedEventId) ?? data.events[0];

  return (
    <section className="almanac-orbits" id="events" aria-label="ปฏิทิน กฤษฎีกา และกระทู้ล่าสุด">
      <svg className="almanac-connector" viewBox="0 0 1400 650" fill="none" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50 320C260 40 480 70 660 300S1070 570 1360 250" />
        <circle cx="50" cy="320" r="5" /><circle cx="660" cy="300" r="5" /><circle cx="1360" cy="250" r="5" />
      </svg>
      <div className="decree decree-node paper">
        <SectionHeading eyebrow="OBSERVATORY DECREE" title="บันทึกการจัดแนวดาว" light={false} />
        {data.patch ? (
          <>
            <div className="decree-version"><ScrollText size={22} /><span>{data.patch.version}</span></div>
            <h3>{data.patch.title}</h3>
            <div className="decree-body">
              {data.patch.body.split("\n").map((line) => <p key={line}>{line.replace(/^• /, "")}</p>)}
            </div>
            <footer>มีผลตั้งแต่ {formatDate(data.patch.issuedAt)} · ASTRAL ALIGNMENT NOTES</footer>
          </>
        ) : <p className="empty-ink">ยังไม่มีกฤษฎีกาฉบับใหม่</p>}
      </div>

      <div className="events-instrument">
        <SectionHeading eyebrow="ASTRONOMICAL CALENDAR" title="วงโคจรเทศกาล" />
        {selectedEvent ? (
          <>
            <EventDial events={data.events} selectedId={selectedEvent.id} onSelect={setSelectedEventId} />
            <article className="selected-event" aria-live="polite">
              <div className="event-phase-icon" aria-hidden="true"><Moon size={26} /></div>
              <span className="event-kicker">NEXT ALIGNMENT · {formatDate(selectedEvent.startsAt)}</span>
              <h3>{selectedEvent.title}</h3>
              <p>{selectedEvent.description}</p>
              <div className="event-meta"><span><MapPin size={14} />{selectedEvent.location}</span><span><Clock3 size={14} />{new Intl.DateTimeFormat("th-TH", { hour: "2-digit", minute: "2-digit" }).format(new Date(selectedEvent.startsAt))} น.</span></div>
              <div className="event-action">
                <span>{data.attendance.find((row) => row.eventId === selectedEvent.id)?.value ?? 0}/{selectedEvent.capacity} ที่นั่ง</span>
                <button type="button" className={`rsvp-button ${attending.has(selectedEvent.id) ? "is-joined" : ""}`} onClick={() => onRsvp(selectedEvent.id)} aria-pressed={attending.has(selectedEvent.id)}>
                  {attending.has(selectedEvent.id) ? <Check size={16} /> : <Plus size={16} />}{attending.has(selectedEvent.id) ? "เข้าร่วมแล้ว" : "ลงชื่อในดวงจันทร์"}
                </button>
              </div>
            </article>
          </>
        ) : <p className="empty-ink">ท้องฟ้ายังไม่มีกำหนดการเทศกาล</p>}
      </div>

      <div className="latest-posts-stream" id="latest-posts">
        <SectionHeading eyebrow="LATEST ROLEPLAY THREADS" title="กระแสเรื่องที่เพิ่งค้นพบ" />
        <svg className="post-constellation-path" viewBox="0 0 500 620" fill="none" preserveAspectRatio="none" aria-hidden="true"><path d="M18 20C160 100 15 180 160 250s-90 150 120 210 40 110 190 140" /></svg>
        <div className="post-list">
          {data.posts.slice(0, 5).map((post, index) => (
            <button type="button" className="post-row" key={post.id} onClick={() => onPost(post)}>
              <span className="post-node" aria-hidden="true">0{index + 1}</span>
              <span className="post-board">{post.board} · {relativeTime(post.createdAt)}</span>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
              <footer><span>โดย {post.authorName}</span><span><MessageCircle size={14} /> {post.replyCount}</span><ArrowUpRight size={17} /></footer>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const roleIcons = { compass: Compass, flask: FlaskConical, shield: Shield, home: HomeIcon };

export function CensusSection({ data, onAllPatrons }: { data: CommunityData; onAllPatrons: () => void }) {
  const accountMembers = data.recentAccounts.map((account) => ({
    id: `account-${account.id}`,
    name: account.name || "นักเดินทางใหม่",
    avatarKey: account.avatar || "mira",
    roleName: "ดาวที่เพิ่งค้นพบ",
  }));
  const arrivals = [...accountMembers, ...data.members].slice(0, 4);
  const stats = [
    { label: "สมาชิกทั้งหมด", value: data.stats.totalMembers, code: "SOULS" },
    { label: "มาเยือนวันนี้", value: data.stats.onlineToday, code: "DIURNAL" },
    { label: "ออนไลน์ตอนนี้", value: data.stats.onlineNow, code: "PRESENT" },
    { label: "ออนไลน์สูงสุด", value: data.stats.mostOnlineEver, code: "RECORD" },
  ];

  return (
    <section className="community-constellation" id="community" aria-label="ผู้สนับสนุนและทะเบียนประชากร">
      <div className="benefactors-constellation">
        <SectionHeading eyebrow="CONSTELLATION OF BENEFACTORS" title="กลุ่มดาวผู้ถือแสง" />
        <p className="benefactor-intro">ห้าดวงที่ส่องนิรันดร์ สลักด้วยทองคำเปลวเพื่อขอบคุณผู้ทำให้หอดูดาวยังเปิดรับทุกเรื่องเล่า</p>
        <div className="benefactor-map">
          <svg viewBox="0 0 660 390" fill="none" preserveAspectRatio="none" aria-hidden="true">
            <path className="benefactor-line" d="M72 220 202 82 346 184 492 64 590 262 346 184 220 330 72 220" />
            <path className="benefactor-orbit" d="M30 260C190 20 470 30 630 260" />
          </svg>
          <ol className="patron-top-five">
            {data.patrons.slice(0, 5).map((patron, index) => (
              <li key={patron.id} className={`patron-position patron-position--${index + 1}`}>
                <button type="button" className="patron-star" onClick={onAllPatrons} aria-label={`เปิดทะเบียนของ ${patron.displayName}`}>
                  <span className="patron-glyph" aria-hidden="true">✦</span>
                  <span className="patron-rank">0{index + 1} · {patron.tier}</span>
                  <strong>{patron.displayName}</strong>
                  <small>GOLD LEAF · {patron.months} รอบเดือน</small>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <button type="button" className="celestial-key" onClick={onAllPatrons}><Crown size={18} /><span><strong>CELESTIAL KEY</strong><small>ไขทะเบียนผู้สนับสนุนทั้งหมด</small></span><ArrowUpRight size={19} /></button>
      </div>

      <div className="census-instrument">
        <SectionHeading eyebrow="UNIFIED ASTROLABE CENSUS" title="ทะเบียนดวงดาวของชาวเมือง" />
        <PopulationDial stats={stats} />
        <div className="arrivals-block">
          <h3><UsersRound size={18} /> NEW ARRIVALS · ดาวที่เพิ่งปรากฏ</h3>
          <div className="arrival-list">
            {arrivals.map((member, index) => (
              <div className="arrival" key={member.id}>
                <span className="arrival-star"><img src={member.avatarKey.startsWith("http") ? member.avatarKey : avatarFor(member.avatarKey)} alt={`ภาพของ ${member.name}`} /><i aria-hidden="true">0{index + 1}</i></span>
                <span><strong>{member.name}</strong><small>{member.roleName}</small></span>
              </div>
            ))}
          </div>
        </div>
        <div className="roles-block">
          <h3><Shield size={18} /> ZODIAC & ALCHEMICAL CRESTS</h3>
          <div className="role-list">
            {data.roles.map((role) => {
              const Icon = roleIcons[role.crest as keyof typeof roleIcons] ?? Compass;
              return <div className="role-crest" key={role.id} style={{ "--role-color": role.color } as CSSProperties}><span className="crest-symbol"><Icon size={17} /></span><span>{role.name}</span><strong>{role.memberCount}</strong></div>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ChronicleFooter({ onGuidelines }: { onGuidelines: () => void }) {
  return (
    <footer className="site-footer">
      <div className="footer-brand"><AstrolabeSigil /><span><strong>AETHERMOOR</strong><small>CELESTIAL OBSERVATORY · EST. 2026</small></span></div>
      <p>ชุมชนโรลเพลย์สำหรับนักเล่าเรื่องผู้เชื่อว่าทุกตัวละครคือดาวดวงใหม่ และทุกการพบกันคือกลุ่มดาวที่ยังไม่เคยมีชื่อ</p>
      <nav aria-label="ลิงก์ท้ายหน้า">
        <a href="#chronicle">หน้าแผนที่</a><a href="#bulletin">วงแหวนประกาศ</a><button type="button" onClick={onGuidelines}>กฎแห่งการเล่าเรื่อง</button>
      </nav>
      <span className="footer-note">© 2026 Aethermoor Community · แผนที่ฉบับนี้จะไม่สมบูรณ์จนกว่าคุณจะเพิ่มดาวของตัวเอง</span>
    </footer>
  );
}
