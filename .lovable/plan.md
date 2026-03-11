

# Make Quick Scenarios Clickable

When a user clicks a quick scenario row, update the stepper controls to reflect that scenario's values:

- **+1 meeting/week**: set `meetings` to `currentWeeklyMeetings + 1`, reset win rate and ACV to defaults
- **+5% win rate**: set `winRatePct` to `Math.round(assumptions.winRate * 100) + 5`, reset meetings and ACV to defaults
- **+$5K ACV**: set `acv` to `assumptions.acv + 5000`, reset meetings and win rate to defaults

Each preset gets a `scenarioValues` object and an `onClick` handler. The rows get hover/cursor styling to indicate clickability. The live output section above automatically updates since it's already reactive to the stepper state.

**File**: `src/components/dashboard/ScenarioQuickView.tsx`
- Add `scenarioValues` (meetings, winRatePct, acv) to each preset in the `presets` array
- Add `onClick` to each row that calls `setMeetings`, `setWinRatePct`, `setAcv` with the preset values
- Add `cursor-pointer hover:bg-secondary/30 rounded transition-colors` to row styling

