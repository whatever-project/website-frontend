"use client";

import type { CSSProperties } from "react";

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 76" fill="none" aria-hidden="true">
      <path d="M8 70V31C8 19 19 13 32 3c13 10 24 16 24 28v39" stroke="currentColor" strokeWidth="1.7" />
      <path d="M14 70V33c0-9 8-14 18-22 10 8 18 13 18 22v37" stroke="currentColor" strokeWidth=".8" />
      <path d="M32 11v59M14 37h36M14 52h36" stroke="currentColor" strokeWidth=".75" opacity=".75" />
      <path d="M32 62c-8-7-11-15-7-20 7 1 11 8 7 20Zm0-8c8-7 11-15 7-20-7 1-11 8-7 20Z" fill="currentColor" opacity=".75" />
      <path d="M32 68c-1-16 1-28 0-39" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="32" cy="5" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function BotanicalVine({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg className={className} style={{ transform: flip ? "scaleX(-1)" : undefined }} viewBox="0 0 720 90" fill="none" aria-hidden="true" preserveAspectRatio="none">
      <path d="M-10 66C94 22 155 86 249 49S388 20 473 50s153 21 257-23" stroke="currentColor" strokeWidth="1.25" />
      <path d="M77 48c-17-20-37-18-42-11 10 16 25 20 42 11Zm72 12c6-25 25-33 34-29-1 19-13 31-34 29Zm92-14c-16-20-34-20-41-13 8 17 23 22 41 13Zm91-9c5-24 24-32 33-28-1 18-13 29-33 28Zm89 13c-14-22-34-23-41-16 7 18 21 25 41 16Zm99-3c4-24 22-33 31-30 0 19-11 31-31 30Zm87 7c-14-19-31-20-38-13 8 16 21 21 38 13Z" fill="currentColor" opacity=".52" />
      <path d="M64 51c-12-9-20-12-29-14m104 23c12-12 21-20 31-27m62 13c-12-7-22-10-31-13m122-4c12-9 20-16 29-20m59 41c-12-9-22-13-31-16m139-7c9-10 18-17 26-20m57 27c-11-7-20-10-28-13" stroke="currentColor" strokeWidth=".65" opacity=".75" />
      <circle cx="286" cy="41" r="3" fill="currentColor" opacity=".65" />
      <circle cx="568" cy="46" r="2.5" fill="currentColor" opacity=".65" />
    </svg>
  );
}

export function SectionTitle({ eyebrow, title, aside }: { eyebrow: string; title: string; aside?: string }) {
  return (
    <header className="section-title">
      <div>
        <span className="section-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {aside && <span className="section-aside">{aside}</span>}
    </header>
  );
}

const avatarPaths = [
  "M32 60V29m0 13c-9-1-15-7-14-15 9 0 15 6 14 15Zm0 7c9-1 15-7 14-15-9 0-15 6-14 15Z",
  "M32 60c0-18-2-25 0-37m0 13c-12-4-16-12-12-19 10 3 14 10 12 19Zm0 9c12-4 16-12 12-19-10 3-14 10-12 19Z",
  "M32 60V22m0 12c-7-2-12-7-12-13 8-1 13 5 12 13Zm0 11c8-2 13-7 13-14-9 0-14 6-13 14Zm0 7c-8-2-13-7-13-14 9 0 14 6 13 14Z",
  "M32 60c-1-16 0-28 0-39m0 8c-9-4-13-9-11-15 8 1 13 7 11 15Zm0 15c10-3 15-9 14-16-9 1-15 7-14 16Z",
  "M32 60V26m0 7c-10-1-17-7-17-14 10-1 17 5 17 14Zm0 12c9-1 16-6 17-13-9-2-16 4-17 13Z",
];

export function SpecimenAvatar({ name, index = 0, size = "normal" }: { name: string; index?: number; size?: "small" | "normal" | "large" }) {
  return (
    <span className={`specimen-avatar specimen-${index % 5} avatar-${size}`} aria-hidden="true">
      <svg viewBox="0 0 64 72" fill="none">
        <path d="M9 65V30C9 17 19 12 32 3c13 9 23 14 23 27v35Z" fill="currentColor" opacity=".08" />
        <path d="M9 65V30C9 17 19 12 32 3c13 9 23 14 23 27v35Z" stroke="currentColor" strokeWidth="1" />
        <path d="M32 4v61M10 39h44" stroke="currentColor" strokeWidth=".55" opacity=".55" />
        <path d={avatarPaths[index % avatarPaths.length]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="32" cy="65" r="7" fill="var(--paper-deep)" />
        <text x="32" y="68" textAnchor="middle" fontSize="8" fill="currentColor" fontFamily="serif">{name.slice(0, 1)}</text>
      </svg>
    </span>
  );
}

export function RoseTracery({ className = "" }: { className?: string }) {
  const petals = Array.from({ length: 12 }, (_, index) => index * 30);
  return (
    <svg className={className} viewBox="0 0 240 240" fill="none" aria-hidden="true">
      <circle cx="120" cy="120" r="113" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="120" cy="120" r="99" stroke="currentColor" strokeWidth=".65" />
      <circle cx="120" cy="120" r="40" stroke="currentColor" strokeWidth="1" />
      {petals.map((rotation) => (
        <g key={rotation} transform={`rotate(${rotation} 120 120)`}>
          <path d="M120 22C102 48 102 69 120 82c18-13 18-34 0-60Z" stroke="currentColor" strokeWidth=".8" />
          <path d="M120 82c-18 9-22 25 0 38 22-13 18-29 0-38Z" fill="currentColor" opacity=".09" />
          <path d="M120 22v60" stroke="currentColor" strokeWidth=".55" />
        </g>
      ))}
      <circle cx="120" cy="120" r="12" fill="currentColor" opacity=".15" stroke="currentColor" />
      <path d="M120 108v24m-12-12h24" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function PressedLeaf({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={`pressed-leaf ${className}`} style={style} viewBox="0 0 90 160" fill="none" aria-hidden="true">
      <path d="M45 154C43 111 47 63 42 12" stroke="currentColor" strokeWidth="1.4" />
      {[0, 1, 2, 3, 4].map((leaf) => (
        <g key={leaf} transform={`translate(0 ${leaf * 24})`}>
          <path d="M43 119C24 112 13 96 17 84c19 3 28 16 26 35Z" fill="currentColor" opacity=".38" stroke="currentColor" strokeWidth=".8" />
          <path d="M44 106c18-8 28-23 23-35-18 4-26 17-23 35Z" fill="currentColor" opacity=".28" stroke="currentColor" strokeWidth=".8" />
        </g>
      ))}
    </svg>
  );
}
