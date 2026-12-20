# EarnPlan

Build an app called “Quota Reverse Engineer” (Sales Activity Planner).

Goal:

User inputs a few top-line sales metrics (quota, ACV, conversion rates, sales cycle, pipeline coverage). The app instantly calculates the required monthly/weekly/daily targets for: closed-won deals, qualified opportunities created, discovery meetings held, and outbound activity (calls/emails/LinkedIn/drop-ins) using selectable conversion-rate presets by segment/industry plus manual overrides.

Core Inputs (user-editable):

1) Annual Quota (number, USD)

2) Average Deal Size / ACV (number, USD)

3) Opportunity → Closed Won conversion rate (percent) (e.g., 25%)

4) Discovery/Meeting → Qualified Opportunity conversion rate (percent) (e.g., 50%)

5) Target Pipeline Coverage multiple (dropdown: 2x, 3x, 4x, custom)

6) Average Sales Cycle Length (days) (e.g., 45, 60, 90)

7) Work cadence:

   - Working days per week (default 5)

   - Working weeks per year (default 48)

8) Outbound mix (percent allocation that sums to 100%):

   - Cold Calls %

   - Emails %

   - LinkedIn %

   - Drop-ins %

9) Outbound → Meeting booking rates (percent), either:

   - Use preset by Segment + Industry, OR

   - Manual override per channel

Preset Selectors:

- Segment (dropdown): SMB, Mid-Market, Enterprise

- Industry (dropdown): HR/HCM, AI/DevTools, MarTech, FinTech, Other

- Sales Motion (dropdown): Mostly outbound, mixed inbound/outbound, mostly inbound

- Then populate default outbound→meeting rates per channel based on selected preset, with ability to override.

Outputs (calculated, displayed clearly):

A) Revenue Targets:

- Monthly quota = Annual quota / 12

- Weekly quota = Annual quota / working weeks per year

B) Closed Won Targets:

- Deals/year = Annual quota / ACV

- Deals/month = Deals/year / 12

- Deals/week = Deals/year / working weeks per year

C) Qualified Opportunity Creation Needed:

- Required opp $/year = Annual quota / (opp→closed rate)

- Required opp count/year = Required opp $/year / ACV

- Same for month/week

D) Discovery/Meeting Targets:

- Meetings/year = Opps/year / (meeting→opp rate)

- Meetings/month/week/day (day uses working days/week)

E) Pipeline Coverage Targets (monthly):

- Monthly pipeline $ needed = (Monthly quota) * coverage_multiple

- Pipeline opp count needed = Monthly pipeline $ / ACV

- Also show “minimum active opps open at any time” = pipeline opp count needed

F) Sales cycle pacing:

- Show “Opps to create per month” and “Opps to create per week”

- Show note: longer sales cycle implies earlier pipeline build; include a simple indicator:

  - If sales cycle > 60 days, recommend increasing pipeline coverage by +1x (suggestion only, not forced)

G) Outbound Activity Targets (channel-based):

- Meetings needed per week = output from D

- Meetings per week by channel = meetings/week * channel_mix%

- For each channel:

   activity/week = (meetings/week_by_channel) / (booking_rate_for_channel)

   activity/day = activity/week / working_days_per_week

- Display totals and per-channel breakdown.

UI Requirements:

- One main “Calculator” page with:

  - Left panel: Inputs

  - Right panel: Results with expandable sections (Revenue, Deals, Opps, Meetings, Pipeline, Outbound)

- A “Presets” modal/page:

  - Admin-like table of preset rates by Segment + Industry + Sales Motion

  - Each preset defines booking rates for Calls/Emails/LinkedIn/Drop-ins

- A “Scenarios” feature:

  - User can save multiple scenarios (e.g., Paycor AE, Weaviate Enterprise AE)

  - Each scenario stores all inputs + selected preset

  - Scenario comparison view: show key outputs side-by-side (meetings/week, opps/month, activity/day)

Data Models (database tables):

1) scenarios

- id, user_id, name, created_at

- annual_quota, acv, opp_to_close_rate, meeting_to_opp_rate

- pipeline_coverage_multiple, sales_cycle_days

- working_days_per_week, working_weeks_per_year

- segment, industry, sales_motion

- channel_mix_calls, channel_mix_emails, channel_mix_linkedin, channel_mix_dropins

- override_booking_calls_rate, override_booking_emails_rate, override_booking_linkedin_rate, override_booking_dropins_rate

- use_overrides (boolean)

2) presets

- id, segment, industry, sales_motion

- booking_calls_rate, booking_emails_rate, booking_linkedin_rate, booking_dropins_rate

- notes, updated_at

Logic Rules:

- Validate that channel mix sums to 100%.

- Rates stored as decimals internally (e.g., 0.25) but displayed as %.

- If use_overrides = true, use override rates; else load from matching preset.

- If no preset match exists, fall back to general defaults and prompt user to adjust.

Default Preset Values (initial seed; editable later):

Provide a few baseline presets like:

- SMB + HR/HCM + mostly outbound:

  calls 3%, emails 1%, linkedin 1.5%, dropins 5%

- Mid-Market + HR/HCM + mixed:

  calls 2%, emails 0.8%, linkedin 1.2%, dropins 3%

- Enterprise + AI/DevTools + mostly outbound:

  calls 1%, emails 0.5%, linkedin 0.8%, dropins 0% (optional)

(These are defaults only; user can edit.)

UX Notes:

- Show a single “Executive Summary” card at top:

  - Deals/month, Opps/month, Meetings/week, Total outbound/day

- Include a “Copy Targets” button that copies a bullet list of weekly targets.

Build it as a responsive web app. Keep the math transparent: show formulas as small helper text under each output section.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://earnplan.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3273c8b3-e226-4d0a-8a96-cfee318b5287).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
