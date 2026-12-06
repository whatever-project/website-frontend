"use client";

import { useState } from "react";
import { LuLogIn as LogIn, LuLogOut as LogOut, LuMenu as Menu, LuSearch as Search, LuX as X } from "react-icons/lu";
import { useMockAuth } from "../../_observatory/mockAuth";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../../_observatory/dialog";
import { AstrolabeSigil } from "./CelestialInstruments";

const links = [
  { href: "#chronicle", label: "จดหมายเหตุ", code: "I" },
  { href: "#quests", label: "ภารกิจ", code: "II" },
  { href: "#bulletin", label: "วงแหวนประกาศ", code: "III" },
  { href: "#events", label: "ปฏิทินดาว", code: "IV" },
  { href: "#community", label: "ทะเบียนชาวเมือง", code: "V" },
];

export function SiteHeader({ onSearch }: { onSearch: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, isLoading, logout, login } = useMockAuth();

  return (
    <header className="site-header">
      <div className="masthead-utility">
        <span>OBSERVATORY STATUS · <i /> OPEN THROUGH THE ECLIPSE</span>
        <span>พฤหัสบดี ๓ ธันวาคม ๒๐๒๖ · จันทร์ข้างขึ้น ๑๓°</span>
      </div>
      <div className="masthead-row">
        <a className="brand-lockup" href="#chronicle" aria-label="เอเธอร์มัวร์ กลับหน้าแรก">
          <AstrolabeSigil className="brand-crest" />
          <span className="brand-copy"><span className="brand-name">AETHERMOOR</span><span className="brand-tagline">CELESTIAL ASTROLABE · ROLEPLAY OBSERVATORY</span></span>
        </a>
        <nav className="desktop-nav" aria-label="เมนูหลัก">
          {links.map((link) => <a key={link.href} href={link.href}><small>{link.code}</small>{link.label}</a>)}
        </nav>
        <div className="header-actions">
          <button type="button" className="header-icon-button" onClick={onSearch} aria-label="ค้นหาเรื่องเล่า"><Search size={19} /><span>ค้นหา</span></button>
          {!isLoading && isAuthenticated ? (
            <div className="account-actions">
              <span className="account-name">{user?.name || "นักเดินทาง"}</span>
              <button type="button" className="header-icon-button" onClick={logout} aria-label="ออกจากระบบ"><LogOut size={18} /><span>ออก</span></button>
            </div>
          ) : (
            <button type="button" className="login-link" onClick={() => login()} disabled={isLoading}><LogIn size={17} /> เข้าสู่หอดูดาว</button>
          )}
          <button type="button" className="mobile-menu-button" onClick={() => setMenuOpen(true)} aria-label="เปิดเมนู"><Menu size={22} /></button>
        </div>
      </div>
      <svg className="navigation-orbit" viewBox="0 0 1400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30Q700-20 1400 30" /><path d="M0 36Q700-14 1400 36" /></svg>

      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent className="mobile-menu dialog-paper" showCloseButton={false}>
          <DialogTitle className="mobile-menu-title">สารบัญหอดูดาว</DialogTitle>
          <DialogDescription>เลือกวงโคจรที่ต้องการเดินทาง</DialogDescription>
          <button type="button" className="mobile-menu-close" onClick={() => setMenuOpen(false)} aria-label="ปิดเมนู"><X size={22} /></button>
          <nav aria-label="เมนูบนมือถือ">
            {links.map((link) => <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}><span>{link.code} · {link.label}</span><span>↗</span></a>)}
          </nav>
          <button type="button" className="ink-link" onClick={() => { setMenuOpen(false); onSearch(); }}><Search size={17} /> ค้นหาเรื่องเล่าในแผนที่</button>
        </DialogContent>
      </Dialog>
    </header>
  );
}
