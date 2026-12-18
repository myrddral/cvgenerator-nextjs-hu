import "server-only"
import { setupConvexAuthServer } from "@convex-dev/auth/ssr"
import { api } from "@/convex/_generated/api"

/** Convex Auth route handlers mounted under `app/auth/*`. Every session-creating function must be listed in `signIn`. */
export const auth = setupConvexAuthServer({
  convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL!,
  refreshSession: api.auth.refreshSession,
  signOut: api.auth.signOut,
  signIn: [api.auth.signInWithUsernamePassword, api.auth.signUpWithUsernamePassword],
  cookieOptions: { secure: process.env.NODE_ENV === "production" },
})
