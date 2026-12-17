/** Copy for the reset-password draft (the page a reset link in the email opens): link expired, set a new password, password changed. Copied from the forgot-password draft's cards (its rounds 26-30). */
export const COPY = {
  "expiredHeading": "ลิงก์หมดอายุแล้ว",
  "expiredBody": "ลิงก์หมดอายุหรืออาจถูกใช้งานไปแล้ว กรุณาขอลิงก์ใหม่อีกครั้ง",
  "expiredBack": "กลับไปหน้าลืมรหัสผ่าน",
  "newPwHeading": "ตั้งรหัสผ่านใหม่",
  "newPwBody": "กรุณาตั้งรหัสผ่านใหม่สำหรับบัญชีของคุณ",
  "newPwEmail": "อีเมล",
  "newPassword": "รหัสผ่านใหม่",
  "confirmPassword": "ยืนยันรหัสผ่านใหม่",
  "passwordPlaceholder": "••••••••••",
  "passwordRequirements": "ข้อกำหนดรหัสผ่าน",
  "passRules": [
    "อย่างน้อย 8 ตัวอักษร",
    "มีตัวเลขอย่างน้อยหนึ่งตัว",
    "มีทั้งตัวพิมพ์ใหญ่และตัวพิมพ์เล็ก"
  ],
  "passwordMismatch": "รหัสผ่านไม่ตรงกัน",
  "newPwSubmit": "เปลี่ยนรหัสผ่าน",
  "newPwSubmitting": "กำลังเปลี่ยนรหัสผ่าน…",
  "errorGeneric": "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง",
  "errorRateLimited": "ส่งคำขอบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้ง",
  "errorNetwork": "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง",
  "doneHeading": "เปลี่ยนรหัสผ่านสำเร็จ!",
  "doneBody": "คุณสามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้ทันที",
  "backToSignIn": "กลับไปหน้าเข้าสู่ระบบ",
  "close": "ปิด",
  "pageTitle": "ลืมรหัสผ่าน"
}

/** "newPassword" = the "set a new password" card (the reset link was opened), "done" = "password changed", "expired" = the "link expired" card;
 *  "error" / "errorRate" / "errorNetwork" = the "set a new password" card with a red banner above the form (round 3: generic / too many requests / no connection). */
export type ResetState = "newPassword" | "error" | "errorRate" | "errorNetwork" | "done" | "expired"

export const STATE_OPTIONS: { value: ResetState; label: string }[] = [
  { value: "newPassword", label: "ตั้งรหัสผ่านใหม่" },
  { value: "error", label: "เกิดข้อผิดพลาด" },
  { value: "errorRate", label: "ส่งคำขอบ่อยเกินไป" },
  { value: "errorNetwork", label: "เชื่อมต่อไม่ได้" },
  { value: "done", label: "เปลี่ยนรหัสผ่านสำเร็จ" },
  { value: "expired", label: "ลิงก์หมดอายุ" },
]

/** English copy for the draft's language toggle. */
export const COPY_EN: typeof COPY = {
  "expiredHeading": "Link Expired",
  "expiredBody": "Reset links last 30 minutes after they are sent, or the link may have been used already. Please request a new one.",
  "expiredBack": "Back to Forgot Password",
  "newPwHeading": "Set a New Password",
  "newPwBody": "Choose a new password for your account.",
  "newPwEmail": "Email",
  "newPassword": "New Password",
  "confirmPassword": "Confirm New Password",
  "passwordPlaceholder": "••••••••••",
  "passwordRequirements": "Password Requirements",
  "passRules": [
    "At least 8 characters",
    "At least one number",
    "Both uppercase and lowercase letters"
  ],
  "passwordMismatch": "Passwords do not match",
  "newPwSubmit": "Change Password",
  "newPwSubmitting": "Changing password…",
  "errorGeneric": "Something went wrong. Please try again.",
  "errorRateLimited": "Too many requests. Please wait a few minutes and try again.",
  "errorNetwork": "Can't reach the server. Check your connection and try again.",
  "doneHeading": "Password Changed!",
  "doneBody": "You can now sign in with your new password.",
  "backToSignIn": "Back to Log In",
  "close": "Close",
  "pageTitle": "Forgot Password"
}

export const COPY_BY_LANG = { th: COPY, en: COPY_EN } as const
