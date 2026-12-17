"use client"

import type { Season } from "../../_utils/assets"
import { SEASON_OPTIONS } from "../../_mock/seasons"
import { buttonClass } from "./previewStyles"

interface SeasonButtonsProps {
  /** The season being previewed (null = Auto, the season of the site date). */
  value: Season | null
  /** Season of the site date: what "Auto" shows. */
  siteSeason: Season
  onSelect: (season: Season | null) => void
}

/** Backdrop season buttons (Auto + 4 seasons, each with its months and image file), shared by the landing Preview panel and the device preview host. Draft only. */
export default function SeasonButtons({ value, siteSeason, onSelect }: SeasonButtonsProps) {
  return (
    <>
      <button
        type="button"
        onClick={() => onSelect(null)}
        aria-pressed={value === null}
        className={`${buttonClass(value === null)} text-left leading-tight`}
        title="Auto: the season of the site date (Asia/Bangkok), as on the live page"
      >
        <span className="block">Auto</span>
        <span className="block text-[10px] capitalize opacity-70">now: {siteSeason}</span>
      </button>
      {SEASON_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onSelect(option.value)}
          aria-pressed={value === option.value}
          className={`${buttonClass(value === option.value)} text-left leading-tight`}
          title={`${option.label}: ${option.months} (${option.file})`}
        >
          <span className="block">{option.label}</span>
          <span className="block text-[10px] opacity-70">
            {option.months} · {option.file}
          </span>
        </button>
      ))}
    </>
  )
}
