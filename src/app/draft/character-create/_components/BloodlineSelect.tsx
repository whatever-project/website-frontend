import type { ReactNode } from "react"
import type { CharacterForm, FormPatch } from "./form"
import {
  BEAST_RACES,
  BLOODLINE_TYPES,
  DOMINANT_BLOODLINES,
  NYMPH_SPIRITS,
  type ChipOption,
} from "../_mock/options"

interface BloodlineSelectProps {
  form: CharacterForm
  onChange: (patch: FormPatch) => void
}

const TYPE_COPY: Record<string, string> = {
  pure: "สายเลือดจากเผ่าพันธุ์เดียว",
  mixed: "สองสายเลือด โดยมีสายเด่นหนึ่งสาย",
}

/** Line icons drawn inline (the project has no icon package). 24×24, stroke = currentColor. */
const ICON_PATHS: Record<string, ReactNode> = {
  human: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  witch: (
    <>
      <path d="M4 20 15 9" />
      <path d="m13 7 2-2 4 4-2 2" />
      <path d="M6 4v3M4.5 5.5h3M19 15v3M17.5 16.5h3M10 2.5v1.5" />
    </>
  ),
  halfbeast: (
    <>
      <circle cx="11" cy="4.5" r="2" />
      <circle cx="18" cy="8.5" r="2" />
      <circle cx="4.5" cy="9" r="2" />
      <path d="M9 13.5c-2.2 1.2-3.5 3.3-3 5.2.5 1.8 2.6 2.3 4.4 1.6 1-.4 1.9-.4 2.9 0 1.8.7 3.9.2 4.3-1.6.4-1.9-.9-4-3.1-5.2a4.8 4.8 0 0 0-5.5 0Z" />
    </>
  ),
  nymph: (
    <>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 1 9.2A7 7 0 0 1 11 20Z" />
      <path d="M2 21c0-3 1.9-5.4 5.1-6C9.5 14.5 11.5 13 13 11" />
    </>
  ),
}

const DOMINANT_EN: Record<string, string> = {
  human: "Human",
  witch: "Witch",
  halfbeast: "Half-Beast",
  nymph: "Nymph",
}

function BloodlineIcon({ id }: { id: string }) {
  return (
    <svg
      className="bloodline-dominant-icon"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[id]}
    </svg>
  )
}

interface StageHeadingProps {
  number: string
  title: string
  description: string
  id?: string
}

function StageHeading({ number, title, description, id }: StageHeadingProps) {
  return (
    <div className="bloodline-stage-heading">
      <span className="bloodline-stage-number" aria-hidden="true">{number}</span>
      <div className="min-w-0 flex-1">
        <p id={id} className="bloodline-stage-title">{title}</p>
        <p className="bloodline-stage-description">{description}</p>
      </div>
    </div>
  )
}

interface DominantGridProps {
  value: string
  onChange: (id: string) => void
  ariaLabel: string
  disabledId?: string
}

function DominantGrid({ value, onChange, ariaLabel, disabledId }: DominantGridProps) {
  return (
    <div className="bloodline-dominant-grid" role="radiogroup" aria-label={ariaLabel}>
      {DOMINANT_BLOODLINES.map((option) => {
        const selected = value === option.id
        const disabled = disabledId === option.id
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(option.id)}
            className={`bloodline-dominant-card ${selected ? "is-selected" : ""}`}
          >
            <BloodlineIcon id={option.id} />
            <span className="bloodline-dominant-copy">
              <strong>{option.label}</strong>
              <small>{disabled ? "เป็นสายเลือดเด่นแล้ว" : DOMINANT_EN[option.id]}</small>
            </span>
            <span className="bloodline-selected-mark" aria-hidden="true">✦</span>
          </button>
        )
      })}
    </div>
  )
}

interface SubraceGridProps {
  options: ChipOption[]
  value: string
  onChange: (id: string) => void
  ariaLabel: string
  spirit?: boolean
}

function SubraceGrid({ options, value, onChange, ariaLabel, spirit = false }: SubraceGridProps) {
  return (
    <div className={`bloodline-subrace-grid ${spirit ? "is-spirit" : ""}`} role="radiogroup" aria-label={ariaLabel}>
      {options.map((option) => {
        const selected = value === option.id
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className={`bloodline-subrace-card ${selected ? "is-selected" : ""}`}
          >
            <span className="bloodline-subrace-mark" aria-hidden="true">✦</span>
            <span>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Bloodline in three levels: type → dominant (+ secondary when mixed) → sub-race / spirit. New element. */
export default function BloodlineSelect({ form, onChange }: BloodlineSelectProps) {
  const selectType = (id: string) => {
    onChange({ bloodlineType: id, secondary: id === "pure" ? "" : form.secondary })
  }

  const selectDominant = (id: string) => {
    onChange({
      dominant: id,
      secondary: form.secondary === id ? "" : form.secondary,
      beastRace: id === "halfbeast" ? form.beastRace : "",
      nymphSpirit: id === "nymph" ? form.nymphSpirit : "",
    })
  }

  const isBeast = form.dominant === "halfbeast"
  const isNymph = form.dominant === "nymph"

  return (
    <div className="bloodline-flow">
      <section className="bloodline-stage" aria-labelledby="bloodline-type-heading">
        <StageHeading
          number="1"
          id="bloodline-type-heading"
          title="ประเภทสายเลือด"
          description="เริ่มจากเลือกโครงสร้างสายเลือดของตัวละคร"
        />
        <div className="bloodline-type-grid" role="radiogroup" aria-label="ประเภทสายเลือด">
          {BLOODLINE_TYPES.map((option) => {
            const selected = form.bloodlineType === option.id
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => selectType(option.id)}
                className={`bloodline-type-card ${selected ? "is-selected" : ""}`}
              >
                <span className="bloodline-type-copy">
                  <strong>{option.label}</strong>
                  <small>{TYPE_COPY[option.id]}</small>
                </span>
                <span className="bloodline-selected-mark" aria-hidden="true">✦</span>
              </button>
            )
          })}
        </div>
      </section>

      {form.bloodlineType !== "" && (
        <section className="bloodline-stage bloodline-stage-enter" aria-label="สายเลือดเด่นและสายเลือดรอง">
          <StageHeading number="2" title="สายเลือดเด่น" description="สายเลือดหลักที่กำหนดลักษณะและสายพันธุ์ย่อย" />
          <DominantGrid value={form.dominant} onChange={selectDominant} ariaLabel="สายเลือดเด่น" />

          {form.bloodlineType === "mixed" && (
            <div className="bloodline-secondary">
              <div className="bloodline-secondary-heading">
                <div>
                  <p className="bloodline-stage-title">สายเลือดรอง</p>
                  <p className="bloodline-stage-description">เลือกอีกหนึ่งสายเลือดที่ไม่ซ้ำกับสายเลือดเด่น</p>
                </div>
                <span className="bloodline-optional-note">เลือก 1 รายการ</span>
              </div>
              <DominantGrid
                value={form.secondary}
                onChange={(secondary) => onChange({ secondary })}
                ariaLabel="สายเลือดรอง"
                disabledId={form.dominant}
              />
            </div>
          )}
        </section>
      )}

      {(isBeast || isNymph) && (
        <section className="bloodline-stage bloodline-stage-enter" aria-label="สายพันธุ์ย่อย">
          <StageHeading
            number="3"
            title={isBeast ? "สายพันธุ์ย่อยของฮาล์ฟบีสต์" : "จิตวิญญาณของนิมฟ์"}
            description={isBeast ? "เลือกสายพันธุ์ที่สะท้อนลักษณะเฉพาะของตัวละคร" : "เลือกธาตุจิตวิญญาณที่ผูกพันกับตัวละคร"}
          />
          {isBeast ? (
            <SubraceGrid
              options={BEAST_RACES}
              value={form.beastRace}
              onChange={(beastRace) => onChange({ beastRace })}
              ariaLabel="สายพันธุ์ของฮาล์ฟบีสต์"
            />
          ) : (
            <SubraceGrid
              options={NYMPH_SPIRITS}
              value={form.nymphSpirit}
              onChange={(nymphSpirit) => onChange({ nymphSpirit })}
              ariaLabel="จิตวิญญาณของนิมฟ์"
              spirit
            />
          )}
        </section>
      )}
    </div>
  )
}
