import createMiddleware from "next-intl/middleware"
import { routing } from "./i18n/routing"
import { convexAuthNextjsProxy, nextjsProxyRedirect } from "./lib/convex-auth"
import { isProtectedPath } from "./lib/protected-routes"

const intlMiddleware = createMiddleware(routing)

export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  if (isProtectedPath(request.nextUrl.pathname) && !(await isAuthenticated())) {
    return nextjsProxyRedirect(request, "/sign-in")
  }
  return intlMiddleware(request)
})

export const config = {
  // The /auth route handlers set their own cookies and must stay out of the proxy.
  matcher: ["/((?!auth(?:/|$)|_next|_vercel|.*\\..*).*)"],
}
