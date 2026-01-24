import { mutation, query } from './_generated/server'
import { authComponent } from './auth'

/**
 * Get or create an app user linked to the authenticated better-auth user.
 * Called after successful authentication to ensure user exists in app tables.
 */
export const getOrCreateAppUser = mutation({
  args: {},
  handler: async (ctx) => {
    const authUser = await authComponent.safeGetAuthUser(ctx)
    if (!authUser) {
      throw new Error('Not authenticated')
    }

    // Check if user already exists
    const existing = await ctx.db
      .query('users')
      .withIndex('by_authId', (q) => q.eq('authId', authUser._id))
      .unique()

    if (existing) {
      return existing
    }

    // Create new app user
    const userId = await ctx.db.insert('users', {
      authId: authUser._id,
      email: authUser.email,
      name: authUser.name,
      createdAt: Date.now(),
    })

    return await ctx.db.get(userId)
  },
})

/**
 * Get the current authenticated app user.
 * Returns null if not authenticated or user not found.
 */
export const getCurrentAppUser = query({
  args: {},
  handler: async (ctx) => {
    const authUser = await authComponent.safeGetAuthUser(ctx)
    if (!authUser) {
      return null
    }

    return await ctx.db
      .query('users')
      .withIndex('by_authId', (q) => q.eq('authId', authUser._id))
      .unique()
  },
})
