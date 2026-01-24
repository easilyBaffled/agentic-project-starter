import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  users: defineTable({
    authId: v.string(), // Links to better-auth user._id
    email: v.string(), // Synced from auth
    name: v.optional(v.string()), // Synced from auth
    createdAt: v.number(), // Timestamp
  })
    .index('by_authId', ['authId'])
    .index('by_email', ['email']),
})
