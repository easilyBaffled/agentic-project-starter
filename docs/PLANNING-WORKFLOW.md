# Planning Workflow (PRD Conversation -> Reviews -> Beads Backlog)

This project includes a reusable planning prompt pack for consistent AI-assisted planning.

## Goal

Run planning as a structured sequence:

1. **Facilitator** creates PRD through conversation.
2. **Architect**, **QA**, **Stack** review the PRD.
3. Human reviews and approves resulting docs.
4. **Planner** generates Beads epics/tasks.

## Prompt Pack Location

All role prompts are in `.pocock/planning/`:

- `facilitator.md`
- `architect.md`
- `qa.md`
- `stack.md`
- `planner.md`
- `orchestrator.md`

## Scripts

### Run one planning role

```bash
./.pocock/plan-once.sh facilitator
./.pocock/plan-once.sh architect
./.pocock/plan-once.sh qa
./.pocock/plan-once.sh stack
./.pocock/plan-once.sh planner
./.pocock/plan-once.sh orchestrator
```

### Run guided flow

```bash
./.pocock/plan-flow.sh
```

### Iterate on any role prompt

```bash
./.pocock/loop-custom.sh 3 .pocock/planning/facilitator.md
./.pocock/loop-custom.sh 2 .pocock/planning/orchestrator.md
```

## Example Session

### 1) Draft PRD via conversation

```bash
./.pocock/plan-once.sh facilitator
```

Expected behavior:

- Agent asks focused questions first (vision/users/loop/scope/constraints).
- Agent outputs PRD draft with explicit assumptions and open questions.

### 2) Technical + QA + stack reviews

```bash
./.pocock/plan-once.sh architect
./.pocock/plan-once.sh qa
./.pocock/plan-once.sh stack
```

Expected behavior:

- Architecture and feasibility callouts
- High-level testing strategy with quality gates
- Stack confirmation and gap analysis

### 3) Generate backlog when approved

```bash
./.pocock/plan-once.sh planner
```

Expected behavior:

- Epics and tasks in tracer-bullet slices
- Acceptance criteria that include test/lint/build/typecheck checks
- `bd create` and `bd dep` commands you can run directly

## Example Beads Commands Emitted by Planner

```bash
bd create "Tower Defense MVP" --type epic

bd create "Add wave schema and backend stubs" \
  --type task \
  --parent <epic-id> \
  --acceptance "- [ ] Schema defined\n- [ ] npx convex typecheck passes\n- [ ] npm run lint\n- [ ] npm run build\n- [ ] npm run test:coverage"

bd dep <schema-task-id> --blocks <wave-ui-task-id>
```

## Recommended Human Checkpoint

Before running Planner:

- PRD sections are approved
- Open questions are resolved or explicitly deferred
- Technical and QA risks are understood

Then run Planner and review generated epic/task granularity before implementation starts.
