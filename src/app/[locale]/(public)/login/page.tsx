import { redirect } from "@/i18n/navigation"
import { routes } from "@/config/routes"

/** The login is now a dialog on the landing page; old links and bookmarks to /login open it. */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  redirect({ href: routes.loginDialog, locale })
}
