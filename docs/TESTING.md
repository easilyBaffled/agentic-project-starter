# Testing Patterns

## Coverage Requirement

**70% coverage threshold** enforced in:
- `vitest.config.ts`
- CI pipeline
- Pre-commit hooks

## Unit Tests (Vitest)

Tests live next to source files in `__tests__/` directories.

### Commands

```bash
npm run test              # Watch mode
npm run test:coverage     # With coverage report
```

### Mock Patterns

```typescript
// Mock useAuth hook
vi.mock('@/hooks/useAuth', () => ({
  useAuth: vi.fn(() => ({
    isAuthenticated: false,
    isLoading: false,
    user: null,
  })),
}))

// Mock Convex auth component (backend tests)
vi.mock('./auth', () => ({
  authComponent: {
    safeGetAuthUser: vi.fn(),
  },
}))
```

### Backend Test Example

```typescript
// convex/__tests__/users.test.ts
import { convexTest } from "convex-test";
import { vi, describe, it, expect } from "vitest";

vi.mock("../auth", () => ({
  authComponent: {
    safeGetAuthUser: vi.fn(),
  },
}));

describe("users.getMe", () => {
  it("returns user for authenticated request", async () => {
    // ...
  });
});
```

### Frontend Test Example

```typescript
// src/pages/__tests__/DashboardPage.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(() => ({
    isAuthenticated: true,
    user: { email: "test@example.com" },
  })),
}));

describe("DashboardPage", () => {
  it("renders user email", () => {
    // ...
  });
});
```

## E2E Tests (Playwright)

### Commands

```bash
npm run test:e2e          # Run all
npm run test:e2e:ui       # Interactive UI
npm run test:e2e:debug    # Debug mode
```

### Test Isolation Pattern

```typescript
function uniqueEmail(): string {
  return `test-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@example.com`
}
```

### E2E Test Example

```typescript
// e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test('user can sign up', async ({ page }) => {
  await page.goto('/signup');
  await page.fill('[name="email"]', uniqueEmail());
  await page.fill('[name="password"]', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/dashboard');
});
```

## Key Files

- `vitest.config.ts` - Unit test config with coverage
- `playwright.config.ts` - E2E test config
- `src/**/__tests__/` - Frontend unit tests
- `convex/__tests__/` - Backend unit tests
- `e2e/` - Playwright E2E tests
