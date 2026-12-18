import { preloadQuery } from "convex/nextjs"
import { CvsList } from "@/components/cvs-list"
import { api } from "@/convex/_generated/api"
import { convexAuthNextjsAccessToken } from "@/lib/convex-auth"

export default async function CvsPage() {
  const token = await convexAuthNextjsAccessToken()
  const preloadedCvs = await preloadQuery(api.cvs.list, {}, { token: token ?? undefined })
  return <CvsList preloadedCvs={preloadedCvs} />
}
