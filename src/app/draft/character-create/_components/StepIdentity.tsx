import { useState } from "react"
import Field from "./Field"
import BloodlineSelect from "./BloodlineSelect"
import ChipSelect from "./ChipSelect"
import SectionHeading from "./SectionHeading"
import NameRules from "./NameRules"
import PhotoCircle from "./PhotoCircle"
import PhotoPicker from "./PhotoPicker"
import {
  checkEnglishName,
  checkThaiName,
  getBirthInfo,
  getDisplayName,
  type CharacterForm,
  type FormPatch,
} from "./form"
import { SETTING_MONTHS, monthsForSeason, seasonInfo, seasonsForDay, type SettingSeasonKey } from "./settingCalendar"
import { BIRTH_MODES, NAME_FORMATS, PHOTO_PRESETS } from "../_mock/options"
import type { InfoTopicKey } from "../_mock/guideContent"
import "./identity.css"

interface StepIdentityProps {
  form: CharacterForm
  onChange: (patch: FormPatch) => void
  onOpenInfo: (topic: InfoTopicKey) => void
}

/** Step 3 — ข้อมูลประจำตัว (photo, names, birthdate, bloodline). */
export default function StepIdentity({ form, onChange, onOpenInfo }: StepIdentityProps) {
  const [pickerOpen, setPickerOpen] = useState(false)

  const firstCheck = checkEnglishName(form.firstNameEn)
  const lastCheck = checkEnglishName(form.lastNameEn)
  const thaiCheck = checkThaiName(form.nameTh)
  const displayName = getDisplayName(form)
  const birth = getBirthInfo(form)

  const seasons = form.settingDay > 0 ? seasonsForDay(form.settingDay) : []
  const months = form.settingDay > 0 && form.settingSeason !== "" ? monthsForSeason(form.settingDay, form.settingSeason) : []

  const changeDay = (day: number) => {
    const seasonOk = day > 0 && form.settingSeason !== "" && seasonsForDay(day).includes(form.settingSeason)
    const monthOk = seasonOk && form.settingSeason !== "" && monthsForSeason(day, form.settingSeason).includes(form.settingMonth)
    onChange({
      settingDay: day,
      settingSeason: seasonOk ? form.settingSeason : "",
      settingMonth: monthOk ? form.settingMonth : -1,
    })
  }

  return (
    <div className="space-y-8">
      {/* profile picture + names */}
      <section>
      <div className="identity-profile-grid">
        <div className="identity-photo-column">
          <p className="identity-photo-label">CHARACTER PORTRAIT</p>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            aria-label="เลือกรูปภาพโปรไฟล์"
            className="identity-photo-button"
          >
            <PhotoCircle photo={form.photo} />
          </button>
          <button type="button" onClick={() => setPickerOpen(true)} className="identity-photo-pick">
            {form.photo ? "เปลี่ยนรูปโปรไฟล์" : "เลือกรูปโปรไฟล์"}
          </button>
        </div>

        <div className="identity-name-fields">
          <div className="identity-name-row">
            <Field id="cc-first-name" label="ชื่อ (ภาษาอังกฤษ)">
              <input
                id="cc-first-name"
                className="parch-input w-full font-serithai"
                placeholder="Karen"
                value={form.firstNameEn}
                onChange={(e) => onChange({ firstNameEn: e.target.value })}
              />
              {firstCheck.message && (
                <>
                  <p className="mt-1.5 font-ui text-[12px] text-[#8a2a1f]">{firstCheck.message}</p>
                  <NameRules check={firstCheck} />
                </>
              )}
            </Field>
            <Field id="cc-last-name" label="นามสกุล (ภาษาอังกฤษ)">
              <input
                id="cc-last-name"
                className="parch-input w-full font-serithai"
                placeholder="Mason"
                value={form.lastNameEn}
                onChange={(e) => onChange({ lastNameEn: e.target.value })}
              />
              {lastCheck.message && (
                <>
                  <p className="mt-1.5 font-ui text-[12px] text-[#8a2a1f]">{lastCheck.message}</p>
                  <NameRules check={lastCheck} />
                </>
              )}
            </Field>
          </div>
          <Field id="cc-name-th" label="วิธีอ่านชื่อ–นามสกุล (ภาษาไทย)">
            <input
              id="cc-name-th"
              className="parch-input w-full font-serithai"
              placeholder="แคร์ริน เมสัน"
              value={form.nameTh}
              onChange={(e) => onChange({ nameTh: e.target.value })}
            />
            {thaiCheck.message && (
              <>
                <p className="mt-1.5 font-ui text-[12px] text-[#8a2a1f]">{thaiCheck.message}</p>
                <NameRules check={thaiCheck} isThai />
              </>
            )}
          </Field>
          <p className="identity-name-note">
            <span aria-hidden="true">✦</span>
            ชื่อ Display Name ที่แสดงต่อสาธารณะจะใช้เป็นภาษาอังกฤษ — ส่วนภาษาไทยเป็นคำอ่านของชื่อนั้น
          </p>
        </div>
      </div>

      {/* display-name format + live preview */}
      <div className="name-format-panel">
        <div className="name-format-header">
          <p className="parch-label" id="cc-name-format-label">รูปแบบการแสดงชื่อ</p>
          <span>เลือก 1 รูปแบบ</span>
        </div>
        <div className="name-format-layout">
          <div className="name-format-options" role="radiogroup" aria-labelledby="cc-name-format-label">
            {NAME_FORMATS.map((f) => (
              <label key={f.id} className={`name-format-option ${form.nameFormat === f.id ? "is-selected" : ""}`}>
                <input
                  type="radio"
                  name="cc-name-format"
                  className="parch-check"
                  checked={form.nameFormat === f.id}
                  onChange={() => onChange({ nameFormat: f.id })}
                />
                <span>{f.label}</span>
              </label>
            ))}
          </div>
          <div className="name-format-preview" aria-live="polite">
            <span className="name-format-preview-label">LIVE PREVIEW · ชื่อในสมุดทะเบียน</span>
            <p className={`name-format-preview-name ${displayName ? "has-name" : ""}`}>
              {displayName || "ตัวอย่างจะปรากฏเมื่อกรอกชื่อ"}
            </p>
            {form.nameTh.trim() && <p className="name-format-preview-th">อ่านว่า “{form.nameTh.trim()}”</p>}
            <span className="name-format-preview-rule" aria-hidden="true">✦</span>
          </div>
        </div>
      </div>
      </section>

      <div className="border-t border-dashed border-[#c9ad77]" />

      {/* birthdate */}
      <section className="space-y-5">
        <SectionHeading title="วันเกิด" onDetail={() => onOpenInfo("calendar")} />
        <Field
          id="cc-age"
          label="อายุ (ใส่ได้เฉพาะตัวเลข)"
          hint="ระบบใช้อายุคำนวณ “ปีเกิด” ของเซตติ้งให้โดยอัตโนมัติ"
          className="sm:max-w-xs"
        >
          <input
            id="cc-age"
            inputMode="numeric"
            className="parch-input w-full font-serithai"
            placeholder="เช่น 24"
            value={form.age}
            onChange={(e) => onChange({ age: e.target.value.replace(/\D/g, "") })}
          />
        </Field>

        <div>
          <p className="parch-label mb-2">เลือกรูปแบบวันเกิด</p>
          <ChipSelect
            options={BIRTH_MODES}
            value={form.birthMode}
            onChange={(id) => onChange({ birthMode: id as CharacterForm["birthMode"] })}
            ariaLabel="เลือกรูปแบบวันเกิด"
          />
        </div>

        {form.birthMode === "real" && (
          <Field id="cc-real-date" label="เลือกวันเกิด (สากล)" className="sm:max-w-xs">
            <input
              id="cc-real-date"
              type="date"
              className="parch-input w-full font-ui"
              value={form.realDate}
              onChange={(e) => onChange({ realDate: e.target.value })}
            />
          </Field>
        )}

        {form.birthMode === "setting" && (
          <div className="grid gap-4 sm:grid-cols-3">
            <Field id="cc-birth-day" label="วันเกิด">
              <select
                id="cc-birth-day"
                className="parch-input w-full font-serithai"
                value={form.settingDay}
                onChange={(e) => changeDay(Number(e.target.value))}
              >
                <option value={0}>— เลือกวันที่ —</option>
                {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </Field>
            {form.settingDay > 0 && (
              <Field id="cc-birth-season" label="ฤดูกำเนิด">
                <select
                  id="cc-birth-season"
                  className="parch-input w-full font-serithai"
                  value={form.settingSeason}
                  onChange={(e) => onChange({ settingSeason: e.target.value as SettingSeasonKey, settingMonth: -1 })}
                >
                  <option value="">— เลือกฤดู —</option>
                  {seasons.map((k) => (
                    <option key={k} value={k}>
                      {seasonInfo(k).en} ({seasonInfo(k).th})
                    </option>
                  ))}
                </select>
              </Field>
            )}
            {form.settingDay > 0 && form.settingSeason !== "" && (
              <Field id="cc-birth-month" label="เดือน">
                <select
                  id="cc-birth-month"
                  className="parch-input w-full font-serithai"
                  value={form.settingMonth}
                  onChange={(e) => onChange({ settingMonth: Number(e.target.value) })}
                >
                  <option value={-1}>— เลือกเดือน —</option>
                  {months.map((i) => (
                    <option key={SETTING_MONTHS[i].key} value={i}>
                      {SETTING_MONTHS[i].en} ({SETTING_MONTHS[i].th})
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </div>
        )}

        {(birth.realLine || birth.settingLine) && (
          <div className="space-y-1.5 border border-dashed border-[#c9ad77] bg-[#efe3c6]/40 px-4 py-3">
            {birth.realLine && (
              <p className="font-ui text-[12.5px] text-[#5d4626]">
                <span className="text-[#a68d5f]">วันเกิด (สากล)</span> {birth.realLine}
              </p>
            )}
            {birth.settingLine && (
              <p className="font-ui text-[12.5px] text-[#5d4626]">
                <span className="text-[#a68d5f]">วันเกิด (เทียบเท่าเซตติ้ง)</span> {birth.settingLine}
              </p>
            )}
          </div>
        )}
      </section>

      <div className="border-t border-dashed border-[#c9ad77]" />

      {/* bloodline */}
      <section className="space-y-5">
        <SectionHeading title="สายเลือด" onDetail={() => onOpenInfo("bloodline")} />
        <BloodlineSelect form={form} onChange={onChange} />
      </section>

      {pickerOpen && (
        <PhotoPicker
          initial={PHOTO_PRESETS.some((p) => p.id === form.photo) ? form.photo : ""}
          onCancel={() => setPickerOpen(false)}
          onConfirm={(id) => {
            onChange({ photo: id })
            setPickerOpen(false)
          }}
        />
      )}
    </div>
  )
}
