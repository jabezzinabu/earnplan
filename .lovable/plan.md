

# EarnPlan — Calculation Fix + Dashboard Redesign

## Summary

Five priorities: unify calculations, fix What If deltas, redesign What If as the dashboard focal point, make Execution Plan collapsible, and add an AI Assumption Coach.

---

## Priority 1: Unify Calculation Engine

**`src/lib/income-plan.ts` — Fix `monthlyPipeline`** (line 67)

Currently: `monthlyPipeline = (compPlan.annualQuota / 12) * assumptions.coverageMultiple`
Change to: `monthlyPipeline = ((compPlan.annualQuota * requiredAttainment) / 12) * assumptions.coverageMultiple`

This matches `calculations.ts` which uses `effectiveQuota = annualQuota * quotaAttainment`.

**`src/pages/Index.tsx`** — Already syncing `quotaAttainment` from profile (lines 59-65). No further changes needed here.

**Infinity handling** — Already fixed in `loadProfile()`, `loadProfileFromSupabase()`, `calculateCommission()`, and `solveForAttainment()`. No additional changes needed.

---

## Priority 2: Fix What If Scenario Deltas

**`src/components/dashboard/ScenarioQuickView.tsx`**

Current code is correct in structure (baseline from `projectIncome`, delta = scenario - baseline). The issue is that `projectIncome` is being called correctly. However, the baseline uses `currentWeeklyMeetings` which is `Math.ceil(executionPlan.weeklyMeetings)` — this is correct.

The real problem: if `projectIncome` produces the same result for baseline and scenarios, it's likely because the Infinity serialization issue causes `calculateCommission` to miscalculate. With Priority 1's fixes applied, the deltas should now be accurate. No changes needed to the component logic itself — only ensure the data flowing in is correct.

---

## Priority 3: Redesign What If Section as Dashboard Focal Point

**New `src/components/dashboard/ScenarioQuickView.tsx`** — Full rewrite:

- Large prominent card with header: "YOUR INCOME UPSIDE" + subtitle referencing income goal
- Three interactive stepper controls:
  - Meetings/Week (default = `ceil(weeklyMeetings)`, min 1, max 30, step 1)
  - Win Rate (default = current, step 1%, shown as percentage)
  - ACV (default = current, step $1,000, shown as dollar)
- Live output display that recalculates on every change using `projectIncome()`:
  - Projected Income (large teal number)
  - Delta vs goal (`+$X,XXX ↑` or `-$X,XXX ↓`)
  - Required Attainment
  - Meetings/Week
- Static preset scenario benchmarks below (+1 meeting, +5% win rate, +$5K ACV) with correct delta math
- Animated count-up effect on projected income using framer-motion
- Elevated card surface with brighter background

**`src/pages/Dashboard.tsx`** — Reorder layout:
1. Header (Income Goal + Required Attainment)
2. What If section (full width, dominant)
3. Execution Plan (collapsible, secondary)
4. Weekly Log button
5. "Re-check my assumptions" link

---

## Priority 4: Collapsible Execution Plan Card

**`src/components/dashboard/ExecutionPlanCard.tsx`**:

- Use Radix `Collapsible` component
- Collapsed by default on mobile, expanded on desktop (use `useIsMobile()` hook)
- Collapsed state shows: "YOUR EXECUTION PLAN — Required: X% of quota ▼"
- Expanded state shows current full metrics breakdown

---

## Priority 5: AI Assumption Coach

**New edge function: `supabase/functions/assumption-coach/index.ts`**
- Receives sales assumptions as JSON body
- Calls Lovable AI Gateway (`https://ai.gateway.lovable.dev/v1/chat/completions`) using `LOVABLE_API_KEY`
- Uses tool calling to extract structured JSON (overallVerdict, flags, summary, realisticScenario)
- Model: `google/gemini-3-flash-preview`
- Returns structured assessment
- Handles 429/402 errors gracefully

**New `src/components/onboarding/AssumptionCoach.tsx`**:
- Card component showing AI assessment results
- Three states: loading (pulsing "Checking your assumptions..."), result, error (silent pass-through)
- If verdict is "realistic": green checkmark + "Your assumptions look solid" + Continue button
- If "optimistic"/"conservative": warning icon + summary + flagged fields table + two buttons ("Use My Numbers" / "Use Benchmarked Assumptions")
- Only shows fields with `status !== "ok"`

**New `src/lib/assumption-coach.ts`**:
- `checkAssumptions(assumptions: SalesAssumptions)` function
- Calls the edge function via `supabase.functions.invoke('assumption-coach', { body: assumptions })`
- Parses and returns typed assessment or null on failure

**`src/pages/Onboarding.tsx`**:
- Change `STEP_COUNT` from 4 to 5
- Insert AssumptionCoach between Step 2 (Assumptions) and current Step 3 (Preview)
- Step 3 = AssumptionCoach, Step 4 = Preview
- Auto-trigger AI check when entering step 3
- If AI fails, auto-advance to step 4
- "Use Benchmarked Assumptions" replaces flagged fields in assumptions state

**`src/pages/Dashboard.tsx`**:
- Add "Re-check my assumptions" text link below Execution Plan card
- Opens a Dialog/modal with the same AssumptionCoach component
- Re-runs the AI call with current saved assumptions

---

## Files to Create
| File | Purpose |
|------|---------|
| `supabase/functions/assumption-coach/index.ts` | Edge function for AI assessment |
| `src/components/onboarding/AssumptionCoach.tsx` | Coach card UI component |
| `src/lib/assumption-coach.ts` | Client-side API call + types |

## Files to Modify
| File | Changes |
|------|---------|
| `src/lib/income-plan.ts` | Fix `monthlyPipeline` formula |
| `src/components/dashboard/ScenarioQuickView.tsx` | Full redesign with interactive controls |
| `src/components/dashboard/ExecutionPlanCard.tsx` | Make collapsible |
| `src/pages/Dashboard.tsx` | Reorder layout, add re-check link |
| `src/pages/Onboarding.tsx` | Insert coach step (5 steps total) |

