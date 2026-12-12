"use client"

import type { CSSProperties } from "react"
import { MdSunny } from "react-icons/md"
import { BsMoonStarsFill } from "react-icons/bs"
import styles from "./TimeSlider.module.css"

/** The time-of-day slider: the shared `.sun-slider` track with a sun (06:00-18:00) or moon icon drawn over its thumb. */
export default function TimeSlider({ hour, onChange, label }: { hour: number; onChange: (hour: number) => void; label: string }) {
  const pos = { "--pos": hour / 24 } as CSSProperties
  return (
    <div className={styles.wrap}>
      <input
        type="range"
        min={0}
        max={24}
        step={0.05}
        value={hour}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`sun-slider ${styles.timeSlider}`}
        aria-label={label}
      />
      {hour >= 6 && hour <= 18 ? (
        <MdSunny aria-hidden className={`${styles.icon} ${styles.sun}`} style={pos} />
      ) : (
        <BsMoonStarsFill aria-hidden className={`${styles.icon} ${styles.moon}`} style={pos} />
      )}
    </div>
  )
}
