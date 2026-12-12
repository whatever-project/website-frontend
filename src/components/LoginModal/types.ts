/** What the form shows: "loading" while the request runs, the rest are the login notice kinds. */
export type LoginState = "idle" | "loading" | "error" | "unverified" | "generic"

/** Copy of the dialog (from the `login` messages). */
export interface LoginCopy {
  formHeading: string
  identifier: string
  identifierPlaceholder: string
  password: string
  passwordPlaceholder: string
  rememberMe: string
  forgotPassword: string
  submit: string
  submitting: string
  noAccount: string
  createOne: string
  errorUnverified: string
  errorGeneric: string
  enterCode: string
  errorInvalid: string
}
