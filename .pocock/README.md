# Pocock Loop

A streamlined autonomous issue processor inspired by [Matt Pocock's approach](https://www.aihero.dev/tips-for-ai-coding-with-ralph-wiggum).

## Philosophy

1. **Simple over complex** - The prompt is ~100 lines, not 400
2. **Learnings persist** - Each iteration leaves notes for the next
3. **Context via commits** - Recent git history provides awareness
4. **One issue, one commit** - Focused, atomic changes
5. **Fight entropy** - Leave the codebase better than you found it

## Key Differences from Ralph

| Aspect               | Ralph         | Pocock        |
| -------------------- | ------------- | ------------- |
| Prompt size          | 420+ lines    | ~100 lines    |
| Script size          | 800+ lines    | ~80 lines     |
| Learnings tracked    | No            | Yes           |
| Roadblocks tracked   | No            | Yes           |
| Decisions documented | No            | Yes           |
| Task prioritization  | First in list | Agent chooses |
| Step size guidance   | Implicit      | Explicit      |
| Quality philosophy   | Separate file | In prompt     |

## Files

| File             | Purpose                                                |
| ---------------- | ------------------------------------------------------ |
| `prompt.md`      | Main instructions (minimal, focused)                   |
| `progress.md`    | Rolling context - learnings, roadblocks, decisions     |
| `once.sh`        | Run single iteration                                   |
| `loop.sh`        | Run multiple iterations locally                        |
| `loop-custom.sh` | Run alternative prompts in a loop                      |
| `afk.sh`         | Run in Docker sandbox (requires Docker Desktop 4.50+)  |
| `plan-once.sh`   | Run one planning-role prompt                           |
| `plan-flow.sh`   | Guided PRD → review → planning flow                    |
| `planning/`      | Prompt pack for Facilitator/Architect/QA/Stack/Planner |
| `loops/`         | Alternative loop prompts                               |

## Usage

### Single iteration

```bash
./.pocock/once.sh
./.pocock/once.sh --epic project-xyz
```

### Multiple iterations (local)

```bash
./.pocock/loop.sh 10
./.pocock/loop.sh 5 --epic project-xyz
```

### Planning prompt pack (new-project workflow)

Run a single planning role:

```bash
./.pocock/plan-once.sh facilitator
./.pocock/plan-once.sh architect
./.pocock/plan-once.sh qa
./.pocock/plan-once.sh stack
./.pocock/plan-once.sh planner
./.pocock/plan-once.sh orchestrator
```

Run the guided sequence:

```bash
./.pocock/plan-flow.sh
```

Loop on any planning prompt for iterative refinement:

```bash
./.pocock/loop-custom.sh 3 .pocock/planning/facilitator.md
./.pocock/loop-custom.sh 2 .pocock/planning/orchestrator.md
```

### Alternative loops

```bash
# Test coverage loop
./.pocock/loop-custom.sh 10 .pocock/loops/coverage.md

# Entropy/cleanup loop
./.pocock/loop-custom.sh 20 .pocock/loops/entropy.md

# Linting loop
./.pocock/loop-custom.sh 15 .pocock/loops/lint.md
```

### AFK mode (Docker sandbox)

**Requires Docker Desktop 4.50+** with AI features enabled:

1. Update Docker Desktop to 4.50+
2. Settings > Features in development > Enable "Docker AI features"
3. First run `docker sandbox run claude` to authenticate

```bash
./.pocock/afk.sh 20
./.pocock/afk.sh 10 --epic project-xyz
```

See: [Docker Sandboxes docs](https://docs.docker.com/ai/sandboxes/claude-code/)

## Progress.md Structure

```markdown
## Recent Context (Last 3 Iterations)

<!-- Rolling window with learnings, decisions, roadblocks -->

## Active Roadblocks

<!-- Issues that need attention -->

## Project Learnings

<!-- Organized by topic: Auth, Backend, UI, Testing -->
```

**Key rule:** Sacrifice grammar for concision. This file helps future iterations skip exploration.

## Task Prioritization

The agent chooses tasks based on this priority:

1. **Architectural decisions** - Core abstractions, patterns
2. **Integration points** - Where modules connect
3. **Unknown unknowns** - Spike work, risky experiments
4. **Standard features** - Normal implementation
5. **Polish/quick wins** - Easy stuff last

Fail fast on risky work. Save easy wins for later.

## Step Size Guidance

Keep changes **small and focused**:

- One logical change per commit
- If a task feels too large, break it into subtasks
- Run feedback loops after each change, not at the end
- Quality over speed

Small steps compound into big progress.

## Alternative Loop Types

Beyond feature work, Ralph can:

| Loop         | Purpose                                          |
| ------------ | ------------------------------------------------ |
| **Coverage** | Increase test coverage systematically            |
| **Entropy**  | Clean up code smells, dead code, inconsistencies |
| **Lint**     | Fix linting errors one at a time                 |

Any task that fits "look at repo, improve something, report findings" works.

## HITL vs AFK

| Mode                         | When to Use                               |
| ---------------------------- | ----------------------------------------- |
| **HITL** (human-in-the-loop) | Learning, prompt refinement, risky work   |
| **AFK** (away from keyboard) | Bulk work, low-risk tasks, overnight runs |

Start with HITL to learn and refine. Go AFK once you trust your prompt.

## References

- [11 Tips For AI Coding With Ralph Wiggum](https://www.aihero.dev/tips-for-ai-coding-with-ralph-wiggum)
- [Getting Started With Ralph](https://www.aihero.dev/getting-started-with-ralph)
- [Docker Sandboxes for Claude Code](https://docs.docker.com/ai/sandboxes/claude-code/)

## Planning Prompt Pack

The `planning/` folder contains reusable role prompts:

- `facilitator.md` - back-and-forth PRD creation
- `architect.md` - technical specification review
- `qa.md` - high-level testing strategy
- `stack.md` - tech stack validation
- `planner.md` - Beads epic/task generation
- `orchestrator.md` - combined workflow prompt

Recommended run order:

1. Facilitator
2. Architect + QA + Stack
3. User review
4. Planner

These prompts are designed to align with existing project constraints, test commands, and issue philosophy in `docs/TESTING.md` and `docs/ISSUE-PHILOSOPHY.md`.
