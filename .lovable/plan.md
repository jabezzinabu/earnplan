

## Fix Calculations, Unify Calculator, and Make Dashboard Motivational

### Problems Identified

1. **Two separate calculation engines**: Onboarding uses `reverseEngineerPlan` (income-first, uses `winRate`), Tools calculator uses `calculate` (quota-forward, uses `oppToCloseRate`). Different input models produce different numbers for equivalent inputs.
2. **Calculator tool doesn't show income**: Only shows activity metrics, no earnings projection.
3. **Dashboard shows huge annual totals**: "Deals Required: 80" is demotivating. Should break into monthly/weekly.
4. **Projected earnings based on current pace**: `getProjectedEarnings` averages logged weekly meetings, making new users see $0 or misleading numbers. Should show target-based earnings.
5. **ScenarioQuickView**: Shows absolute income at each scenario, not the delta/uplift from baseline. Not motivational.
6. **Dashboard not adjustable**: User wants to tweak assumptions from the dashboard.

### Solution

**A. Unify Calculator with Profile Data**

Modify `src/pages/Index.tsx` to:
- Load the user's saved `EarnPlanProfile` (comp plan + assumptions) if available
- Add an income projection section at the top using `reverseEngineerPlan` + `calculateCommission`
- Show the income goal and projected total comp alongside existing activity metrics
- Keep the existing detailed calculator but pre-populate from profile

**B. Fix ExecutionPlanCard — Monthly/Weekly Breakdown**

Replace the current annual-only display with a motivational breakdown:
- Monthly deals / Monthly opps / Weekly meetings / Daily meetings
- Derive monthly from annual: `dealsRequired / 12`, `oppsRequired / 12`
- Show income goal prominently at top of card

**C. Fix Dashboard Projected Earnings**

Change `getProjectedEarnings` to return target-based earnings (the income goal) when no weekly data exists, and when data exists, still show target as "Goal" with pace as secondary. Update the header to show "Target Earnings" = income goal, with pace indicator comparing logged data.

**D. Fix ScenarioQuickView — Show Deltas**

Change scenarios to show the **uplift** from baseline: "+$X,XXX/yr" instead of absolute total comp. Show both the delta and resulting total. Base the scenarios on the target weekly meetings from the execution plan.

**E. Add Adjustable Assumptions on Dashboard**

Add an "Adjust Plan" button/collapsible on the dashboard that lets users tweak key assumptions (ACV, win rate, meetings/week) and see the execution plan update in real-time. Save changes back to profile.

### Files

**Modified:**
- `src/components/dashboard/ExecutionPlanCard.tsx` — Monthly/weekly breakdown, income goal display
- `src/components/dashboard/ScenarioQuickView.tsx` — Show deltas, motivational framing
- `src/pages/Dashboard.tsx` — Target-based projected earnings, adjustable assumptions panel, fix `getProjectedEarnings` usage
- `src/lib/income-plan.ts` — Update `getProjectedEarnings` to be target-first
- `src/pages/Index.tsx` — Load profile, add income projection section using `reverseEngineerPlan`
- `src/components/calculator/ExecutiveSummary.tsx` — Add income projection display
- `src/components/onboarding/StepPreview.tsx` — Show monthly/weekly breakdown to match dashboard

