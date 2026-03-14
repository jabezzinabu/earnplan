

# Remove Meetings/Week Rounding

Replace all `Math.ceil()` on weekly meetings with raw decimal values displayed to one decimal place.

## Changes

### 1. `src/components/dashboard/ExecutionPlanCard.tsx` (line 23)
- Change `Math.ceil(plan.weeklyMeetings).toString()` → `plan.weeklyMeetings.toFixed(1)`

### 2. `src/components/dashboard/ScenarioQuickView.tsx`
- **Line 74**: `Math.ceil(executionPlan.weeklyMeetings)` → `executionPlan.weeklyMeetings` (raw decimal)
- **Line 79**: `useState(currentWeeklyMeetings)` — no change needed, follows from line 74
- **Line 86**: `setMeetings(currentWeeklyMeetings)` — no change needed, follows from line 74
- **Line 172**: Display value `meetings.toString()` → `Number.isInteger(meetings) ? meetings.toString() : meetings.toFixed(1)`
- **Line 237**: Same display fix for the summary grid: `{meetings}` → `{Number.isInteger(meetings) ? meetings : meetings.toFixed(1)}`

All calculations, presets, and `isAtDefault` comparisons automatically use the raw decimal because they reference `currentWeeklyMeetings` which will now be the raw value.

Stepper still increments/decrements by 1 whole meeting. No other files or logic changes.

