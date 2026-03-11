

## Phase 1: EarnPlan Core — Rebrand + Income-First Flow + Rep Dashboard

This phase transforms the existing calculator into the EarnPlan income planning tool. Auth, manager views, integrations, and emails come in later phases.

---

### What Changes

**1. Rebrand: "Quota Clarity" becomes "EarnPlan"**
- NavBar logo/text updates to "EarnPlan" with tagline "Turn your income goal into a sales execution plan."
- Page title in `index.html` updates
- localStorage keys renamed (with migration for existing data)

**2. New Landing Page (replaces current `/` route)**
- Headline: "What does $200k look like in your calendar?"
- Pre-filled demo output showing deals, opps, meetings, weekly meetings breakdown
- Scenario teaser: "+1 meeting/week → $224,000 projected income"
- Two CTAs: [Try Your Own Numbers] → onboarding wizard, [Sign In with Google] → placeholder (Phase 2)
- Dark theme, large earnings numbers, motivational tone
- No sign-in required to see value

**3. 4-Step Onboarding Wizard (`/get-started`)**
- Step progress indicator (Step 1 of 4, etc.)
- Step 1 — Income Goal: "What do you want to earn this year?" Single dollar input
- Step 2 — Comp Plan: Base salary, OTE, quota, commission model (simple/tiered). Carries forward existing `CompPlanBuilder` + `TierEditor` components
- Step 3 — Sales Assumptions: ACV, win rate, meeting-to-opp rate, coverage multiple, sales cycle, segment/industry/motion presets. Carries forward existing `InputPanel` fields
- Step 4 — Execution Plan Preview: Shows the reverse-engineered plan. [Save My Plan] button (saves to localStorage for now; auth in Phase 2)
- After saving, redirects to the Rep Dashboard

**4. Rep Dashboard (`/dashboard`)**
- Replaces the current calculator as the primary post-onboarding screen
- Layout (responsive — stacked on mobile, side-by-side on desktop):

```text
┌─────────────────────────────────────────────┐
│ Income Goal: $200,000                       │
│ Projected Earnings: $187,000  🟡 Slightly   │
├─────────────────────────────────────────────┤
│ Execution Plan          │ Pace This Week    │
│ Deals Required: 30      │ Meetings: 3/5     │
│ Opps Needed: 120        │ [████░░] 60%      │
│ Meetings Needed: 240    │                   │
│ Weekly Meetings: 5      │ Opps: 2/4         │
│ Meetings/Day: 1         │ [████░░] 50%      │
├─────────────────────────────────────────────┤
│ Scenario Quick View                         │
│ +1 meeting/week → $214,000                  │
└─────────────────────────────────────────────┘
```

- Pace status: green (on pace), yellow (within 10% below), red (>10% below)
- Weekly manual input modal: meetings held, opps created, revenue closed (optional)

**5. Scenario Simulator (`/scenarios` — evolve existing page)**
- Add income-goal-anchored scenarios: sliders for meetings/week, win rate change, ACV change
- Real-time recalculation showing projected income impact
- Carry forward existing save/load/compare functionality

**6. Preserve existing tools as sub-routes**
- `/calculator` — current calculator page (renamed from `/`)
- `/commission` — existing commission page (unchanged)
- `/presets` — existing presets page (unchanged)

**7. Nav restructure**
- Primary nav: Dashboard, Scenarios
- Secondary/collapsed: Calculator, Commission, Presets (power-user tools)

---

### Core Calculation: Income → Execution Plan

New function `reverseEngineerPlan(incomeGoal, compPlan, assumptions)`:

```
required_variable = incomeGoal - baseSalary
required_attainment = solve_for_attainment(compPlan, required_variable)
required_revenue = quota * required_attainment
deals_required = required_revenue / acv
opps_required = deals_required / win_rate
meetings_required = opps_required / meeting_to_opp_rate
weekly_meetings = meetings_required / working_weeks
daily_meetings = weekly_meetings / working_days
```

For tiered plans, `solve_for_attainment` iterates tiers to find the attainment level that produces the required variable comp.

---

### New Files

- `src/pages/Landing.tsx` — instant demo landing page
- `src/pages/Onboarding.tsx` — 4-step wizard
- `src/pages/Dashboard.tsx` — rep dashboard
- `src/components/onboarding/StepIncomeGoal.tsx`
- `src/components/onboarding/StepCompPlan.tsx`
- `src/components/onboarding/StepAssumptions.tsx`
- `src/components/onboarding/StepPreview.tsx`
- `src/components/dashboard/PaceTracker.tsx` — weekly pace bars
- `src/components/dashboard/ExecutionPlanCard.tsx` — plan summary
- `src/components/dashboard/ScenarioQuickView.tsx` — inline scenario teaser
- `src/components/dashboard/WeeklyInputModal.tsx` — manual weekly data entry
- `src/lib/income-plan.ts` — `reverseEngineerPlan()`, `solveForAttainment()`, pace calculations

### Modified Files

- `src/App.tsx` — new routes: `/`, `/get-started`, `/dashboard`, `/calculator`
- `src/components/layout/NavBar.tsx` — rebrand + restructured nav
- `src/components/layout/AppLayout.tsx` — responsive tweaks
- `index.html` — title update
- `src/lib/scenarios.ts` — add income-goal-anchored scenario support

### Data Storage (localStorage, Phase 1)

- `earnplan-profile`: `{ incomeGoal, compPlan, assumptions }` — saved after onboarding
- `earnplan-weekly`: `[{ weekStart, meetingsHeld, oppsCreated, revenueClosed }]` — pace data
- Existing `quota-re-scenarios` key migrated to `earnplan-scenarios`

---

### Phase 2 (next iteration)
- Google OAuth + Supabase (tables: users, teams, income_goals, comp_plans, performance_data, etc.)
- Manager role selection + team dashboard
- Team impact toggle + coaching insight card
- Shareable read-only links

### Phase 3 (future)
- n8n webhook endpoints (sync/meetings, sync/opportunities, sync/pipeline)
- Automated weekly emails via Resend
- CSV export

