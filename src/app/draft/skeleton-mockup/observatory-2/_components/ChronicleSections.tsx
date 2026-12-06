"use client";

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { LuArrowRight as ArrowRight, LuArrowUpRight as ArrowUpRight, LuCheck as Check, LuClock3 as Clock3, LuCompass as Compass, LuCrown as Crown, LuFlaskConical as FlaskConical, LuHouse as HomeIcon, LuMapPin as MapPin, LuMessageCircle as MessageCircle, LuPause as Pause, LuPin as Pin, LuPlay as Play, LuPlus as Plus, LuScrollText as ScrollText, LuShield as Shield, LuUsersRound as UsersRound } from "react-icons/lu";
import type { Article, CommunityData, Moment, Notice, Post, Quest } from "../../_observatory/community";
import { DISPATCH_IMAGE, avatarFor, formatDate, noticeLabels, relativeTime } from "../../_observatory/chronicle";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  aside?: ReactNode;
  light?: boolean;
};

export function SectionHeading({ eyebrow, title, aside, light = false }: SectionHeadingProps) {
  return (
    <div className={`section-heading ${light ? "section-heading--light" : ""}`}>
      <div>
        <span className="section-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {aside}
    </div>
  );
}

export function MomentsSection({ moments, onSelect }: { moments: Moment[]; onSelect: (index: number) => void }) {
  return (
    <section className="moments-wrap" aria-labelledby="moments-title">
      <div className="moments-intro">
        <span className="section-eyebrow">ENCHANTED MIRRORS</span>
        <h2 id="moments-title">ภาพสะท้อนประจำวัน</h2>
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
            <span className="mirror-frame">
              <img src={avatarFor(moment.avatarKey)} alt="" />
              <span className="mirror-glint" aria-hidden="true" />
            </span>
            <span className="moment-name">{moment.characterName.split(" · ")[0]}</span>
            <span className="moment-time">{index === 0 ? "มีเรื่องใหม่" : `${index * 2 + 1} ชม.`}</span>
          </button>
        ))}
        {moments.length === 0 && <p className="empty-ink">กระจกยังนิ่งสงบ ไม่มีเรื่องเล่าใหม่ในวันนี้</p>}
      </div>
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
    <article className="newspaper paper" aria-labelledby="main-headline">
      <div className="newspaper-masthead">
        <span>ฉบับที่ ๑๒๘ · พฤหัสบดี ๓ ธันวาคม</span>
        <span className="masthead-title">The Aethermoor Chronicle</span>
        <span>ราคา ๒ เหรียญทองแดง</span>
      </div>
      <div className="headline-block">
        <span className="news-category">{main.category} · รายงานพิเศษ</span>
        <button type="button" className="headline-link" onClick={() => onSelect(main)}>
          <h1 id="main-headline">{main.headline}</h1>
        </button>
        <p className="article-byline">เรื่องโดย {main.authorName}</p>
      </div>
      <div className="main-story-grid">
        <div className={`living-illustration ${living ? "is-living" : ""}`}>
          <button type="button" className="illustration-button" onClick={() => onSelect(main)} aria-label="เปิดอ่านข่าวพาดหัว">
            <img src={DISPATCH_IMAGE} alt="กวางเงินเหนือหลังคานครเอเธอร์มัวร์และฝูงนกเค้าใต้พระจันทร์" />
          </button>
          <span className="image-caption">ภาพจำลองจากคำบอกเล่าของผู้พบเห็นบนหอนาฬิกา</span>
          <button
            type="button"
            className="living-toggle"
            onClick={() => setLiving((value) => !value)}
            aria-pressed={living}
          >
            {living ? <Pause size={14} /> : <Play size={14} />}
            {living ? "หยุดภาพมีชีวิต" : "ปลุกภาพมีชีวิต"}
          </button>
        </div>
        <div className="story-lede">
          <p>{main.excerpt}</p>
          <p className="dropcap">{main.body.split("\n")[0].slice(0, 230)}…</p>
          <button type="button" className="ink-link" onClick={() => onSelect(main)}>
            อ่านรายงานฉบับเต็ม <ArrowUpRight size={17} />
          </button>
        </div>
      </div>
      <div className="substories">
        {substories.map((article) => (
          <button type="button" className="substory" key={article.id} onClick={() => onSelect(article)}>
            <span>{article.category}</span>
            <h3>{article.headline}</h3>
            <p>{article.excerpt}</p>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
    </article>
  );
}

export function QuestSection({ data, onContribute }: { data: CommunityData; onContribute: (quest: Quest) => void }) {
  return (
    <aside className="quest-ledger paper" id="quests" aria-label="ภารกิจร่วมของชุมชน">
      <SectionHeading eyebrow="THE COMMON CAUSE" title="แผนการร่วมของชาวเมือง" />
      <p className="ledger-intro">ทุกบรรทัดที่คุณเขียน เปลี่ยนเส้นทางของเรื่องเล่าที่ทุกคนมีส่วน</p>
      <div className="quest-list">
        {data.quests.map((quest, index) => {
          const percent = Math.min(100, Math.round((quest.current / quest.target) * 100));
          return (
            <section className="quest-item" key={quest.id}>
              <span className="quest-number">ภารกิจที่ {index + 1}</span>
              <h3>{quest.title}</h3>
              <p>{quest.description}</p>
              <div className="quest-count"><strong>{quest.current}</strong><span>/ {quest.target} {quest.unit}</span><em>{percent}%</em></div>
              <div
                className="ink-progress"
                role="progressbar"
                aria-label={`ความคืบหน้า ${quest.title}`}
                aria-valuemin={0}
                aria-valuemax={quest.target}
                aria-valuenow={quest.current}
              >
                <span style={{ width: `${percent}%` }}><i /></span>
              </div>
              <button type="button" className="ink-link" onClick={() => onContribute(quest)} disabled={quest.current >= quest.target}>
                {quest.current >= quest.target ? "ภารกิจสำเร็จแล้ว" : "เพิ่มเรื่องเล่าของคุณ"} <Plus size={16} />
              </button>
            </section>
          );
        })}
      </div>
      <div className="activity-ink">
        <div className="activity-title"><span className="live-ink-dot" /> ความเคลื่อนไหวสด</div>
        {data.activities.slice(0, 4).map((activity) => (
          <div className="activity-row" key={activity.id}>
            <strong>{activity.memberName}</strong>
            <p>{activity.contribution}</p>
            <time>{relativeTime(activity.createdAt)}</time>
          </div>
        ))}
      </div>
    </aside>
  );
}

export function BulletinSection({ notices, onPin, onSelect }: { notices: Notice[]; onPin: () => void; onSelect: (notice: Notice) => void }) {
  const [filter, setFilter] = useState<keyof typeof noticeLabels>("all");
  const filtered = useMemo(() => filter === "all" ? notices : notices.filter((notice) => notice.category === filter), [filter, notices]);

  return (
    <section className="bulletin-section" id="bulletin" aria-labelledby="bulletin-title">
      <SectionHeading
        eyebrow="THE PUBLIC CORKBOARD"
        title="กระดานประกาศหน้าร้านชา"
        aside={<button type="button" className="seal-button" onClick={onPin}><Pin size={17} /> ปักประกาศของคุณ</button>}
      />
      <div className="bulletin-filter" role="group" aria-label="กรองประเภทประกาศ">
        {(Object.keys(noticeLabels) as Array<keyof typeof noticeLabels>).map((key) => (
          <button type="button" key={key} className={filter === key ? "active" : ""} onClick={() => setFilter(key)} aria-pressed={filter === key}>
            {noticeLabels[key]}
          </button>
        ))}
      </div>
      <div className="corkboard">
        <span className="corkboard-nail nail-one" aria-hidden="true" />
        <span className="corkboard-nail nail-two" aria-hidden="true" />
        {filtered.map((notice) => (
          <button type="button" className={`pinned-note note-${notice.category}`} key={notice.id} onClick={() => onSelect(notice)}>
            <span className="note-pin" aria-hidden="true" />
            <span className="note-category">{noticeLabels[notice.category]}</span>
            <h3>{notice.title}</h3>
            <p>{notice.body}</p>
            <span className="note-author">— {notice.authorName}</span>
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="corkboard-empty">
            <Pin size={28} />
            <p>พื้นที่นี้ยังว่างอยู่ เป็นคนแรกที่ปัก{noticeLabels[filter]}</p>
            <button type="button" className="ink-link ink-link--light" onClick={onPin}>เขียนประกาศ <ArrowRight size={16} /></button>
          </div>
        )}
      </div>
    </section>
  );
}

export function AlmanacSection({ data, onRsvp, onPost }: { data: CommunityData; onRsvp: (eventId: number) => void; onPost: (post: Post) => void }) {
  const attending = new Set(data.myRsvps);
  return (
    <section className="almanac-grid" id="events">
      <div className="decree paper">
        <SectionHeading eyebrow="MINISTRY DECREE" title="ประกาศปรับปรุงระบบ" />
        {data.patch ? (
          <>
            <div className="decree-version"><ScrollText size={22} /><span>{data.patch.version}</span></div>
            <h3>{data.patch.title}</h3>
            <div className="decree-body">
              {data.patch.body.split("\n").map((line) => <p key={line}>{line.replace(/^• /, "")}</p>)}
            </div>
            <footer>มีผลตั้งแต่ {formatDate(data.patch.issuedAt)} · สำนักงานเวทมนตร์ดิจิทัล</footer>
          </>
        ) : <p className="empty-ink">ยังไม่มีพระราชกฤษฎีกาฉบับใหม่</p>}
      </div>

      <div className="events-ledger">
        <SectionHeading eyebrow="THE CITY ALMANAC" title="ปฏิทินเทศกาล" light />
        <div className="event-list">
          {data.events.map((event) => {
            const count = data.attendance.find((row) => row.eventId === event.id)?.value ?? 0;
            const joined = attending.has(event.id);
            return (
              <article className="event-entry" key={event.id}>
                <time className="event-date" dateTime={new Date(event.startsAt).toISOString()}>
                  <strong>{new Intl.DateTimeFormat("th-TH", { day: "2-digit" }).format(new Date(event.startsAt))}</strong>
                  <span>{new Intl.DateTimeFormat("th-TH", { month: "short" }).format(new Date(event.startsAt))}</span>
                </time>
                <div className="event-copy">
                  <h3>{event.title}</h3>
                  <p><MapPin size={14} /> {event.location} · <Clock3 size={14} /> {new Intl.DateTimeFormat("th-TH", { hour: "2-digit", minute: "2-digit" }).format(new Date(event.startsAt))} น.</p>
                  <span>{count}/{event.capacity} ที่นั่ง</span>
                </div>
                <button type="button" className={`rsvp-button ${joined ? "is-joined" : ""}`} onClick={() => onRsvp(event.id)} aria-pressed={joined}>
                  {joined ? <Check size={16} /> : <Plus size={16} />}{joined ? "เข้าร่วมแล้ว" : "ลงชื่อ"}
                </button>
              </article>
            );
          })}
        </div>
      </div>

      <div className="latest-posts paper" id="latest-posts">
        <SectionHeading eyebrow="FROM THE INKWELL" title="กระทู้ที่หมึกยังไม่แห้ง" />
        <div className="post-list">
          {data.posts.slice(0, 5).map((post) => (
            <button type="button" className="post-row" key={post.id} onClick={() => onPost(post)}>
              <span className="post-board">{post.board}</span>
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
    roleName: "สมาชิกใหม่",
  }));
  const arrivals = [...accountMembers, ...data.members].slice(0, 4);
  const stats = [
    { label: "สมาชิกทั้งหมด", value: data.stats.totalMembers },
    { label: "มาเยือนวันนี้", value: data.stats.onlineToday },
    { label: "ออนไลน์ตอนนี้", value: data.stats.onlineNow },
    { label: "ออนไลน์สูงสุด", value: data.stats.mostOnlineEver },
  ];

  return (
    <section className="census-section" id="community">
      <div className="census-book paper">
        <SectionHeading eyebrow="THE CITY CENSUS" title="ทะเบียนชาวเอเธอร์มัวร์" />
        <div className="arrivals-block">
          <h3><UsersRound size={18} /> ผู้มาใหม่</h3>
          <div className="arrival-list">
            {arrivals.map((member) => (
              <div className="arrival" key={member.id}>
                <img src={member.avatarKey.startsWith("http") ? member.avatarKey : avatarFor(member.avatarKey)} alt={`ภาพของ ${member.name}`} />
                <span><strong>{member.name}</strong><small>{member.roleName}</small></span>
              </div>
            ))}
          </div>
        </div>
        <div className="roles-block">
          <h3><Shield size={18} /> ตำแหน่งและสังกัด</h3>
          <div className="role-list">
            {data.roles.map((role) => {
              const Icon = roleIcons[role.crest as keyof typeof roleIcons] ?? Compass;
              return <div className="role-crest" key={role.id} style={{ "--role-color": role.color } as CSSProperties}><Icon size={16} /><span>{role.name}</span><strong>{role.memberCount}</strong></div>;
            })}
          </div>
        </div>
        <div className="population-stats">
          {stats.map((stat) => <div key={stat.label}><strong>{stat.value.toLocaleString("th-TH")}</strong><span>{stat.label}</span></div>)}
        </div>
      </div>

      <div className="patrons-plaque">
        <Crown size={30} aria-hidden="true" />
        <span className="section-eyebrow">THE KEEPERS&apos; HONOUR ROLL</span>
        <h2>ผู้ถือตะเกียงให้เรื่องเล่า</h2>
        <p>ด้วยความขอบคุณต่อผู้สนับสนุนให้หอสมุด ร้านชา และทุกเส้นทางในนครยังเปิดต้อนรับ</p>
        <ol className="patron-top-five">
          {data.patrons.slice(0, 5).map((patron, index) => (
            <li key={patron.id}><span>{String(index + 1).padStart(2, "0")}</span><div><strong>{patron.displayName}</strong><small>{patron.tier}</small></div><em>{patron.months} เดือน</em></li>
          ))}
        </ol>
        <button type="button" className="plaque-link" onClick={onAllPatrons}>เปิดทะเบียนผู้สนับสนุนทั้งหมด <ArrowUpRight size={17} /></button>
      </div>
    </section>
  );
}

export function ChronicleFooter({ onGuidelines }: { onGuidelines: () => void }) {
  return (
    <footer className="site-footer">
      <div className="footer-brand"><Compass size={28} /><span><strong>AETHERMOOR</strong><small>เรื่องเล่าที่ไม่เคยหลับใหล</small></span></div>
      <p>พื้นที่โรลเพลย์ร่วมกัน สำหรับนักเขียนผู้เชื่อว่าโลกหนึ่งใบเริ่มต้นได้จากหมึกเพียงหยด</p>
      <nav aria-label="ลิงก์ท้ายหน้า">
        <a href="#chronicle">หน้าแรก</a>
        <a href="#bulletin">กระดานประกาศ</a>
        <button type="button" onClick={onGuidelines}>กฎและการอยู่ร่วมกัน</button>
      </nav>
      <span className="footer-note">© 2026 Aethermoor Community · จัดพิมพ์ด้วยหมึกและความอยากรู้</span>
    </footer>
  );
}
