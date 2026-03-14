

# State Isolation Bug Fix

## Root Cause

In `Dashboard.tsx`, the `activeProfile` memo (line 82-93) merges the "Adjust Plan" slider values (`adjAcv`, `adjWinRate`, `adjMeetingRate`) into the profile assumptions. The `executionPlan` is then derived from this modified `activeProfile` and passed to **both** `ScenarioQuickView` and `ExecutionPlanCard`. This means any adjustment contaminates the Execution Plan card.

Additionally, `ScenarioQuickView` computes delta as `projected - targetEarnings` (line 101) instead of `projected - baseline`.

## Changes

### `src/pages/Dashboard.tsx`
- Add a **separate** `savedExecutionPlan` memo derived from the original `profile` (not `activeProfile`)
- Pass `savedExecutionPlan` to `ExecutionPlanCard`
- Continue passing `activeProfile`-based data to `ScenarioQuickView` (so the Adjust Plan sliders still affect the What If section)
- Pass the original `profile` to `ExecutionPlanCard` instead of `activeProfile`

### `src/components/dashboard/ScenarioQuickView.tsx`
- Change delta calculation from `projected - targetEarnings` to `projected - baseline` so that when steppers are at defaults, delta is $0

### `src/components/dashboard/ExecutionPlanCard.tsx`
- No changes needed — it already just renders from the `plan` prop

