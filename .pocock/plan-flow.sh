#!/bin/bash
#
# Planning Flow - guided run order for PRD -> reviews -> planning
#
# Usage:
#   ./.pocock/plan-flow.sh
#

set -euo pipefail

cd "$(dirname "$0")/.."

echo "=========================================="
echo "Planning Flow (interactive)"
echo "=========================================="
echo ""
echo "Step 1: Facilitator (conversation-led PRD draft)"
./.pocock/plan-once.sh facilitator

echo ""
echo "Step 2: Architect review"
./.pocock/plan-once.sh architect

echo ""
echo "Step 3: QA strategy review"
./.pocock/plan-once.sh qa

echo ""
echo "Step 4: Stack review"
./.pocock/plan-once.sh stack

echo ""
echo "Step 5: Review outputs, then run planner when PRD is approved"
echo "Run: ./.pocock/plan-once.sh planner"
