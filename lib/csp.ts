/** Request header carrying the per-request CSP nonce from `proxy.ts` to Server Components. */
export const NONCE_HEADER = "x-nonce"

export interface CspOptions {
  nonce: string
  /** Origin of the Convex deployment (`NEXT_PUBLIC_CONVEX_URL`): its API, websocket and file storage. */
  convexUrl: string | undefined
  isDev: boolean
  /** Adds `upgrade-insecure-requests`; off for plain-http local servers. */
  upgradeInsecureRequests: boolean
}

export function createNonce(): string {
  return Buffer.from(crypto.randomUUID()).toString("base64")
}

/**
 * Nonce-based CSP. Next.js reads the nonce from the request's CSP header and applies it to
 * its own scripts; other inline scripts (next-themes) get it via the `x-nonce` header.
 * `'wasm-unsafe-eval'` + `data:` in `connect-src`: react-pdf's layout engine (yoga) fetches and
 * compiles a WebAssembly module from a data: URL; this allows wasm compilation only, not JS eval.
 * `style-src` keeps `'unsafe-inline'` because nonces don't cover `style` attributes, which
 * Radix and react-pdf set. `blob:` frames/objects are the react-pdf `PDFViewer` iframe.
 */
export function buildCsp({ nonce, convexUrl, isDev, upgradeInsecureRequests }: CspOptions): string {
  const convex = convexUrl ? new URL(convexUrl) : null
  const convexHttp = convex ? convex.origin : ""
  const convexWs = convex ? `wss://${convex.host}` : ""

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      "'wasm-unsafe-eval'",
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "blob:", "data:", convexHttp],
    "font-src": ["'self'"],
    "connect-src": ["'self'", "data:", convexHttp, convexWs],
    "worker-src": ["'self'", "blob:"],
    "frame-src": ["blob:"],
    "object-src": ["blob:"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  }

  const parts = Object.entries(directives).map(([name, sources]) =>
    [name, ...sources.filter(Boolean)].join(" ")
  )
  if (upgradeInsecureRequests) parts.push("upgrade-insecure-requests")
  return parts.join("; ")
}
