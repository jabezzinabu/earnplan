

# What If Section UX Improvements

Two targeted changes to `src/components/dashboard/ScenarioQuickView.tsx` only.

## Change 1: Default meetings stepper to +1

- Line 76: `useState(currentWeeklyMeetings)` → `useState(currentWeeklyMeetings + 1)`
- Line 82: `setMeetings(Math.ceil(...))` → `setMeetings(Math.ceil(...) + 1)`
- Update `isModified` check accordingly (compare against `currentWeeklyMeetings + 1`)

## Change 2: Styled quick scenario rows with click affordance

- Import `ArrowUpRight` from lucide-react
- Add `appliedIndex` state + timeout for brief teal highlight on click
- Replace label "Quick scenarios" → "QUICK WINS — tap to apply"
- Style each row as a mini-card: `bg-white/5 border border-white/10 rounded-lg px-4 py-3 cursor-pointer` with hover/active states
- Layout: label left, delta + total + teal `ArrowUpRight` icon right
- On click: set `appliedIndex` for 300ms highlight, then call `s.apply()`
- Add `space-y-2` between rows for card spacing

No calculation logic changes. No other files modified.

