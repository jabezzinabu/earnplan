

## Phase 3 (MVP): CSV Export, Settings Page, and CRM Placeholder UI

Skipping secrets and actual CRM connections. Instead, we make CRM integrations **visible but gated behind a Settings toggle** that requires configuration to activate. We also add CSV export and polish.

---

### 1. New Settings Page (`/settings`)

A simple settings page accessible from the user avatar dropdown menu. Contains:

- **Integrations section**: Cards for Salesforce, HubSpot, and Calendar sync. Each shows a brief description, a "Configure" button that opens a dialog explaining the setup is coming soon (or requires API keys in a future release). A toggle per integration (disabled by default, with tooltip "Configure to enable").
- **Profile section**: Display name, email (read-only from auth), role display.
- **Data section**: "Export My Data" button (CSV export of execution plan + weekly performance).

Stored in localStorage as `earnplan-settings` with shape `{ integrations: { salesforce: boolean, hubspot: boolean, calendar: boolean } }`.

### 2. CSV Export (Dashboard + Settings)

Add a download button to the Dashboard header area and the Settings data section. Generates a CSV with:
- Execution plan summary (deals, opps, meetings, weekly targets)
- Weekly performance log (all logged weeks)

Pure client-side using `Blob` + `URL.createObjectURL`. New utility: `src/lib/csv-export.ts`.

### 3. CRM Sync Status on Dashboard

Add a small "Sync Status" indicator below the Share section on the Dashboard:
- If no integrations enabled: Shows "No integrations connected" with a link to Settings.
- If integrations toggled on (future): Shows last sync time and source icons.

This is purely UI — reads from `earnplan-settings` localStorage.

### 4. Nav Updates

- Add `Settings` (gear icon) to the user avatar dropdown menu in NavBar.
- Add "Export CSV" button to Dashboard header alongside Share.

---

### Files

**New:**
- `src/pages/Settings.tsx` — Settings page with integrations, profile, data export
- `src/lib/csv-export.ts` — `exportPlanCSV()` and `exportWeeklyCSV()` utilities

**Modified:**
- `src/App.tsx` — Add `/settings` route
- `src/components/layout/NavBar.tsx` — Add Settings link in avatar dropdown
- `src/pages/Dashboard.tsx` — Add CSV export button + sync status indicator

