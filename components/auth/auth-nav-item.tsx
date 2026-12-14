"use client"
import { useAuthActions } from "@convex-dev/auth/react"
import { useConvexAuth } from "convex/react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Link, useRouter } from "@/i18n/navigation"

export function AuthNavItem() {
  const { isLoading, isAuthenticated } = useConvexAuth()
  const { signOut } = useAuthActions()
  const t = useTranslations("Navbar")
  const router = useRouter()

  async function handleSignOut() {
    await signOut()
    router.push("/")
  }

  if (isLoading) {
    return null
  }

  if (isAuthenticated) {
    return (
      <Button variant="ghost" size="sm" onClick={() => void handleSignOut()}>
        {t("signOut")}
      </Button>
    )
  }

  return (
    <Button variant="ghost" size="sm" asChild>
      <Link href="/sign-in">{t("signIn")}</Link>
    </Button>
  )
}
