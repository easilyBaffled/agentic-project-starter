import type { ReactNode } from 'react'
import { ConvexReactClient } from 'convex/react'
import { ConvexBetterAuthProvider } from '@convex-dev/better-auth/react'
import { authClient } from '@/lib/auth-client'

// Create the Convex client
// Uses VITE_CONVEX_URL for the Convex cloud API (.cloud URL)
const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL)

interface AuthProviderProps {
  children: ReactNode
}

/**
 * Authentication provider that wraps the app with Convex and Better Auth.
 *
 * This provider:
 * - Sets up the Convex React client
 * - Integrates Better Auth for authentication
 * - Handles auth token management for Convex queries/mutations
 *
 * @example
 * ```tsx
 * // main.tsx
 * import { AuthProvider } from "./contexts/AuthProvider";
 *
 * ReactDOM.createRoot(document.getElementById("root")!).render(
 *   <React.StrictMode>
 *     <AuthProvider>
 *       <App />
 *     </AuthProvider>
 *   </React.StrictMode>
 * );
 * ```
 */
export function AuthProvider({ children }: AuthProviderProps) {
  return (
    <ConvexBetterAuthProvider client={convex} authClient={authClient}>
      {children}
    </ConvexBetterAuthProvider>
  )
}
