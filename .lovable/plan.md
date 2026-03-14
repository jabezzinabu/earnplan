

# Three-Path Comp Plan Entry Flow

## Overview

Replace the current single-form `StepCompPlan.tsx` with a three-path selector that reduces friction for users who don't know their commission details. The data contract and calculation logic remain unchanged.

## Architecture

```text
StepCompPlan.tsx
├── Path selector (3 cards, always visible)
├── Path 1: Quick Setup (default) — base/OTE/quota + auto-derived preview
├── Path 2: I Know My Rates — base/OTE/quota + editable tiers/simple rate
└── Path 3: Custom (placeholder) — coming soon message
```

## Implementation Details

### File: `src/components/onboarding/StepCompPlan.tsx` (full rewrite)

**State:**
- `selectedPath: "quick" | "rates" | "custom"` — defaults to `"quick"`
- `validationErrors: Record<string, string>` — inline errors on blur
- Existing `plan` and `onChange` props unchanged

**Path selector cards:**
- Three horizontally laid out cards (responsive: stack on mobile)
- Quick Setup: teal border when selected, "RECOMMENDED" teal pill badge
- I Know My Rates: teal border when selected, no badge
- Custom: "PRO" gray pill badge, clicking shows placeholder content
- Selected card gets `border-primary` + `bg-primary/5`, others get `border-border/50`

**Path 1 — Quick Setup:**
- Shows base salary, OTE, quota fields + commission model toggle (simple/tiered, default tiered)
- All rates auto-derived via `deriveCommissionRates()` (existing behavior preserved)
- Below fields: a live preview card showing variable at target, base rate, and tier breakdown
- Preview card styled with `bg-secondary/30 rounded-lg p-4 font-mono text-sm`
- Info note: "These are estimated from your OTE and quota. You can refine them in the next option."

**Path 2 — I Know My Rates:**
- Same base/OTE/quota fields
- Commission model toggle
- If simple: editable commission rate % input
- If tiered: existing `TierEditor` component with tiers pre-filled from `deriveCommissionRates()`
- Same live preview card but reflecting user-entered rates
- Key difference from Path 1: `update()` function does NOT auto-derive rates when model/rates are manually edited

**Path 3 — Custom (placeholder):**
- Bullet list of coming-soon features
- "Join the waitlist" button → toast "You're on the list!"
- "Use Quick Setup instead →" link → sets path to "quick"

**Validation (on blur):**
- Base Salary > 0
- OTE > Base Salary
- Annual Quota > 0
- If simple: rate > 0 and < 100 (as percentage display)
- If tiered: at least 1 tier, all rates > 0 and < 100
- Errors stored in state, displayed as red text below each field
- Parent `onChange` still called on every change (validation is advisory for the "Next" button context)

**Data output:**
- Path 1: on any base/OTE/quota change, auto-derive and set `simpleRate` and `tiers` via `deriveCommissionRates()`
- Path 2: user-entered rates converted from percentage to decimal (`/ 100`) — this is already handled by existing `TierEditor` and input logic
- Final `CommissionPlan` object shape is identical regardless of path

### File: `src/pages/Onboarding.tsx` — No changes needed

The parent already receives the `CommissionPlan` via `onChange` and the contract is unchanged.

## No changes to:
- `commission.ts`, `income-plan.ts`, `calculations.ts`
- `TierEditor.tsx` (reused as-is in Path 2)
- Dashboard, other onboarding steps, data model

