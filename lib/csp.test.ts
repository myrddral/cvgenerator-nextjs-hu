import { describe, expect, test } from "bun:test"
import { buildCsp, createNonce } from "./csp"

function directives(csp: string): Map<string, string[]> {
  return new Map(
    csp.split("; ").map((part) => {
      const [name = "", ...sources] = part.split(" ")
      return [name, sources]
    })
  )
}

const base = {
  nonce: "abc123",
  convexUrl: "https://happy-otter-123.eu-west-1.convex.cloud",
  isDev: false,
  upgradeInsecureRequests: true,
}

describe("buildCsp", () => {
  test("scripts need the nonce; only wasm compilation (react-pdf), no unsafe-inline or unsafe-eval in production", () => {
    const script = directives(buildCsp(base)).get("script-src")
    expect(script).toEqual(["'self'", "'nonce-abc123'", "'strict-dynamic'", "'wasm-unsafe-eval'"])
  })

  test("dev adds unsafe-eval for React's debugging", () => {
    expect(directives(buildCsp({ ...base, isDev: true })).get("script-src")).toContain("'unsafe-eval'")
  })

  test("allows only this Convex deployment for API, websocket and stored pictures", () => {
    const d = directives(buildCsp(base))
    expect(d.get("connect-src")).toEqual([
      "'self'",
      "data:",
      "https://happy-otter-123.eu-west-1.convex.cloud",
      "wss://happy-otter-123.eu-west-1.convex.cloud",
    ])
    expect(d.get("img-src")).toContain("https://happy-otter-123.eu-west-1.convex.cloud")
    expect(buildCsp(base)).not.toContain("*")
  })

  test("allows the react-pdf blob viewer and forbids framing the app", () => {
    const d = directives(buildCsp(base))
    expect(d.get("frame-src")).toEqual(["blob:"])
    expect(d.get("frame-ancestors")).toEqual(["'none'"])
  })

  test("upgrade-insecure-requests is optional and a missing Convex URL leaves no empty sources", () => {
    const csp = buildCsp({ ...base, convexUrl: undefined, upgradeInsecureRequests: false })
    expect(csp).not.toContain("upgrade-insecure-requests")
    expect(directives(csp).get("connect-src")).toEqual(["'self'", "data:"])
    expect(csp).not.toMatch(/ {2}|  ;/)
  })
})

test("createNonce is unique per call", () => {
  expect(createNonce()).not.toEqual(createNonce())
})
