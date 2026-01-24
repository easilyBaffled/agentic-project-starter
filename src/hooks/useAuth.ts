import { useCallback, useMemo } from 'react'
import { authClient, useSession } from '@/lib/auth-client'

/**
 * Authentication hook providing user state and auth actions.
 *
 * @returns {Object} Auth state and methods
 * @returns {Object|null} user - Current user object or null if not authenticated
 * @returns {boolean} isLoading - Whether the session is being loaded
 * @returns {boolean} isAuthenticated - Whether the user is authenticated
 * @returns {Function} signIn - Sign in with email and password
 * @returns {Function} signUp - Sign up with email, password, and name
 * @returns {Function} signOut - Sign out the current user
 *
 * @example
 * ```tsx
 * function Profile() {
 *   const { user, isLoading, isAuthenticated, signOut } = useAuth();
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (!isAuthenticated) return <div>Please sign in</div>;
 *
 *   return (
 *     <div>
 *       <p>Welcome, {user?.name}</p>
 *       <button onClick={() => signOut()}>Sign out</button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useAuth() {
  const { data: session, isPending, error } = useSession()

  const user = session?.user ?? null
  const isAuthenticated = !!session?.user

  const signIn = useCallback(
    async (
      credentials: { email: string; password: string },
      options?: {
        onRequest?: () => void
        onSuccess?: () => void
        onError?: (ctx: { error: Error }) => void
      }
    ) => {
      return authClient.signIn.email(credentials, options)
    },
    []
  )

  const signUp = useCallback(
    async (
      data: { email: string; password: string; name: string },
      options?: {
        onRequest?: () => void
        onSuccess?: () => void
        onError?: (ctx: { error: Error }) => void
      }
    ) => {
      return authClient.signUp.email(data, options)
    },
    []
  )

  const signOut = useCallback(async () => {
    return authClient.signOut()
  }, [])

  return useMemo(
    () => ({
      user,
      isLoading: isPending,
      isAuthenticated,
      error,
      signIn,
      signUp,
      signOut,
    }),
    [user, isPending, isAuthenticated, error, signIn, signUp, signOut]
  )
}
