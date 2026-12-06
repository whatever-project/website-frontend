"use client";

import type { CSSProperties, ReactNode } from "react";

export function Astrolabe({ rotation = 0, children, compact = false }: { rotation?: number; children?: ReactNode; compact?: boolean }) {
  const ticks = Array.from({ length: 72 }, (_, index) => {
    const angle = (index / 72) * Math.PI * 2;
    const inner = index % 6 === 0 ? 205 : 214;
    const outer = 224;
    return {
      x1: 250 + Math.cos(angle) * inner,
      y1: 250 + Math.sin(angle) * inner,
      x2: 250 + Math.cos(angle) * outer,
      y2: 250 + Math.sin(angle) * outer,
      major: index % 6 === 0,
    };
  });

  return (
    <div className={compact ? "astrolabe astrolabe--compact" : "astrolabe"}>
      <svg className="astrolabe__fixed" viewBox="0 0 500 500" fill="none" aria-hidden="true">
        <circle cx="250" cy="250" r="236" className="ring-faint" />
        <circle cx="250" cy="250" r="185" className="ring-faint dashed" />
        <path d="M30 250h440M250 30v440" className="axis-line" />
        <path d="M74 94 426 406M74 406 426 94" className="axis-line" />
        <path d="M59 167c87-106 287-139 386 14M54 342c119 92 302 91 392-34" className="orbit-line" />
        <circle cx="78" cy="151" r="5" className="star-node" />
        <circle cx="428" cy="341" r="4" className="star-node" />
        <circle cx="413" cy="120" r="3" className="star-node" />
      </svg>
      <svg
        className="astrolabe__moving"
        viewBox="0 0 500 500"
        fill="none"
        aria-hidden="true"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <circle cx="250" cy="250" r="224" className="ring-brass" />
        {ticks.map(({ major, ...tick }, index) => (
          <line key={index} {...tick} className={major ? "tick tick--major" : "tick"} />
        ))}
        <ellipse cx="250" cy="250" rx="208" ry="77" className="ring-brass" transform="rotate(-23 250 250)" />
        <ellipse cx="250" cy="250" rx="205" ry="94" className="ring-silver" transform="rotate(51 250 250)" />
        <path d="M250 44 260 66 250 84 240 66Z" className="north-pointer" />
        <circle cx="250" cy="250" r="143" className="ring-brass" />
        <path d="M250 107 384 357 116 357Z" className="geometry-line" />
        <path d="m250 393-134-250h268Z" className="geometry-line" />
      </svg>
      <div className="astrolabe__center">{children}</div>
    </div>
  );
}

export function InkEtching() {
  return (
    <svg className="ink-etching" viewBox="0 0 360 250" role="img" aria-label="ภาพแกะเส้นของดาวหางเหนือหอนาฬิกา">
      <defs>
        <pattern id="etchHatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
          <line x1="0" y1="0" x2="0" y2="7" className="etch-hatch" />
        </pattern>
      </defs>
      <path d="M27 196c71-30 101-85 160-102 46-14 84 0 138-46" className="etch-orbit" />
      <path d="M20 208c81-18 116-69 166-84 57-18 88-6 147-56" className="etch-orbit etch-orbit--fine" />
      <circle cx="245" cy="68" r="26" className="etch-fill" />
      <circle cx="245" cy="68" r="26" fill="url(#etchHatch)" className="etch-hatching" />
      <path d="M271 55c41-17 54-33 77-53-8 27-27 58-77 78M273 64c34-4 52-12 74-25-21 24-40 37-75 43" className="etch-line" />
      <path d="M81 205V116l36-36 36 36v89M70 205h96M95 116h44M117 80V43M106 43h22M91 150h52M91 169h52" className="etch-line" />
      <path d="M109 205v-37a9 9 0 0 1 18 0v37M103 105h28l-14-19Z" className="etch-line" />
      <path d="m117 128 8 12-8 12-8-12Z" className="etch-line" />
      <g className="etch-stars">
        <path d="m42 65 3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM184 36l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM307 137l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" />
      </g>
      <path d="M20 222c73-9 121 8 177-1 52-8 88-7 143 3" className="etch-ground" />
    </svg>
  );
}

export function MoonProgress({ value, target }: { value: number; target: number }) {
  const ratio = Math.max(0, Math.min(1, value / target));
  const width = 176 * ratio;
  return (
    <div className="moon-progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={target} aria-label={`ความคืบหน้า ${Math.round(ratio * 100)} เปอร์เซ็นต์`}>
      <svg viewBox="0 0 240 54" aria-hidden="true">
        <defs>
          <clipPath id="moonClip"><circle cx="27" cy="27" r="19" /></clipPath>
          <mask id="moonShade">
            <rect width="240" height="54" fill="white" />
            <circle cx={27 + 25 * (1 - ratio)} cy="22" r="19" fill="black" />
          </mask>
        </defs>
        <circle cx="27" cy="27" r="20" className="moon-outline" />
        <circle cx="27" cy="27" r="18" className="moon-lit" mask="url(#moonShade)" />
        <path d="M54 27h176" className="conduit-base" />
        <path d="M54 27h176" className="conduit-fill" strokeDasharray={`${width} 176`} />
        {Array.from({ length: 7 }, (_, index) => (
          <circle key={index} cx={58 + index * 28.5} cy="27" r={index === 6 ? 4 : 2.2} className={ratio >= (index + 1) / 7 ? "conduit-node is-lit" : "conduit-node"} />
        ))}
      </svg>
      <span>{Math.round(ratio * 100)}%</span>
    </div>
  );
}

export function BenefactorConstellation({ points, activeIndex }: { points: { x: number; y: number }[]; activeIndex: number }) {
  return (
    <svg className="benefactor-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points.map((point) => `${point.x},${point.y}`).join(" ")} className="constellation-base" />
      {points.slice(0, -1).map((point, index) => {
        const next = points[index + 1];
        return <line key={index} x1={point.x} y1={point.y} x2={next.x} y2={next.y} className={index === activeIndex || index + 1 === activeIndex ? "constellation-live is-active" : "constellation-live"} />;
      })}
    </svg>
  );
}

/** 96 stars from a fixed seed, built once at module load (pure: no random / time during render). */
const STARS = (() => {
  let seed = 83;
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from({ length: 96 }, (_, index) => ({
    id: index,
    left: random() * 100,
    top: random() * 100,
    size: 0.7 + random() * 1.8,
    opacity: 0.25 + random() * 0.55,
  }));
})();

export function Starfield() {
  const stars = STARS;
  return (
    <div className="starfield" aria-hidden="true">
      {stars.map((star) => (
        <i key={star.id} style={{ "--star-left": `${star.left}%`, "--star-top": `${star.top}%`, "--star-size": `${star.size}px`, "--star-opacity": star.opacity } as CSSProperties} />
      ))}
    </div>
  );
}
