

## Plan: Back Buttons, Dollar Formatting, Calculator→Onboarding Passthrough, and AI Coach Rate Fix

### 1. Add Back Buttons to All Tool/Workflow Pages

Pages that currently have **no back button**: Calculator, PlanBuilder, OfferAnalysis, Pricing, Commission, Scenarios, Presets, Settings.

**Approach**: Add a back button (ArrowLeft + "Back") to each page header using `useNavigate` with `navigate(-1)`.

- **Calculator.tsx**, **PlanBuilder.tsx**, **OfferAnalysis.tsx**, **Pricing.tsx**: These have custom headers — add a back button to the left side of the header bar.
- **Commission.tsx**, **Scenarios.tsx**, **Presets.tsx**, **Settings.tsx**: These use `AppLayout` — add a back button at the top of the page content area.

---

### 2. Dollar Formatting with `$` and Commas

Audit all pages for raw number displays and ensure `formatDollar()` (which outputs `$X,XXX`) is used everywhere dollar amounts appear. Key files:

- **Calculator.tsx** — input display values and output values
- **PlanBuilder.tsx** — income goal display, result values
- **OfferAnalysis.tsx** — offer values
- **StepPreview.tsx** — already uses `formatDollar` (verified)

---

### 3. Pass Calculator Numbers to Onboarding ("Daily Playbook")

When a user clicks the CTA to turn their calculation into a daily playbook:

- **Calculator.tsx**: Pass `compPlan`, `assumptions`, and `incomeGoal` via React Router `state`:
  ```
  navigate('/get-started', { state: { compPlan, assumptions, incomeGoal: ote } })
  ```
- **Onboarding.tsx**: Check `useLocation().state` on mount and pre-populate `compPlan`, `assumptions`, and `incomeGoal` if present, so users don't re-enter data.

---

### 4. AI Assumption Coach Rate Fix (4 sub-steps)

**Step 4a — Enforce decimals in AI prompt** (Edge Function: `supabase/functions/assumption-coach/index.ts`)

Add explicit instruction to the system prompt and in the `realisticScenario` property descriptions:
```
"IMPORTANT: All rates in realisticScenario must be decimals between 0 and 1.
winRate: 0.20 means 20%. meetingToOppRate: 0.30 means 30%."
```

**Step 4b — Sanitize AI response** (`src/lib/assumption-coach.ts`)

Add a `sanitizeRealisticScenario()` function that normalizes values >1 by dividing by 100. Apply it before returning the assessment. Also add `isValidAssumptions()` to reject clearly impossible values.

**Step 4c — Fix flag display** (`src/components/onboarding/AssumptionCoach.tsx`)

Replace `flag.repValue` (AI-generated string) with locally computed values from actual assumptions:
- `winRate` → `${Math.round(assumptions.winRate * 100)}%`
- `meetingToOppRate` → `${Math.round(assumptions.meetingToOppRate * 100)}%`
- `acv` → `formatDollar(assumptions.acv)`
- `coverageMultiple` → `${assumptions.coverageMultiple}x`

**Step 4d — Sanity check in `reverseEngineerPlan()`** (`src/lib/income-plan.ts`)

After calculating all values, validate:
- `dealsRequired` must not exceed `oppsRequired`
- `weeklyMeetings` must be between 0.1 and 100

If validation fails, throw an error. In `Onboarding.tsx`, catch it and show a user-friendly message asking them to go back and check their assumptions.

---

### Files to Modify

| File | Changes |
|------|---------|
| `src/pages/Calculator.tsx` | Back button, dollar formatting, pass state to onboarding CTA |
| `src/pages/PlanBuilder.tsx` | Back button |
| `src/pages/OfferAnalysis.tsx` | Back button |
| `src/pages/Pricing.tsx` | Back button |
| `src/pages/Commission.tsx` | Back button |
| `src/pages/Scenarios.tsx` | Back button |
| `src/pages/Presets.tsx` | Back button |
| `src/pages/Settings.tsx` | Back button |
| `src/pages/Onboarding.tsx` | Accept pre-filled state from calculator, catch reverseEngineerPlan errors |
| `supabase/functions/assumption-coach/index.ts` | Add decimal enforcement to AI prompt |
| `src/lib/assumption-coach.ts` | Add sanitizeRealisticScenario(), isValidAssumptions() |
| `src/components/onboarding/AssumptionCoach.tsx` | Fix flag display to use actual assumption values |
| `src/lib/income-plan.ts` | Add sanity check in reverseEngineerPlan() |

