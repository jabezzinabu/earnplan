

# Profile Data Fix + Edit Plan Feature

## Overview

Three changes: (1) corruption detection + reset, (2) Edit Plan modal, (3) revert stepper default to saved value with contextual labeling.

## Change 1: Corruption Detection + Reset

### `src/lib/income-plan.ts`
- Add `isProfileCorrupted(profile)` function checking: ACV < 1000, winRate outside 0.01–0.95, OTE <= baseSalary, annualQuota < OTE
- In `loadProfile()`: after parsing and sanitizing, if corrupted → clear localStorage (`localStorage.removeItem(PROFILE_KEY)`) and return `null`

### `src/lib/supabase-data.ts`
- In `loadProfileFromSupabase()`: after building profile, if corrupted → delete rows from `income_goals`, `comp_plans`, `sales_assumptions` for that user_id, return `null`
- Add `resetProfileInSupabase(userId)` function that deletes from all three tables
- Add `clearLocalProfile()` that removes the localStorage key

### `src/pages/Dashboard.tsx`
- Import corruption check; in `loadData()`, after loading profile, if corrupted → toast with friendly message, navigate to `/get-started`
- Add "Reset My Plan" option: confirmation dialog (AlertDialog) that clears localStorage + Supabase, navigates to `/get-started`
- Wire it to the existing header area or a menu button

## Change 2: Edit Plan Modal

### `src/components/dashboard/EditPlanModal.tsx` (NEW)
- Sheet component (bottom on mobile via `side="bottom"`, right on desktop)
- Fields: Income Goal, Base Salary, OTE, Annual Quota, ACV, Win Rate (%), Meeting→Opp Rate (%), Pipeline Coverage (dropdown 2x–5x)
- Pre-filled from current profile props
- Inline validation on blur (same rules as corruption check + OTE > base, rates 1–95%)
- On "Save & Recalculate": validate → build updated `EarnPlanProfile` → call `reverseEngineerPlan()` → `saveProfile()` + `saveProfileToSupabase()` → call `onSave(updatedProfile)` → close + toast

### `src/pages/Dashboard.tsx`
- Import EditPlanModal, add state `showEditPlan`
- Below ExecutionPlanCard, add two text links: "🔍 Re-check my assumptions" (existing) + "✏️ Edit my plan" (opens modal)
- `onSave` callback: update `profile` state, reset adj sliders

## Change 3: Stepper Default + Contextual Labels

### `src/components/dashboard/ScenarioQuickView.tsx`
- Revert stepper defaults: `useState(currentWeeklyMeetings)` (remove the `+ 1`)
- Same in useEffect
- Add `isAtDefault` computed boolean: all three steppers match saved values
- Live Output section: if `isAtDefault` → show "With your current plan:" + baseline + hint text; else → show "With these changes:" + projected + delta (current behavior)
- Add "↺ Reset to plan" text link (visible only when `!isAtDefault`) that snaps all steppers back
- Update `isModified` to compare against saved values (not +1)

## Files Modified

| File | Change |
|------|--------|
| `src/lib/income-plan.ts` | Add `isProfileCorrupted()`, use in `loadProfile()` |
| `src/lib/supabase-data.ts` | Corruption check in load, add `resetProfileInSupabase()`, `clearLocalProfile()` |
| `src/pages/Dashboard.tsx` | Reset plan dialog, edit plan link, corruption redirect |
| `src/components/dashboard/ScenarioQuickView.tsx` | Revert stepper default, isAtDefault display, reset link |
| `src/components/dashboard/EditPlanModal.tsx` | NEW — edit plan sheet/modal |

## Not Changed
- Calculation logic, commission functions, onboarding steps, ExecutionPlanCard

