import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { useAuth } from '@/hooks/useAuth'
import { toast } from '@/lib/toast'
import { Button } from '@/components/ui/button'

/**
 * Protected dashboard page displaying authenticated user's information.
 * Shows user email from app users table and provides logout functionality.
 */
export function DashboardPage() {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const appUser = useQuery(api.users.getCurrentAppUser)
  const getOrCreateAppUser = useMutation(api.users.getOrCreateAppUser)
  const isCreatingUser = useRef(false)

  // Create app user if not exists (handles case where signup didn't complete user creation)
  useEffect(() => {
    async function ensureAppUser() {
      // Only run if query returned null (not undefined which means loading)
      // and we haven't already started creating
      if (appUser === null && !isCreatingUser.current) {
        isCreatingUser.current = true
        try {
          await getOrCreateAppUser()
        } catch {
          // Silently fail - will retry on next render if still null
          isCreatingUser.current = false
        }
      }
    }
    ensureAppUser()
  }, [appUser, getOrCreateAppUser])

  async function handleLogout() {
    await signOut()
    toast.success("You've been signed out")
    navigate('/', { replace: true })
  }

  // Loading state while fetching user data or creating user
  if (appUser === undefined || appUser === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 dark:border-neutral-100" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="px-4 py-3 sm:px-6 lg:px-8 flex justify-between items-center border-b">
        <span className="font-semibold">Meal Planner</span>
        <span className="text-sm text-muted-foreground">{appUser?.email ?? 'User'}</span>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-md text-center space-y-6">
          <h1 className="text-2xl font-bold">Welcome back!</h1>

          <p className="text-lg" data-testid="user-email">
            {appUser?.email}
          </p>

          {appUser?.name && (
            <p className="text-muted-foreground" data-testid="user-name">
              {appUser.name}
            </p>
          )}

          <p className="text-muted-foreground">Your meal planning dashboard is coming soon.</p>

          <Button variant="outline" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </main>
    </div>
  )
}
