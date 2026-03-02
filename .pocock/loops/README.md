# Alternative Loop Types

Ralph doesn't need to work through a feature backlog. These are alternative prompts for specific tasks.

## Available Loops

| Loop               | Purpose                | Use When                    |
| ------------------ | ---------------------- | --------------------------- |
| `coverage.md`      | Increase test coverage | Tests are sparse            |
| `entropy.md`       | Clean up code smells   | Codebase needs tidying      |
| `lint.md`          | Fix linting errors     | Many lint warnings          |
| `../planning/*.md` | Planning role prompts  | Running PRD/review workflow |

## Usage

Replace the standard prompt with an alternative:

```bash
# Single iteration with coverage loop
cat .pocock/loops/coverage.md | claude --dangerously-skip-permissions

# Or use the loop script with a custom prompt
./.pocock/loop-custom.sh 10 .pocock/loops/entropy.md

# Planning prompt in a loop
./.pocock/loop-custom.sh 3 .pocock/planning/facilitator.md
```

## Creating Your Own

Any task that fits this pattern works:

1. Look at repo state
2. Improve one thing
3. Run feedback loops
4. Report findings
5. Repeat

The loop is the same. Only the prompt changes.
