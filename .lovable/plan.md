

# Save Onboarding Plan as a Scenario

## Problem
The Scenarios page uses `CalculatorInputs`-based scenarios (from the old Calculator page), but the onboarding flow saves an `EarnPlanProfile` — a different data shape. When onboarding completes, no scenario is created, so the Scenarios page shows "Go to Calculator."

## Approach
On save during onboarding, also save a scenario to the database `scenarios` table (for logged-in users) **and** localStorage (for guest fallback). We'll convert the `EarnPlanProfile` into a scenario snapshot stored in the DB's `assumptions_snapshot` jsonb column.

The Scenarios page will be updated to load from the database `scenarios` table (for authenticated users) alongside localStorage, and display EarnPlan-style scenarios with the relevant columns (income goal, ACV, win rate, meetings/week, etc.) instead of only the old Calculator-style fields.

## Changes

### 1. `src/lib/supabase-data.ts` — Add scenario save/load functions
- `saveScenarioToSupabase(userId, name, profile, executionPlan)` — inserts into the `scenarios` table with `assumptions_snapshot` containing the full profile + execution plan, and `projected_income` set
- `loadScenariosFromSupabase(userId)` — loads all scenarios for the user
- `deleteScenarioFromSupabase(id)` — deletes a scenario

### 2. `src/pages/Onboarding.tsx` — Save a scenario on plan save
- In `handleSave`, after saving profile data, also insert a scenario named "My Plan" (or with a timestamp) into the `scenarios` table via the new function
- For guest users, also save to localStorage using a compatible format

### 3. `src/pages/Scenarios.tsx` — Load from database
- For authenticated users, load scenarios from the `scenarios` table instead of (or in addition to) localStorage
- Update the table columns to show EarnPlan-relevant data: Name, Income Goal, ACV, Win Rate, Meetings/Wk, Projected Income, Created date
- Keep delete and duplicate actions working against the DB
- "Load" action navigates to dashboard with that scenario's data

### 4. `src/lib/scenarios.ts` — Add helper to save EarnPlan profile as localStorage scenario
- Add `saveEarnPlanScenario(name, profile, executionPlan)` that stores an EarnPlan-format scenario for guest mode

