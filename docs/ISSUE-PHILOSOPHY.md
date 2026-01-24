# Issue Philosophy for POCOC

This document guides issue creation for the POCOC autonomous loop. Reference before creating issues for each epic.

## Core Principle: Tracer Bullets

Build small vertical slices touching ALL layers, not horizontal layers in isolation.

**Bad**: Create all backend endpoints → then all frontend → then all tests
**Good**: Create one feature end-to-end (schema → backend → frontend → tests) → repeat

## Issue Sizing

### Ideal Size
- 2-4 files created/modified
- ONE user-facing capability OR foundational piece
- Completable in single POCOC iteration
- Clear, verifiable acceptance criteria

### Size Validation Checklist
- [ ] Single responsibility (accomplishes ONE thing)
- [ ] Testable (criteria can be verified with tests)
- [ ] Vertical slice (touches all necessary layers)
- [ ] Small enough (≤5 files)
- [ ] Large enough (not trivial)

## Issue Structure

### Title
Concise, action-oriented. Examples:
- "Add recipes table schema and backend stubs"
- "Create recipe form and mutation"
- "Recipe list view with cards"

### Description (`--description`)
```markdown
## Overview
{What this accomplishes in 2-3 sentences}

## Background
{Why needed, context from SPEC}

## Deliverables
- {Concrete output 1}
- {Concrete output 2}
```

### Design (`--design`)
```markdown
## Technical Approach
{Code examples, patterns to follow}

## Files to Create/Modify
- path/to/file.ts (new/modify)
- path/to/__tests__/file.test.ts (new)

## Patterns to Follow
Reference CLAUDE.md and existing code patterns.
```

### Acceptance Criteria (`--acceptance`) - CRITICAL
```markdown
- [ ] {Specific criterion 1} - VERIFIED: {how to verify}
- [ ] {Specific criterion 2}
- [ ] Tests pass, 70% coverage maintained
- [ ] TypeScript compiles (`npm run build`)
- [ ] Lint passes (`npm run lint`)
- [ ] Convex typecheck passes (`npx convex typecheck`)
```

**POCOC checks these boxes before closing. Make criteria specific and verifiable.**

## Sequence Pattern per Epic

Every epic follows this pattern:

```
1. Schema Foundation
   - Add table(s) to convex/schema.ts
   - Create backend file with stubs
   - Create types
   - Tests for schema structure

2. Create Flow
   - Mutation for creating entity
   - Frontend form (react-hook-form + zod)
   - Form validation
   - Success/error handling
   - Tests for mutation + form

3. List/Read View
   - Query for listing entities
   - List component with cards
   - Empty state
   - Loading state
   - Tests for query + component

4. Detail View
   - Query for single entity
   - Detail page component
   - Navigation from list
   - 404 handling
   - Tests

5. Update Flow
   - Update mutation
   - Edit form (reuse create form)
   - Pre-population
   - Tests

6. Delete Flow
   - Delete mutation
   - Confirmation dialog
   - Success navigation
   - Tests

7+ Enhancements
   - Search
   - Filtering
   - Sorting
   - Pagination
   - etc.
```

## Creating Issues

### Command Template
```bash
bd create "Issue title" \
  --type task \
  --parent <epic-id> \
  --description "$(cat <<'EOF'
## Overview
...

## Background
...

## Deliverables
- ...
EOF
)" \
  --design "$(cat <<'EOF'
## Technical Approach
...

## Files
- ...
EOF
)" \
  --acceptance "$(cat <<'EOF'
- [ ] Criterion 1
- [ ] Criterion 2
- [ ] Tests pass, 70% coverage maintained
- [ ] TypeScript compiles, lint passes
EOF
)"
```

### Setting Dependencies
```bash
# After creating issues, set dependencies
# Issue A blocks B (B depends on A completing first)
bd dep <issue-A-id> --blocks <issue-B-id>
```

## Acceptance Criteria Patterns

### Schema Issue
```markdown
- [ ] Table defined in convex/schema.ts with required fields
- [ ] Index created for common queries (by_userId, etc.)
- [ ] Backend file created with stubs
- [ ] npx convex typecheck passes
- [ ] Backend tests verify schema structure
```

### Create Flow Issue
```markdown
- [ ] Mutation creates entity with validation
- [ ] Mutation requires authentication
- [ ] Form renders all required fields
- [ ] Form validation shows errors for invalid input
- [ ] Successful creation shows toast and navigates
- [ ] Tests cover mutation (valid/invalid data)
- [ ] Tests cover form (rendering, validation, submission)
```

### List View Issue
```markdown
- [ ] Query returns user's entities only
- [ ] Component displays entities in cards
- [ ] Empty state shown when no entities
- [ ] Loading state shown while fetching
- [ ] Route accessible from navigation
- [ ] Tests cover query (returns, empty, auth)
- [ ] Tests cover component (loading, empty, populated)
```

### Detail View Issue
```markdown
- [ ] Query returns single entity with ownership check
- [ ] Component displays all entity fields
- [ ] 404 handling for invalid/unauthorized IDs
- [ ] Navigation back to list
- [ ] Tests cover query (returns, 404, forbidden)
- [ ] Tests cover component (all fields render)
```

### Update Flow Issue
```markdown
- [ ] Mutation updates entity with ownership check
- [ ] Form pre-populates with existing data
- [ ] Edit button on detail page navigates to form
- [ ] Successful update shows toast and navigates
- [ ] Tests cover mutation (update, ownership)
- [ ] Tests cover form (pre-population, submission)
```

### Delete Flow Issue
```markdown
- [ ] Mutation deletes entity with ownership check
- [ ] Confirmation dialog prevents accidental deletion
- [ ] Successful deletion navigates to list
- [ ] Toast confirms deletion
- [ ] Tests cover mutation (delete, ownership)
- [ ] Tests cover confirmation flow
```

## Project Patterns (from CLAUDE.md)

### Convex Backend
```typescript
// Query with auth - convex/recipes.ts
export const listByUser = query({
  handler: async (ctx) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_authId", (q) => q.eq("authId", authUser._id))
      .unique();
    if (!user) return [];

    return ctx.db
      .query("recipes")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();
  },
});

// Mutation with validation - convex/recipes.ts
export const create = mutation({
  args: {
    name: v.string(),
    // ...
  },
  handler: async (ctx, args) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) throw new Error("Not authenticated");

    // Get app user...
    // Validate...
    // Create...
  },
});
```

### Frontend Form
```typescript
// src/pages/RecipeFormPage.tsx
const schema = z.object({
  name: z.string().min(1, "Name required"),
  // ...
});

const form = useForm<z.infer<typeof schema>>({
  resolver: zodResolver(schema),
  defaultValues: { name: "", /* ... */ },
});

return (
  <Form {...form}>
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Name</FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </form>
  </Form>
);
```

### Tests
```typescript
// Backend test - convex/__tests__/recipes.test.ts
import { convexTest } from "convex-test";
import { vi, describe, it, expect } from "vitest";

vi.mock("../auth", () => ({
  authComponent: {
    safeGetAuthUser: vi.fn(),
  },
}));

describe("recipes.create", () => {
  it("creates recipe for authenticated user", async () => {
    // ...
  });
});

// Frontend test - src/pages/__tests__/RecipeFormPage.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(() => ({
    isAuthenticated: true,
    user: { email: "test@example.com" },
  })),
}));

describe("RecipeFormPage", () => {
  it("renders form fields", () => {
    // ...
  });
});
```

## Example Issues

### Example 1: Schema Foundation
**Title**: Add recipes table schema and backend stubs

**Description**:
```markdown
## Overview
Define the recipes table in Convex schema with all fields needed for Phase 1. Create backend file with placeholder stubs.

## Background
Foundation for Recipe Library feature. Must support name, description, times, servings, ingredients, instructions.

## Deliverables
- recipes table in schema
- convex/recipes.ts with stubs
- Backend tests for schema
```

**Design**:
```markdown
## Schema
\`\`\`typescript
recipes: defineTable({
  userId: v.id("users"),
  name: v.string(),
  description: v.optional(v.string()),
  servings: v.number(),
  prepTimeMinutes: v.optional(v.number()),
  cookTimeMinutes: v.optional(v.number()),
  ingredients: v.array(v.object({
    name: v.string(),
    quantity: v.optional(v.string()),
    unit: v.optional(v.string()),
  })),
  instructions: v.array(v.string()),
  createdAt: v.number(),
  updatedAt: v.number(),
}).index("by_userId", ["userId"])
\`\`\`

## Files
- convex/schema.ts (modify)
- convex/recipes.ts (new)
- convex/__tests__/recipes.test.ts (new)
```

**Acceptance**:
```markdown
- [ ] recipes table defined in convex/schema.ts
- [ ] Index by_userId exists
- [ ] convex/recipes.ts created with empty query/mutation stubs
- [ ] npx convex typecheck passes
- [ ] Tests verify schema compiles
```

### Example 2: Create Flow
**Title**: Create recipe form and mutation

**Description**:
```markdown
## Overview
Implement ability to create new recipes. Backend mutation with validation, frontend form with react-hook-form + zod.

## Background
Users need to add recipes to their library. Form captures name, description, times, servings, ingredients, instructions.

## Deliverables
- recipes.create mutation
- RecipeFormPage component
- Route /recipes/new
- Form validation
- Tests
```

**Design**:
```markdown
## Mutation
Validate: name required, servings > 0, at least 1 ingredient, at least 1 instruction.
Return: new recipe ID.

## Form
react-hook-form with zod schema. Dynamic ingredient/instruction arrays.

## Files
- convex/recipes.ts (modify - add create)
- convex/__tests__/recipes.test.ts (modify)
- src/pages/RecipeFormPage.tsx (new)
- src/pages/__tests__/RecipeFormPage.test.tsx (new)
- src/router.tsx (modify)
```

**Acceptance**:
```markdown
- [ ] recipes.create mutation validates and creates recipe
- [ ] Mutation requires authentication
- [ ] Form renders all fields (name, description, times, servings, ingredients, instructions)
- [ ] Form validates required fields
- [ ] Successful creation navigates to recipe list
- [ ] Toast shows success message
- [ ] Tests cover mutation with valid/invalid data
- [ ] Tests cover form rendering and submission
- [ ] 70% coverage maintained
```

## Final Checklist Before Creating Issues

- [ ] Read relevant SPEC phase document
- [ ] Understand existing patterns in codebase
- [ ] Each issue has specific, verifiable acceptance criteria
- [ ] Issues follow sequence pattern (schema → create → list → detail → update → delete → enhance)
- [ ] Dependencies will be set after all issues created
- [ ] Each issue touches all layers (vertical slice)
