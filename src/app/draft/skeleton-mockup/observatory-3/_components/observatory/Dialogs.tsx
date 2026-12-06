"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LuArrowLeft as ArrowLeft, LuArrowRight as ArrowRight, LuBookOpen as BookOpen, LuCalendarDays as CalendarDays, LuLoaderCircle as LoaderCircle, LuMapPin as MapPin, LuMessageCircle as MessageCircle, LuPin as Pin, LuStar as Star } from "react-icons/lu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../../../_observatory/dialog";
import type { Article, Moment, Patron, Thread } from "./types";

export function StoryDialog({ moments, index, onChange, onClose }: { moments: Moment[]; index: number | null; onChange: (index: number) => void; onClose: () => void }) {
  const current = index === null ? null : moments[index];
  return (
    <Dialog open={index !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="observatory-dialog story-dialog">
        {current && index !== null && (
          <>
            <div className="story-progress" aria-label={`เรื่องที่ ${index + 1} จาก ${moments.length}`}>
              {moments.map((moment, momentIndex) => <i key={moment.id} className={momentIndex <= index ? "is-seen" : ""} />)}
            </div>
            <DialogHeader className="story-heading">
              <DialogTitle>{current.characterName}</DialogTitle>
              <DialogDescription>{current.playerName} · {current.location}</DialogDescription>
            </DialogHeader>
            <div className="story-scene">
              <div className="story-orbit" aria-hidden="true"><i /><i /><i /></div>
              <div className="story-avatar">{current.avatarMark}</div>
              <span className="story-coordinate">SCRYING LENS · {String(index + 1).padStart(2, "0")}</span>
            </div>
            <blockquote>“{current.updateText}”</blockquote>
            <p className="story-mood">สภาพแวดล้อม: {current.mood}</p>
            <div className="dialog-actions split-actions">
              <button className="text-button" onClick={() => onChange((index - 1 + moments.length) % moments.length)}><ArrowLeft /> เลนส์ก่อนหน้า</button>
              <button className="text-button" onClick={() => onChange((index + 1) % moments.length)}>เลนส์ถัดไป <ArrowRight /></button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function ArticleDialog({ article, onClose }: { article: Article | null; onClose: () => void }) {
  return (
    <Dialog open={!!article} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="observatory-dialog reading-dialog">
        {article && <>
          <span className="dialog-kicker"><BookOpen /> The Celestial Chronicle · {article.category}</span>
          <DialogHeader>
            <DialogTitle>{article.headline}</DialogTitle>
            <DialogDescription>เรียบเรียงโดย {article.authorName}</DialogDescription>
          </DialogHeader>
          <p className="article-lead">{article.excerpt}</p>
          <p className="article-body">{article.body}</p>
          <div className="article-colophon">พิมพ์ด้วยหมึกแสงจันทร์ · ฉบับหอดูดาว ๓ ธันวาคม</div>
        </>}
      </DialogContent>
    </Dialog>
  );
}

export function ThreadDialog({ thread, onClose }: { thread: Thread | null; onClose: () => void }) {
  return (
    <Dialog open={!!thread} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="observatory-dialog reading-dialog">
        {thread && <>
          <span className="dialog-kicker"><MessageCircle /> {thread.category} · {thread.replies} คำตอบ</span>
          <DialogHeader>
            <DialogTitle>{thread.title}</DialogTitle>
            <DialogDescription>เริ่มโดย {thread.authorName}</DialogDescription>
          </DialogHeader>
          <p className="article-lead">{thread.excerpt}</p>
          <div className="thread-invitation">นี่คือสำเนาบทเปิดเรื่องจากสายธารกระทู้ การตอบกลับแบบเต็มรูปแบบจะเชื่อมกับสมุดบทบาทของสมาชิกในเวอร์ชันถัดไป</div>
        </>}
      </DialogContent>
    </Dialog>
  );
}

export function AnomalyDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="observatory-dialog anomaly-dialog">
        <span className="dialog-kicker">ASTRAL ANOMALY · ระดับเฝ้าระวังสูงสุด</span>
        <DialogHeader>
          <DialogTitle>วงแหวนวินาศกำลังหมุนสวนทาง</DialogTitle>
          <DialogDescription>ประกาศจากสำนักหอดูดาว · มีผลทันทีจนถึงสามนาฬิกาก่อนรุ่งสาง</DialogDescription>
        </DialogHeader>
        <p className="article-lead">เงาดวงจันทร์เบี่ยงออกจากวงโคจร 13 องศา การเคลื่อนย้ายด้วยคาถาอาจส่งผู้เดินทางไปยัง “คืนที่ยังไม่เกิด”</p>
        <ol className="safety-list">
          <li>งดคาถาเคลื่อนย้ายและการมองผ่านกระจกที่ไม่ได้ผนึก</li>
          <li>รายงานแสงสีเงินผิดปกติต่อเจ้าหน้าที่วงแหวนใกล้บ้าน</li>
          <li>ผู้เข้าร่วมเควสต์หลักให้รวมตัวที่จัตุรัสเมื่อระฆังดังสามครั้ง</li>
        </ol>
        <button className="brass-button" onClick={() => onOpenChange(false)}>รับทราบคำเตือน</button>
      </DialogContent>
    </Dialog>
  );
}

export function NoticeDialog({ open, onOpenChange, pending, error, onSubmit }: { open: boolean; onOpenChange: (open: boolean) => void; pending: boolean; error: string | null; onSubmit: (data: { title: string; detail: string; category: "ผจญภัย" | "ร้านค้า" | "สังสรรค์" | "ชมรม" | "อื่น ๆ" }) => void }) {
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [category, setCategory] = useState<"ผจญภัย" | "ร้านค้า" | "สังสรรค์" | "ชมรม" | "อื่น ๆ">("ผจญภัย");

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setDetail("");
    setCategory("ผจญภัย");
  }, [open]);

  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit({ title, detail, category });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="observatory-dialog notice-dialog">
        <span className="dialog-kicker"><Pin /> ประกาศใหม่บนเสาจัตุรัส</span>
        <DialogHeader>
          <DialogTitle>เขียนสิ่งที่คุณอยากชวนชาวนคร</DialogTitle>
          <DialogDescription>ประกาศจะปรากฏต่อสมาชิกทุกคนและยังคงอยู่หลังรีโหลด</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="notice-form">
          <label>หัวข้อประกาศ<input value={title} onChange={(event) => setTitle(event.target.value)} minLength={3} maxLength={120} required placeholder="เช่น รับสมัครผู้ร่วมเดินทาง" /></label>
          <label>หมวดหมู่<select value={category} onChange={(event) => setCategory(event.target.value as typeof category)}><option>ผจญภัย</option><option>ร้านค้า</option><option>สังสรรค์</option><option>ชมรม</option><option>อื่น ๆ</option></select></label>
          <label>รายละเอียด<textarea value={detail} onChange={(event) => setDetail(event.target.value)} minLength={10} maxLength={600} required rows={5} placeholder="วัน เวลา สถานที่ และสิ่งที่ต้องการจากผู้เข้าร่วม" /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="brass-button" type="submit" disabled={pending}>{pending ? <LoaderCircle className="spin" /> : <Pin />} {pending ? "กำลังปักประกาศ…" : "ปักบนเสาจัตุรัส"}</button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PatronRegistryDialog({ open, onOpenChange, patrons }: { open: boolean; onOpenChange: (open: boolean) => void; patrons: Patron[] }) {
  const patronsQuery = { isLoading: false, isError: false, data: patrons, refetch: () => {} };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="observatory-dialog registry-dialog">
        <span className="dialog-kicker"><Star /> CELESTIAL KEY · ทะเบียนผู้อุปถัมภ์</span>
        <DialogHeader>
          <DialogTitle>ทุกดวงที่ทำให้หอดูดาวส่องสว่าง</DialogTitle>
          <DialogDescription>รายชื่อผู้สนับสนุนตามลำดับการจารึกล่าสุด</DialogDescription>
        </DialogHeader>
        {patronsQuery.isLoading && <div className="dialog-loading"><LoaderCircle className="spin" /> กำลังเปิดทะเบียน…</div>}
        {patronsQuery.isError && <div className="dialog-empty"><p>เปิดทะเบียนไม่สำเร็จ</p><button className="text-button" onClick={() => patronsQuery.refetch()}>ลองอีกครั้ง</button></div>}
        {patronsQuery.data && patronsQuery.data.length === 0 && <div className="dialog-empty">ยังไม่มีชื่อในทะเบียน</div>}
        {patronsQuery.data && patronsQuery.data.length > 0 && <ol className="registry-list">
          {patronsQuery.data.map((patron) => <li key={patron.id}><span className="registry-rank">{String(patron.rank).padStart(2, "0")}</span><div><strong>{patron.name}</strong><small>{patron.tier} · {patron.dedication}</small></div><Star aria-hidden="true" /></li>)}
        </ol>}
        <p className="registry-note"><CalendarDays /> ทะเบียนนี้ดึงจากฐานข้อมูลกลางของชุมชน</p>
        <p className="registry-note"><MapPin /> จารึก ณ หอดูดาว Nocterra</p>
      </DialogContent>
    </Dialog>
  );
}
