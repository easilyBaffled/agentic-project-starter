import { createAuthClient } from 'better-auth/react'
import { convexClient, crossDomainClient } from '@convex-dev/better-auth/client/plugins'

/**
 * Better Auth client for frontend authentication.
 *
 * - Uses crossDomainClient for cross-origin cookie handling (Vite dev server -> Convex)
 * - Uses convexClient for Convex-specific auth token management
 * - baseURL points to Convex .site URL where auth routes are registered
 */
export const authClient = createAuthClient({
  // Convex site URL where Better Auth routes are registered via http.ts
  // In dev: https://festive-vulture-193.convex.site
  // This is different from VITE_CONVEX_URL (.cloud vs .site)
  baseURL: import.meta.env.VITE_CONVEX_SITE_URL,
  plugins: [
    // Required for cross-domain cookie handling (Vite -> Convex)
    crossDomainClient(),
    // Required for Convex-specific token management
    convexClient(),
  ],
})

// Export individual methods for convenience
export const { useSession, signIn, signUp, signOut } = authClient
