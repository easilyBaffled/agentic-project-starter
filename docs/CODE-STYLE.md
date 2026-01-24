# Code Style

## Imports

```typescript
// Path alias for src/
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'

// Convex API (relative path from src/)
import { api } from '../../convex/_generated/api'
```

## Component Organization

- Page components: `src/pages/`
- Shared components: `src/components/`
- shadcn/ui components: `src/components/ui/`
- Hooks: `src/hooks/`
- Utilities: `src/lib/`
- Contexts: `src/contexts/`

## Component Patterns

### Page Component

```typescript
// src/pages/DashboardPage.tsx
import { useAuth } from '@/hooks/useAuth'

export function DashboardPage() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <LoadingSpinner />
  }

  return (
    <div>
      <h1>Dashboard</h1>
      <p>Welcome, {user?.email}</p>
    </div>
  )
}
```

### Auth-based Redirects

Use `useEffect` for redirects, not conditional returns:

```typescript
useEffect(() => {
  if (!isLoading && !isAuthenticated) {
    navigate('/login')
  }
}, [isLoading, isAuthenticated, navigate])
```

## Loading States

```tsx
<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
```

## Toast Notifications

```typescript
import { toast } from '@/lib/toast'

toast.success('Operation completed')
toast.error('Something went wrong')
toast.info('FYI...')
```

## Error Handling

- `ErrorBoundary` wraps `RouterProvider` in `App.tsx`
- Use `toast.error()` for user-facing errors
- Backend errors logged via `componentDidCatch`

## Tailwind CSS

### Colors

Tailwind CSS 4 with OKLCH colors. Theme defined in `src/index.css` with CSS variables.

### Class Merging

Use `cn()` utility for conditional classes:

```typescript
import { cn } from '@/lib/utils'

<div className={cn(
  "base-classes",
  condition && "conditional-classes",
  className
)} />
```

## Convex Backend

### Query Pattern

```typescript
// convex/users.ts
export const getMe = query({
  handler: async (ctx) => {
    const authUser = await authComponent.safeGetAuthUser(ctx)
    if (!authUser) return null

    return ctx.db
      .query('users')
      .withIndex('by_authId', (q) => q.eq('authId', authUser._id))
      .unique()
  },
})
```

### Mutation Pattern

```typescript
export const update = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const authUser = await authComponent.safeGetAuthUser(ctx)
    if (!authUser) throw new Error('Not authenticated')

    // ... validate and update
  },
})
```

## Key Files

- `src/lib/utils.ts` - cn() utility
- `src/lib/toast.ts` - Sonner wrapper
- `src/index.css` - Tailwind theme
- `src/components/ErrorBoundary.tsx` - Error boundary
