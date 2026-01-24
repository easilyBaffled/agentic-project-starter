import { renderHook } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useAuth } from '../useAuth'

// Use vi.hoisted to define mocks before they're used in the factory
const { mockUseSession, mockSignInEmail, mockSignUpEmail, mockSignOut } = vi.hoisted(() => ({
  mockUseSession: vi.fn(),
  mockSignInEmail: vi.fn(),
  mockSignUpEmail: vi.fn(),
  mockSignOut: vi.fn(),
}))

vi.mock('@/lib/auth-client', () => ({
  useSession: () => mockUseSession(),
  authClient: {
    signIn: {
      email: mockSignInEmail,
    },
    signUp: {
      email: mockSignUpEmail,
    },
    signOut: mockSignOut,
  },
}))

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('loading state', () => {
    it('returns isLoading=true when session is pending', () => {
      mockUseSession.mockReturnValue({
        data: null,
        isPending: true,
        error: null,
      })

      const { result } = renderHook(() => useAuth())

      expect(result.current.isLoading).toBe(true)
      expect(result.current.isAuthenticated).toBe(false)
      expect(result.current.user).toBe(null)
    })

    it('returns isLoading=false when session is resolved', () => {
      mockUseSession.mockReturnValue({
        data: null,
        isPending: false,
        error: null,
      })

      const { result } = renderHook(() => useAuth())

      expect(result.current.isLoading).toBe(false)
    })
  })

  describe('unauthenticated state', () => {
    it('returns isAuthenticated=false and user=null when not logged in', () => {
      mockUseSession.mockReturnValue({
        data: null,
        isPending: false,
        error: null,
      })

      const { result } = renderHook(() => useAuth())

      expect(result.current.isAuthenticated).toBe(false)
      expect(result.current.user).toBe(null)
      expect(result.current.error).toBe(null)
    })
  })

  describe('authenticated state', () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      name: 'Test User',
    }

    const mockSession = {
      user: mockUser,
      session: {
        id: 'session-123',
        expiresAt: new Date(),
      },
    }

    it('returns isAuthenticated=true and user object when logged in', () => {
      mockUseSession.mockReturnValue({
        data: mockSession,
        isPending: false,
        error: null,
      })

      const { result } = renderHook(() => useAuth())

      expect(result.current.isAuthenticated).toBe(true)
      expect(result.current.user).toEqual(mockUser)
      expect(result.current.isLoading).toBe(false)
    })

    it('returns user with correct properties', () => {
      mockUseSession.mockReturnValue({
        data: mockSession,
        isPending: false,
        error: null,
      })

      const { result } = renderHook(() => useAuth())

      expect(result.current.user?.id).toBe('user-123')
      expect(result.current.user?.email).toBe('test@example.com')
      expect(result.current.user?.name).toBe('Test User')
    })
  })

  describe('error state', () => {
    it('returns error when session fetch fails', () => {
      const mockError = new Error('Failed to fetch session')
      mockUseSession.mockReturnValue({
        data: null,
        isPending: false,
        error: mockError,
      })

      const { result } = renderHook(() => useAuth())

      expect(result.current.error).toBe(mockError)
      expect(result.current.isAuthenticated).toBe(false)
      expect(result.current.user).toBe(null)
    })
  })

  describe('signIn', () => {
    beforeEach(() => {
      mockUseSession.mockReturnValue({
        data: null,
        isPending: false,
        error: null,
      })
    })

    it('calls authClient.signIn.email with credentials', async () => {
      const credentials = {
        email: 'test@example.com',
        password: 'password123',
      }

      const { result } = renderHook(() => useAuth())

      await result.current.signIn(credentials)

      expect(mockSignInEmail).toHaveBeenCalledWith(credentials, undefined)
    })

    it('passes options to signIn', async () => {
      const credentials = {
        email: 'test@example.com',
        password: 'password123',
      }
      const onSuccess = vi.fn()

      const { result } = renderHook(() => useAuth())

      await result.current.signIn(credentials, { onSuccess })

      expect(mockSignInEmail).toHaveBeenCalledWith(credentials, { onSuccess })
    })
  })

  describe('signUp', () => {
    beforeEach(() => {
      mockUseSession.mockReturnValue({
        data: null,
        isPending: false,
        error: null,
      })
    })

    it('calls authClient.signUp.email with data', async () => {
      const data = {
        email: 'new@example.com',
        password: 'password123',
        name: 'New User',
      }

      const { result } = renderHook(() => useAuth())

      await result.current.signUp(data)

      expect(mockSignUpEmail).toHaveBeenCalledWith(data, undefined)
    })

    it('passes options to signUp', async () => {
      const data = {
        email: 'new@example.com',
        password: 'password123',
        name: 'New User',
      }
      const onError = vi.fn()

      const { result } = renderHook(() => useAuth())

      await result.current.signUp(data, { onError })

      expect(mockSignUpEmail).toHaveBeenCalledWith(data, { onError })
    })
  })

  describe('signOut', () => {
    beforeEach(() => {
      mockUseSession.mockReturnValue({
        data: {
          user: { id: 'user-123', email: 'test@example.com' },
          session: { id: 'session-123' },
        },
        isPending: false,
        error: null,
      })
    })

    it('calls authClient.signOut', async () => {
      const { result } = renderHook(() => useAuth())

      await result.current.signOut()

      expect(mockSignOut).toHaveBeenCalled()
    })
  })

  describe('memoization', () => {
    it('returns stable function references', () => {
      mockUseSession.mockReturnValue({
        data: null,
        isPending: false,
        error: null,
      })

      const { result, rerender } = renderHook(() => useAuth())

      const firstSignIn = result.current.signIn
      const firstSignUp = result.current.signUp
      const firstSignOut = result.current.signOut

      rerender()

      expect(result.current.signIn).toBe(firstSignIn)
      expect(result.current.signUp).toBe(firstSignUp)
      expect(result.current.signOut).toBe(firstSignOut)
    })
  })
})
