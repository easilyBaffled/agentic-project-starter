#!/bin/bash
#
# Planning Loop - Run one planning agent prompt
#
# Usage:
#   ./.pocock/plan-once.sh facilitator
#   ./.pocock/plan-once.sh architect
#   ./.pocock/plan-once.sh qa
#   ./.pocock/plan-once.sh stack
#   ./.pocock/plan-once.sh planner
#   ./.pocock/plan-once.sh orchestrator
#

set -euo pipefail

cd "$(dirname "$0")/.."

ROLE="${1:-}"
if [[ -z "$ROLE" ]]; then
  echo "Usage: ./.pocock/plan-once.sh <facilitator|architect|qa|stack|planner|orchestrator>"
  exit 1
fi

PROMPT_FILE=".pocock/planning/${ROLE}.md"
if [[ ! -f "$PROMPT_FILE" ]]; then
  echo "ERROR: Prompt file not found: $PROMPT_FILE"
  exit 1
fi

RECENT_COMMITS=$(git log --oneline -10 2>/dev/null || echo "No commits")

PROMPT="## Planning role: $ROLE

## Recent commits (context)
$RECENT_COMMITS

## Project references
@README.md @docs/ISSUE-PHILOSOPHY.md @docs/TESTING.md @.pocock/README.md

## Agent prompt
@${PROMPT_FILE}"

echo "=========================================="
echo "Planning pass: $ROLE"
echo "Prompt: $PROMPT_FILE"
echo "=========================================="

claude --dangerously-skip-permissions "$PROMPT"
