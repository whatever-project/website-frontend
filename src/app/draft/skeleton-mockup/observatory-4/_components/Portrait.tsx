"use client";

type PortraitProps = {
  name: string;
  palette?: string;
  className?: string;
};

const palettes: Record<string, [string, string, string]> = {
  violet: ["#4d365f", "#d8b68e", "#2b2037"],
  ember: ["#863f35", "#d6a37d", "#352725"],
  moss: ["#46634a", "#c99b75", "#29382c"],
  gold: ["#a87128", "#e0b58b", "#513622"],
  sky: ["#3c6c7d", "#d9ae8c", "#283c48"],
};

export function Portrait({ name, palette = "sky", className = "" }: PortraitProps) {
  const colors = palettes[palette] ?? palettes.sky;
  const variant = name.length % 3;
  const initials = name.trim().slice(0, 1);
  return (
    <span className={`portrait ${className}`} aria-label={`ภาพของ ${name}`} role="img">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill={colors[0]} />
        <path d="M8 57c3-13 12-18 24-18s21 5 24 18" fill="#e6d4a9" opacity=".92" />
        <path d="M21 36h22v13c-6 6-16 6-22 0z" fill={colors[2]} opacity=".75" />
        <ellipse cx="32" cy="27" rx="14" ry="16" fill={colors[1]} />
        {variant === 0 && <path d="M17 29c-2-19 9-23 17-22 12 1 17 10 13 24l-5-13c-8 5-15 4-22 1z" fill={colors[2]} />}
        {variant === 1 && <path d="M16 30C12 12 24 5 34 7c13 2 17 13 12 25l-5-17c-7 7-15 8-23 5z" fill={colors[2]} />}
        {variant === 2 && <path d="M18 28C14 12 26 4 37 8c8 3 12 10 10 20l-7-12c-6 3-12 4-19 2z" fill={colors[2]} />}
        <path d="M25 28h3m8 0h3" stroke="#352725" strokeWidth="2" strokeLinecap="round" />
        <path d="M29 35c2 1 4 1 6 0" stroke="#8c5546" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        <path d="M13 15 20 7 14 4 7 11z" fill="#f1d38a" opacity=".8" />
        <text x="46" y="57" textAnchor="middle" fontSize="9" fill="#3e2d24" fontFamily="serif">{initials}</text>
      </svg>
    </span>
  );
}
