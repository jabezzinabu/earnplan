

## Quota Attainment Selector + B2B SaaS UI Upgrade

### 1. Quota Attainment Feature

Add a "Quota Attainment Goal" input that multiplies all outputs by the selected percentage. This lets reps plan for overachievement (e.g., "What does my daily activity look like if I want to hit 125%?").

**How it works:**
- Dropdown with options: 100%, 125%, 150%, Custom
- When "Custom" is selected, a number input appears for any percentage
- A new field `quotaAttainment` (stored as decimal, e.g. 1.25) is added to `CalculatorInputs`
- The `calculate()` function multiplies `annualQuota` by `quotaAttainment` before running all downstream math
- The Executive Summary shows the attainment target as a badge (e.g., "Planning for 125%")

### 2. B2B SaaS UI Improvements

Transform the current tool into something that looks like a polished internal platform:

**A. Navigation and Layout**
- Add a proper top navigation bar with logo area, nav links (Calculator, Scenarios, Presets), and a user avatar placeholder
- Add a sidebar option for future expansion (settings, team, etc.)

**B. Scenario Management Upgrade**
- Move scenarios from dialogs into a dedicated `/scenarios` page with a proper table view (name, quota, ACV, key metrics, created date, actions)
- Add ability to duplicate a scenario
- Keep quick-save from the calculator page

**C. Presets Admin Page**
- Add a `/presets` route with an editable table of all booking rate presets
- Columns: Segment, Industry, Sales Motion, Calls %, Emails %, LinkedIn %, Drop-ins %, Notes
- Inline editing with save

**D. Visual Polish**
- Add subtle data visualization: a small donut chart in the Executive Summary showing channel mix breakdown
- Progress-bar style indicators on key metrics (e.g., how many opps needed vs. created)
- Better card hierarchy with section headers and dividers
- Tooltip help icons next to key terms (ACV, Pipeline Coverage, etc.) for less experienced users
- Add a "What-if" badge/indicator when attainment is above 100%

**E. Export and Sharing**
- "Export as PDF" button (using browser print CSS)
- "Share Link" that encodes inputs as URL parameters so a manager can send a pre-filled calculator link

### Technical Changes

**Files to create:**
- `src/pages/Scenarios.tsx` - Full scenarios list page
- `src/pages/Presets.tsx` - Presets admin table page
- `src/components/calculator/AttainmentSelector.tsx` - The new attainment dropdown + custom input
- `src/components/layout/AppLayout.tsx` - Shared layout with nav bar
- `src/components/layout/NavBar.tsx` - Top navigation component

**Files to modify:**
- `src/types/calculator.ts` - Add `quotaAttainment: number` to `CalculatorInputs`
- `src/lib/calculations.ts` - Multiply `annualQuota` by `quotaAttainment` at the start of `calculate()`
- `src/pages/Index.tsx` - Add `quotaAttainment` to default inputs (default 1.0), integrate `AttainmentSelector`, wrap in `AppLayout`
- `src/components/calculator/InputPanel.tsx` - Add the attainment selector in the Revenue section
- `src/components/calculator/ExecutiveSummary.tsx` - Show attainment badge when above 100%
- `src/App.tsx` - Add routes for `/scenarios` and `/presets`
- `src/index.css` - Minor polish (better card shadows, hover states, nav styles)

**Default inputs change:**
```
quotaAttainment: 1.0  // 100% by default
```

**Calculation change (line 19 of calculations.ts):**
```
const effectiveQuota = annualQuota * (inputs.quotaAttainment || 1);
// Then use effectiveQuota instead of annualQuota everywhere
```

