

# Fix: Keyboard Dismissing on Comp Plan Inputs

## Root Cause

In `StepCompPlan.tsx`, `BaseFields` (line 144) and `LivePreview` (line 91) are defined as **arrow-function components inside the parent component's body**. Every time state updates (on each keystroke), React sees a brand-new component reference, unmounts the old one, and mounts a fresh one — destroying input focus and dismissing the mobile keyboard.

`StepAssumptions` doesn't have this problem because its inputs are inline JSX, not nested component definitions.

## Fix

**File: `src/components/onboarding/StepCompPlan.tsx`**

Convert `BaseFields` and `LivePreview` from inline component definitions to regular JSX rendered directly in the return statement. This preserves React's element identity across re-renders, keeping inputs focused.

- Remove the `BaseFields` component definition (lines 144-185) and inline the JSX at both usage sites (lines 236 and 257)
- Remove the `LivePreview` component definition (lines 91-142) and inline the JSX at both usage sites (lines 251 and 302)
- Each usage site gets the correct `update` function and `useDerived` logic baked in

No new dependencies, no behavior changes — just structural refactoring to fix the remount issue.

