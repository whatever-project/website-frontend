"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { LuBellRing as BellRing, LuBookOpen as BookOpen, LuCalendarDays as CalendarDays, LuCheck as Check, LuChevronLeft as ChevronLeft, LuChevronRight as ChevronRight, LuClock3 as Clock3, LuCompass as Compass, LuFeather as Feather, LuFlag as Flag, LuHammer as Hammer, LuLeaf as Leaf, LuLogOut as LogOut, LuMapPin as MapPin, LuMessageCircle as MessageCircle, LuMoon as Moon, LuPin as Pin, LuPlus as Plus, LuScrollText as ScrollText, LuSend as Send, LuShield as Shield, LuSparkles as Sparkles, LuSun as Sun, LuSwords as Swords, LuVolume2 as Volume2, LuVolumeX as VolumeX } from "react-icons/lu";
import { toast, Toaster } from "../../_observatory/toast";
import { TownScene } from "./TownScene";
import { Portrait } from "./Portrait";
import { WorldDialog } from "./WorldDialog";
import { useMockAuth } from "../../_observatory/mockAuth";
import { useMockMutation } from "../../_observatory/useMockMutation";
import { useMockWorld, type World } from "../../_observatory4/community";
import type { Moment, Thread } from "../../_observatory4/community";
import "../_styles/observatory.css";

type ModalName = "gazette" | "board" | "quest" | "patch" | "events" | "tavern" | "patrons" | "members" | "moment" | "thread" | "auth" | null;

const guildInfo = {
  arcane: { name: "หอดาราศาสตร์", label: "นักเวท", icon: Sparkles },
  warden: { name: "เหล่ายามรัตติกาล", label: "ผู้พิทักษ์", icon: Shield },
  wild: { name: "สภารากไม้", label: "ผู้ฟังป่า", icon: Leaf },
  artisan: { name: "สมาคมช่างประทีป", label: "ช่างฝีมือ", icon: Hammer },
  wanderer: { name: "นักเดินทางอิสระ", label: "ผู้มาใหม่", icon: Compass },
};

function timeAgo(value: Date) {
  const minutes = Math.max(1, Math.floor((Date.now() - value.getTime()) / 60_000));
  if (minutes < 60) return `${minutes} นาทีก่อน`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ชั่วโมงก่อน`;
  return `${Math.floor(hours / 24)} วันก่อน`;
}

function LandmarkButton({ children, className = "", onClick, onPointerEnter, label }: {
  children: ReactNode;
  className?: string;
  onClick: () => void;
  onPointerEnter?: () => void;
  label: string;
}) {
  return <button type="button" aria-label={label} onClick={onClick} onPointerEnter={onPointerEnter} className={`landmark-button ${className}`}>{children}</button>;
}

export default function Home() {
  const world = useMockWorld();
  const [renderedAt] = useState(() => Date.now()); // "online x minutes ago" is measured from when the page opened
  const { data, isLoading, isError, refetch } = { data: world.data as World | undefined, isLoading: false, isError: false, refetch: () => {} };
  const { user, isAuthenticated, logout, login } = useMockAuth();
  const [modal, setModal] = useState<ModalName>(null);
  const [selectedMoment, setSelectedMoment] = useState<Moment | null>(null);
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null);
  const [selectedGuild, setSelectedGuild] = useState<string | null>(null);
  const [alertVisible, setAlertVisible] = useState(true);
  const [night, setNight] = useState(() => new Date().getHours() >= 18 || new Date().getHours() < 6);
  const [soundOn, setSoundOn] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  const strike = useCallback((frequency = 420) => {
    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) return;
    const context = audioRef.current ?? new AudioContextClass();
    audioRef.current = context;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.35, context.currentTime + 0.08);
    gain.gain.setValueAtTime(0.045, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.18);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.19);
  }, []);
  const ring = useCallback((frequency?: number) => { if (soundOn) strike(frequency); }, [soundOn, strike]);
  const refreshWorld = () => {}; // the mock state already re-renders the page
  const success = (message: string) => { strike(620); toast.success(message); refreshWorld(); };
  const failure = (message: string) => toast.error(message);

  const createNotice = useMockMutation(world.createNotice, {
    onSuccess: () => { success("ปักประกาศใหม่บนกระดานแล้ว"); setModal("board"); },
    onError: (error) => failure(error.message),
  });
  const contribute = useMockMutation(world.contribute, {
    onSuccess: () => success("บันทึกผลงานและเติมมานาให้เควสต์แล้ว"),
    onError: (error) => failure(error.message),
  });
  const createThread = useMockMutation(world.createThread, {
    onSuccess: () => { success("เปิดเรื่องเล่าใหม่ในโรงเตี๊ยมแล้ว"); setModal("tavern"); },
    onError: (error) => failure(error.message),
  });
  const toggleRsvp = useMockMutation(world.toggleRsvp, {
    onSuccess: (result) => success(result.joined ? "จองที่นั่งในเทศกาลแล้ว" : "ยกเลิกการเข้าร่วมแล้ว"),
    onError: (error) => failure(error.message),
  });

  useEffect(() => {
    if (!alertVisible) return;
    const timer = window.setInterval(() => { if (soundOn) strike(240); }, 8500);
    return () => window.clearInterval(timer);
  }, [alertVisible, soundOn, strike]);

  const protectedAction = (action: () => void) => {
    if (isAuthenticated) action();
    else setModal("auth");
  };
  const openMoment = (moment: Moment) => { setSelectedMoment(moment); setModal("moment"); strike(540); };
  const openThread = (thread: Thread) => { setSelectedThread(thread); setModal("thread"); strike(390); };
  const openMembers = (guild?: string) => { setSelectedGuild(guild ?? null); setModal("members"); };

  if (isLoading) {
    return <main className="world-loading"><Compass size={44} /><p>กำลังคลี่แผนที่เอเธอร์เวิล…</p></main>;
  }
  if (isError || !data) {
    return <main className="world-loading"><Flag size={44} /><h1>หมอกปิดทางเข้าเมือง</h1><p>เชื่อมต่อจัตุรัสไม่สำเร็จ โปรดลองเปิดแผนที่อีกครั้ง</p><button className="primary-action" onClick={() => void refetch()}>เรียกแผนที่กลับมา</button></main>;
  }

  const questPercent = Math.min(100, Math.round((data.quest.current / data.quest.target) * 100));
  const closeModal = () => setModal(null);

  return (
    <main className={`world-shell ${night ? "night" : "day"}`}>
      <TownScene night={night} />
      <Toaster position="top-center" richColors closeButton />

      <header className="world-topbar">
        <button className="world-brand" onClick={() => { setAlertVisible(true); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label="กลับสู่จัตุรัสเอเธอร์เวิล">
          <span className="brand-crest"><Compass size={25} /></span>
          <span><strong>AETHERVEIL</strong><small>จัตุรัสแห่งนิทานมีชีวิต</small></span>
        </button>
        <div className="world-controls">
          <button className="round-control" onClick={() => setNight((value) => !value)} aria-label={night ? "เปลี่ยนเป็นตอนกลางวัน" : "เปลี่ยนเป็นตอนกลางคืน"} title={night ? "เรียกรุ่ง" : "เรียกคืน"}>{night ? <Sun size={19} /> : <Moon size={19} />}</button>
          <button className="round-control" onClick={() => { if (!soundOn) strike(520); setSoundOn((value) => !value); }} aria-label={soundOn ? "ปิดเสียงเมือง" : "เปิดเสียงเมือง"} title={soundOn ? "ปิดเสียง" : "เปิดเสียง"}>{soundOn ? <Volume2 size={19} /> : <VolumeX size={19} />}</button>
          {isAuthenticated && user ? (
            <div className="user-chip"><Portrait name={user.name ?? "ผู้กล้า"} palette="gold" /><span>{user.name}</span><button onClick={() => logout()} aria-label="ออกจากระบบ"><LogOut size={17} /></button></div>
          ) : <button className="enter-world" onClick={() => login()}>เข้าสู่โลก <ChevronRight size={16} /></button>}
        </div>
      </header>

      <section className="moments-strip" aria-label="โมเมนต์ประจำวันของตัวละคร">
        <span className="moments-caption">เสียงกระซิบ<br />รอบกำแพง</span>
        {data.moments.slice(0, 5).map((moment) => (
          <button key={moment.id} className="wisp-portrait" onClick={() => openMoment(moment)} onPointerEnter={() => ring(570)}>
            <span className={`wisp-ring ${moment.palette}`}><Portrait name={moment.characterName} palette={moment.palette} /></span>
            <span>{moment.characterName}</span>
          </button>
        ))}
      </section>

      {alertVisible && (
        <section className="emergency-alert" aria-label="เหตุฉุกเฉินประจำเมือง">
          <span className="sky-sigil"><BellRing size={22} /></span>
          <div className="alert-copy"><small>ระฆังหอนาฬิกา · ประกาศฉุกเฉิน</small><strong>รอยแยกเหนือหอนาฬิกากำลังขยาย!</strong><span>ผู้กล้าทุกสาย รวมตัวที่น้ำพุก่อนสองทุ่ม</span></div>
          <button onClick={() => setModal("quest")} className="alert-action">รับภารกิจ <Swords size={17} /></button>
          <button className="alert-dismiss" onClick={() => setAlertVisible(false)} aria-label="ซ่อนประกาศฉุกเฉิน">×</button>
        </section>
      )}

      <nav className="guild-crests" aria-label="กิลด์และกลุ่มสมาชิก">
        {Object.entries(guildInfo).slice(0, 4).map(([key, guild]) => {
          const Icon = guild.icon;
          return <button key={key} className={`guild-crest ${key}`} onClick={() => openMembers(key)} onPointerEnter={() => ring(330)}><Icon size={18} /><span>{guild.label}</span><small>{data.members.filter((member) => member.guild === key).length}</small></button>;
        })}
      </nav>

      <section className="landmark board-landmark">
        <div className="board-roof"><span>กิลด์ &amp; เมือง</span></div>
        <div className="wood-board">
          <h2><Pin size={17} /> กระดานประกาศ</h2>
          {data.notices.slice(0, 3).map((notice, index) => (
            <LandmarkButton key={notice.id} label={`อ่านประกาศ ${notice.title}`} className={`mini-flyer tilt-${index}`} onClick={() => setModal("board")} onPointerEnter={() => ring(360)}>
              <small>{notice.category}</small><strong>{notice.title}</strong><span>โดย {notice.authorName}</span>
            </LandmarkButton>
          ))}
          <button className="board-pin-action" onClick={() => protectedAction(() => setModal("board"))}><Plus size={16} /> ปักประกาศของคุณ</button>
        </div>
        <i className="board-leg left" /><i className="board-leg right" />
      </section>

      <section className="landmark quest-landmark">
        <div className="quest-banner">
          <span className="quest-chapter">{data.quest.chapter}</span>
          <h1>{data.quest.title}</h1>
          <p>{data.quest.description}</p>
          <div className="mana-vial" role="progressbar" aria-label="ความคืบหน้าเควสต์" aria-valuenow={questPercent} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${questPercent}%` }} /><i>{questPercent}%</i>
          </div>
          <div className="quest-numbers"><strong>{data.quest.current.toLocaleString("th-TH")}</strong><span>/ {data.quest.target.toLocaleString("th-TH")} เศษแสง</span></div>
          <button className="quest-action" onClick={() => setModal("quest")}>เปิดบันทึกเควสต์ <ChevronRight size={17} /></button>
        </div>
        <div className="live-log">
          <h2><Feather size={15} /> บันทึกผู้กล้า · สด</h2>
          {data.logs.slice(0, 3).map((log) => <button key={log.id} onClick={() => setModal("quest")}><span><strong>{log.memberName}</strong><small>{log.text}</small></span><b>+{log.amount}</b></button>)}
        </div>
      </section>

      <LandmarkButton className="landmark patch-landmark" label="อ่านประกาศอัปเดตล่าสุด" onClick={() => setModal("patch")} onPointerEnter={() => ring(410)}>
        <span className="scroll-roller top" />
        <span className="patch-seal"><ScrollText size={19} /></span>
        <small>ประกาศจากหอนาฬิกา</small>
        <strong>แพตช์ 1.8<br />“เสียงใต้ผนึก”</strong>
        <span>ใหม่: ทางลัดใต้คลอง<br />และบ้านตัวละคร</span>
        <em>คลิกเพื่อคลี่ม้วน</em>
        <span className="scroll-roller bottom" />
      </LandmarkButton>

      <section className="landmark arrivals-landmark">
        <button className="gate-sign" onClick={() => openMembers()}>
          <span className="gate-title"><MapPin size={16} /> ผู้มาถึงประตูเมือง</span>
          <span className="arrival-portraits">{data.members.slice(0, 4).map((member, index) => <Portrait key={member.id} name={member.name ?? "นักเดินทาง"} palette={["violet", "ember", "moss", "gold"][index]} />)}<i>+{Math.max(0, data.stats.totalMembers - 4)}</i></span>
          <small>ต้อนรับ {data.members[0]?.name} สู่นิทาน</small>
        </button>
      </section>

      <section className="landmark gazette-landmark">
        <LandmarkButton className="gazette-paper" label="คลี่หนังสือพิมพ์ Morning Gazette" onClick={() => setModal("gazette")} onPointerEnter={() => ring(460)}>
          <span className="gazette-masthead">THE MORNING GAZETTE</span>
          <span className="gazette-thai">หนังสือพิมพ์เช้าเอเธอร์เวิล · ฉบับที่ 184</span>
          <span className="gazette-rule" />
          <strong>เงาของชาวเมือง<br />ตื่นก่อนเจ้าของ</strong>
          <span className="gazette-story"><i className="gazette-illustration"><Moon size={28} /><Sparkles size={15} /></i><span>ชาวบ้านแถวหอนาฬิการายงานเสียงฝีเท้าจากเงาของตนเอง ขณะที่น้ำพุเริ่มตอบคำถามเป็นภาษาโบราณ…</span></span>
          <span className="gazette-footer"><span>2 เหรียญทองแดง</span><b>คลี่อ่านฉบับเต็ม <BookOpen size={14} /></b></span>
        </LandmarkButton>
        <div className="coffee-cup"><i /></div>
      </section>

      <section className="landmark events-landmark">
        <div className="lantern-line"><i /><i /><i /></div>
        <div className="event-itinerary">
          <h2><CalendarDays size={17} /> บทบรรจุเทศกาล</h2>
          {data.events.slice(0, 2).map((event, index) => (
            <button key={event.id} onClick={() => setModal("events")}>
              <span className="event-date"><b>{new Intl.DateTimeFormat("th-TH", { day: "2-digit" }).format(event.startsAt)}</b><small>{new Intl.DateTimeFormat("th-TH", { month: "short" }).format(event.startsAt)}</small></span>
              <span><strong>{event.title}</strong><small>{index === 0 ? "เริ่มเร็ว ๆ นี้ · " : ""}{event.location}</small></span>
            </button>
          ))}
          <button className="itinerary-all" onClick={() => setModal("events")}>ดูนาฬิกากิจกรรมทั้งหมด <Clock3 size={15} /></button>
        </div>
      </section>

      <section className="landmark patrons-landmark">
        <div className="monument-top"><Sparkles size={16} /><span>อนุสาวรีย์ผู้ร่วมสร้าง</span><Sparkles size={16} /></div>
        <div className="patron-plaque">
          <h2>HALL OF HEROES</h2>
          {data.patrons.slice(0, 5).map((patron) => <div className="patron-row" key={patron.id}><b>{patron.rank}</b><span>{patron.name}</span><small>{patron.contribution.toLocaleString("th-TH")} ✦</small></div>)}
          <button onClick={() => setModal("patrons")}>ตรวจสอบรายชื่อผู้อุปถัมภ์ทั้งหมด <ChevronRight size={14} /></button>
        </div>
      </section>

      <section className="landmark population-landmark">
        <button className="population-compass" onClick={() => openMembers()} aria-label="ดูสถิติประชากรเมือง">
          <span className="compass-needle"><Compass size={36} /></span>
          <span className="population-title">สำเนียงของเมือง</span>
          <span className="population-grid">
            <span><b>{data.stats.totalMembers}</b><small>สมาชิก</small></span>
            <span><b>{data.stats.onlineToday}</b><small>มาวันนี้</small></span>
            <span className="online-now"><b>{data.stats.onlineNow}</b><small>ออนไลน์</small></span>
            <span><b>{data.stats.mostOnlineEver}</b><small>สูงสุด</small></span>
          </span>
        </button>
      </section>

      <section className="landmark tavern-landmark">
        <div className="tavern-sign"><MessageCircle size={19} /><span>เสียงจากโรงเตี๊ยม</span><i>LIVE</i></div>
        <div className="tavern-ledger">
          {data.threads.slice(0, 3).map((thread) => (
            <button className="rumor-row" key={thread.id} onClick={() => openThread(thread)} onPointerEnter={() => ring(380)}>
              <span><strong>{thread.title}</strong><small>{thread.authorName} · {timeAgo(thread.createdAt)}</small></span><b>{thread.replies}<MessageCircle size={12} /></b>
            </button>
          ))}
          <button className="new-rumor" onClick={() => protectedAction(() => setModal("tavern"))}><Feather size={15} /> เขียนเรื่องเล่าใหม่</button>
        </div>
      </section>

      <div className="map-coordinate left">42° 17′ N · ประตูตะวันตก</div>
      <div className="map-coordinate right">ยาม{night ? "จันทราขึ้น" : "แสงทอง"} · ลมตะวันออกเฉียงใต้</div>

      <WorldDialog open={modal === "gazette"} onOpenChange={(open) => !open && closeModal()} title="The Morning Gazette" eyebrow="ฉบับเช้า · ตราประทับหอนาฬิกา" wide>
        <article className="gazette-full">
          <div className="gazette-full-meta"><span>เอเธอร์เวิล · ฉบับที่ 184</span><span>ราคา 2 เหรียญทองแดง</span></div>
          <h3>เงาของชาวเมืองตื่นก่อนเจ้าของ<br /><span>ระฆังสามบทสวด และชายผู้ไม่มีใบหน้าในน้ำพุ</span></h3>
          <div className="gazette-columns">
            <div className="moving-frontispiece"><div className="ink-moon"><Moon size={68} /></div><div className="ink-shadow" /><span>ภาพเคลื่อนไหวโดยช่างหมึกเวท: เงากำลังเดินสวนทางกับเจ้าของ</span></div>
            <div><p className="drop-cap">เมื่อเสียงระฆังดังผิดจังหวะเป็นครั้งที่สาม เงาของชาวเมืองจำนวนสิบเจ็ดคนลุกขึ้นเดินออกจากบ้านก่อนเจ้าของจะตื่น พยานที่ซุ้มขนมปังเล่าว่าเงาเหล่านั้นถือโคมที่ไม่มีเปลวไฟ และมุ่งหน้าไปยังหอนาฬิกาโดยไม่สัมผัสพื้น</p><p>เหล่ายามรัตติกาลประกาศให้ประชาชนอยู่ร่วมกับเงาของตนเอง หากพบเงาหายไป ให้จุดเทียนสองเล่มแล้วเรียกชื่อตัวเองเบา ๆ ห้ามไล่ตามเข้าซอยเปลี่ยวเด็ดขาด</p></div>
            <aside><h4>ข่าวย่อยรอบจัตุรัส</h4><strong>น้ำพุเริ่มตอบคำถาม</strong><p>ผู้เชี่ยวชาญยืนยันว่าน้ำพุตอบเฉพาะเรื่องที่ผู้ถามไม่อยากรู้คำตอบ</p><strong>แมวเหมียวกลืนกุญแจอีกครั้ง</strong><p>เจ้าหน้าที่ขอให้ประชาชนงดนำกุญแจวิเศษมาโชว์ในโรงเตี๊ยม</p><strong>หนังสือห้องสมุดโหวตเอง</strong><p>ผลโหวตเลือกให้วันจันทร์เป็นวันหยุด แต่ยังไม่มีหนังสือเล่มใดสมัครเป็นผู้นำเมือง</p></aside>
          </div>
        </article>
      </WorldDialog>

      <WorldDialog open={modal === "board"} onOpenChange={(open) => !open && closeModal()} title="กระดานประกาศกิลด์ & เมือง" eyebrow="ทุกใบมีเรื่องเล่า · ทุกคนปักได้" wide>
        <details className="action-fold">
          <summary><Plus size={17} /> ปักใบประกาศใหม่</summary>
          {isAuthenticated ? <form className="world-form" onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = event.currentTarget; const values = new FormData(form); createNotice.mutate({ title: String(values.get("title")), body: String(values.get("body")), category: String(values.get("category")) }); form.reset(); }}>
            <label>ชื่อใบประกาศ<input name="title" minLength={4} maxLength={120} required placeholder="เช่น ตามหานักสำรวจที่ไม่กลัวผี" /></label>
            <label>หมวดหมู่<select name="category" defaultValue="ภารกิจย่อย"><option>ภารกิจย่อย</option><option>อาสาสมัคร</option><option>ตลาด</option><option>เรื่องแปลก</option></select></label>
            <label>รายละเอียด<textarea name="body" minLength={10} maxLength={800} required rows={4} placeholder="รางวัล สถานที่นัดหมาย และสิ่งที่ผู้รับภารกิจควรรู้…" /></label>
            <button className="primary-action" disabled={createNotice.isPending} type="submit"><Pin size={17} />{createNotice.isPending ? "กำลังตอกหมุด…" : "ปักลงกระดาน"}</button>
          </form> : <div className="login-nudge"><p>เข้าสู่ระบบเพื่อลงชื่อและปักประกาศที่คงอยู่ในเมือง</p><button className="primary-action" onClick={() => setModal("auth")}>เข้าสู่โลกก่อนปักประกาศ</button></div>}
        </details>
        {data.notices.length === 0 ? <div className="empty-state"><Pin size={30} /><p>กระดานยังว่าง ใบแรกอาจเป็นของคุณ</p></div> : <div className="notice-wall">{data.notices.map((notice) => <article className="notice-flyer" style={{ transform: `rotate(${notice.tilt}deg)` }} key={notice.id}><span className="real-pin" /><small>{notice.category}</small><h3>{notice.title}</h3><p>{notice.body}</p><footer><span>{notice.authorName}</span><time>{timeAgo(notice.createdAt)}</time></footer></article>)}</div>}
      </WorldDialog>

      <WorldDialog open={modal === "quest"} onOpenChange={(open) => !open && closeModal()} title={data.quest.title} eyebrow={data.quest.chapter} wide>
        <div className="quest-modal-grid">
          <section className="quest-brief"><span className="quest-sigil"><Swords size={34} /></span><p>{data.quest.description}</p><div className="large-mana"><span style={{ width: `${questPercent}%` }} /></div><div className="quest-modal-numbers"><strong>{data.quest.current} / {data.quest.target}</strong><span>เศษแสง · {questPercent}% ของผนึกได้รับการซ่อมแล้ว</span></div><h3>ส่งผลงานเข้าเควสต์</h3>{isAuthenticated ? <form className="world-form" onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = event.currentTarget; const values = new FormData(form); contribute.mutate({ text: String(values.get("text")), amount: Number(values.get("amount")) }); form.reset(); }}><label>คุณพบหรือสร้างอะไรไว้<textarea name="text" required minLength={6} maxLength={240} rows={3} placeholder="เล่าผลงานของตัวละครในหนึ่งถึงสองประโยค…" /></label><label>มานาที่ส่งมอบ (1–40)<input name="amount" type="number" min={1} max={40} defaultValue={10} required /></label><button className="primary-action" disabled={contribute.isPending} type="submit"><Send size={17} />{contribute.isPending ? "กำลังประทับบันทึก…" : "ส่งเข้าบันทึกผู้กล้า"}</button></form> : <button className="primary-action" onClick={() => setModal("auth")}>เข้าสู่โลกเพื่อส่งผลงาน</button>}</section>
          <section className="quest-log-full"><h3><Feather size={18} /> Adventurer’s Log <i>อัปเดตสด</i></h3>{data.logs.map((log) => <article key={log.id}><div><strong>{log.memberName}</strong><time>{timeAgo(log.createdAt)}</time></div><p>{log.text}</p><span>+{log.amount} มานา</span></article>)}</section>
        </div>
      </WorldDialog>

      <WorldDialog open={modal === "patch"} onOpenChange={(open) => !open && closeModal()} title="แพตช์ 1.8 · เสียงใต้ผนึก" eyebrow="ประกาศหอนาฬิกา ฉบับที่ 08">
        <div className="proclamation-full"><ScrollText size={42} /><p className="proclamation-intro">ด้วยพระราชอำนาจแห่งสภาผู้ดูแลนิทาน ณ บัดนี้ทางลัดใต้คลองคริสตัลเปิดให้นักเดินทางทุกสายสำรวจได้แล้ว</p><h3>สิ่งที่เพิ่มเข้ามา</h3><ul><li><strong>ทางลัดใต้คลองคริสตัล</strong> — พื้นที่โรลเพลย์ใหม่ 6 ห้อง พร้อมปริศนาน้ำขึ้นน้ำลง</li><li><strong>บ้านตัวละคร</strong> — ปักป้ายชื่อ จัดชั้นหนังสือ และเชิญเพื่อนเข้าเยี่ยมได้</li><li><strong>ระบบบันทึกเสียง</strong> — เก็บเสียงกระซิบจากโมเมนต์ที่คุณพบระหว่างเดินเมือง</li></ul><h3>การปรับสมดุล</h3><p>ลดโอกาสที่กาจะชนะไพ่โดยโกงลง 12% และเพิ่มรางวัลเควสต์ร่วมสำหรับสมาชิกที่เพิ่งมาถึง</p><footer>ลงนามโดย อาร์คอน วาเลน · ผู้รักษาเข็มนาฬิกา</footer></div>
      </WorldDialog>

      <WorldDialog open={modal === "events"} onOpenChange={(open) => !open && closeModal()} title="นาฬิกากิจกรรมประจำฤดูกาล" eyebrow="เทศกาล · งานสังสรรค์ · คืนเล่านิทาน">
        <div className="event-list-full">{data.events.map((event) => <article key={event.id}><div className="event-time"><CalendarDays size={20} /><strong>{new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(event.startsAt)}</strong></div><div><h3>{event.title}</h3><p>{event.description}</p><small><MapPin size={14} />{event.location} · {event.attending} คนลงชื่อ</small></div><button className={event.viewerJoined ? "joined-action" : "secondary-action"} disabled={toggleRsvp.isPending} onClick={() => protectedAction(() => toggleRsvp.mutate({ eventId: event.id }))}>{event.viewerJoined ? <><Check size={16} /> ลงชื่อแล้ว</> : "จองที่ของฉัน"}</button></article>)}</div>
      </WorldDialog>

      <WorldDialog open={modal === "patrons"} onOpenChange={(open) => !open && closeModal()} title="หอเกียรติยศผู้ร่วมสร้าง" eyebrow="น้ำใจที่ทำให้โคมเมืองไม่ดับ">
        <div className="patrons-full">{data.patrons.map((patron) => <article key={patron.id}><b>{String(patron.rank).padStart(2, "0")}</b><div><h3>{patron.name}</h3><p>{patron.title}</p></div><strong>{patron.contribution.toLocaleString("th-TH")} <small>เหรียญแสง</small></strong></article>)}</div>
      </WorldDialog>

      <WorldDialog open={modal === "members"} onOpenChange={(open) => !open && closeModal()} title="สมุดทะเบียนประชากร" eyebrow="ประตูเมือง · กิลด์ · ผู้ที่กำลังเดินนิทาน" wide>
        <div className="population-summary"><span><b>{data.stats.totalMembers}</b>สมาชิกทั้งหมด</span><span><b>{data.stats.onlineToday}</b>ออนไลน์วันนี้</span><span><b>{data.stats.onlineNow}</b>ออนไลน์ตอนนี้</span><span><b>{data.stats.mostOnlineEver}</b>ออนไลน์สูงสุด</span></div>
        <div className="guild-filter"><button className={!selectedGuild ? "active" : ""} onClick={() => setSelectedGuild(null)}>ทุกกิลด์</button>{Object.entries(guildInfo).map(([key, guild]) => <button key={key} className={selectedGuild === key ? "active" : ""} onClick={() => setSelectedGuild(key)}>{guild.label}</button>)}</div>
        <div className="member-roster">{data.members.filter((member) => !selectedGuild || member.guild === selectedGuild).map((member, index) => { const guild = guildInfo[member.guild]; const Icon = guild.icon; return <article key={member.id}><Portrait name={member.name ?? "นักเดินทาง"} palette={["violet", "ember", "moss", "gold", "sky"][index % 5]} /><div><h3>{member.name}</h3><span className={member.guild}><Icon size={13} />{guild.name}</span></div><small>{renderedAt - member.lastSignInAt.getTime() < 15 * 60_000 ? "อยู่ในเมือง" : `มาถึง ${timeAgo(member.createdAt)}`}</small></article>; })}</div>
      </WorldDialog>

      <WorldDialog open={modal === "tavern"} onOpenChange={(open) => !open && closeModal()} title="เสียงจากโรงเตี๊ยมกระดิ่งหยดน้ำ" eyebrow="กระทู้โรลเพลย์ · ข่าวลือ · บันทึกตัวละคร" wide>
        <details className="action-fold">
          <summary><Feather size={17} /> เขียนเรื่องเล่าเรื่องใหม่</summary>
          {isAuthenticated ? <form className="world-form" onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = event.currentTarget; const values = new FormData(form); createThread.mutate({ title: String(values.get("title")), content: String(values.get("content")) }); form.reset(); }}><label>ชื่อกระทู้<input name="title" minLength={6} maxLength={140} required placeholder="[RP] สิ่งที่เกิดขึ้นเมื่อเสียงระฆังดังครั้งสุดท้าย…" /></label><label>เปิดฉากเรื่องเล่า<textarea name="content" minLength={20} maxLength={3000} required rows={6} placeholder="บรรยายฉาก เสียง กลิ่น และสิ่งที่เปิดโอกาสให้สมาชิกคนอื่นร่วมเล่นต่อ…" /></label><button className="primary-action" disabled={createThread.isPending} type="submit"><Send size={17} />{createThread.isPending ? "กำลังส่งข่าวลือ…" : "เปิดกระทู้ในโรงเตี๊ยม"}</button></form> : <div className="login-nudge"><p>เข้าสู่ระบบเพื่อให้เรื่องเล่าจดจำนามปากกาของคุณ</p><button className="primary-action" onClick={() => setModal("auth")}>เข้าสู่โลกก่อนเขียน</button></div>}
        </details>
        <div className="thread-list-full">{data.threads.map((thread) => <button key={thread.id} onClick={() => openThread(thread)}><div><small>{thread.authorName} · {timeAgo(thread.createdAt)}</small><h3>{thread.title}</h3><p>{thread.excerpt}</p></div><span><MessageCircle size={16} />{thread.replies} คำตอบ<ChevronRight size={17} /></span></button>)}</div>
      </WorldDialog>

      <WorldDialog open={modal === "thread" && !!selectedThread} onOpenChange={(open) => !open && closeModal()} title={selectedThread?.title ?? "เรื่องเล่าในโรงเตี๊ยม"} eyebrow={selectedThread ? `${selectedThread.authorName} · ${timeAgo(selectedThread.createdAt)}` : undefined}>
        {selectedThread && <article className="thread-reading"><div className="thread-author"><Portrait name={selectedThread.authorName} palette="ember" /><div><strong>{selectedThread.authorName}</strong><span>ผู้เปิดฉาก · {selectedThread.replies} คำตอบ</span></div></div><p>{selectedThread.content}</p><button className="secondary-action" onClick={() => setModal("tavern")}><ChevronLeft size={16} /> กลับไปฟังเสียงทั้งหมด</button></article>}
      </WorldDialog>

      <WorldDialog open={modal === "moment" && !!selectedMoment} onOpenChange={(open) => !open && closeModal()} title={selectedMoment?.title ?? "โมเมนต์ประจำวัน"} eyebrow={selectedMoment ? `${selectedMoment.characterName} · ${selectedMoment.role}` : undefined}>
        {selectedMoment && <div className="moment-story"><div className={`moment-illustration ${selectedMoment.palette}`}><span className="story-moon"><Moon size={52} /></span><Portrait name={selectedMoment.characterName} palette={selectedMoment.palette} /><span className="wisp one" /><span className="wisp two" /><span className="wisp three" /></div><p>{selectedMoment.body}</p><small>{timeAgo(selectedMoment.createdAt)} · เสียงกระซิบจะคงอยู่จนกว่านิทานจะเลื่อนไป</small><div className="moment-navigation"><button className="secondary-action" onClick={() => { const index = data.moments.findIndex((item) => item.id === selectedMoment.id); setSelectedMoment(data.moments[(index - 1 + data.moments.length) % data.moments.length]); strike(420); }}><ChevronLeft size={17} /> ก่อนหน้า</button><span>{data.moments.findIndex((item) => item.id === selectedMoment.id) + 1} / {data.moments.length}</span><button className="secondary-action" onClick={() => { const index = data.moments.findIndex((item) => item.id === selectedMoment.id); setSelectedMoment(data.moments[(index + 1) % data.moments.length]); strike(480); }}>ถัดไป <ChevronRight size={17} /></button></div></div>}
      </WorldDialog>

      <WorldDialog open={modal === "auth"} onOpenChange={(open) => !open && closeModal()} title="นามของคุณยังไม่มีในสมุดทะเบียน" eyebrow="เข้าสู่โลกเพื่อทิ้งร่องรอยในนิทาน">
        <div className="auth-invitation"><span className="auth-gate"><Compass size={46} /></span><p>อ่านเมืองได้อิสระโดยไม่ต้องเข้าสู่ระบบ แต่การปักประกาศ เปิดกระทู้ ส่งเควสต์ และลงชื่อเทศกาลต้องใช้บัญชีเพื่อบันทึกข้อมูลให้คุณอย่างถาวร</p><button className="primary-action" onClick={() => login()}>เดินผ่านประตูด้วย Kimi <ChevronRight size={17} /></button><button className="text-action" onClick={closeModal}>อยู่ชมเมืองต่อก่อน</button></div>
      </WorldDialog>
    </main>
  );
}
