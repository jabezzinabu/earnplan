

## Fix: Dashboard Numbers Don't Match Onboarding

### Root Cause

`Infinity` in the last tier's `maxAttainment` is lost during JSON serialization. Both `JSON.stringify()` (localStorage) and Supabase JSON columns convert `Infinity` to `null`. When the dashboard loads the profile back, the tier has `maxAttainment: null`, which breaks `solveForAttainment` and `calculateCommission` — producing wrong attainment (200% instead of 131%) and wrong execution plan numbers.

The onboarding works correctly because it uses in-memory state where `Infinity` is preserved.

### Changes

**1. `src/lib/supabase-data.ts` — Restore Infinity on load (line ~100)**
When building the `compPlan` from Supabase data, sanitize each tier: if `maxAttainment` is `null` or `>= 999`, set it to `Infinity`.

**2. `src/lib/income-plan.ts` — Restore Infinity in `loadProfile()` (line ~148)**
After `JSON.parse`, iterate over `compPlan.tiers` and restore `Infinity` for any `null`/large `maxAttainment`.

**3. `src/lib/commission.ts` — Harden `calculateCommission` (line ~43)**
Replace `Math.min(attainment, tier.maxAttainment)` with a null-safe version: treat `null`/non-finite as `Infinity`.

**4. `src/lib/income-plan.ts` — Harden `solveForAttainment` (line ~30)**
Replace `tier.maxAttainment === Infinity ? 10 : tier.maxAttainment` with a null-safe check: `(tier.maxAttainment == null || !isFinite(tier.maxAttainment)) ? 10 : tier.maxAttainment`.

### Result
All four files get small, surgical fixes. The dashboard will produce identical numbers to the onboarding preview, and the "What If" scenarios will correctly compute deltas from the target earnings.

