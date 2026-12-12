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
  /** "link expired" card (round 26): what the user sees after opening a reset link that is too old */
  expiredHeading: "ลิงก์หมดอายุแล้ว",
  expiredBody: "ลิงก์หมดอายุหรืออาจถูกใช้งานไปแล้ว กรุณาขอลิงก์ใหม่อีกครั้ง",
  expiredBack: "กลับไปหน้าลืมรหัสผ่าน",
  /** "set a new password" card (round 28): what opens after clicking the reset link in the email */
  newPwHeading: "ตั้งรหัสผ่านใหม่",
  newPwBody: "กรุณาตั้งรหัสผ่านใหม่สำหรับบัญชีของคุณ",
  newPwEmail: "อีเมล",
  newPassword: "รหัสผ่านใหม่",
  confirmPassword: "ยืนยันรหัสผ่านใหม่",
  passwordPlaceholder: "••••••••••",
  /** same requirement box and rules as the signup page */
  passwordRequirements: "ข้อกำหนดรหัสผ่าน",
  passRules: ["อย่างน้อย 8 ตัวอักษร", "มีตัวเลขอย่างน้อยหนึ่งตัว", "มีทั้งตัวพิมพ์ใหญ่และตัวพิมพ์เล็ก"],
  passwordMismatch: "รหัสผ่านไม่ตรงกัน",
  newPwSubmit: "เปลี่ยนรหัสผ่าน",
  newPwSubmitting: "กำลังเปลี่ยนรหัสผ่าน…",
  /** "password changed" card (round 28), laid out like the "link expired" card */
  doneHeading: "เปลี่ยนรหัสผ่านสำเร็จ!",
  doneBody: "คุณสามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้ทันที",
  close: "ปิด",
  /** Sample server error, shown in the "error" preview state. */
  sampleError: "Something went wrong",
}

/** "success" = the check-your-email view with the resend countdown running; "resend" = the same view with the countdown already over (draft preview only);
 *  "newPassword" = the "set a new password" card (after clicking the reset link), "done" = "password changed";
 *  "expired" = the "link expired" card (in the live app: opening an expired reset link). */
export type ForgotState = "idle" | "loading" | "error" | "success" | "resend" | "newPassword" | "done" | "expired"

export const STATE_OPTIONS: { value: ForgotState; label: string }[] = [
  { value: "idle", label: "ปกติ (กรอกอีเมล)" },
  { value: "loading", label: "กำลังส่ง" },
  { value: "error", label: "เกิดข้อผิดพลาด" },
  { value: "success", label: "ส่งสำเร็จ" },
  { value: "resend", label: "ส่งสำเร็จ (ส่งซ้ำได้แล้ว)" },
  { value: "newPassword", label: "ตั้งรหัสผ่านใหม่" },
  { value: "done", label: "เปลี่ยนรหัสผ่านสำเร็จ" },
  { value: "expired", label: "ลิงก์หมดอายุ" },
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
  expiredHeading: "Link Expired",
  expiredBody: "Reset links last 30 minutes after they are sent, or the link may have been used already. Please request a new one.",
  expiredBack: "Back to Forgot Password",
  newPwHeading: "Set a New Password",
  newPwBody: "Choose a new password for your account.",
  newPwEmail: "Email",
  newPassword: "New Password",
  confirmPassword: "Confirm New Password",
  passwordPlaceholder: "••••••••••",
  passwordRequirements: "Password Requirements",
  passRules: ["At least 8 characters", "At least one number", "Both uppercase and lowercase letters"],
  passwordMismatch: "Passwords do not match",
  newPwSubmit: "Change Password",
  newPwSubmitting: "Changing password…",
  doneHeading: "Password Changed!",
  doneBody: "You can now sign in with your new password.",
  close: "Close",
  sampleError: "Something went wrong",
}

export const COPY_BY_LANG = { th: COPY, en: COPY_EN } as const
