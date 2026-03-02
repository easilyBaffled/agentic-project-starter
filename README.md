# Agentic Project Starter

Full-stack React + Convex starter with authentication, testing, CI/CD, and AI-assisted development ready to go.

## What's Included

- **Frontend**: React 19, Vite 7, Tailwind CSS 4, shadcn/ui (new-york style)
- **Backend**: Convex (serverless functions + database)
- **Auth**: Better Auth (signup, login, protected routes)
- **Testing**: Vitest (70% coverage threshold) + Playwright E2E
- **CI/CD**: GitHub Actions, Husky pre-commit hooks
- **AI Dev**: POCOC autonomous loop + Beads issue tracking

## Quick Start

### 1. Clone and Initialize

```bash
git clone https://github.com/you/agentic-project-starter my-project
cd my-project
rm -rf .git && git init
npm install
```

### 2. Set Up Convex Backend

```bash
npx convex dev
```

Follow prompts to:

- Log in to Convex (creates account if needed)
- Create new project (note your project name)

After setup, you'll see your URLs:

- **Convex URL**: `https://your-project-123.convex.cloud`
- **Site URL**: `https://your-project-123.convex.site`

### 3. Configure Environment Variables

#### Convex Dashboard (backend)

Go to [dashboard.convex.dev](https://dashboard.convex.dev) → Your Project → Settings → Environment Variables

Set these 3 variables:

| Variable             | Value                                       | Description             |
| -------------------- | ------------------------------------------- | ----------------------- |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32` (run in terminal) | Auth encryption key     |
| `SITE_URL`           | `https://your-project-123.convex.site`      | Your Convex site URL    |
| `FRONTEND_URL`       | `http://localhost:5173`                     | Where auth redirects to |

#### Local Development (.env.local)

Create `.env.local` in project root:

```bash
# Get these from Convex dashboard or `npx convex dev` output
VITE_CONVEX_URL=https://your-project-123.convex.cloud
VITE_CONVEX_SITE_URL=https://your-project-123.convex.site
```

#### Vercel Deployment (production)

In Vercel Dashboard → Project → Settings → Environment Variables:

| Variable               | Value                                   |
| ---------------------- | --------------------------------------- |
| `VITE_CONVEX_URL`      | `https://your-project-123.convex.cloud` |
| `VITE_CONVEX_SITE_URL` | `https://your-project-123.convex.site`  |

Also update Convex `FRONTEND_URL` to your Vercel domain:

```bash
npx convex env set FRONTEND_URL https://your-app.vercel.app
```

### 4. Initialize Issue Tracking

```bash
bd init  # Creates Beads with your project name as prefix
```

### 5. Start Development

```bash
# Terminal 1: Frontend
npm run dev

# Terminal 2: Backend
npx convex dev
```

Visit http://localhost:5173 - you should see the landing page with working signup/login.

---

## Environment Variables Summary

| Variable               | Where               | Example                               |
| ---------------------- | ------------------- | ------------------------------------- |
| `BETTER_AUTH_SECRET`   | Convex Dashboard    | `abc123...` (32+ random chars)        |
| `SITE_URL`             | Convex Dashboard    | `https://xxx.convex.site`             |
| `FRONTEND_URL`         | Convex Dashboard    | `http://localhost:5173` or Vercel URL |
| `VITE_CONVEX_URL`      | .env.local + Vercel | `https://xxx.convex.cloud`            |
| `VITE_CONVEX_SITE_URL` | .env.local + Vercel | `https://xxx.convex.site`             |

---

## Customizing Your Project

1. Update `package.json` with your project name
2. Update `CLAUDE.md` with your project description
3. Create your `docs/SPEC.md` describing what you're building
4. Create your first epic and issues (see `docs/ISSUE-PHILOSOPHY.md`)

## AI-Assisted Development

This starter includes POCOC for autonomous development:

```bash
# Create an epic
bd create "Your Feature Epic" --type epic

# Create issues following tracer bullet pattern
bd create "Add schema for X" --parent <epic-id> --acceptance "- [ ] Criterion 1\n- [ ] Criterion 2"

# Run POCOC
./.pocock/once.sh        # Single iteration
./.pocock/loop.sh 5      # 5 iterations
```

See `docs/ISSUE-PHILOSOPHY.md` for issue creation guidelines.

### Planning Workflow Prompt Pack

This starter also includes a prompt pack for PRD-first planning in `.pocock/planning/`:

```bash
# Run one planning role
./.pocock/plan-once.sh facilitator
./.pocock/plan-once.sh architect
./.pocock/plan-once.sh qa
./.pocock/plan-once.sh stack
./.pocock/plan-once.sh planner

# Run guided sequence (Facilitator -> Architect -> QA -> Stack)
./.pocock/plan-flow.sh

# Iterate on a planning prompt in a loop
./.pocock/loop-custom.sh 3 .pocock/planning/facilitator.md
```

Prompt files:

- `.pocock/planning/facilitator.md`
- `.pocock/planning/architect.md`
- `.pocock/planning/qa.md`
- `.pocock/planning/stack.md`
- `.pocock/planning/planner.md`
- `.pocock/planning/orchestrator.md`

## Commands

```bash
# Development
npm run dev              # Start Vite dev server
npx convex dev           # Start Convex backend

# Testing
npm run test             # Unit tests (watch mode)
npm run test:coverage    # Unit tests with coverage
npm run test:e2e         # Playwright E2E tests

# Build & Quality
npm run build            # TypeScript + Vite build
npm run lint             # ESLint
npx convex typecheck     # Type check backend

# Issue Tracking
bd ready                 # Find available work
bd show <id>             # View issue details
bd close <id>            # Complete work
bd sync                  # Sync with git

# Planning Workflow
npm run plan:flow        # Guided PRD -> reviews flow
npm run plan:facilitator # PRD conversation prompt
npm run plan:architect   # Architecture review prompt
npm run plan:qa          # QA strategy prompt
npm run plan:stack       # Stack review prompt
npm run plan:planner     # Generate Beads epics/tasks prompt
```

## Documentation

- `docs/AUTHENTICATION.md` - Auth patterns and setup
- `docs/TESTING.md` - Testing patterns and examples
- `docs/FORMS.md` - Form patterns with react-hook-form + zod
- `docs/CODE-STYLE.md` - Code style and conventions
- `docs/ISSUE-PHILOSOPHY.md` - How to create issues for AI development
- `docs/PLANNING-WORKFLOW.md` - PRD conversation + review + backlog workflow

## License

MIT
