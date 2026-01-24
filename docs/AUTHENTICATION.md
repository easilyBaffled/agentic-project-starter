# Authentication Patterns

This project uses Better Auth with Convex as the database backend.

## Architecture

Two user tables exist:

1. **Better Auth tables** (managed by better-auth component): Stores sessions, tokens, JWKS
2. **App users table** (`users`): App-specific user data, linked via `authId`

## User Sync Pattern

```typescript
// convex/users.ts - Link app user to auth user
const authUser = await authComponent.safeGetAuthUser(ctx)
const appUser = await ctx.db
  .query('users')
  .withIndex('by_authId', (q) => q.eq('authId', authUser._id))
  .unique()
```

## useAuth Hook

```typescript
const { user, isLoading, isAuthenticated, signIn, signUp, signOut } = useAuth()

// Sign up
await signUp(
  { email, password, name },
  {
    onSuccess: () => {
      /* ... */
    },
    onError: (ctx) => {
      toast.error(ctx.error.message)
    },
  }
)

// Sign in
await signIn({ email, password }, { onSuccess, onError })
```

## Environment Variables

### Convex Dashboard

| Variable | Value | Description |
|----------|-------|-------------|
| `BETTER_AUTH_SECRET` | 32+ random chars | Auth encryption key |
| `SITE_URL` | `https://xxx.convex.site` | JWKS issuer URL |
| `FRONTEND_URL` | `http://localhost:5173` | Redirect target |

### Local (.env.local)

```bash
VITE_CONVEX_URL=https://xxx.convex.cloud
VITE_CONVEX_SITE_URL=https://xxx.convex.site
```

## Protected Routes

```typescript
// src/router.tsx
{
  path: "/dashboard",
  element: (
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  ),
}
```

## Key Files

- `src/contexts/AuthProvider.tsx` - Auth context provider
- `src/hooks/useAuth.ts` - Auth hook
- `src/lib/auth-client.ts` - Better Auth client
- `src/components/ProtectedRoute.tsx` - Route guard
- `convex/auth.ts` - Better Auth setup
- `convex/auth.config.ts` - Auth provider config
- `convex/users.ts` - User queries/mutations
