/** Thai copy for the forgot-password draft (mirrors the live page's copy). */
export const COPY = {
  pageTitle: "ลืมรหัสผ่าน",
  pageSub: "— รีเซ็ตตราประทับของคุณ —",
  heading: "ลืมรหัสผ่าน",
  /** the form card's title (round 21), styled like the signup form card's "ลงทะเบียนนักเดินทาง" */
  formHeading: "ลืมรหัสผ่าน",
  /** the page renders `body` with white-space: pre-line, so a "\n" would force a line break (none since round 24) */
  body: "กรุณากรอกอีเมลที่คุณใช้ลงทะเบียน เพื่อรับลิงก์สำหรับรีเซ็ตรหัสผ่าน",
  emailLabel: "อีเมล",
  emailPlaceholder: "you@example.com",
  submit: "ส่งลิงก์รีเซ็ต",
  submitting: "กำลังส่ง…",
  successHeading: "ตรวจสอบอีเมลของคุณ",
  // generic description of the success page (round 8); the address and the expiry have their own card
  successBody: "หากอีเมลนี้มีบัญชีผู้ใช้งานอยู่ ระบบจะส่งลิงก์สำหรับรีเซ็ตรหัสผ่านไปให้คุณ",
  sentTo: "ส่งลิงก์ไปยัง",
  expiresNote: "ลิงก์หมดอายุภายใน 30 นาที",
  // (successBodyBefore … End: one sentence split around two bold parts; only the unused ForgotPasswordDialog still uses them): before + <masked email> + middle + <expiry> + end
  successBodyBefore: "หากอีเมลนี้มีบัญชีผู้ใช้งานอยู่ ระบบจะส่งลิงก์สำหรับรีเซ็ตรหัสผ่านไปยัง",
  successBodyMiddle: "โดยลิงก์จะหมดอายุภายใน",
  successBodyExpiry: "30 นาที",
  successBodyEnd: "",
  noEmail: "ไม่ได้รับอีเมล?",
  resend: "ส่งอีเมลอีกครั้ง",
  resendIn: (time: string) => `ส่งอีเมลอีกครั้งได้ใน ${time}`,
  resent: "ส่งลิงก์ใหม่แล้ว โปรดใช้ลิงก์ล่าสุดเท่านั้น",
  spamHint: "กรุณาตรวจสอบโฟลเดอร์ Spam หากไม่ได้รับอีเมล",
  changeBefore: "อีเมลผิด?",
  changeLink: "เปลี่ยนอีเมล",
  backToSignIn: "กลับไปหน้าเข้าสู่ระบบ",
  close: "ปิด",
  /** Sample server error, shown in the "error" preview state. */
  sampleError: "Something went wrong",
}

/** "success" = the check-your-email view with the resend countdown running; "resend" = the same view with the countdown already over (draft preview only).
 *  The views a reset link opens (new password, password changed, link expired) are in the reset-password draft. */
export type ForgotState = "idle" | "loading" | "error" | "success" | "resend"

export const STATE_OPTIONS: { value: ForgotState; label: string }[] = [
  { value: "idle", label: "ปกติ (กรอกอีเมล)" },
  { value: "loading", label: "กำลังส่ง" },
  { value: "error", label: "เกิดข้อผิดพลาด" },
  { value: "success", label: "ส่งสำเร็จ" },
  { value: "resend", label: "ส่งสำเร็จ (ส่งซ้ำได้แล้ว)" },
]

/** English copy for the draft's language toggle (mirrors messages/en/forgot-password.json). */
export const COPY_EN: typeof COPY = {
  pageTitle: "Forgot Password",
  pageSub: "— Reset Your Seal —",
  heading: "Forgot Password",
  formHeading: "Forgot Password",
  body: "Enter the email you registered with to receive a password reset link.",
  emailLabel: "Email Address",
  emailPlaceholder: "you@example.com",
  submit: "Send Reset Link",
  submitting: "Sending…",
  successHeading: "Check Your Email",
  successBody: "If an account exists for this email, we'll send a password reset link.",
  sentTo: "Link sent to",
  expiresNote: "The link expires in 30 minutes",
  successBodyBefore: "If an account exists for this email, we'll send a password reset link to",
  successBodyMiddle: "Please check your inbox. The link expires in",
  successBodyExpiry: "30 minutes",
  successBodyEnd: ".",
  noEmail: "Didn't get the email?",
  resend: "Resend email",
  resendIn: (time: string) => `You can resend in ${time}`,
  resent: "A new link was sent. Only the newest link works.",
  spamHint: "Check your spam folder too.",
  changeBefore: "Wrong email?",
  changeLink: "Change it",
  backToSignIn: "Back to Log In",
  close: "Close",
  sampleError: "Something went wrong",
}

export const COPY_BY_LANG = { th: COPY, en: COPY_EN } as const
