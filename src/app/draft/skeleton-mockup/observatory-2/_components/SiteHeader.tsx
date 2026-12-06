"use client";

import { useState } from "react";
import { LuCompass as Compass, LuLogIn as LogIn, LuLogOut as LogOut, LuMenu as Menu, LuMoon as Moon, LuSearch as Search, LuX as X } from "react-icons/lu";
import { useMockAuth } from "../../_observatory/mockAuth";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../../_observatory/dialog";

const links = [
  { href: "#chronicle", label: "หนังสือพิมพ์" },
  { href: "#quests", label: "ภารกิจร่วม" },
  { href: "#bulletin", label: "กระดานประกาศ" },
  { href: "#events", label: "ปฏิทิน" },
  { href: "#community", label: "ชาวเมือง" },
];

export function SiteHeader({ onSearch }: { onSearch: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, isLoading, logout, login } = useMockAuth();

  return (
    <header className="site-header">
      <div className="masthead-utility">
        <span><Moon size={14} /> จันทร์เสี้ยวข้างขึ้น · หมอกจางในยามดึก</span>
        <span>พฤหัสบดีที่ 3 ธันวาคม 2026 · อุณหภูมิ 12°</span>
      </div>
      <a className="brand-lockup" href="#chronicle" aria-label="เอเธอร์มัวร์ กลับหน้าแรก">
        <span className="brand-crest"><Compass size={36} strokeWidth={1.2} /></span>
        <span className="brand-name">AETHERMOOR</span>
        <span className="brand-tagline">THE LIVING CHRONICLE · นครที่เรื่องเล่าไม่เคยหลับใหล</span>
      </a>
      <div className="navigation-ribbon">
        <nav className="desktop-nav" aria-label="เมนูหลัก">
          {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </nav>
        <div className="header-actions">
          <button type="button" className="header-icon-button" onClick={onSearch} aria-label="ค้นหาเรื่องเล่า"><Search size={19} /><span>ค้นหา</span></button>
          {!isLoading && isAuthenticated ? (
            <div className="account-actions">
              <span className="account-name">{user?.name || "นักเดินทาง"}</span>
              <button type="button" className="header-icon-button" onClick={logout} aria-label="ออกจากระบบ"><LogOut size={18} /><span>ออก</span></button>
            </div>
          ) : (
            <button type="button" className="login-link" onClick={() => login()} disabled={isLoading}><LogIn size={17} /> เข้าสู่นคร</button>
          )}
          <button type="button" className="mobile-menu-button" onClick={() => setMenuOpen(true)} aria-label="เปิดเมนู"><Menu size={22} /></button>
        </div>
      </div>

      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent className="mobile-menu dialog-paper" showCloseButton={false}>
          <DialogTitle className="mobile-menu-title">สารบัญเอเธอร์มัวร์</DialogTitle>
          <DialogDescription>เลือกหน้าที่ต้องการเปิดอ่าน</DialogDescription>
          <button type="button" className="mobile-menu-close" onClick={() => setMenuOpen(false)} aria-label="ปิดเมนู"><X size={22} /></button>
          <nav aria-label="เมนูบนมือถือ">
            {links.map((link) => <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>{link.label}<span>↗</span></a>)}
          </nav>
          <button type="button" className="ink-link" onClick={() => { setMenuOpen(false); onSearch(); }}><Search size={17} /> ค้นหาเรื่องเล่าในสำนัก</button>
        </DialogContent>
      </Dialog>
    </header>
  );
}
