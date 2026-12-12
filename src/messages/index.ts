import enCommon from "./en/common.json"
import enLanding from "./en/landing.json"
import enLogin from "./en/login.json"
import enSignup from "./en/signup.json"
import enForgotPassword from "./en/forgot-password.json"
import enResetPassword from "./en/reset-password.json"
import enVerifyCode from "./en/verify-code.json"
import enDashboard from "./en/dashboard.json"
import enAccount from "./en/account.json"
import enAdminLogs from "./en/admin-logs.json"

import thCommon from "./th/common.json"
import thLanding from "./th/landing.json"
import thLogin from "./th/login.json"
import thSignup from "./th/signup.json"
import thForgotPassword from "./th/forgot-password.json"
import thResetPassword from "./th/reset-password.json"
import thVerifyCode from "./th/verify-code.json"
import thDashboard from "./th/dashboard.json"
import thAccount from "./th/account.json"
import thAdminLogs from "./th/admin-logs.json"

export const messages = {
  en: {
    ...enCommon,
    ...enLanding,
    ...enLogin,
    ...enSignup,
    ...enForgotPassword,
    ...enResetPassword,
    ...enVerifyCode,
    ...enDashboard,
    ...enAccount,
    ...enAdminLogs,
  },
  th: {
    ...thCommon,
    ...thLanding,
    ...thLogin,
    ...thSignup,
    ...thForgotPassword,
    ...thResetPassword,
    ...thVerifyCode,
    ...thDashboard,
    ...thAccount,
    ...thAdminLogs,
  },
}
