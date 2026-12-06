"use client";

import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { LuArrowRight as ArrowRight, LuArrowUp as ArrowUp, LuBell as Bell, LuBookOpen as BookOpen, LuClock3 as Clock3, LuFeather as Feather, LuLeaf as Leaf, LuLogOut as LogOut, LuMapPin as MapPin, LuMenu as Menu, LuMessageCircle as MessageCircle, LuPlus as Plus, LuUserRound as UserRound, LuX as X } from "react-icons/lu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../_observatory/dialog";
import { useMockAuth } from "../../_observatory/mockAuth";
import { useMockMutation } from "../../_observatory/useMockMutation";
import { useMockConservatory, type HomeData } from "../../_observatory5/community";
import almanac from "../../_observatory5/assets/almanac-conservatory.webp";
import {
  BotanicalVine,
  LogoMark,
  PressedLeaf,
  RoseTracery,
  SectionTitle,
  SpecimenAvatar,
} from "./Botanical";
import "../_styles/observatory.css";

const ALMANAC_IMAGE = almanac.src;

const categoryLabels = {
  roleplay: "โรลเพลย์",
  shop: "ร้านค้า",
  recruit: "รับสมัคร",
};

const roleGroups = [
  { name: "อาร์คเมจ", emblem: "A", tone: "garnet", detail: "ผู้กำกับเส้นเรื่อง" },
  { name: "นักพฤกษา", emblem: "H", tone: "sage", detail: "ผู้ดูแลเนื้อหา" },
  { name: "นักเล่นแร่", emblem: "V", tone: "sapphire", detail: "สมาชิกระดับเจนจัด" },
  { name: "เฟย์เร่ร่อน", emblem: "F", tone: "plum", detail: "นักเขียนอิสระ" },
  { name: "หน่ออ่อน", emblem: "N", tone: "amber", detail: "สมาชิกใหม่" },
];

function timeAgo(value: Date | string) {
  const hours = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 3_600_000));
  if (hours < 1) return "เมื่อครู่";
  if (hours < 24) return `${hours} ชม. ก่อน`;
  return `${Math.floor(hours / 24)} วันก่อน`;
}

function eventDay(value: Date | string) {
  return new Intl.DateTimeFormat("th-TH", { day: "numeric", timeZone: "UTC" }).format(new Date(value));
}

function eventMonth(value: Date | string) {
  return new Intl.DateTimeFormat("th-TH", { month: "short", timeZone: "UTC" }).format(new Date(value));
}

export default function Home() {
  const conservatory = useMockConservatory();
  const homeQuery = { data: conservatory.data as HomeData | undefined, isLoading: false, error: null as Error | null, refetch: () => {} };
  const { data, isLoading, error, refetch } = homeQuery;
  const { user, isAuthenticated, logout, login } = useMockAuth();
  const utils = { community: { home: { invalidate: async () => {} } } };

  const [mobileMenu, setMobileMenu] = useState(false);
  const [warningOpen, setWarningOpen] = useState(false);
  const [almanacOpen, setAlmanacOpen] = useState(false);
  const [selectedMoment, setSelectedMoment] = useState<NonNullable<typeof data>["moments"][number] | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<NonNullable<typeof data>["events"][number] | null>(null);
  const [selectedPost, setSelectedPost] = useState<NonNullable<typeof data>["posts"][number] | null>(null);
  const [selectedNote, setSelectedNote] = useState<NonNullable<typeof data>["notes"][number] | null>(null);
  const [patronsOpen, setPatronsOpen] = useState(false);
  const [patchOpen, setPatchOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [loginPrompt, setLoginPrompt] = useState(false);
  const [toast, setToast] = useState("");
  const [noteForm, setNoteForm] = useState({ title: "", body: "", category: "roleplay" as "roleplay" | "shop" | "recruit" });
  const [formError, setFormError] = useState("");

  const patronsQuery = { isLoading: false, error: null as Error | null, data: conservatory.patrons, refetch: () => {} };
  const contribute = useMockMutation((input: { questId: number; amount: number }) => conservatory.contribute(input, user?.name ?? undefined), {
    onSuccess: async (result) => {
      await utils.community.home.invalidate();
      setToast(result.acceptedAmount > 0 ? `ดอกไม้เติบโตขึ้นอีก ${result.acceptedAmount} หน่วย ขอบคุณสำหรับการร่วมผจญภัย` : "เควสต์นี้บานเต็มที่แล้ว ขอบคุณที่ร่วมเดินทาง");
    },
    onError: (mutationError) => setToast(mutationError.message),
  });
  const createNote = useMockMutation((input: { title: string; body: string; category: "roleplay" | "shop" | "recruit" }) => conservatory.createNote(input, user?.name ?? undefined), {
    onSuccess: async () => {
      await utils.community.home.invalidate();
      setNoteOpen(false);
      setNoteForm({ title: "", body: "", category: "roleplay" });
      setFormError("");
      setToast("แขวนป้ายประกาศบนไม้เลื้อยเรียบร้อยแล้ว");
    },
    onError: (mutationError) => setFormError(mutationError.message),
  });

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 4200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const requireLogin = (action: () => void) => {
    if (isAuthenticated) action();
    else setLoginPrompt(true);
  };

  const submitNote = (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (noteForm.title.trim().length < 3 || noteForm.body.trim().length < 10) {
      setFormError("กรุณาเขียนชื่ออย่างน้อย 3 ตัวอักษร และรายละเอียดอย่างน้อย 10 ตัวอักษร");
      return;
    }
    createNote.mutate(noteForm);
  };

  if (isLoading) {
    return (
      <main className="loading-conservatory" aria-busy="true">
        <LogoMark />
        <p className="loading-kicker">THE VERDANT VEIL</p>
        <h1>กำลังเปิดบานกระจก…</h1>
        <div className="loading-vine"><span /><span /><span /></div>
        <p>รอสักครู่ เหล่านักพฤกษากำลังจัดวางสมุดบันทึก</p>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="loading-conservatory">
        <LogoMark />
        <p className="loading-kicker">บานกระจกบานนี้ยังเปิดไม่ได้</p>
        <h1>เถาวัลย์ขาดตอนชั่วคราว</h1>
        <p>เราเชื่อมต่อกับสมุดทะเบียนชุมชนไม่ได้ กรุณาลองเปิดอีกครั้ง</p>
        <button className="brass-button" onClick={() => void refetch()}>ลองอีกครั้ง <ArrowRight size={16} /></button>
      </main>
    );
  }

  return (
    <div className="conservatory" id="top">
      <a className="skip-link" href="#main-content">ข้ามไปยังเนื้อหาหลัก</a>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="The Verdant Veil หน้าแรก">
          <LogoMark />
          <span><strong>The Verdant Veil</strong><small>เรือนกระจกแห่งแดนมนตรา</small></span>
        </a>
        <nav className={mobileMenu ? "main-nav is-open" : "main-nav"} aria-label="เมนูหลัก">
          <a href="#almanac" onClick={() => setMobileMenu(false)}>จดหมายเหตุ</a>
          <a href="#quests" onClick={() => setMobileMenu(false)}>เควสต์รวม</a>
          <a href="#trellis" onClick={() => setMobileMenu(false)}>ผนังประกาศ</a>
          <a href="#calendar" onClick={() => setMobileMenu(false)}>ปฏิทิน</a>
          <a href="#members" onClick={() => setMobileMenu(false)}>สมาชิก</a>
        </nav>
        <div className="header-actions">
          {isAuthenticated ? (
            <button className="member-entry" onClick={logout} title="ออกจากระบบ">
              <UserRound size={17} /><span>{user?.name ?? "สมาชิก"}</span><LogOut size={15} />
            </button>
          ) : (
            <button type="button" className="member-entry" onClick={login}><UserRound size={17} /><span>เข้าสู่เรือนกระจก</span></button>
          )}
          <button className="menu-toggle" aria-label={mobileMenu ? "ปิดเมนู" : "เปิดเมนู"} aria-expanded={mobileMenu} onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main id="main-content">
        <section className="emergency-arch stained-glass" aria-labelledby="warning-title">
          <div className="warning-bell"><Bell size={25} strokeWidth={1.35} /><span className="bell-ring" /></div>
          <div className="warning-copy">
            <span className="warning-label">ประกาศหอระฆัง • เร่งด่วน</span>
            <h1 id="warning-title">ปริซึมเหนือหอระฆังร้าว — งดเข้าแกลเลอรีเหนือจนกว่าเสียงระฆังจะเงียบ</h1>
          </div>
          <button className="warning-link" onClick={() => setWarningOpen(true)}>อ่านคำเตือน <ArrowRight size={16} /></button>
          <span className="glass-refraction" aria-hidden="true" />
        </section>

        <section className="moment-gallery" aria-labelledby="moments-title">
          <div className="gallery-caption">
            <span>MAGICAL MOMENTS</span>
            <h2 id="moments-title">แวบหนึ่งจากชีวิตประจำวัน</h2>
          </div>
          <div className="medallion-row">
            {data.moments.map((moment, index) => (
              <button className={`moment-medallion glass-${moment.palette}`} key={moment.id} onClick={() => setSelectedMoment(moment)} aria-label={`อ่านสถานะของ ${moment.characterName}`}>
                <span className="medallion-glass"><SpecimenAvatar name={moment.characterName} index={index} size="large" /></span>
                <span className="medallion-name">{moment.characterName}</span>
                <small>{timeAgo(moment.createdAt)}</small>
              </button>
            ))}
          </div>
        </section>

        <BotanicalVine className="vine-divider vine-one" />

        <div className="architectural-grid">
          <section className="almanac-section" id="almanac" aria-labelledby="almanac-heading">
            <div className="almanac-masthead">
              <span>ฉบับที่ 148 • ฤดูใบไม้ร่วงแห่งแสงทอง</span>
              <span>จัดพิมพ์รายสัปดาห์</span>
            </div>
            <div className="almanac-title-row">
              <h2 id="almanac-heading">The Conservatory<br /><em>Almanac</em></h2>
              <div className="almanac-seal"><Leaf size={24} /><span>จดหมายเหตุ<br />พฤกษา & เวท</span></div>
            </div>
            <div className="newspaper-layout">
              <article className="lead-story">
                <div className="botanical-illustration">
                  <img src={ALMANAC_IMAGE} alt="เรือนกระจกโบราณ หอระฆังในม่านหมอก และพรรณไม้เวทมนตร์ วาดด้วยสีน้ำผสมภาพแกะสลัก" />
                  <span className="illustration-caption">ภาพแกะสลักประจำฉบับ: ซุ้มตะวันออกก่อนเกิดเหตุ</span>
                </div>
                <span className="story-category">ข่าวพาดหัว • เรือนกระจกชั้นใน</span>
                <h3>มูนวอร์ทออกดอก<br />ก่อนฤดูกาล ใต้แสงปริซึม</h3>
                <p>ดอกสีเงินที่ควรรอพระจันทร์เต็มดวงกลับบานพร้อมกันในคืนเดียว นักพฤกษาเชื่อว่าคลื่นแสงจากหอระฆังอาจกำลังเขียนฤดูใหม่ให้เรือนกระจก</p>
                <button className="text-link" onClick={() => setAlmanacOpen(true)}>อ่านเรื่องเต็ม <ArrowRight size={15} /></button>
              </article>
              <aside className="sub-stories" aria-label="ข่าวย่อย">
                <article>
                  <span className="story-number">I.</span>
                  <h3>พบเฟิร์นเงินเขียนชื่อเจ้าของเอง</h3>
                  <p>ตัวอย่างใหม่ในตู้ C-09 เปลี่ยนอักษรทุกครั้งที่มีใครเดินผ่าน</p>
                </article>
                <article>
                  <span className="story-number">II.</span>
                  <h3>ตลาดเมล็ดพันธุ์กลับมาอีกครั้ง</h3>
                  <p>คืนนี้พบร้านขวดแก้ว สมุนไพร และนักทำนายใต้ซุ้มกลาง</p>
                </article>
                <article className="weather-etching">
                  <RoseTracery />
                  <div><span>พยากรณ์อากาศเวท</span><strong>หมอกเงิน • 18°</strong><small>เหมาะแก่การเก็บเกสรจันทร์</small></div>
                </article>
              </aside>
            </div>
            <PressedLeaf className="almanac-leaf" />
          </section>

          <section className="quest-cabinet" id="quests" aria-labelledby="quest-heading">
            <div className="cabinet-crown"><span>COMMUNITY QUESTS</span><FloralRule /></div>
            <SectionTitle eyebrow="ตู้ตัวอย่างแห่งการผจญภัย" title="เควสต์ที่เราบ่มเพาะร่วมกัน" aside="อัปเดตสด" />
            <div className="quest-drawers">
              {data.quests.map((quest, index) => {
                const progress = Math.min(100, Math.round((quest.current / quest.target) * 100));
                const complete = quest.current >= quest.target;
                return (
                  <article className={`quest-drawer bloom-${quest.bloom}`} key={quest.id}>
                    <div className="drawer-label"><span>0{index + 1}</span><small>{quest.unit}</small></div>
                    <div className="quest-body">
                      <h3>{quest.title}</h3>
                      <p>{quest.description}</p>
                      <div className="vial-progress" role="progressbar" aria-valuemin={0} aria-valuemax={quest.target} aria-valuenow={quest.current} aria-label={`${quest.title} ${progress} เปอร์เซ็นต์`}>
                        <div className="vial-track"><span style={{ "--progress": `${progress}%` } as CSSProperties}><i /></span></div>
                        <strong>{quest.current}<small> / {quest.target}</small></strong>
                      </div>
                      <button className="quest-contribute" disabled={contribute.isPending || complete} onClick={() => requireLogin(() => contribute.mutate({ questId: quest.id, amount: Math.min(3, quest.target - quest.current) }))}>
                        <Leaf size={15} /> {complete ? "บานสมบูรณ์แล้ว" : contribute.isPending ? "กำลังบ่มเพาะ…" : "มอบตัวอย่าง ×3"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
            <aside className="activity-specimen" aria-labelledby="activity-heading">
              <div className="activity-heading"><span className="live-dot" /><h3 id="activity-heading">ใบบันทึกล่าสุด</h3><small>LIVE</small></div>
              <ol>
                {data.activities.map((activity) => (
                  <li key={activity.id}>
                    <span className="activity-avatar">{activity.userName.slice(0, 1)}</span>
                    <div><strong>{activity.userName}</strong><p>{activity.action}</p><small>{activity.questTitle}</small></div>
                    <time>{timeAgo(activity.createdAt)}</time>
                  </li>
                ))}
              </ol>
            </aside>
          </section>

          <section className="trellis-section" id="trellis" aria-labelledby="trellis-heading">
            <div className="trellis-header">
              <SectionTitle eyebrow="THE GARDEN TRELLIS" title="ผนังไม้เลื้อยสำหรับทุกเสียง" aside="ป้ายเปิดกว้าง • ไม่ต้องจองช่อง" />
              <button className="brass-button" onClick={() => requireLogin(() => setNoteOpen(true))}><Plus size={17} /> แขวนป้ายของคุณ</button>
            </div>
            <div className="trellis-wall">
              <div className="iron-lattice" aria-hidden="true" />
              {data.notes.length === 0 ? (
                <div className="empty-trellis"><Leaf /><h3>ไม้เลื้อยต้นนี้ยังว่างอยู่</h3><p>เป็นคนแรกที่แขวนป้ายเชิญชวนชุมชน</p></div>
              ) : data.notes.map((note) => (
                <button
                  className={`parchment-note note-${note.tone}`}
                  key={note.id}
                  style={{ "--x": `${note.positionX}%`, "--y": `${note.positionY}%`, "--rotation": `${note.rotation}deg` } as CSSProperties}
                  onClick={() => setSelectedNote(note)}
                >
                  <span className="note-string" aria-hidden="true" />
                  <span className="note-category">{categoryLabels[note.category]}</span>
                  <h3>{note.title}</h3>
                  <p>{note.body}</p>
                  <footer><span>โดย {note.authorName}</span><ArrowRight size={14} /></footer>
                </button>
              ))}
            </div>
          </section>

          <aside className="field-notes" aria-labelledby="patch-heading">
            <div className="field-note-tab">บันทึกฉบับที่ 27</div>
            <Feather className="field-feather" size={34} strokeWidth={1} />
            <span className="section-eyebrow">HEAD BOTANIST’S FIELD NOTES</span>
            <h2 id="patch-heading">บันทึกนอกสมุด<br />ของหัวหน้านักพฤกษา</h2>
            <p className="patch-version">แพตช์ 2.7.3 • 2 ธันวาคม 2026</p>
            <ul>
              <li><span>01</span><p>ปรับเสถียรภาพประตูห้องสมุด ลดการเด้งออกจากฉากเมื่อเปลี่ยนสถานที่</p></li>
              <li><span>02</span><p>เพิ่มตัวกรองพรรณไม้ในคลังไอเทม พร้อมค้นหาจากฤดูที่ออกดอก</p></li>
              <li><span>03</span><p>แก้สีป้ายชื่อกลุ่มเฟย์ให้อ่านชัดขึ้นใต้แสงกระจกสี</p></li>
            </ul>
            <button className="text-link" onClick={() => setPatchOpen(true)}>เปิดลิ้นชักบันทึกทั้งหมด <ArrowRight size={15} /></button>
            <div className="botanist-signature">— Archivist Rowan</div>
          </aside>

          <section className="bloom-calendar" id="calendar" aria-labelledby="calendar-heading">
            <SectionTitle eyebrow="SEASONAL BLOOM CALENDAR" title="ปฏิทินดอกไม้บาน" aside="ธันวาคม • ใต้แสงหิมะแรก" />
            <div className="calendar-stem">
              {data.events.map((event, index) => (
                <button className={`calendar-event event-${event.bloom}`} key={event.id} onClick={() => setSelectedEvent(event)}>
                  <span className="calendar-date"><strong>{eventDay(event.eventDate)}</strong><small>{eventMonth(event.eventDate)}</small></span>
                  <span className={`bloom-marker bloom-shape-${index}`}><i /></span>
                  <span className="event-copy"><small>{event.eventTime} • {event.location}</small><h3>{event.title}</h3><p>จัดโดย {event.host}</p></span>
                  <ArrowRight size={18} />
                </button>
              ))}
            </div>
          </section>

          <section className="latest-posts" id="posts" aria-labelledby="posts-heading">
            <SectionTitle eyebrow="FROM THE WRITING ROOMS" title="เรื่องที่เพิ่งถูกเล่า" aside="กระทู้โรลเพลย์ & สนทนา" />
            <div className="post-ledger">
              {data.posts.map((post, index) => (
                <button className="post-entry" key={post.id} onClick={() => setSelectedPost(post)}>
                  <span className="post-index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="post-main"><small>{post.category}</small><h3>{post.title}</h3><p>{post.excerpt}</p></span>
                  <span className="post-meta"><span>โดย {post.authorName}</span><span><MessageCircle size={14} /> {post.replies}</span><time>{timeAgo(post.lastActivity)}</time></span>
                  <ArrowRight size={17} />
                </button>
              ))}
            </div>
          </section>

          <section className="benefactors" aria-labelledby="patrons-heading">
            <RoseTracery className="benefactor-tracery" />
            <div className="benefactor-copy">
              <span className="section-eyebrow">BENEFACTORS’ ROSE WINDOW</span>
              <h2 id="patrons-heading">หน้าต่างกุหลาบ<br />แห่งผู้อุปถัมภ์</h2>
              <p>ห้าชื่อที่ช่วยให้แสงยังส่องผ่านกระจกบานนี้</p>
            </div>
            <div className="patron-orbit">
              <div className="rose-center"><RoseTracery /><span>TOP<br />FIVE</span></div>
              {data.patrons.map((patron, index) => (
                <button className={`patron-medallion patron-${index + 1}`} key={patron.id} onClick={() => setPatronsOpen(true)} aria-label={`ผู้อุปถัมภ์อันดับ ${patron.rank} ${patron.name}`}>
                  <span>{patron.rank}</span><strong>{patron.name.split(" ")[0]}</strong><small>{patron.tier}</small>
                </button>
              ))}
            </div>
            <button className="text-link patron-list-link" onClick={() => setPatronsOpen(true)}>ดูรายชื่อผู้อุปถัมภ์ทั้งหมด <ArrowRight size={15} /></button>
          </section>

          <section className="member-overview" id="members" aria-labelledby="members-heading">
            <div className="member-heading">
              <span className="section-eyebrow">THE LIVING CENSUS</span>
              <h2 id="members-heading">สมุดทะเบียน<br />สิ่งมีชีวิตในเรือนกระจก</h2>
            </div>
            <div className="new-arrivals">
              <h3><Leaf size={17} /> หน่ออ่อน & แขกใหม่</h3>
              <div className="arrival-row">
                {data.arrivals.map((arrival, index) => (
                  <div className="arrival" key={arrival.id}>
                    <SpecimenAvatar name={arrival.name} index={index + 2} />
                    <strong>{arrival.name}</strong><span>{arrival.role}</span><small>{arrival.species} • {timeAgo(arrival.joinedAt)}</small>
                  </div>
                ))}
              </div>
            </div>
            <div className="role-herbarium">
              <h3>ตราประจำสายพันธุ์ & หน้าที่</h3>
              <div className="role-list">
                {roleGroups.map((role) => (
                  <div className={`role-specimen role-${role.tone}`} key={role.name}>
                    <span className="role-emblem">{role.emblem}</span><div><strong>{role.name}</strong><small>{role.detail}</small></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="population-gauge">
              <div className="gauge-vessel" aria-hidden="true">
                <svg viewBox="0 0 180 210" fill="none"><path d="M65 10h50M72 12v37c0 12-35 34-35 79 0 46 25 68 53 68s53-22 53-68c0-45-35-67-35-79V12" stroke="currentColor" strokeWidth="2"/><path d="M48 135c23-16 53 14 84-4v16c0 29-17 44-42 44s-42-15-42-44Z" fill="currentColor" opacity=".2"/><path d="M90 174V83m0 35c-16-3-24-13-21-24 15 2 24 12 21 24Zm0 24c17-3 25-13 22-25-16 2-25 12-22 25Z" stroke="currentColor" strokeWidth="1.5"/></svg>
                <span>APOTHECARY<br />CENSUS</span>
              </div>
              <dl>
                <div><dt>สมาชิกทั้งหมด</dt><dd>{data.stats.totalMembers.toLocaleString("th-TH")}</dd></div>
                <div><dt>มาเยือนวันนี้</dt><dd>{data.stats.onlineToday.toLocaleString("th-TH")}</dd></div>
                <div><dt>ออนไลน์ขณะนี้</dt><dd>{data.stats.onlineNow.toLocaleString("th-TH")}</dd></div>
                <div><dt>มากที่สุดตลอดกาล</dt><dd>{data.stats.mostOnlineEver.toLocaleString("th-TH")}</dd></div>
              </dl>
            </div>
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <BotanicalVine />
        <div className="footer-inner">
          <a className="brand footer-brand" href="#top"><LogoMark /><span><strong>The Verdant Veil</strong><small>ขอให้ทุกเรื่องเล่างอกงาม</small></span></a>
          <p>ชุมชนโรลเพลย์แฟนตาซีที่เติบโตจากการเขียนร่วมกัน<br />จัดตั้งในฤดูกาลแห่งไอวี่ที่ 148</p>
          <nav aria-label="เมนูท้ายหน้า"><a href="#almanac">จดหมายเหตุ</a><a href="#trellis">ผนังประกาศ</a><a href="#calendar">กิจกรรม</a></nav>
          <button className="back-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="กลับขึ้นด้านบน"><ArrowUp /></button>
        </div>
      </footer>

      <Dialog open={warningOpen} onOpenChange={setWarningOpen}>
        <DialogContent className="botanical-dialog warning-dialog">
          <DialogHeader><span className="dialog-eyebrow">BELL-TOWER NOTICE • 07</span><DialogTitle>คำเตือนปริซึมร้าว</DialogTitle><DialogDescription>ประกาศจากผู้พิทักษ์หอระฆัง เมื่อ 08:40 น.</DialogDescription></DialogHeader>
          <div className="dialog-prose"><p>พบรอยร้าวบนกระจกปริซึมแผงที่ 7–11 ของแกลเลอรีเหนือ แสงที่ส่องผ่านอาจทำให้เห็นภาพจากเส้นเวลาอื่นและเกิดอาการเวียนหัว</p><h3>สิ่งที่สมาชิกควรทำ</h3><ul><li>งดเข้าพื้นที่ระเบียงเหนือและซุ้มกระจกที่ 7</li><li>ไม่สัมผัสเศษแก้วหรือเก็บภาพตัดแสง</li><li>หากได้ยินเสียงระฆังสามครั้งติด ให้กลับสู่ลานกลางทันที</li></ul><p className="dialog-note">กิจกรรมเควสต์ “ฟื้นคืนเถามูนวอร์ท” ยังเปิดอยู่ โดยเปลี่ยนจุดส่งตัวอย่างไปที่ตู้ยาชั้นล่าง</p></div>
        </DialogContent>
      </Dialog>

      <Dialog open={almanacOpen} onOpenChange={setAlmanacOpen}>
        <DialogContent className="botanical-dialog story-dialog">
          <DialogHeader><span className="dialog-eyebrow">THE CONSERVATORY ALMANAC • ข่าวพาดหัว</span><DialogTitle>มูนวอร์ทออกดอกก่อนฤดูกาล ใต้แสงปริซึม</DialogTitle><DialogDescription>เรียบเรียงโดย มาริกอลด์ ฟินช์ • ภัณฑารักษ์ประจำสมุดพรรณไม้</DialogDescription></DialogHeader>
          <img className="dialog-illustration" src={ALMANAC_IMAGE} alt="ภาพเรือนกระจกและพรรณไม้เวทมนตร์" />
          <div className="dialog-prose two-column-prose"><p>เสียงระฆังยังไม่ทันเงียบ เมื่อนักพฤกษากะเช้าพบดอกมูนวอร์ทสีเงินบานพร้อมกันตลอดแปลงทิศตะวันออก ทั้งที่ตามปฏิทินพฤกษาแล้วพวกมันควรรออีกสิบเอ็ดคืน</p><p>เบื้องต้นพบว่าละอองเกสรมีประกายสีเดียวกับแสงจากรอยร้าวบนหอระฆัง ผู้เชี่ยวชาญจึงตั้งสมมติฐานว่าแสงปริซึมไม่ได้เพียงหักเห แต่กำลัง “เล่า” ช่วงเวลาจากฤดูกาลอื่นให้พืชฟัง</p><p>ชุมชนได้รับเชิญให้บันทึกเวลาที่พบดอกบาน กลิ่น และทิศทางของแสง อย่าเด็ดดอกหรือนำเกสรออกจากแปลงจนกว่าผู้พิทักษ์จะยืนยันความปลอดภัย</p></div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedMoment} onOpenChange={(open) => !open && setSelectedMoment(null)}>
        <DialogContent className="botanical-dialog moment-dialog">
          {selectedMoment && <><DialogHeader><span className="dialog-eyebrow">MAGICAL MOMENT • {timeAgo(selectedMoment.createdAt)}</span><DialogTitle>{selectedMoment.characterName}</DialogTitle><DialogDescription>{selectedMoment.characterTitle}</DialogDescription></DialogHeader><div className={`moment-dialog-art glass-${selectedMoment.palette}`}><SpecimenAvatar name={selectedMoment.characterName} index={selectedMoment.id} size="large" /><RoseTracery /></div><blockquote>“{selectedMoment.statusText}”</blockquote><p className="moment-location"><MapPin size={16} /> {selectedMoment.location}</p></>}
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
        <DialogContent className="botanical-dialog">
          {selectedEvent && <><DialogHeader><span className="dialog-eyebrow">SEASONAL GATHERING • {eventDay(selectedEvent.eventDate)} {eventMonth(selectedEvent.eventDate)}</span><DialogTitle>{selectedEvent.title}</DialogTitle><DialogDescription>จัดโดย {selectedEvent.host}</DialogDescription></DialogHeader><div className="dialog-prose"><p>{selectedEvent.description}</p><div className="event-facts"><span><Clock3 size={17} /> {selectedEvent.eventTime}</span><span><MapPin size={17} /> {selectedEvent.location}</span></div><p className="dialog-note">เข้าร่วมได้ทั้งตัวละครเก่าและใหม่ โปรดแนะนำตัวในช่องกิจกรรมก่อนเริ่มเวลา 15 นาที</p></div></>}
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedPost} onOpenChange={(open) => !open && setSelectedPost(null)}>
        <DialogContent className="botanical-dialog">
          {selectedPost && <><DialogHeader><span className="dialog-eyebrow">{selectedPost.category} • โดย {selectedPost.authorName}</span><DialogTitle>{selectedPost.title}</DialogTitle><DialogDescription>{selectedPost.replies} การตอบกลับ • ขยับล่าสุด {timeAgo(selectedPost.lastActivity)}</DialogDescription></DialogHeader><div className="dialog-prose"><p>{selectedPost.excerpt}</p><p>ห้องเขียนต้นแบบนี้เปิดให้อ่านบทนำและโครงฉาก หากต้องการร่วมต่อเรื่อง สามารถเข้าสู่เรือนกระจกและตอบกลับด้วยตัวละครของคุณ</p><div className="dialog-note"><BookOpen size={18} /> โปรดอ่านคำอธิบายฉากและเคารพจังหวะการเขียนของผู้ร่วมเรื่อง</div></div></>}
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedNote} onOpenChange={(open) => !open && setSelectedNote(null)}>
        <DialogContent className="botanical-dialog">
          {selectedNote && <><DialogHeader><span className="dialog-eyebrow">ป้าย{categoryLabels[selectedNote.category]} • {timeAgo(selectedNote.createdAt)}</span><DialogTitle>{selectedNote.title}</DialogTitle><DialogDescription>แขวนโดย {selectedNote.authorName}</DialogDescription></DialogHeader><div className="dialog-prose"><p>{selectedNote.body}</p><p className="dialog-note">สนใจประกาศนี้? ค้นหาชื่อผู้แขวนในไดเรกทอรีสมาชิกหลังเข้าสู่ระบบเพื่อเริ่มบทสนทนา</p></div></>}
        </DialogContent>
      </Dialog>

      <Dialog open={patronsOpen} onOpenChange={setPatronsOpen}>
        <DialogContent className="botanical-dialog patrons-dialog">
          <DialogHeader><span className="dialog-eyebrow">THE BENEFACTORS’ REGISTER</span><DialogTitle>สมุดทะเบียนผู้อุปถัมภ์</DialogTitle><DialogDescription>รายชื่อตามลำดับการสนับสนุนฤดูกาลปัจจุบัน</DialogDescription></DialogHeader>
          {patronsQuery.isLoading ? <p className="dialog-loading">กำลังเปิดสมุดทะเบียน…</p> : patronsQuery.error ? <div><p>เปิดสมุดทะเบียนไม่สำเร็จ</p><button className="text-link" onClick={() => void patronsQuery.refetch()}>ลองอีกครั้ง</button></div> : <ol className="patron-register">{patronsQuery.data?.map((patron) => <li key={patron.id}><span>{String(patron.rank).padStart(2, "0")}</span><div><strong>{patron.name}</strong><small>{patron.title}</small></div><em>{patron.tier}</em></li>)}</ol>}
        </DialogContent>
      </Dialog>

      <Dialog open={patchOpen} onOpenChange={setPatchOpen}>
        <DialogContent className="botanical-dialog patch-dialog">
          <DialogHeader><span className="dialog-eyebrow">FIELD NOTES • PATCH 2.7.3</span><DialogTitle>บันทึกการดูแลเรือนกระจก</DialogTitle><DialogDescription>ลงชื่อโดย Archivist Rowan • 2 ธันวาคม 2026</DialogDescription></DialogHeader>
          <div className="patch-register"><article><span>01</span><div><h3>ทางเดิน & ห้องสมุด</h3><p>ปรับเสถียรภาพประตูห้องสมุด ลดการเด้งออกจากฉากเมื่อเปลี่ยนสถานที่ และแก้จุดเกิดตัวละครที่ซ้อนกับชั้นหนังสือ B-12</p></div></article><article><span>02</span><div><h3>คลังพรรณไม้</h3><p>เพิ่มตัวกรองตามฤดู สีดอก และคุณสมบัติเวท ค้นหาชื่อสมุนไพรแบบพิมพ์บางส่วนได้แล้ว</p></div></article><article><span>03</span><div><h3>ตรา & การเข้าถึง</h3><p>แก้สีป้ายชื่อกลุ่มเฟย์ให้มีคอนทราสต์มากขึ้น เพิ่มคำอธิบายไอคอนสำหรับโปรแกรมอ่านหน้าจอ</p></div></article><article><span>04</span><div><h3>สิ่งที่กำลังเพาะอยู่</h3><p>เตรียมห้องแปลงแผนที่เรือนกระจกแบบโต้ตอบและระบบบุ๊กมาร์กฉากในรุ่นถัดไป</p></div></article></div>
        </DialogContent>
      </Dialog>

      <Dialog open={noteOpen} onOpenChange={(open) => { setNoteOpen(open); if (!open) setFormError(""); }}>
        <DialogContent className="botanical-dialog note-form-dialog">
          <DialogHeader><span className="dialog-eyebrow">HANG A PARCHMENT TAG</span><DialogTitle>แขวนป้ายบนไม้เลื้อย</DialogTitle><DialogDescription>ประกาศจะปรากฏต่อสมาชิกทุกคนและคงอยู่หลังรีโหลด</DialogDescription></DialogHeader>
          <form className="note-form" onSubmit={submitNote}>
            <label>หัวข้อประกาศ<input value={noteForm.title} maxLength={80} onChange={(event) => setNoteForm({ ...noteForm, title: event.target.value })} placeholder="เช่น หาคู่เขียนฉากใต้แสงจันทร์" required /></label>
            <label>ประเภท<select value={noteForm.category} onChange={(event) => setNoteForm({ ...noteForm, category: event.target.value as typeof noteForm.category })}><option value="roleplay">โรลเพลย์</option><option value="shop">ร้านค้า</option><option value="recruit">รับสมัคร</option></select></label>
            <label>รายละเอียด<textarea value={noteForm.body} maxLength={280} rows={5} onChange={(event) => setNoteForm({ ...noteForm, body: event.target.value })} placeholder="บอกสิ่งที่คุณกำลังเชิญชวน จังหวะการเล่น และวิธีติดต่อ…" required /><small>{noteForm.body.length}/280</small></label>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <button className="brass-button" type="submit" disabled={createNote.isPending}>{createNote.isPending ? "กำลังผูกริบบิ้น…" : "แขวนป้ายประกาศ"}<Leaf size={16} /></button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={loginPrompt} onOpenChange={setLoginPrompt}>
        <DialogContent className="botanical-dialog login-prompt-dialog">
          <DialogHeader><LogoMark /><DialogTitle>ประตูบานนี้สำหรับสมาชิก</DialogTitle><DialogDescription>เข้าสู่ระบบเพื่อร่วมเควสต์หรือแขวนป้ายประกาศ ข้อมูลจะถูกบันทึกภายใต้ชื่อของคุณ</DialogDescription></DialogHeader>
          <button type="button" className="brass-button" onClick={() => { login(); setLoginPrompt(false); }}>เข้าสู่เรือนกระจกด้วย Kimi <ArrowRight size={16} /></button>
          <button className="text-link" onClick={() => setLoginPrompt(false)}>กลับไปเที่ยวชมก่อน</button>
        </DialogContent>
      </Dialog>

      {toast && <div className="conservatory-toast" role="status"><Leaf size={18} /><span>{toast}</span><button onClick={() => setToast("")} aria-label="ปิดข้อความ"><X size={16} /></button></div>}
    </div>
  );
}

function FloralRule() {
  return <svg viewBox="0 0 160 22" fill="none" aria-hidden="true"><path d="M0 11h60m40 0h60M65 11c5-12 25-12 30 0-5 12-25 12-30 0Z" stroke="currentColor" /><path d="M80 2v18" stroke="currentColor" /></svg>;
}
