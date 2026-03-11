

## Fix: Auto-Derive Commission Rates from OTE/Base/Quota

### Root Cause
The `DEFAULT_PLAN` in `commission.ts` has hardcoded rates (`simpleRate: 0.10`, tier rates: `0.08/0.12/0.16`). When a user enters OTE=$160k, Base=$80k, Quota=$400k, the variable at target should be $80k, meaning `simpleRate` should be `$80k / $400k = 0.20`. Instead it stays at `0.10`, so `solveForAttainment` computes 244% instead of 150%.

### User's Expected Math
- Base $80k, OTE $160k → variable at target = $80k
- Quota $400k, income goal $200k → need $120k variable
- Simple rate = 80k/400k = 0.20 → attainment needed = 120k / (400k × 0.20) = **150%**
- Revenue = 400k × 1.5 = **$600k** ✓

### Changes

**1. Auto-derive rates in `StepCompPlan.tsx`**
When baseSalary, OTE, or annualQuota change, auto-calculate:
- `simpleRate = (ote - baseSalary) / annualQuota`
- Tier rates: base rate = variable/quota, then 1.5× and 2× for accelerator tiers

Add an `useEffect`-style handler (or compute in the `update` function) that recalculates rates whenever these three fields change.

**2. Update `DEFAULT_PLAN` in `commission.ts`**
Set `simpleRate` to derive from defaults: `(150000 - 75000) / 1000000 = 0.075`. Actually, keep defaults but they won't matter since onboarding will auto-derive.

**3. Update `Onboarding.tsx` initial state**
Set initial `compPlan` with rates derived from defaults: `simpleRate = (ote - baseSalary) / annualQuota`. Set initial tiers with rates scaled to match.

**4. Fix `StepCompPlan.tsx` — auto-recalculate rates on base/OTE/quota change**
Add a helper `deriveRates(baseSalary, ote, annualQuota)` that returns `{ simpleRate, tiers }` and call it whenever those three fields change. User can still manually override rates if they want.

### Files Modified
- `src/components/onboarding/StepCompPlan.tsx` — auto-derive simpleRate and tier rates when base/OTE/quota change
- `src/lib/commission.ts` — add `deriveDefaultRates(baseSalary, ote, annualQuota)` helper
- `src/pages/Onboarding.tsx` — use derived rates for initial compPlan state

