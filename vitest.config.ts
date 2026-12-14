import { defineConfig, type Plugin } from "vitest/config"

/** Loads `*.wasm` imports as a compiled `WebAssembly.Module`, the way the Convex bundler does (needed by Convex Auth's password hashing). */
function wasmModule(): Plugin {
  return {
    name: "wasm-module",
    enforce: "pre",
    load(id) {
      if (!id.endsWith(".wasm")) return null
      return `import { readFileSync } from "node:fs"
export default new WebAssembly.Module(readFileSync(${JSON.stringify(id)}))`
    },
  }
}

export default defineConfig({
  plugins: [wasmModule()],
  test: {
    environment: "edge-runtime",
    include: ["convex/**/*.test.ts"],
    passWithNoTests: true,
    // Convex Auth signs and checks session JWTs against the deployment URL.
    env: { CONVEX_CLOUD_URL: "https://test.convex.cloud", CONVEX_SITE_URL: "https://test.convex.site" },
    server: { deps: { inline: ["password-hash-wasm"] } },
  },
})
