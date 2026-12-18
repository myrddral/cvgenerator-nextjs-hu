"use client"
import { useAuthActions } from "@convex-dev/auth/react"
import { useConvexAuth } from "convex/react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Link, useRouter } from "@/i18n/navigation"
import { useCvDataStoreApi } from "@/providers/cv-data-store-provider"

export function AuthNavItem() {
  const { isLoading, isAuthenticated } = useConvexAuth()
  const { signOut } = useAuthActions()
  const t = useTranslations("Navbar")
  const router = useRouter()
  const cvDataStore = useCvDataStoreApi()

  async function handleSignOut() {
    try {
      await signOut()
    } finally {
      // The CV store persists to sessionStorage, so without this the next account to sign
      // in on this tab would see the previous user's CV. Reset re-persists the defaults,
      // so the storage entry is cleared after it.
      cvDataStore.getState().resetStore()
      cvDataStore.persist.clearStorage()
      router.push("/")
    }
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
