"use client";

import { useState, type CSSProperties } from "react";
import { LuChevronRight as ChevronRight } from "react-icons/lu";
import type { CommunityData, Quest } from "../../_observatory/community";

export function AstrolabeSigil({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <circle cx="40" cy="40" r="34" />
      <circle cx="40" cy="40" r="25" />
      <ellipse cx="40" cy="40" rx="34" ry="13" transform="rotate(-28 40 40)" />
      <ellipse cx="40" cy="40" rx="34" ry="13" transform="rotate(42 40 40)" />
      <path d="M40 3v10M40 67v10M3 40h10M67 40h10M40 20l4 16 16 4-16 4-4 16-4-16-16-4 16-4 4-16Z" />
      <circle cx="40" cy="40" r="3" className="sigil-core" />
    </svg>
  );
}

export function ChartBackdrop() {
  return (
    <svg className="chart-backdrop" viewBox="0 0 1440 2080" fill="none" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <g className="backdrop-orbits">
        <ellipse cx="1020" cy="360" rx="510" ry="240" transform="rotate(-18 1020 360)" />
        <ellipse cx="1000" cy="380" rx="390" ry="390" />
        <path d="M-90 680C310 350 442 820 760 590S1170 330 1510 550" />
        <path d="M50 1180C420 960 580 1260 890 1030s410-80 610 70" />
        <circle cx="260" cy="1310" r="320" />
        <ellipse cx="260" cy="1310" rx="410" ry="150" transform="rotate(22 260 1310)" />
        <path d="M140 1730 440 1530 730 1810 1030 1510 1310 1750" />
      </g>
      <g className="backdrop-stars">
        <path d="M114 224h16M122 216v16M1280 720h20M1290 710v20M760 1110h16M768 1102v16M1130 1820h20M1140 1810v20" />
        <circle cx="114" cy="224" r="3" /><circle cx="1280" cy="720" r="3" />
        <circle cx="760" cy="1110" r="3" /><circle cx="1130" cy="1820" r="3" />
        <circle cx="440" cy="1530" r="5" /><circle cx="1030" cy="1510" r="5" />
      </g>
    </svg>
  );
}

export function LunarProgress({ quest }: { quest: Quest }) {
  const percent = Math.min(100, Math.round((quest.current / quest.target) * 100));
  const phases = 7;
  return (
    <div className="lunar-instrument">
      <div
        className="lunar-progress"
        role="progressbar"
        aria-label={`ความคืบหน้า ${quest.title}`}
        aria-valuemin={0}
        aria-valuemax={quest.target}
        aria-valuenow={quest.current}
      >
        {Array.from({ length: phases }, (_, index) => {
          const fill = Math.max(0, Math.min(1, percent / 100 * phases - index));
          return (
            <span className="moon-phase" key={index} aria-hidden="true">
              <i style={{ clipPath: `inset(0 ${100 - fill * 100}% 0 0)` }} />
            </span>
          );
        })}
      </div>
      <div className="conduit-caption"><span>NEW</span><i /><span>FULL</span></div>
    </div>
  );
}

type EventDialProps = {
  events: CommunityData["events"];
  selectedId: number | null;
  onSelect: (id: number) => void;
};

export function EventDial({ events, selectedId, onSelect }: EventDialProps) {
  const selectedIndex = Math.max(0, events.findIndex((event) => event.id === selectedId));
  const angle = selectedIndex * (360 / Math.max(events.length, 1));
  return (
    <div className="event-dial" aria-label="หน้าปัดปฏิทินดาราศาสตร์">
      <svg viewBox="0 0 320 320" fill="none" aria-hidden="true">
        <circle cx="160" cy="160" r="145" /><circle cx="160" cy="160" r="116" />
        <circle cx="160" cy="160" r="82" /><path d="M160 7v18M160 295v18M7 160h18M295 160h18" />
        <path d="M52 52l13 13M255 255l13 13M268 52l-13 13M65 255l-13 13" />
        <ellipse cx="160" cy="160" rx="140" ry="55" transform="rotate(-25 160 160)" />
      </svg>
      <div className="dial-hand" style={{ transform: `translateX(-50%) rotate(${angle}deg)` }} aria-hidden="true"><i /></div>
      <div className="dial-center" aria-hidden="true"><AstrolabeSigil /><span>EVENT<br />ORBIT</span></div>
      {events.map((event, index) => {
        const theta = (index * (360 / events.length) - 90) * (Math.PI / 180);
        const position = {
          left: `${50 + Math.cos(theta) * 39}%`,
          top: `${50 + Math.sin(theta) * 39}%`,
        };
        const date = new Date(event.startsAt);
        return (
          <button
            type="button"
            className={`event-node ${selectedId === event.id ? "is-selected" : ""}`}
            style={position}
            key={event.id}
            onClick={() => onSelect(event.id)}
            aria-label={`เลือก ${event.title}`}
            aria-pressed={selectedId === event.id}
          >
            <strong>{new Intl.DateTimeFormat("th-TH", { day: "2-digit" }).format(date)}</strong>
            <span>{new Intl.DateTimeFormat("th-TH", { month: "short" }).format(date)}</span>
          </button>
        );
      })}
      <span className="dial-index dial-index--top">XII</span><span className="dial-index dial-index--right">III</span>
      <span className="dial-index dial-index--bottom">VI</span><span className="dial-index dial-index--left">IX</span>
    </div>
  );
}

type PopulationStat = { label: string; value: number; code: string };

export function PopulationDial({ stats }: { stats: PopulationStat[] }) {
  const [active, setActive] = useState(0);
  const current = stats[active];
  return (
    <div className="population-dial">
      <svg viewBox="0 0 360 360" fill="none" aria-hidden="true">
        <circle cx="180" cy="180" r="157" /><circle cx="180" cy="180" r="132" />
        <circle cx="180" cy="180" r="91" /><circle cx="180" cy="180" r="75" />
        <path d="M180 10v24M180 326v24M10 180h24M326 180h24" />
        <path d="m180 34 5 10-5 10-5-10 5-10ZM326 180l-10 5-10-5 10-5 10 5ZM180 326l-5-10 5-10 5 10-5 10ZM34 180l10-5 10 5-10 5-10-5Z" />
        <ellipse cx="180" cy="180" rx="150" ry="63" transform="rotate(32 180 180)" />
      </svg>
      <div className="population-needle" style={{ transform: `translateX(-50%) rotate(${active * 90}deg)` }} aria-hidden="true"><i /></div>
      <div className="population-core" aria-live="polite">
        <span>{current.code}</span><strong>{current.value.toLocaleString("th-TH")}</strong><small>{current.label}</small>
      </div>
      {stats.map((stat, index) => {
        const theta = (index * 90 - 90) * (Math.PI / 180);
        const style = {
          left: `${50 + Math.cos(theta) * 42}%`,
          top: `${50 + Math.sin(theta) * 42}%`,
          "--stat-order": index,
        } as CSSProperties;
        return (
          <button type="button" className={`population-stat ${active === index ? "is-active" : ""}`} style={style} key={stat.label} onClick={() => setActive(index)} aria-pressed={active === index}>
            <span>{stat.code}</span><strong>{stat.value.toLocaleString("th-TH")}</strong><small>{stat.label}</small><ChevronRight size={13} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
