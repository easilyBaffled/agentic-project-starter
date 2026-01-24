import { convexTest } from 'convex-test'
import { describe, expect, it, vi } from 'vitest'
import schema from '../schema'
import { api } from '../_generated/api'

// Mock the auth module
vi.mock('../auth', () => ({
  authComponent: {
    safeGetAuthUser: vi.fn(),
  },
}))

import { authComponent } from '../auth'

const modules = import.meta.glob('../**/*.ts')

// Helper to create mock auth user with all required fields
function createMockAuthUser(overrides: { _id: string; email: string; name: string }) {
  return {
    ...overrides,
    _creationTime: Date.now(),
    emailVerified: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
}

describe('users', () => {
  describe('getOrCreateAppUser', () => {
    it('should throw error when not authenticated', async () => {
      const t = convexTest(schema, modules)

      vi.mocked(authComponent.safeGetAuthUser).mockResolvedValue(undefined)

      await expect(t.mutation(api.users.getOrCreateAppUser, {})).rejects.toThrow(
        'Not authenticated'
      )
    })

    it('should create a new user when none exists', async () => {
      const t = convexTest(schema, modules)

      const mockAuthUser = createMockAuthUser({
        _id: 'auth_user_123',
        email: 'test@example.com',
        name: 'Test User',
      })

      vi.mocked(authComponent.safeGetAuthUser).mockResolvedValue(
        mockAuthUser as Awaited<ReturnType<typeof authComponent.safeGetAuthUser>>
      )

      const result = await t.mutation(api.users.getOrCreateAppUser, {})

      expect(result).toBeDefined()
      expect(result?.authId).toBe('auth_user_123')
      expect(result?.email).toBe('test@example.com')
      expect(result?.name).toBe('Test User')
      expect(result?.createdAt).toBeTypeOf('number')
    })

    it('should return existing user when found by authId', async () => {
      const t = convexTest(schema, modules)

      const mockAuthUser = createMockAuthUser({
        _id: 'auth_user_456',
        email: 'existing@example.com',
        name: 'Existing User',
      })

      vi.mocked(authComponent.safeGetAuthUser).mockResolvedValue(
        mockAuthUser as Awaited<ReturnType<typeof authComponent.safeGetAuthUser>>
      )

      // First call creates user
      const firstResult = await t.mutation(api.users.getOrCreateAppUser, {})
      expect(firstResult?.authId).toBe('auth_user_456')

      // Second call returns same user
      const secondResult = await t.mutation(api.users.getOrCreateAppUser, {})
      expect(secondResult?._id).toBe(firstResult?._id)
      expect(secondResult?.authId).toBe('auth_user_456')
    })
  })

  describe('getCurrentAppUser', () => {
    it('should return null when not authenticated', async () => {
      const t = convexTest(schema, modules)

      vi.mocked(authComponent.safeGetAuthUser).mockResolvedValue(undefined)

      const result = await t.query(api.users.getCurrentAppUser, {})
      expect(result).toBeNull()
    })

    it('should return null when user not found in app database', async () => {
      const t = convexTest(schema, modules)

      const mockAuthUser = createMockAuthUser({
        _id: 'auth_user_not_synced',
        email: 'notsynced@example.com',
        name: 'Not Synced',
      })

      vi.mocked(authComponent.safeGetAuthUser).mockResolvedValue(
        mockAuthUser as Awaited<ReturnType<typeof authComponent.safeGetAuthUser>>
      )

      const result = await t.query(api.users.getCurrentAppUser, {})
      expect(result).toBeNull()
    })

    it('should return user when authenticated and exists', async () => {
      const t = convexTest(schema, modules)

      const mockAuthUser = createMockAuthUser({
        _id: 'auth_user_789',
        email: 'found@example.com',
        name: 'Found User',
      })

      vi.mocked(authComponent.safeGetAuthUser).mockResolvedValue(
        mockAuthUser as Awaited<ReturnType<typeof authComponent.safeGetAuthUser>>
      )

      // Create user first
      await t.mutation(api.users.getOrCreateAppUser, {})

      // Now query should return the user
      const result = await t.query(api.users.getCurrentAppUser, {})
      expect(result).toBeDefined()
      expect(result?.authId).toBe('auth_user_789')
      expect(result?.email).toBe('found@example.com')
    })
  })
})
