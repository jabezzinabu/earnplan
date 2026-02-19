
## Segment-Aware Defaults + Streamlined Pipeline Section

### What Changes

**1. Auto-populate realistic defaults when segment changes**

When a user selects SMB, Mid-Market, or Enterprise, the following inputs will auto-update to segment-appropriate values (user can still override):

| Input | SMB | Mid-Market | Enterprise |
|-------|-----|------------|------------|
| Annual Quota | $500K | $1M | $2.5M |
| ACV | $15K | $50K | $150K |
| Opp-to-Close Rate | 30% | 25% | 15% |
| Meeting-to-Opp Rate | 60% | 50% | 35% |
| Sales Cycle | 30 days | 60 days | 180 days (6 months) |
| Pipeline Coverage | 3x | 3x | 4x |
| Channel Mix (Calls/Email/LinkedIn/Drop-ins) | 45/25/15/15 | 40/30/20/10 | 20/30/40/10 |

This makes the tool immediately useful out of the box for each segment instead of always starting with the same numbers.

**2. Sales cycle input adapts to segment**

- For Enterprise, the label changes to "Sales Cycle (months)" and accepts months (e.g., 6). Internally it converts to days (x30) for calculations.
- For SMB and Mid-Market, it stays as "Sales Cycle (days)".

**3. Remove Days/Week and Weeks/Year from the Pipeline & Cycle section**

These two inputs will be moved to a collapsed "Advanced" section at the bottom of the input panel. Most users don't need to change them, and they add clutter. Defaults remain 5 days/week and 48 weeks/year.

**4. Additional recommendations being added**

- **Segment change confirmation**: When switching segments, briefly flash a toast saying "Defaults updated for [Segment]" so the user knows values changed.
- **Ramp indicator**: Add a small note in the Executive Summary when Enterprise is selected: "Note: With a 6-month sales cycle, expect 6+ months to first close from a cold start."

### Technical Details

**Files modified:**

- `src/pages/Index.tsx` -- Add a `useEffect` that watches `inputs.segment` and updates defaults (quota, ACV, rates, cycle, mix) accordingly. Add segment-specific default maps.
- `src/components/calculator/InputPanel.tsx` -- Change sales cycle label dynamically based on segment. Move Days/Week and Weeks/Year into a collapsible "Advanced Settings" section. Convert months-to-days for Enterprise.
- `src/components/calculator/ExecutiveSummary.tsx` -- Add ramp time note for long sales cycles.
- `src/lib/presets.ts` -- Export a `SEGMENT_DEFAULTS` map with the default input values per segment.

**No changes to:**
- `src/types/calculator.ts` -- `salesCycleDays` stays as days internally; the UI handles the conversion.
- `src/lib/calculations.ts` -- No changes needed; it already works with days.
