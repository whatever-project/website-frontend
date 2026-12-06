"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { LuArrowDown as ArrowDown, LuArrowRight as ArrowRight, LuCalendarDays as CalendarDays, LuCheck as Check, LuChevronDown as ChevronDown, LuCompass as Compass, LuKeyRound as KeyRound, LuLoaderCircle as LoaderCircle, LuLogIn as LogIn, LuLogOut as LogOut, LuMenu as Menu, LuMessageCircle as MessageCircle, LuMoon as Moon, LuOrbit as Orbit, LuPin as Pin, LuPlus as Plus, LuRadio as Radio, LuRotateCw as RotateCw, LuShieldAlert as ShieldAlert, LuSparkles as Sparkles, LuStar as Star, LuX as X } from "react-icons/lu";
import { Astrolabe, BenefactorConstellation, InkEtching, MoonProgress, Starfield } from "./observatory/Instruments";
import { AnomalyDialog, ArticleDialog, NoticeDialog, PatronRegistryDialog, StoryDialog, ThreadDialog } from "./observatory/Dialogs";
import type { Article, Thread } from "./observatory/types";
import { useMockAuth } from "../../_observatory/mockAuth";
import { useMockMutation } from "../../_observatory/useMockMutation";
import { useMockHome } from "../../_observatory3/community";

const formatEventDate = (date: Date) => new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(date);
const formatShortDate = (date: Date) => new Intl.DateTimeFormat("th-TH", { day: "2-digit", month: "short", timeZone: "UTC" }).format(date);
const formatTime = (date: Date) => new Intl.DateTimeFormat("th-TH", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(date);

export default function Home() {
  const home = useMockHome();
  const homeQuery = { isLoading: false, isError: false, data: home.data, refetch: () => {} };
  const { user, isAuthenticated, logout, login } = useMockAuth();
  const utils = { community: { home: { invalidate: async () => {} } } };
  const mapRef = useRef<HTMLDivElement>(null);
  const [storyIndex, setStoryIndex] = useState<number | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null);
  const [selectedNoticeId, setSelectedNoticeId] = useState<number | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [selectedArrivalId, setSelectedArrivalId] = useState<number | null>(null);
  const [selectedFactionId, setSelectedFactionId] = useState<number | null>(null);
  const [expandedDecree, setExpandedDecree] = useState<number | null>(null);
  const [activePatron, setActivePatron] = useState(0);
  const [registryOpen, setRegistryOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertVisible, setAlertVisible] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const pinNotice = useMockMutation((input: { title: string; detail: string; category: string }) => home.pinNotice(input, user?.name || undefined), {
    onSuccess: async (notice) => {
      await utils.community.home.invalidate();
      setNoticeOpen(false);
      setSelectedNoticeId(notice.id);
      setToast("ประกาศของคุณถูกแขวนบนเสาจัตุรัสแล้ว");
    },
  });
  const contribute = useMockMutation((input: { questId: number; amount: number }) => home.contribute(input, user?.name || undefined), {
    onSuccess: async (result) => {
      await utils.community.home.invalidate();
      setToast(result.contributed > 0 ? `ส่งแสงสำเร็จ ${result.contributed} หน่วย วงแหวนสว่างขึ้นแล้ว` : "เควสต์นี้สมบูรณ์แล้ว ขอบคุณผู้ถือแสง");
    },
    onError: (error) => setToast(error.message || "ส่งแสงไม่สำเร็จ โปรดลองอีกครั้ง"),
  });

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function openPinNotice() {
    if (!isAuthenticated) {
      setToast("เข้าสู่ระบบก่อนปักประกาศ เพื่อให้สมาชิกรู้จักผู้เขียน");
      login();
      return;
    }
    setNoticeOpen(true);
  }

  function sendLight(questId: number) {
    if (!isAuthenticated) {
      setToast("เข้าสู่ระบบเพื่อบันทึกแสงของคุณใน Star-Log");
      login();
      return;
    }
    contribute.mutate({ questId, amount: 1 });
  }

  function makeRipple(event: PointerEvent<HTMLDivElement>) {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const ripple = { id: Date.now(), x: event.clientX - rect.left, y: event.clientY - rect.top };
    setRipples((current) => [...current.slice(-4), ripple]);
    window.setTimeout(() => setRipples((current) => current.filter((item) => item.id !== ripple.id)), 320);
  }

  const data = homeQuery.data;
  const mainArticle = data.articles.find((article) => article.isMain === 1) ?? data.articles[0];
  const subArticles = data.articles.filter((article) => article.id !== mainArticle?.id).slice(0, 2);
  const selectedNotice = data.notices.find((notice) => notice.id === selectedNoticeId) ?? null;
  const selectedEvent = data.events.find((event) => event.id === selectedEventId) ?? data.events[0];
  const selectedArrival = data.arrivals.find((arrival) => arrival.id === selectedArrivalId) ?? data.arrivals[0];
  const selectedFaction = data.factions.find((faction) => faction.id === selectedFactionId) ?? data.factions[0];
  const patronPoints = data.patrons.map((patron) => ({ x: patron.pointX, y: patron.pointY }));

  return (
    <div className="observatory-shell" id="top" ref={mapRef} onPointerDown={makeRipple}>
      <Starfield />
      <svg className="grain-filter" aria-hidden="true"><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter></svg>
      <div className="grain-layer" aria-hidden="true" />
      {ripples.map((ripple) => <i key={ripple.id} className="star-ripple" style={{ left: ripple.x, top: ripple.y }} />)}

      {alertVisible && <section className="anomaly-banner" aria-label="คำเตือนสุริยุปราคา">
        <svg viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 51 176 44 199 22 232 47 393 41 421 10 449 44 604 35 631 57 661 33 841 40 873 16 901 42 1200 30" /><path d="m603 0-12 22 20 11-18 37M418 0l9 18-15 18M866 0l-4 24 18 14" /></svg>
        <span className="anomaly-label"><ShieldAlert /> ASTRAL ANOMALY</span>
        <button className="anomaly-copy" onClick={() => setAlertOpen(true)}><strong>สุริยุปราคาผิดวงโคจร</strong><span>วงแหวนวินาศแตกเป็น 7 ชั้น · งดคาถาเคลื่อนย้ายคืนนี้</span><ArrowRight /></button>
        <button className="icon-button anomaly-close" aria-label="ปิดแถบคำเตือน" onClick={() => setAlertVisible(false)}><X /></button>
      </section>}

      <header className="observatory-header">
        <a className="wordmark" href="#top" aria-label="Nocterra กลับด้านบน"><Orbit /><span>NOCTERRA<small>Celestial Observatory</small></span></a>
        <nav className={mobileNav ? "main-nav is-open" : "main-nav"} aria-label="เมนูหลัก">
          <a href="#chronicle" onClick={() => setMobileNav(false)}>จดหมายเหตุ</a>
          <a href="#quests" onClick={() => setMobileNav(false)}>เควสต์ร่วม</a>
          <a href="#square" onClick={() => setMobileNav(false)}>จัตุรัส</a>
          <a href="#calendar" onClick={() => setMobileNav(false)}>ปฏิทิน</a>
          <a href="#stream" onClick={() => setMobileNav(false)}>สายธารเรื่องเล่า</a>
        </nav>
        <div className="header-actions">
          {isAuthenticated ? <div className="account-menu"><span><i />{user?.name || "นักเดินทาง"}</span><button className="icon-button" onClick={logout} aria-label="ออกจากระบบ"><LogOut /></button></div> : <button className="login-link" onClick={login}><LogIn /> เข้าสู่หอดูดาว</button>}
          <button className="icon-button mobile-menu" aria-expanded={mobileNav} aria-label={mobileNav ? "ปิดเมนู" : "เปิดเมนู"} onClick={() => setMobileNav((value) => !value)}>{mobileNav ? <X /> : <Menu />}</button>
        </div>
      </header>

      <main className="celestial-map">
        <svg className="celestial-paths" viewBox="0 0 1400 2900" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-60 410C312 98 847 132 1464 520" />
          <path d="M-100 1120C365 740 885 1050 1470 782" />
          <path d="M-80 1710C372 1340 924 1620 1450 1400" />
          <path d="M-80 2290C411 1930 926 2290 1480 1950" />
          <circle cx="215" cy="250" r="5" /><circle cx="1100" cy="280" r="4" /><circle cx="1135" cy="948" r="6" /><circle cx="260" cy="1520" r="4" /><circle cx="1080" cy="2120" r="5" />
        </svg>

        <section className="moments-region" aria-labelledby="moments-title">
          <div className="section-caption"><span>SCRYING ORBS</span><h2 id="moments-title">Magical Moments</h2><p>เรื่องราวรายวันจากเลนส์ของเหล่าตัวละคร</p></div>
          <div className="moments-arc">
            {data.moments.slice(0, 6).map((moment, index) => <button key={moment.id} className="moment-orb" style={{ "--arc-y": `${[24, 5, -5, -5, 5, 24][index]}px`, "--orb-delay": `${index * 30}ms` } as CSSProperties} onClick={() => setStoryIndex(index)} aria-label={`เปิดเรื่องของ ${moment.characterName}`}><span className="orb-glass"><i>{moment.avatarMark}</i></span><strong>{moment.characterName}</strong><small>{moment.mood}</small></button>)}
          </div>
          <div className="arc-instruction"><Sparkles /> แตะเลนส์เพื่อมองเข้าไปในช่วงเวลาของพวกเขา</div>
        </section>

        <section className="hero-region" aria-labelledby="world-title">
          <div className="hero-copy">
            <span className="hero-overline">A ROLEPLAY ATLAS · EST. 2019</span>
            <h1 id="world-title"><span>NOCTERRA</span>หอดูดาวแห่ง<br />เอเธอร์ไร้ขอบ</h1>
            <p>เมืองที่ทุกเรื่องเล่าถูกจารึกเป็นดาว และทุกตัวละครเปลี่ยนวงโคจรของโลกได้</p>
            <a className="hero-link" href="#chronicle">อ่านฟ้าฉบับคืนนี้ <ArrowDown /></a>
            <div className="sky-coordinates"><span>RA 23h 09m 17s</span><span>DEC +61° 42′ 06″</span><span>SKY: ECLIPSED</span></div>
          </div>
          <div className="population-instrument">
            <Astrolabe rotation={rotation}>
              <div className="population-core"><span>POPULUS</span><strong>{data.stats?.totalMembers.toLocaleString("th-TH") ?? "—"}</strong><small>ชีวิตใต้ฟ้าเดียวกัน</small></div>
              {data.stats && <div className="population-values"><div className="pop-north"><strong>{data.stats.onlineToday}</strong><span>มาเยือนวันนี้</span></div><div className="pop-east"><strong>{data.stats.onlineNow}</strong><span>ออนไลน์ขณะนี้</span></div><div className="pop-south"><strong>{data.stats.mostOnlineEver}</strong><span>มากสุดที่เคยบันทึก</span></div><div className="pop-west"><strong>7</strong><span>วงโคจรหลัก</span></div></div>}
            </Astrolabe>
            <button className="dial-control" onClick={() => setRotation((value) => value + 15)}><RotateCw /> หมุนมาตรวัดประชากร <span>{rotation}°</span></button>
          </div>
        </section>

        <div className="map-band chronicle-quest-band">
          <section className="chronicle-region" id="chronicle" aria-labelledby="chronicle-title">
            <div className="brass-reading-stand" aria-hidden="true"><i /><i /></div>
            <div className="broadsheet">
              <svg className="paper-noise" aria-hidden="true"><rect width="100%" height="100%" filter="url(#grain)" /></svg>
              <header className="newspaper-masthead"><span>ฉบับที่ ๒๔๗ · คืนเงาผิดวงโคจร</span><h2 id="chronicle-title">The Celestial Chronicle</h2><p>จดหมายเหตุแห่งนคร · ราคาหนึ่งเรื่องเล่าที่ไม่เคยบอกใคร</p></header>
              {mainArticle ? <div className="front-page">
                <div className="lead-story"><span className="story-label">{mainArticle.category}</span><button onClick={() => setSelectedArticle(mainArticle)}><h3>{mainArticle.headline}</h3></button><p>{mainArticle.excerpt}</p><button className="ink-link" onClick={() => setSelectedArticle(mainArticle)}>อ่านพาดหัวฉบับเต็ม <ArrowRight /></button></div>
                <div className="etching-frame"><InkEtching /><span>ภาพประกอบ: ดาวหางที่ไม่มีชื่อเหนือหอนาฬิกา</span></div>
              </div> : <p className="empty-note">ยังไม่มีจดหมายเหตุฉบับใหม่</p>}
              <div className="sub-stories">{subArticles.map((article) => <button key={article.id} onClick={() => setSelectedArticle(article)}><span>{article.category}</span><strong>{article.headline}</strong><small>{article.excerpt}</small></button>)}</div>
            </div>
          </section>

          <section className="quest-region" id="quests" aria-labelledby="quest-title">
            <div className="section-caption section-caption--left"><span>COMMUNITY MAIN QUESTS</span><h2 id="quest-title">วงโคจรที่เราต้องไขไปด้วยกัน</h2><p>ทุกการกระทำของตัวละครเติมแสงให้เนื้อเรื่องหลักจริง</p></div>
            <div className="quest-list">
              {data.quests.length === 0 && <p className="empty-note">ยังไม่มีเควสต์ร่วมในคืนนี้</p>}
              {data.quests.map((quest, index) => <article className="quest-entry" key={quest.id}>
                <div className="quest-index">0{index + 1}</div>
                <div className="quest-copy"><span>{quest.phaseLabel}</span><h3>{quest.title}</h3><p>{quest.description}</p><MoonProgress value={quest.current} target={quest.target} /><div className="quest-meta"><span>{quest.current} / {quest.target} แสง</span><button onClick={() => sendLight(quest.id)} disabled={contribute.isPending || quest.current >= quest.target}>{quest.current >= quest.target ? <Check /> : <Plus />}{quest.current >= quest.target ? "สำเร็จแล้ว" : "ถ่ายทอดแสง"}</button></div></div>
              </article>)}
            </div>
            <aside className="star-log" aria-labelledby="starlog-title"><div className="star-log-heading"><span><Radio /> LIVE</span><h3 id="starlog-title">Star-Log</h3></div><div className="log-stream">{data.logs.length === 0 ? <p>รอการจารึกแสงครั้งแรก</p> : data.logs.slice(0, 5).map((log) => <div key={log.id}><i /><p><strong>{log.userName}</strong> {log.action}</p><time>{formatTime(log.createdAt)}</time></div>)}</div></aside>
          </section>
        </div>

        <div className="map-band square-calendar-band">
          <section className="notice-region" id="square" aria-labelledby="notice-title">
            <div className="section-caption section-caption--left"><span>TOWN SQUARE NOTICE PILLAR</span><h2 id="notice-title">เสาประกาศกลางจัตุรัส</h2><p>ปักเรื่องที่อยากชวนผู้อื่น—แผนการ์ดไม่จำเป็นต้องตรง</p></div>
            <div className="notice-pillar">
              <div className="pillar-rings" aria-hidden="true"><i /><i /><i /></div>
              {data.notices.length === 0 && <p className="empty-note">เสายังว่าง ประกาศของคุณจะเป็นดวงแรก</p>}
              {data.notices.slice(0, 7).map((notice, index) => {
                const angle = (index / Math.min(data.notices.length, 7)) * Math.PI * 2 - Math.PI / 2;
                const radius = index % 2 === 0 ? 41 : 36;
                return <button key={notice.id} className={selectedNoticeId === notice.id ? "parchment-tag is-selected" : "parchment-tag"} style={{ "--notice-left": `${50 + Math.cos(angle) * radius}%`, "--notice-top": `${50 + Math.sin(angle) * radius}%`, "--tag-angle": `${notice.angle}deg` } as CSSProperties} onClick={() => setSelectedNoticeId(notice.id)}><span>{notice.category}</span><strong>{notice.title}</strong><small>โดย {notice.authorName}</small></button>;
              })}
              <div className="pillar-core">
                {selectedNotice ? <div className="notice-reading"><button className="icon-button" aria-label="ปิดรายละเอียดประกาศ" onClick={() => setSelectedNoticeId(null)}><X /></button><span>{selectedNotice.category}</span><h3>{selectedNotice.title}</h3><p>{selectedNotice.detail}</p><small>ปักโดย {selectedNotice.authorName}</small></div> : <><Pin /><h3>มีเรื่องจะบอกชาวนคร?</h3><p>ร้านค้า การรับสมัคร หรือพล็อตใหม่ ล้วนมีที่บนวงแหวนนี้</p></>}
                <button className="brass-button" onClick={openPinNotice}><Plus /> ปักประกาศใหม่</button>
              </div>
            </div>
          </section>

          <section className="calendar-region" id="calendar" aria-labelledby="calendar-title">
            <div className="section-caption section-caption--left"><span>ASTRONOMICAL CALENDAR</span><h2 id="calendar-title">วงล้อจันทราและนัดหมาย</h2><p>เลือกจุดดาวบนวงล้อเพื่ออ่านรายละเอียดเทศกาล</p></div>
            {data.events.length === 0 ? <p className="empty-note">ฟ้ายังไม่กำหนดเทศกาลใหม่</p> : <div className="calendar-composition">
              <div className="calendar-dial">
                <div className="calendar-moon" aria-hidden="true"><Moon /><span>{selectedEvent?.moonPhase}</span></div>
                {data.events.map((event, index) => {
                  const angle = (index / data.events.length) * Math.PI * 2 - Math.PI / 2;
                  return <button key={event.id} className={selectedEvent?.id === event.id ? "event-node is-active" : "event-node"} style={{ left: `${50 + Math.cos(angle) * 43}%`, top: `${50 + Math.sin(angle) * 43}%` }} onClick={() => setSelectedEventId(event.id)} aria-label={`${event.title}, ${formatShortDate(event.eventDate)}`}><i /><span>{formatShortDate(event.eventDate)}</span></button>;
                })}
              </div>
              {selectedEvent && <article className="event-reading" key={selectedEvent.id}><span><CalendarDays /> {formatEventDate(selectedEvent.eventDate)} น.</span><h3>{selectedEvent.title}</h3><p>{selectedEvent.description}</p><div><Compass /> {selectedEvent.location}</div><small>MOON PHASE · {selectedEvent.moonPhase}</small></article>}
            </div>}
          </section>
        </div>

        <div className="map-band decree-patron-band">
          <section className="decree-region" id="decree" aria-labelledby="decree-title">
            <div className="section-caption section-caption--left"><span>OBSERVATORY DECREE</span><h2 id="decree-title">บันทึกการปรับแกนฟ้า</h2><p>Astral Alignment Notes · การเปลี่ยนแปลงระบบล่าสุด</p></div>
            <div className="decree-list">{data.decrees.length === 0 && <p className="empty-note">ยังไม่มีกฤษฎีกาใหม่</p>}{data.decrees.map((decree) => {
              const expanded = expandedDecree === decree.id;
              return <article key={decree.id} className={expanded ? "decree-entry is-open" : "decree-entry"}><button aria-expanded={expanded} onClick={() => setExpandedDecree(expanded ? null : decree.id)}><span className="decree-version">{decree.version}</span><span><small>กฤษฎีกาหอดูดาว</small><strong>{decree.title}</strong></span><ChevronDown /></button><div className="decree-body" hidden={!expanded}><p>{decree.body}</p><span>ลงนามโดยสภาผู้รักษาวงแหวน</span></div></article>;
            })}</div>
          </section>

          <section className="patron-region" id="patrons" aria-labelledby="patron-title">
            <div className="section-caption section-caption--left"><span>CONSTELLATION OF BENEFACTORS</span><h2 id="patron-title">กลุ่มดาวผู้ถือแสง</h2><p>ห้าดวงที่ให้ทองคำเปลว หมึก และเวลาแก่โลกใบนี้</p></div>
            {data.patrons.length === 0 ? <p className="empty-note">กลุ่มดาวผู้อุปถัมภ์ยังรอการค้นพบ</p> : <div className="patron-constellation" onMouseLeave={() => setActivePatron(0)}>
              <BenefactorConstellation points={patronPoints} activeIndex={activePatron} />
              {data.patrons.map((patron, index) => <button key={patron.id} className={activePatron === index ? "patron-star is-active" : "patron-star"} style={{ left: `${patron.pointX}%`, top: `${patron.pointY}%` }} onMouseEnter={() => setActivePatron(index)} onFocus={() => setActivePatron(index)} onClick={() => setActivePatron(index)} aria-label={`${patron.name}, ${patron.tier}`}><Star /><span><strong>{patron.name}</strong><small>{patron.tier}</small></span></button>)}
              <div className="patron-engraving"><span>GOLD LEAF REGISTRY</span><p>{data.patrons[activePatron]?.dedication}</p></div>
            </div>}
            <button className="celestial-key" onClick={() => setRegistryOpen(true)}><KeyRound /> ใช้กุญแจเปิดทะเบียนผู้อุปถัมภ์ทั้งหมด <ArrowRight /></button>
          </section>
        </div>

        <section className="thread-region" id="stream" aria-labelledby="stream-title">
          <div className="stream-heading"><div className="section-caption section-caption--left"><span>THE ASTRAL CURRENT</span><h2 id="stream-title">สายธารเรื่องเล่าล่าสุด</h2></div><p>บทสนทนาไหลผ่านหอดูดาวไม่ตรงเส้น<br />เพราะทุกเรื่องล้วนดึงดูดเรื่องอื่นอยู่เสมอ</p></div>
          <div className="thread-current">
            {data.threads.length === 0 && <p className="empty-note">สายธารนิ่งสงบ เรื่องเล่าเรื่องแรกกำลังรอผู้เขียน</p>}
            {data.threads.map((thread, index) => <button key={thread.id} className="thread-entry" style={{ "--thread-offset": `${[0, 42, 12, 58, 20][index % 5]}px` } as CSSProperties} onClick={() => setSelectedThread(thread)}><span className="thread-node"><i />{String(index + 1).padStart(2, "0")}</span><span className="thread-copy"><small>{thread.category}</small><strong>{thread.title}</strong><span>{thread.excerpt}</span></span><span className="thread-meta"><span>โดย {thread.authorName}</span><span><MessageCircle /> {thread.replies}</span><ArrowRight /></span></button>)}
          </div>
        </section>

        <div className="map-band census-band">
          <section className="arrival-region" id="arrivals" aria-labelledby="arrival-title">
            <div className="section-caption section-caption--left"><span>NEW ARRIVALS</span><h2 id="arrival-title">ดาวที่เพื่อนขอบฟ้า</h2><p>สมาชิกใหม่ ค้นพบครั้งแรกโดยกล้องส่องทางไกล</p></div>
            <div className="arrival-sky">
              <svg viewBox="0 0 400 180" preserveAspectRatio="none" aria-hidden="true"><path d="M30 122 119 46 221 115 359 36" /><path d="M119 46 221 42 359 36" /></svg>
              {data.arrivals.length === 0 && <p className="empty-note">ยังไม่มีดาวใหม่ในคืนนี้</p>}
              {data.arrivals.map((arrival, index) => <button key={arrival.id} className={selectedArrival?.id === arrival.id ? "arrival-star is-active" : "arrival-star"} style={{ "--arrival-x": `${[7, 29, 55, 87][index % 4]}%`, "--arrival-y": `${[64, 21, 60, 14][index % 4]}%` } as CSSProperties} onClick={() => setSelectedArrivalId(arrival.id)}><span>{arrival.avatarMark}</span><strong>{arrival.name}</strong></button>)}
            </div>
            {selectedArrival && <div className="arrival-reading"><Sparkles /><p><strong>{selectedArrival.name}</strong><br />{selectedArrival.descriptor}</p><span>NEW STAR · CONFIRMED</span></div>}
          </section>

          <section className="faction-region" id="factions" aria-labelledby="faction-title">
            <div className="section-caption section-caption--left"><span>ZODIAC OF ROLES</span><h2 id="faction-title">ตราแห่งเผ่าและลำดับชั้น</h2><p>เลือกตราเพื่ออ่านคำปฏิญาณของแต่ละวงโคจร</p></div>
            <div className="faction-orbit">
              {data.factions.length === 0 && <p className="empty-note">ยังไม่มีตราประจำกลุ่ม</p>}
              {data.factions.map((faction, index) => <button key={faction.id} className={selectedFaction?.id === faction.id ? "faction-crest is-active" : "faction-crest"} style={{ "--crest-angle": `${index * 18 - 36}deg`, "--crest-y": `${[34, 8, 0, 8, 34][index % 5]}px` } as CSSProperties} onClick={() => setSelectedFactionId(faction.id)}><span>{faction.crest}</span><strong>{faction.name}</strong><small>{faction.kind} · {faction.memberCount}</small></button>)}
            </div>
            {selectedFaction && <div className="faction-reading" key={selectedFaction.id}><span>{selectedFaction.crest}</span><blockquote>“{selectedFaction.motto}”</blockquote><p>{selectedFaction.name} · {selectedFaction.memberCount} ชีวิต</p></div>}
          </section>
        </div>

        <footer className="observatory-footer">
          <div><Orbit /><strong>NOCTERRA</strong><span>ทุกเรื่องเล่าคือพิกัดที่เราไม่เดินเพียงลำพัง</span></div>
          <nav aria-label="เมนูท้ายหน้า"><a href="#arrivals">สมาชิกใหม่</a><a href="#factions">เผ่าและลำดับชั้น</a><a href="#decree">กฤษฎีกา</a><a href="#top">กลับสู่ฟ้า <ArrowRight /></a></nav>
          <p>ฟ้าคืนนี้จารึกโดยชุมชน · The Celestial Chronicle MMXXVI</p>
        </footer>
      </main>

      <StoryDialog moments={data.moments} index={storyIndex} onChange={setStoryIndex} onClose={() => setStoryIndex(null)} />
      <ArticleDialog article={selectedArticle} onClose={() => setSelectedArticle(null)} />
      <ThreadDialog thread={selectedThread} onClose={() => setSelectedThread(null)} />
      <AnomalyDialog open={alertOpen} onOpenChange={setAlertOpen} />
      <NoticeDialog open={noticeOpen} onOpenChange={setNoticeOpen} pending={pinNotice.isPending} error={pinNotice.error?.message ?? null} onSubmit={(input) => pinNotice.mutate(input)} />
      <PatronRegistryDialog open={registryOpen} onOpenChange={setRegistryOpen} patrons={home.patrons} />
      <div className={toast ? "observatory-toast is-visible" : "observatory-toast"} role="status" aria-live="polite"><Sparkles />{toast}<button className="icon-button" onClick={() => setToast(null)} aria-label="ปิดข้อความ"><X /></button></div>
    </div>
  );
}
