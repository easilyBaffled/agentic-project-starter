import { createClient, type GenericCtx } from '@convex-dev/better-auth'
import { convex, crossDomain } from '@convex-dev/better-auth/plugins'
import { betterAuth } from 'better-auth/minimal'
import { components } from './_generated/api'
import type { DataModel } from './_generated/dataModel'
import { query } from './_generated/server'
import authConfig from './auth.config'

const siteUrl = process.env.SITE_URL!
const frontendUrl = process.env.FRONTEND_URL!

/**
 * Component client for integrating Convex with Better Auth.
 * Provides adapter, helper methods, and route registration.
 */
export const authComponent = createClient<DataModel>(components.betterAuth)

/**
 * Creates a Better Auth instance configured for this Convex backend.
 * - Email/password enabled without verification (MVP)
 * - crossDomain plugin for client-side React/Vite
 * - convex plugin for Convex compatibility
 */
export const createAuth = (ctx: GenericCtx<DataModel>) => {
  return betterAuth({
    trustedOrigins: [siteUrl, frontendUrl],
    database: authComponent.adapter(ctx),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    plugins: [
      // Required for client-side frameworks (React/Vite)
      // siteUrl is the FRONTEND URL - where users are redirected after auth
      crossDomain({ siteUrl: frontendUrl }),
      // Required for Convex compatibility
      convex({ authConfig }),
    ],
  })
}

/**
 * Query to get the currently authenticated user.
 * Returns null if not authenticated.
 */
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    return authComponent.getAuthUser(ctx)
  },
})
