
## Commission Calculator -- New Page

Add a dedicated **Commission** page (`/commission`) that lets Rev Ops users model compensation plans and project earnings at different attainment levels. It reuses the existing calculator inputs/scenarios and adds commission-specific configuration.

---

### What the User Sees

**Commission Page Layout:**
- **Left panel: Comp Plan Builder** -- configure the commission structure
- **Right panel: Earnings Projections** -- see projected earnings at multiple attainment levels with charts

**Comp Plan Builder inputs:**
- Base Salary (annual, USD)
- OTE (On-Target Earnings) -- auto-calculates variable component = OTE - Base
- Commission Model toggle: **Simple %** or **Tiered Accelerators**
- **Simple % mode:** Single commission rate (e.g., 10% of closed revenue)
- **Tiered mode:** Editable tier table:
  | Attainment Range | Commission Rate |
  |-----------------|-----------------|
  | 0% - 100%       | 8%              |
  | 100% - 125%     | 12%             |
  | 125%+           | 16%             |
  - "Add Tier" button to add more rows
- Quota and ACV pulled from the calculator (or overridable here)
- Attainment slider from 50% to 200% to scrub projections in real-time

**Earnings Projection panel:**
- **Summary cards:** Total Comp (base + variable), Variable Earnings, Effective Rate, W2 Earnings
- **Attainment comparison table:** Show projected earnings side-by-side at 75%, 100%, 125%, 150%, 175% attainment
- **Earnings curve chart:** A line/area chart (using Recharts, already installed) showing total comp vs. attainment %, with the accelerator "kink points" visible for tiered plans
- **Model comparison mode:** Toggle to overlay Simple vs. Tiered on the same chart to compare plans
- Formulas shown as helper text (same pattern as calculator outputs)

**Nav update:** Add "Commission" as 4th nav item with a DollarSign icon.

---

### Technical Details

**New types** (`src/types/calculator.ts`):

```
interface CommissionTier {
  minAttainment: number;  // e.g., 0
  maxAttainment: number;  // e.g., 1.0 (or Infinity for uncapped)
  rate: number;           // e.g., 0.08
}

interface CommissionPlan {
  baseSalary: number;
  ote: number;
  model: "simple" | "tiered";
  simpleRate: number;
  tiers: CommissionTier[];
  annualQuota: number;
  acv: number;
}

interface CommissionProjection {
  attainment: number;
  revenue: number;
  variableComp: number;
  totalComp: number;
  effectiveRate: number;
}
```

**New files to create:**
- `src/lib/commission.ts` -- Pure calculation functions:
  - `calculateCommission(plan, attainment)` returns `CommissionProjection`
  - `projectEarningsCurve(plan, steps)` returns array of projections from 0-200%
  - `comparePlans(planA, planB, steps)` returns side-by-side projections
- `src/components/commission/CompPlanBuilder.tsx` -- Left panel: inputs for base, OTE, model selection, tier editor
- `src/components/commission/EarningsProjection.tsx` -- Right panel: summary cards, comparison table, Recharts earnings curve
- `src/components/commission/TierEditor.tsx` -- Editable table for tier ranges and rates
- `src/components/commission/EarningsCurveChart.tsx` -- Recharts AreaChart showing comp vs. attainment
- `src/pages/Commission.tsx` -- Page wrapper using AppLayout, same grid pattern as Index

**Files to modify:**
- `src/types/calculator.ts` -- Add commission types
- `src/components/layout/NavBar.tsx` -- Add Commission nav link
- `src/App.tsx` -- Add `/commission` route

**Commission math (simple mode):**
```
variableComp = annualQuota * attainment * simpleRate
totalComp = baseSalary + variableComp
```

**Commission math (tiered mode):**
```
For each tier:
  revenueInTier = quota * (min(attainment, tier.max) - tier.min)
  tierComp = revenueInTier * tier.rate
variableComp = sum of all tierComps
totalComp = baseSalary + variableComp
```

**Data persistence:** Commission plans saved to localStorage alongside scenarios (same pattern as existing scenario storage). A plan can optionally be linked to a scenario by ID.

**Chart:** Uses Recharts `AreaChart` with attainment % on x-axis and total comp on y-axis. In comparison mode, two `Area` layers are rendered (one per model) with different colors.

---

### Default Values
- Base Salary: $75,000
- OTE: $150,000
- Simple Rate: 10%
- Default Tiers: 0-100% at 8%, 100-125% at 12%, 125%+ at 16%
- Quota: pulled from calculator default ($1M for Mid-Market)
