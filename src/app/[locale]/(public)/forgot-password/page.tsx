import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import ForgotPasswordView from "@/views/public/forgot-password"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "forgotPassword" })
  // a reset form has nothing to index
  return { title: t("formHeading"), robots: { index: false, follow: false } }
}

export default function Page() {
  return <ForgotPasswordView />
}
