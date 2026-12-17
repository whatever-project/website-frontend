import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import ResetPasswordView from "@/views/public/reset-password"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "resetPassword" })
  // the address carries the one-time reset token: nothing to index, and never sent on as a referrer
  return { title: t("newPwHeading"), robots: { index: false, follow: false }, referrer: "no-referrer" }
}

export default function Page() {
  return <ResetPasswordView />
}
