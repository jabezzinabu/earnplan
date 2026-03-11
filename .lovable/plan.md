

## Fix: What If Scenarios & Calculator-Dashboard Consistency

### Problems

1. **What If deltas are wrong**: `ScenarioQuickView` calculates delta as `scenarioProjection - targetEarnings`. But `targetEarnings` ($200k) is the income goal, not the baseline projection from current meetings. Since `projectIncome` with `Math.ceil(weeklyMeetings)` returns more than $200k (due to accelerator tiers + ceiling rounding), the displayed delta is inflated. Both "+1 meeting" and "+5% win rate" show identical +$58,800 because the dominant factor is the gap between baseline projection and target, not the marginal change.

   **Fix**: Compute `baseline = projectIncome(compPlan, assumptions, currentWeeklyMeetings)`, then `delta = scenario - baseline`. This shows the true marginal impact of each small change.

2. **Calculator doesn't load attainment from profile**: `Index.tsx` loads quota, ACV, win rate, etc. from the profile but never sets `quotaAttainment` to the profile's required attainment. It defaults to `1.0` (100%), so the calculator shows different activity numbers than the dashboard (which derives attainment from the income goal). 

   **Fix**: After loading the profile, compute the required attainment using `solveForAttainment` and set `quotaAttainment` to that value. This way the calculator pre-populates to show the same numbers as the dashboard.

### Changes

**`src/components/dashboard/ScenarioQuickView.tsx`**
- Compute `baseline = projectIncome(compPlan, assumptions, currentWeeklyMeetings)`
- Change delta to `scenario - baseline` (true marginal impact)
- Display: `+$delta → $scenarioTotal`

**`src/pages/Index.tsx`**
- Import `solveForAttainment` from `income-plan`
- After loading profile, compute `requiredVariable = incomeGoal - baseSalary` and `requiredAttainment = solveForAttainment(compPlan, requiredVariable)`
- Set `quotaAttainment: requiredAttainment` in the inputs so the calculator matches the dashboard

### Files Modified
- `src/components/dashboard/ScenarioQuickView.tsx`
- `src/pages/Index.tsx`

