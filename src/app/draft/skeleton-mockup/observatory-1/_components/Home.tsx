"use client";

import { useMemo, useState, type FormEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { LuTriangleAlert as AlertTriangle, LuArrowLeft as ArrowLeft, LuArrowRight as ArrowRight, LuArrowUpRight as ArrowUpRight, LuBookOpen as BookOpen, LuCalendarCheck as CalendarCheck, LuCheck as Check, LuChevronLeft as ChevronLeft, LuChevronRight as ChevronRight, LuCompass as Compass, LuCrown as Crown, LuLogIn as LogIn, LuMapPin as MapPin, LuPin as Pin, LuSearch as Search, LuShieldCheck as ShieldCheck, LuSparkles as Sparkles } from "react-icons/lu";
import { toast, Toaster } from "../../_observatory/toast";
import { useMockAuth } from "../../_observatory/mockAuth";
import { useMockCommunity } from "../../_observatory/useMockCommunity";
import type { Article, Moment, Notice, Post, Quest } from "../../_observatory/community";
import { DISPATCH_IMAGE, avatarFor, formatDate, noticeLabels, relativeTime } from "../../_observatory/chronicle";
import { SiteHeader } from "./SiteHeader";
import { ChartBackdrop } from "./CelestialInstruments";
import {
  AlmanacSection,
  BulletinSection,
  CensusSection,
  ChronicleFooter,
  MomentsSection,
  NewspaperSection,
  QuestSection,
} from "./ChronicleSections";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../_observatory/dialog";
import "../_styles/observatory.css";

export default function Home() {
  const { isAuthenticated, user, login } = useMockAuth();
  const { data, createNotice, contributeQuest, toggleRsvp } = useMockCommunity();
  const authorName = user?.name || "นักเดินทางนิรนาม";

  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [selectedMoment, setSelectedMoment] = useState<number | null>(null);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [noticeError, setNoticeError] = useState("");
  const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);
  const [contribution, setContribution] = useState("");
  const [questError, setQuestError] = useState("");
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [patronsOpen, setPatronsOpen] = useState(false);
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);

  function handleRsvp(eventId: number) {
    const result = toggleRsvp(eventId);
    if ("error" in result) toast.error(result.error);
    else toast.success(result.attending ? "ลงชื่อเข้าร่วมกิจกรรมแล้ว" : "ยกเลิกการเข้าร่วมเรียบร้อย");
  }

  function requireAuth(action: () => void) {
    if (isAuthenticated) action();
    else setAuthPromptOpen(true);
  }

  function submitNotice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNoticeError("");
    const form = new FormData(event.currentTarget);
    const message = createNotice({
      title: String(form.get("title") || ""),
      body: String(form.get("body") || ""),
      category: form.get("category") as "plot" | "shop" | "recruit" | "other",
    }, authorName);
    if (message) { setNoticeError(message); return; }
    setNoticeOpen(false);
    toast.success("ปักประกาศบนกระดานเรียบร้อยแล้ว");
  }

  function submitContribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedQuest) return;
    setQuestError("");
    const message = contributeQuest(selectedQuest.id, contribution, authorName);
    if (message) { setQuestError(message); return; }
    setSelectedQuest(null);
    setContribution("");
    toast.success("เรื่องเล่าของคุณถูกเพิ่มลงในภารกิจแล้ว");
  }

  const searchResults = useMemo(() => {
    if (!data || searchQuery.trim().length < 2) return { articles: [], notices: [], posts: [] };
    const query = searchQuery.trim().toLocaleLowerCase("th");
    const matches = (...values: string[]) => values.join(" ").toLocaleLowerCase("th").includes(query);
    return {
      articles: data.articles.filter((item) => matches(item.headline, item.excerpt, item.category)).slice(0, 4),
      notices: data.notices.filter((item) => matches(item.title, item.body, item.authorName)).slice(0, 4),
      posts: data.posts.filter((item) => matches(item.title, item.excerpt, item.board)).slice(0, 4),
    };
  }, [data, searchQuery]);
  const searchCount = searchResults.articles.length + searchResults.notices.length + searchResults.posts.length;
  const activeMoment: Moment | null = data && selectedMoment !== null ? data.moments[selectedMoment] ?? null : null;

  function createStarlightRipple(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ripple = { id: Date.now(), x: event.clientX, y: event.clientY };
    setRipples((current) => [...current.slice(-4), ripple]);
    window.setTimeout(() => setRipples((current) => current.filter((item) => item.id !== ripple.id)), 360);
  }

  return (
    <div className="world-shell" onPointerDown={createStarlightRipple}>
      <Toaster position="bottom-center" toastOptions={{ className: "chronicle-toast" }} />
      {ripples.map((ripple) => <span className="starlight-ripple" key={ripple.id} style={{ left: ripple.x, top: ripple.y }} aria-hidden="true" />)}
      {data.emergency && (
        <section className="emergency-dispatch" aria-label="ประกาศเหตุฉุกเฉิน">
          <span className="emergency-shard emergency-shard--one" aria-hidden="true" />
          <span className="emergency-shard emergency-shard--two" aria-hidden="true" />
          <div className="emergency-inner">
            <span className="wax-seal"><AlertTriangle size={20} /></span>
            <span className="dispatch-label">ASTRAL ANOMALY<small>ECLIPSE ALERT · PRIORITY I</small></span>
            <p><strong>{data.emergency.title}</strong><span>{data.emergency.summary}</span></p>
            <button type="button" onClick={() => setEmergencyOpen(true)}>เปิดประกาศสุริยุปราคา <ArrowUpRight size={17} /></button>
          </div>
        </section>
      )}

      <div className="observatory-container">
        <SiteHeader onSearch={() => setSearchOpen(true)} />
        <MomentsSection moments={data.moments} onSelect={setSelectedMoment} />

        <main id="chronicle" className="chronicle-main">
          <ChartBackdrop />
          <div className="primary-orbit">
            <NewspaperSection articles={data.articles} onSelect={setSelectedArticle} />
            <QuestSection data={data} onContribute={(quest) => requireAuth(() => { setSelectedQuest(quest); setQuestError(""); })} />
          </div>

          <BulletinSection notices={data.notices} onPin={() => requireAuth(() => { setNoticeOpen(true); setNoticeError(""); })} onSelect={setSelectedNotice} />
          <AlmanacSection data={data} onRsvp={(eventId) => requireAuth(() => handleRsvp(eventId))} onPost={setSelectedPost} />
          <CensusSection data={data} onAllPatrons={() => setPatronsOpen(true)} />
        </main>
        <ChronicleFooter onGuidelines={() => setGuidelinesOpen(true)} />
      </div>

      <Dialog open={emergencyOpen} onOpenChange={setEmergencyOpen}>
        <DialogContent className="dialog-paper emergency-dialog">
          <DialogHeader>
            <span className="dialog-eyebrow">OBSERVATORY EMERGENCY · ECLIPSE PROTOCOL</span>
            <DialogTitle>{data.emergency?.title}</DialogTitle>
            <DialogDescription>{data.emergency?.location} · ออกประกาศ {data.emergency ? formatDate(data.emergency.issuedAt, true) : ""}</DialogDescription>
          </DialogHeader>
          <div className="emergency-instructions"><AlertTriangle size={23} /><p>{data.emergency?.instructions}</p></div>
          <div className="emergency-rules"><span>อย่าตอบเสียงเรียกจากหมอก</span><span>พกนาฬิกาทรายหรือเข็มทิศ</span><span>รายงานเหตุผิดปกติต่อผู้พิทักษ์</span></div>
          <DialogFooter><button type="button" className="seal-button" onClick={() => setEmergencyOpen(false)}><Check size={17} /> รับทราบประกาศ</button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedArticle} onOpenChange={(open) => !open && setSelectedArticle(null)}>
        <DialogContent className="dialog-paper article-dialog">
          <DialogHeader>
            <span className="dialog-eyebrow">{selectedArticle?.category} · THE CELESTIAL CHRONICLE</span>
            <DialogTitle>{selectedArticle?.headline}</DialogTitle>
            <DialogDescription>{selectedArticle?.authorName} · {selectedArticle ? formatDate(selectedArticle.publishedAt) : ""}</DialogDescription>
          </DialogHeader>
          {selectedArticle?.isMain && <img className="dialog-article-image" src={DISPATCH_IMAGE} alt="นครเอเธอร์มัวร์ภายใต้กวางเงิน" />}
          <p className="article-dialog-lede">{selectedArticle?.excerpt}</p>
          <div className="article-full-copy">{selectedArticle?.body.split("\n").filter(Boolean).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        </DialogContent>
      </Dialog>

      <Dialog open={activeMoment !== null} onOpenChange={(open) => !open && setSelectedMoment(null)}>
        <DialogContent className="moment-dialog">
          {activeMoment && (
            <>
              <div className="moment-dialog-image"><img src={avatarFor(activeMoment.avatarKey)} alt={`ภาพของ ${activeMoment.characterName}`} /></div>
              <div className="moment-dialog-copy">
                <DialogHeader>
                  <span className="dialog-eyebrow">SCRYING ORB · {relativeTime(activeMoment.createdAt)}</span>
                  <DialogTitle>{activeMoment.characterName}</DialogTitle>
                  <DialogDescription><MapPin size={14} /> {activeMoment.location}</DialogDescription>
                </DialogHeader>
                <blockquote>“{activeMoment.status}”</blockquote>
                <div className="moment-navigation">
                  <button type="button" onClick={() => setSelectedMoment((selectedMoment! - 1 + data.moments.length) % data.moments.length)} aria-label="เรื่องก่อนหน้า"><ChevronLeft size={20} /> ก่อนหน้า</button>
                  <span>{selectedMoment! + 1} / {data.moments.length}</span>
                  <button type="button" onClick={() => setSelectedMoment((selectedMoment! + 1) % data.moments.length)} aria-label="เรื่องถัดไป">ถัดไป <ChevronRight size={20} /></button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={noticeOpen} onOpenChange={setNoticeOpen}>
        <DialogContent className="dialog-paper form-dialog">
          <DialogHeader>
            <span className="dialog-eyebrow">TOWN SQUARE NOTICE PILLAR</span>
            <DialogTitle>เขียนประกาศฉบับใหม่</DialogTitle>
            <DialogDescription>ประกาศจะปรากฏต่อสาธารณะและบันทึกไว้ในทะเบียนชุมชน</DialogDescription>
          </DialogHeader>
          <form onSubmit={submitNotice} className="ink-form">
            <label>หัวข้อประกาศ<input name="title" required minLength={4} maxLength={120} placeholder="เช่น รับสมัครผู้ร่วมสำรวจหอนาฬิกา" /></label>
            <label>หมวดประกาศ<select name="category" defaultValue="plot"><option value="plot">พล็อตเรื่อง</option><option value="shop">ร้านค้า</option><option value="recruit">รับสมัคร</option><option value="other">ทั่วไป</option></select></label>
            <label>รายละเอียด<textarea name="body" required minLength={12} maxLength={700} rows={5} placeholder="เล่าสิ่งที่ต้องการ เวลา สถานที่ และวิธีเข้าร่วม…" /></label>
            {noticeError && <p className="form-error" role="alert">{noticeError}</p>}
            <DialogFooter><button type="submit" className="seal-button" ><Pin size={17} /> ประทับตราและปักประกาศ</button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedNotice} onOpenChange={(open) => !open && setSelectedNotice(null)}>
        <DialogContent className="dialog-paper notice-dialog">
          <DialogHeader>
            <span className="dialog-eyebrow">{selectedNotice ? noticeLabels[selectedNotice.category] : ""} · กระดานประกาศสาธารณะ</span>
            <DialogTitle>{selectedNotice?.title}</DialogTitle>
            <DialogDescription>โดย {selectedNotice?.authorName} · {selectedNotice ? relativeTime(selectedNotice.createdAt) : ""}</DialogDescription>
          </DialogHeader>
          <p className="notice-full-copy">{selectedNotice?.body}</p>
          <DialogFooter><button type="button" className="ink-link" onClick={() => setSelectedNotice(null)}>พับประกาศเก็บ <ArrowLeft size={16} /></button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedQuest} onOpenChange={(open) => !open && setSelectedQuest(null)}>
        <DialogContent className="dialog-paper form-dialog">
          <DialogHeader>
            <span className="dialog-eyebrow">COMMON CAUSE · เพิ่มหนึ่งบันทึก</span>
            <DialogTitle>{selectedQuest?.title}</DialogTitle>
            <DialogDescription>{selectedQuest?.description}</DialogDescription>
          </DialogHeader>
          <form onSubmit={submitContribution} className="ink-form">
            <label>ตัวละครของคุณค้นพบหรือเพิ่มอะไรให้เรื่องนี้?<textarea required minLength={8} maxLength={280} rows={5} value={contribution} onChange={(event) => setContribution(event.target.value)} placeholder="เช่น ฉันพบรอยกวางสีเงินบนกระจกร้านชา มันชี้ไปทาง…" /></label>
            <span className="character-count">{contribution.length}/280</span>
            {questError && <p className="form-error" role="alert">{questError}</p>}
            <DialogFooter><button type="submit" className="seal-button" ><Sparkles size={17} /> ส่งเรื่องเข้าสู่ภารกิจ</button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedPost} onOpenChange={(open) => !open && setSelectedPost(null)}>
        <DialogContent className="dialog-paper article-dialog">
          <DialogHeader>
            <span className="dialog-eyebrow">{selectedPost?.board} · FROM THE INKWELL</span>
            <DialogTitle>{selectedPost?.title}</DialogTitle>
            <DialogDescription>เริ่มโดย {selectedPost?.authorName} · {selectedPost?.replyCount} ความคิดเห็น</DialogDescription>
          </DialogHeader>
          <p className="article-dialog-lede">{selectedPost?.excerpt}</p>
          <div className="post-preview-note"><BookOpen size={20} /><p>นี่คือบทนำของกระทู้ ผู้เขียนกำลังรอให้ชาวเมืองมาร่วมต่อเรื่องจากจุดนี้</p></div>
          <DialogFooter><button type="button" className="ink-link" onClick={() => setSelectedPost(null)}>กลับสู่รายการกระทู้ <ArrowRight size={16} /></button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={authPromptOpen} onOpenChange={setAuthPromptOpen}>
        <DialogContent className="dialog-paper auth-dialog">
          <span className="auth-seal"><ShieldCheck size={32} /></span>
          <DialogHeader><DialogTitle>ประตูนี้เปิดสำหรับสมาชิก</DialogTitle><DialogDescription>เข้าสู่บัญชี Kimi เพื่อปักประกาศ ส่งเรื่องร่วมเควสต์ หรือลงชื่อเข้าร่วมเทศกาล ข้อมูลจะถูกเก็บไว้ให้คุณกลับมาอ่านต่อได้</DialogDescription></DialogHeader>
          <DialogFooter><button type="button" className="seal-button" onClick={() => { login(); setAuthPromptOpen(false); toast.success("เข้าสู่ระบบจำลองแล้ว (ยังไม่ได้ต่อ Kimi จริง)"); }}><LogIn size={17} /> เข้าสู่นครด้วย Kimi</button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={patronsOpen} onOpenChange={setPatronsOpen}>
        <DialogContent className="dialog-paper patrons-dialog">
          <DialogHeader><span className="dialog-eyebrow"><Crown size={15} /> THE KEEPERS&apos; HONOUR ROLL</span><DialogTitle>ทะเบียนผู้ถือตะเกียงทั้งหมด</DialogTitle><DialogDescription>ขอบคุณผู้สนับสนุนทุกคนที่ทำให้โลกใบนี้เติบโตอย่างอิสระ</DialogDescription></DialogHeader>
          <ol className="all-patrons-list">{data.patrons.map((patron) => <li key={patron.id}><div><strong>{patron.displayName}</strong><span>{patron.tier} · {patron.months} เดือน</span></div><p>“{patron.message}”</p></li>)}</ol>
        </DialogContent>
      </Dialog>

      <Dialog open={guidelinesOpen} onOpenChange={setGuidelinesOpen}>
        <DialogContent className="dialog-paper article-dialog">
          <DialogHeader><span className="dialog-eyebrow">A COMPACT FOR KIND STORYTELLING</span><DialogTitle>กฎแห่งการเล่าเรื่องร่วมกัน</DialogTitle><DialogDescription>ฉบับย่อสำหรับชาวเมืองใหม่และผู้เดินทางที่เพิ่งผ่านมา</DialogDescription></DialogHeader>
          <div className="guideline-list"><p><strong>๑. ตัวละครไม่ใช่ผู้เล่น</strong> ความขัดแย้งในเรื่องไม่ควรกลายเป็นความขัดแย้งนอกเรื่อง</p><p><strong>๒. ถามก่อนเปลี่ยนชะตาของผู้อื่น</strong> อย่ากำหนดการกระทำ ความรู้สึก หรือความบาดเจ็บของตัวละครคนอื่นโดยไม่ได้รับอนุญาต</p><p><strong>๓. เว้นที่ว่างให้เรื่องของคนอื่น</strong> เขียนให้เพื่อนผู้เล่นมีจุดต่อยอด และเคารพเวลาของกันและกัน</p><p><strong>๔. ใช้คำเตือนเนื้อหาเมื่อจำเป็น</strong> ช่วยให้ทุกคนเลือกประสบการณ์ที่เหมาะกับตน</p></div>
        </DialogContent>
      </Dialog>

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="dialog-paper search-dialog">
          <DialogHeader><DialogTitle>ค้นหาในคลังเรื่องเล่า</DialogTitle><DialogDescription>ค้นจากหนังสือพิมพ์ ประกาศ และกระทู้ล่าสุด</DialogDescription></DialogHeader>
          <label className="search-field"><Search size={20} /><input autoFocus value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="พิมพ์อย่างน้อย 2 ตัวอักษร เช่น หมอก หอนาฬิกา ร้านชา" aria-label="คำค้นหา" /></label>
          <div className="search-results" aria-live="polite">
            {searchQuery.trim().length < 2 && <p className="search-hint">ลองค้นหาชื่อสถานที่ ตัวละคร หรือหัวข้อที่สนใจ</p>}
            {searchQuery.trim().length >= 2 && searchCount === 0 && <p className="search-hint">ยังไม่พบเรื่องที่ตรงกัน ลองใช้คำอื่นหรือไปที่กระดานประกาศเพื่อเริ่มเรื่องใหม่</p>}
            {searchResults.articles.length > 0 && <SearchGroup title="หนังสือพิมพ์">{searchResults.articles.map((item) => <button type="button" key={item.id} onClick={() => { setSearchOpen(false); setSelectedArticle(item); }}><BookOpen size={17} /><span><strong>{item.headline}</strong><small>{item.category}</small></span><ArrowUpRight size={16} /></button>)}</SearchGroup>}
            {searchResults.notices.length > 0 && <SearchGroup title="ประกาศ">{searchResults.notices.map((item) => <button type="button" key={item.id} onClick={() => { setSearchOpen(false); setSelectedNotice(item); }}><Pin size={17} /><span><strong>{item.title}</strong><small>{item.authorName}</small></span><ArrowUpRight size={16} /></button>)}</SearchGroup>}
            {searchResults.posts.length > 0 && <SearchGroup title="กระทู้">{searchResults.posts.map((item) => <button type="button" key={item.id} onClick={() => { setSearchOpen(false); setSelectedPost(item); }}><CalendarCheck size={17} /><span><strong>{item.title}</strong><small>{item.board}</small></span><ArrowUpRight size={16} /></button>)}</SearchGroup>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SearchGroup({ title, children }: { title: string; children: ReactNode }) {
  return <section className="search-group"><h3>{title}</h3>{children}</section>;
}
