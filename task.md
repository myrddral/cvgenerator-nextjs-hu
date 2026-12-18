# Client–server boundary hardening

Source: boundary review (2026-12-18), plan verified against code same day. Status legend: [ ] todo, [x] done.

## Phase 1: Security (Convex)

- [x] 1. `convex/schema.ts`: add `.index("by_picture", ["pictureId"])` on `cvs` (replaces planned `pictures` table: ownership is only knowable at claim time without an HTTP-action upload, so a table adds a backfill and nothing an index lookup doesn't)
- [x] 2. Keep `generateUploadUrl` as is (already auth-gated). Ownership = the CV that references the file
- [x] 3. `setPicture`:
  - `ctx.db.system.get("_storage", storageId)`; missing → reject
  - size > 5 MB or `contentType` not `image/jpeg`/`image/png` → `ctx.storage.delete` + return `{ ok: false, reason }` (a throw would roll the delete back and orphan the file)
  - any other CV already references `storageId` (via `by_picture`) → reject without deleting (blocks claiming a file someone else uses, and deleting it on replace/remove)
  - old picture: delete as today (now safe, since only one CV can reference a file)
  - update return validator + `components/ui/input-image-file.tsx` + its test for `{ ok, pictureUrl | reason }`
- [x] 4. Skip scheduled cleanup (orphans only from abandoned uploads; low impact)
- [x] 5. `convex/cvs.test.ts`: storage id used by another user's CV rejected (and file kept); oversized rejected + deleted; wrong type rejected + deleted; same file on two own CVs rejected
- [x] 5b. Shared limits: move `MAX_FILE_SIZE`/accepted types to `convex/lib/imageLimits.ts`, import in `form-generator/validation-schemas.ts` (one source; drop `image/jpg`, not a real MIME type)

## Phase 2: Typing and server-only guards

- [x] 6. `bun add server-only`; `import "server-only"` in `lib/server-auth.ts` and `lib/convex-auth.ts` (importers: proxy, layout, app/auth routes; no tests import them)
- [x] 7. Type `getSectionMutationRef` per section (mapped type over `SectionName` → exact `typeof api.cvs.setX`); type `serializeForSection` (`components/section-wrapper.tsx:40`) to return `FunctionArgs<...>["data"]`; remove `any`
- [x] 8. Remove unused `isAuthenticatedNextjs`; keep `convexAuthNextjsAccessToken` (used in step 12)

## Phase 3: Client/server split

- [x] 9. `cvs/page.tsx` -> server page + `components/cvs-list.tsx`; move `cvs/page.test.tsx` -> `components/cvs-list.test.tsx`
- [x] 10. `show/page.tsx` -> server page + `components/show-pdf.tsx`; `useLocale()` replaces `params` Promise + `useEffect` (fixes `"hu"` first render)
- [x] 11. Add `show` to `PROTECTED_PATTERN` + extend `protected-routes.test.ts` (safe: `create` is already protected, so anonymous users never have CV data)

## Phase 4: Data flow and rendering

- [x] 12. `/cvs`: `preloadQuery(api.cvs.list, {}, { token: await convexAuthNextjsAccessToken() })` + `usePreloadedQuery` in `cvs-list.tsx`; skip `CvSyncBoundary` unless trivial
- [x] 13. Keep `ConvexAuthNextjsServerProvider` at root (Navbar's `AuthNavItem` needs Convex auth on every page, and nonce CSP makes every page dynamic anyway). Record `next build` route markers once for reference; no split
- [x] 14. Sign-out (`components/auth/auth-nav-item.tsx`): after `signOut()`, `store.resetStore()` then `store.persist.clearStorage()` (reset re-persists defaults, so clear after), then navigate; test

## Phase 5: Headers

- [x] 15. Nonce CSP in `proxy.ts` per `node_modules/next/dist/docs/app/guides/content-security-policy.md`, composed with `convexAuthNextjsProxy` + intl response:
  - `script-src 'self' 'nonce-…' 'strict-dynamic'` (+ `'unsafe-eval'` in dev)
  - `style-src 'self' 'unsafe-inline'` (Radix/react inline styles)
  - `connect-src 'self' https://*.convex.cloud wss://*.convex.cloud` (react-pdf fetches picture URL)
  - `img-src 'self' blob: data: https://*.convex.cloud`; `font-src 'self'`
  - `worker-src blob:`; `frame-src blob:` (`PDFViewer` renders a blob iframe)
  - pass nonce to `next-themes` `ThemeProvider` (inline script)
  - verify `/show` (viewer + mobile download), upload, theme toggle, no console CSP violations

## Verification (finish line)

- [x] `bun run typecheck`, `lint`, `format:check`, `test`, `test:convex`, `next build` all pass
- [ ] Manual (automated headless run passed 2026-12-18 on local prod build: sign-up, SSR /cvs, upload, PDF blob with picture, sign-out clears store, user B sees nothing; no CSP violations. Remaining: visual PDF viewer in headed Chrome/Safari on the Vercel preview): sign in, create CV, upload picture, view PDF, sign out, sign in as other user, no previous data shown

## Execution notes

- Opus: Phases 1, 4, 5. Sonnet may take Phases 2–3 with an exact spec.
- One branch (`preview`), one commit per phase.
- Update this file after each sub-task.

## Decisions (former open questions)

1. No scheduled cleanup; invalid uploads deleted inline.
2. Keep auth provider at root, accept dynamic rendering.
3. Strict nonce CSP.
4. 5 MB, JPEG/PNG only, shared constants. No WebP: `@react-pdf/renderer` `Image` supports only JPG/PNG.
5. One branch, commit per phase.
