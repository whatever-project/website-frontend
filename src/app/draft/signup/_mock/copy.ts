/** Thai copy for the signup draft (mirrors the live page's copy). */
export const COPY = {
  pageTitle: "สมัครสมาชิก",
  stepTerms: "ข้อกำหนด",
  stepAccountInfo: "ลงทะเบียน",
  termsHeading: "ข้อกำหนดและเงื่อนไข",
  iAgree: "ฉันได้อ่านและยอมรับข้อกำหนดและเงื่อนไขแล้ว",
  iAgreeRequired: "(จำเป็น)",
  scrollToAccept: "เลื่อนอ่านข้อกำหนดให้ถึงข้อสุดท้ายก่อน จึงจะกดยอมรับได้",
  next: "ถัดไป",
  back: "ย้อนกลับ",
  goBackToStep: "กลับไปที่ขั้นตอน",
  formHeading: "ลงทะเบียนนักเดินทาง",
  username: "ชื่อผู้ใช้",
  email: "อีเมล",
  emailPlaceholder: "wanderer@example.com",
  password: "รหัสผ่าน",
  passwordPlaceholder: "••••••••••",
  submit: "สร้างบัญชี",
  submitting: "กำลังสร้างบัญชี…",
  alreadyHaveAccount: "มีบัญชีอยู่แล้ว?",
  signIn: "เข้าสู่ระบบ",
  verifyHeading: "ยืนยันอีเมลของคุณ",
  verifyBody: "สร้างบัญชีแล้ว! กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ",
  verifyLetterSent: "ส่งจดหมายยืนยันไปที่",
  alreadyVerified: "ยืนยันแล้ว?",
  resendLabel: "ไม่ได้รับจดหมาย? แก้ไขอีเมลแล้วส่งอีกครั้งได้",
  resendButton: "ส่งอีกครั้ง",
  resendDone: "ส่งจดหมายอีกครั้งแล้ว",
  usernameRequirements: "ข้อกำหนดชื่อผู้ใช้",
  usernameRules: ["3 – 25 ตัวอักษร", "ใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ (A–Z) และตัวเลข (0–9)", "ห้ามมีช่องว่างและอักขระพิเศษอื่น ๆ"],
  usernameHint: "โปรดใช้เฉพาะตัวอักษรภาษาอังกฤษ (A-Z) และตัวเลข (0–9) เท่านั้น",
  /** Shown instead of the hint once the username passes validation and the (mock) availability check says it is free / taken. */
  usernameAvailable: "สามารถใช้ชื่อผู้ใช้นี้ได้ เยี่ยมเลย!",
  usernameTaken: "ชื่อผู้ใช้นี้มีคนใช้แล้ว",
  passwordRequirements: "ข้อกำหนดรหัสผ่าน",
  passRules: ["อย่างน้อย 8 ตัวอักษร", "มีตัวเลขอย่างน้อยหนึ่งตัว", "มีทั้งตัวพิมพ์ใหญ่และตัวพิมพ์เล็ก"],
  usernameErr: {
    spaces: "ชื่อผู้ใช้ต้องไม่มีช่องว่าง",
    length: "ชื่อผู้ใช้ต้องมี 3–25 ตัวอักษร",
    language: "ใช้ได้เฉพาะ A–Z และ 0–9 เท่านั้น", // พิมพ์ภาษาอื่น (ไทย ฯลฯ)
    special: "ชื่อผู้ใช้ต้องไม่มีอักขระพิเศษ", // พิมพ์สัญลักษณ์ เช่น ! = - . <
  },
  emailErrFormat: "กรุณากรอกอีเมลให้ถูกต้อง",
  /** Red banner above the form by the kind of failure (round 47; the live page picks it from the HTTP status, never the server's text). The Preview "error" toggle shows one of them (`ERROR_KIND_OPTIONS`). */
  errorGeneric: "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง",
  errorConflict: "ชื่อผู้ใช้หรืออีเมลนี้ถูกใช้งานแล้ว",
  errorRateLimited: "ส่งคำขอบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้ง",
  errorNetwork: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง",
  /** Shown under an empty username / e-mail once it was left or the form was submitted (round 47; replaces the browser's own tooltip). */
  fieldRequired: "กรุณากรอกข้อมูลในช่องนี้",
  /** "Check your email" card (round 47): what a production build shows after sign-up, because the server's e-mail carries a LINK (24 h), not a code. */
  linkSentHeading: "ตรวจสอบอีเมลของคุณ",
  linkSentBefore: "เราส่งลิงก์ยืนยันไปยัง",
  linkSentExpires: "ลิงก์หมดอายุภายใน 24 ชั่วโมง",
  linkSentSpam: "กรุณาตรวจสอบโฟลเดอร์ Spam หากไม่ได้รับอีเมล",
  linkSentSignIn: "ไปหน้าเข้าสู่ระบบ",
}

/** Draft Preview panel: which red banner the "error" toggle shows (round 47). */
export type ErrorKind = "generic" | "conflict" | "rate" | "network"
export const ERROR_KIND_OPTIONS: { id: ErrorKind; label: string; key: "errorGeneric" | "errorConflict" | "errorRateLimited" | "errorNetwork" }[] = [
  { id: "generic", label: "ทั่วไป", key: "errorGeneric" },
  { id: "conflict", label: "ชื่อ/อีเมลซ้ำ", key: "errorConflict" },
  { id: "rate", label: "ส่งบ่อยเกินไป", key: "errorRateLimited" },
  { id: "network", label: "เชื่อมต่อไม่ได้", key: "errorNetwork" },
]

export const TERMS = [
  "สมาชิกต้องมีอายุ 13 ปีขึ้นไปและรับผิดชอบบัญชีของตนเอง",
  "เคารพผู้เล่นทุกคน — ห้ามคุกคาม กลั่นแกล้ง หรือใช้ภาษาที่ไม่เหมาะสมทั้งในและนอกตัวละคร (IC/OOC)",
  "การโรลเพลย์ต้องไม่ละเมิดลิขสิทธิ์และต้องอยู่ในโลกเวทมนตร์ของชุมชน",
  "ห้ามทำ Metagaming, Godmoding และ Powerplaying โดยเด็ดขาด",
  "ชุมชนนี้เป็นพื้นที่สร้างสรรค์ — ห้ามเนื้อหาทางเพศหรือความรุนแรงที่ชัดเจน",
  "ให้ทีมผู้ดูแลระบบและผู้ดำเนินการตัดสินข้อพิพาท — การตัดสินของพวกเขาเป็นที่สิ้นสุด",
  "การละเมิดกฎอาจส่งผลให้ถูกระงับหรือยกเลิกบัญชีโดยไม่ต้องแจ้งล่วงหน้า",
]

export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"]

/** Email shown on the step-3 screen when the form wasn't filled in (preview only). */
export const SAMPLE_EMAIL = "wanderer@example.com"

/** English copy for the draft's language toggle (mirrors messages/en/signup.json; terms translate the Thai draft terms above). */
export const COPY_EN: typeof COPY = {
  pageTitle: "Sign Up",
  stepTerms: "Terms",
  stepAccountInfo: "Register",
  termsHeading: "Terms & Conditions",
  iAgree: "I have read and agree to the Terms & Conditions",
  iAgreeRequired: "(Required)",
  scrollToAccept: "Scroll to the last term to enable the checkbox.",
  next: "Next",
  back: "Back",
  goBackToStep: "Go back to step",
  formHeading: "Wayfarer Registration",
  username: "Username",
  email: "Email Address",
  emailPlaceholder: "wanderer@example.com",
  password: "Password",
  passwordPlaceholder: "••••••••••",
  submit: "Create Account",
  submitting: "Creating account…",
  alreadyHaveAccount: "Already have an account?",
  signIn: "Sign in",
  verifyHeading: "Verify Your Email",
  verifyBody: "Account created! Please verify your email before signing in.",
  verifyLetterSent: "A verification letter was sent to",
  alreadyVerified: "Already verified?",
  resendLabel: "Didn't get the letter? Fix the address and send it again.",
  resendButton: "Resend",
  resendDone: "Letter sent again.",
  usernameRequirements: "Username Requirements",
  usernameRules: ["3 – 25 characters", "Only English letters (A–Z) and digits (0–9) are allowed", "No spaces or other special characters"],
  usernameHint: "Please use only English letters (A-Z) and digits (0-9).",
  usernameAvailable: "Great! This username is available",
  usernameTaken: "This username is already taken",
  passwordRequirements: "Password Requirements",
  passRules: ["At least 8 characters", "At least one number", "Both uppercase and lowercase letters"],
  usernameErr: {
    spaces: "Username must not contain spaces",
    length: "Username must be 3–25 characters",
    language: "Only A–Z and 0–9 are allowed", // typed another language
    special: "Username must not contain special characters", // typed a symbol such as ! = - . <
  },
  emailErrFormat: "Please enter a valid email address",
  errorGeneric: "Something went wrong. Please try again.",
  errorConflict: "That username or email is already in use.",
  errorRateLimited: "Too many requests. Please wait a few minutes and try again.",
  errorNetwork: "Can't reach the server. Check your connection and try again.",
  fieldRequired: "Please fill in this field",
  linkSentHeading: "Check Your Email",
  linkSentBefore: "We sent a verification link to",
  linkSentExpires: "The link expires in 24 hours.",
  linkSentSpam: "Check your spam folder too.",
  linkSentSignIn: "Go to Log In",
}

export const TERMS_EN: typeof TERMS = [
  "Members must be 13 years or older and are responsible for their own accounts.",
  "Respect all players — no harassment, bullying, or inappropriate language in or out of character (IC/OOC).",
  "Roleplay must not infringe on copyrights and must stay within the community's magical world.",
  "Metagaming, Godmoding, and Powerplaying are strictly prohibited.",
  "This is a creative community — no explicit sexual or violent content.",
  "The moderation and operations team settles disputes — their decision is final.",
  "Violations may result in account suspension or termination without prior notice.",
]

export const COPY_BY_LANG = { th: COPY, en: COPY_EN } as const
export const TERMS_BY_LANG = { th: TERMS, en: TERMS_EN } as const
