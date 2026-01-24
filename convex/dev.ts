/**
 * Development utilities for maintenance operations.
 * These mutations are internal and should only be called via the Convex dashboard.
 */
import { internalMutation } from './_generated/server'
import { components } from './_generated/api'

/**
 * Clears the JWKS table to force regeneration of keys.
 *
 * Use this when BETTER_AUTH_SECRET has been changed after JWKS keys were generated,
 * which causes "Failed to decrypt private key" errors.
 *
 * Run via Convex Dashboard: Functions → dev:clearJwks → Run
 */
export const clearJwks = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Delete all JWKS entries - they will be regenerated on next auth request
    // Use high numItems to ensure we get all entries in one page
    await ctx.runMutation(components.betterAuth.adapter.deleteMany, {
      input: {
        model: 'jwks',
        where: [],
      },
      paginationOpts: { numItems: 100, cursor: null },
    })

    return {
      success: true,
      message: 'JWKS table cleared. New keys will be generated on next auth request.',
    }
  },
})

/**
 * Lists all JWKS entries (without decrypting private keys).
 * Useful for debugging to see how many stale keys exist.
 */
export const listJwks = internalMutation({
  args: {},
  handler: async (ctx) => {
    const result = await ctx.runQuery(components.betterAuth.adapter.findMany, {
      model: 'jwks',
      where: [],
      paginationOpts: { numItems: 100, cursor: null },
    })

    return {
      count: result.page.length,
      entries: result.page.map((entry: { _id: string; createdAt: number }) => ({
        id: entry._id,
        createdAt: new Date(entry.createdAt).toISOString(),
      })),
    }
  },
})
