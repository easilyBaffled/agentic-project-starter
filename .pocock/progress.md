# Progress & Learnings

This file maintains context between autonomous iterations.
**READ THIS FIRST** to understand recent decisions and roadblocks.

---

## Recent Context (Last 3 Iterations)

<!-- This section is a rolling window - keep only the last 3 entries -->
<!-- Move older entries to the Archive section below -->

<!-- No iterations yet - this is a fresh starter project -->

---

## Active Roadblocks

<!-- No current roadblocks -->

---

## Project Learnings

Patterns, gotchas, and decisions that affect future work:

### PWA (Progressive Web App)

- vite-plugin-pwa handles manifest, service worker, and registration automatically
- SVG icons work for PWA - single file scales to any size (192x192, 512x512)
- registerType: 'autoUpdate' means service worker updates without user prompt
- Caching strategies:
  - NetworkFirst for API calls (convex.cloud) - fresh data preferred, 3s timeout to cache
  - CacheFirst for fonts (1 year) - rarely change
  - StaleWhileRevalidate for font stylesheets - serve cached, update in background
- navigateFallback shows offline.html when navigating to uncached route offline
- navigateFallbackDenylist: [/^\/api/] prevents offline fallback for API routes
- Build output includes: manifest.webmanifest, sw.js, registerSW.js, workbox-\*.js
- public/ directory contents are copied to dist/ during build
- PWA meta tags needed in index.html: theme-color, apple-mobile-web-app-\*

### Date Utilities

- date-fns is tree-shakeable - only import functions you need
- Week starts on Monday (weekStartsOn: 1) by default
- src/lib/dates.ts has all date helpers: getWeekBoundaries, formatDate, formatRelativeDate, etc.
- formatRelativeDate accepts optional baseDate for deterministic testing
- getWeekDates returns array of 7 Date objects (Mon-Sun) for calendar rendering
- formatDateRange handles same-month, cross-month, and cross-year ranges intelligently

### Authentication

- @convex-dev/better-auth uses BETTER_AUTH_SECRET env var (not AUTH_SECRET)
- Auth env vars must be set on Convex deployment: `npx convex env set BETTER_AUTH_SECRET=...`
- SITE_URL env var = Convex .site URL (e.g., https://xxx.convex.site) - used as JWKS issuer
- FRONTEND_URL env var = app URL (e.g., http://localhost:5173) - used for redirect after auth
- crossDomain plugin siteUrl should be FRONTEND_URL (not SITE_URL!) - where users redirect TO
- convex plugin required for Convex compatibility
- authComponent.registerRoutes(http, createAuth) registers all Better Auth HTTP routes
- If BETTER_AUTH_SECRET changes, run `npx convex run dev:clearJwks` to regenerate JWKS

### Auth Client (Frontend)

- Use createAuthClient from "better-auth/react" (not "better-auth/client")
- Client needs convexClient() and crossDomainClient() plugins from @convex-dev/better-auth/client/plugins
- baseURL must be VITE_CONVEX_SITE_URL (.site URL, not .cloud)
- Two env vars: VITE_CONVEX_URL (.cloud for Convex queries), VITE_CONVEX_SITE_URL (.site for auth)
- ConvexBetterAuthProvider from @convex-dev/better-auth/react wraps app with auth
- useSession from authClient returns { data: session, isPending, error }

### Convex / Backend

- App users table links to better-auth via authId field (better-auth user.\_id)
- Use authComponent.safeGetAuthUser(ctx) which returns undefined if not authenticated
- getOrCreateAppUser pattern: check for existing by authId, create if not found
- Unit testing: use convex-test package with vi.mock() to mock authComponent
- DashboardPage has useEffect fallback to call getOrCreateAppUser if appUser is null
  (handles race condition where signup/login succeeds but mutation fails due to token timing)

### UI / Components

- Using shadcn/ui new-york style with neutral base color
- Components in src/components/ui/, use @/components/ui/\* imports
- cn() utility in src/lib/utils.ts for class merging
- ESLint react-refresh/only-export-components disabled for UI components (they export variants)
- Tailwind CSS 4 with OKLCH colors, @theme inline directive for color mapping

### Toast Notifications

- Use sonner for toast notifications via src/lib/toast.ts wrapper
- toast.success(), toast.error(), toast.loading(), toast.dismiss(), toast.promise()
- Toaster component in App.tsx at root, positioned top-right
- Theme integration via CSS variables (--background, --foreground, --border)
- richColors prop enables semantic colors for different toast types

### Error Handling

- ErrorBoundary class component in src/components/ErrorBoundary.tsx
- Wraps RouterProvider in App.tsx to catch all route errors
- DefaultErrorFallback shows "Something went wrong" + error message + "Try Again" button
- Custom fallback via `fallback` prop (ReactNode)
- handleRetry resets hasError/error state, triggering re-render
- Errors logged via componentDidCatch (future: send to Sentry)

### Route Protection

- ProtectedRoute uses useEffect for navigation to avoid hook ordering issues
- Always use replace:true when redirecting unauthenticated users (prevents back button issues)
- Render null while redirecting - useEffect handles the actual navigation
- Component tests mock useAuth and useNavigate separately

### Page Components

- Page components in src/pages/ with tests in src/pages/**tests**/
- Use Button asChild with Link for navigation (not onClick + navigate)
- Public pages should redirect authenticated users to /dashboard
- Same useEffect pattern as ProtectedRoute for auth-based redirects

### Routing

- Use createBrowserRouter (data router) with RouterProvider, not BrowserRouter
- Routes defined in src/router.tsx, exported as `router` constant
- Protected routes wrap component in ProtectedRoute within route config
- 404s use Navigate with replace to redirect to home
- Toaster lives in App.tsx alongside RouterProvider (not inside routes)

### Testing / CI

- vitest coverage requires json-summary reporter for CI to parse coverage-summary.json
- Coverage thresholds enforced both in vitest.config.ts (70%) and CI workflow
- CI runs: lint → tsc → convex typecheck → test:coverage → coverage check → build
- E2E tests run in parallel job, upload playwright-report only on failure
- npm cache enabled via `cache: 'npm'` in setup-node for faster CI

### Pre-commit Hooks

- Husky pre-commit hook runs: convex codegen → lint-staged → tsc → tests+coverage
- lint-staged runs prettier then eslint on ts/tsx files, prettier on json/md/css/html
- Each step uses `|| exit 1` to block commits on failure
- Coverage thresholds (70%) enforced in vitest.config.ts during pre-commit
- Order matters: codegen first ensures types are up to date for typecheck

### Code Formatting (Prettier)

- Config in .prettierrc: no semicolons, single quotes, 100 char width, trailing commas
- .prettierignore excludes: node_modules, dist, coverage, .convex, convex/\_generated
- `npm run format` formats entire codebase
- Prettier runs BEFORE eslint in lint-staged (format first, then lint for errors)

### E2E Testing (Playwright)

- Config in playwright.config.ts with webServer to auto-start Vite dev server
- Tests in e2e/ directory (e.g., e2e/auth.spec.ts)
- Use uniqueEmail() helper for test isolation (timestamp + random string)
- signUpUser() helper encapsulates full signup flow for reuse
- CORS must be enabled: `authComponent.registerRoutes(http, createAuth, { cors: true })`
- Use generous timeouts for auth operations (15-30s) due to network latency
- HTML5 validation prevents form submission - test by checking URL unchanged
- Zod validation shows FormMessage - test by checking error text visibility

---

## Archive (Older Iterations)

<!-- Move entries here when they roll out of "Recent Context" -->
