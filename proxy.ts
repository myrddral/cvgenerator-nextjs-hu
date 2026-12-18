import createMiddleware from "next-intl/middleware"
import { NextRequest } from "next/server"
import { routing } from "./i18n/routing"
import { convexAuthNextjsProxy, nextjsProxyRedirect } from "./lib/convex-auth"
import { NONCE_HEADER, buildCsp, createNonce } from "./lib/csp"
import { isProtectedPath } from "./lib/protected-routes"

const intlMiddleware = createMiddleware(routing)

export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const nonce = createNonce()
  const csp = buildCsp({
    nonce,
    convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL,
    isDev: process.env.NODE_ENV === "development",
    upgradeInsecureRequests: Boolean(process.env.VERCEL),
  })

  if (isProtectedPath(request.nextUrl.pathname) && !(await isAuthenticated())) {
    const redirect = nextjsProxyRedirect(request, "/sign-in")
    redirect.headers.set("Content-Security-Policy", csp)
    return redirect
  }

  // next-intl forwards the request headers it is given to the render, which is how
  // Next.js finds the nonce in the CSP header and Server Components read `x-nonce`.
  const headers = new Headers(request.headers)
  headers.set(NONCE_HEADER, nonce)
  headers.set("Content-Security-Policy", csp)
  const response = intlMiddleware(new NextRequest(request, { headers }))
  response.headers.set("Content-Security-Policy", csp)
  return response
})

export const config = {
  // The /auth route handlers set their own cookies and must stay out of the proxy.
  // Prefetches are skipped so their cached payloads don't carry a stale nonce.
  matcher: [
    {
      source: "/((?!auth(?:/|$)|_next|_vercel|.*\\..*).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
}
