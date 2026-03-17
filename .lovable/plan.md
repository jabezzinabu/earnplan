

# Landing Page Redesign + Stripe UI Placeholder

This is a large, two-part feature. I'll break it into manageable implementation chunks.

## Part 1: Database + Shared Components

**Database**: Create a `waitlist` table with columns `id`, `email`, `plan_interest`, `created_at` and an open INSERT RLS policy (anyone can join) plus admin-only SELECT.

**New shared components**:
- `src/components/ui/WaitlistModal.tsx` — Modal with email input, Pro/Team radio, saves to `waitlist` table, shows confirmation
- `src/components/ui/PricingCard.tsx` — Reusable tier card (name, price, features list, CTA button, optional "Most Popular" badge)

## Part 2: Pricing Page

**`src/pages/Pricing.tsx`** — Three-tier pricing page (Free / Pro / Team) using `PricingCard`. Free CTA links to `/get-started`. Pro and Team CTAs open the `WaitlistModal`. Add route in `App.tsx`.

## Part 3: Update UpgradeCTA + Dashboard Teasers

**`src/components/ui/UpgradeCTA.tsx`** — Rework to open the WaitlistModal instead of navigating to `/pricing`. Add customizable copy per the spec (e.g., "See how small changes could add $20k–$40k..." for simulator, locked projected income for pace).

**`src/pages/Dashboard.tsx`** — Add a free-tier teaser for the Pace Tracker section (projected income locked behind upgrade CTA).

**`src/components/settings/EmailPreferences.tsx`** — For free-tier users, show the toggle disabled with "Available in Pro · Join waitlist" text and a waitlist modal trigger.

## Part 4: Landing Page Redesign

**`src/pages/Landing.tsx`** — Complete rewrite. Light theme marketing page with inline styles/classes overriding the app's dark CSS variables. Structure:

1. **Nav** — Sticky, transparent → white+shadow on scroll. Links: Free Calculator, For Recruiters, Pricing, Sign In, Get Started CTA
2. **Hero** — "Stop working toward quota..." headline, subheadline, dual CTAs, animated mockup card with count-up numbers
3. **Social Proof Bar** — Muted gray company name wordmarks
4. **The Problem** — 3 problem cards with staggered fade-in
5. **The Solution** — 3 alternating text+mockup features (Income Planning, Reality Score, Upside Simulator)
6. **Built For** — 3 tabs (Sales Reps / Managers / Recruiters) with tab content
7. **Free Tools** — Dark navy section, 3 tool cards linking to /calculator, /plan-builder, /offer-analysis
8. **How It Works** — 4 connected steps with sequential reveal
9. **Pricing Preview** — Embeds the same PricingCard components from the Pricing page
10. **Final CTA** — Teal background, "Ready to know..." headline
11. **Footer** — Product/Resources/Company columns, social icons, legal links

**Animation approach**: Custom React hook `useScrollReveal` using IntersectionObserver to add `.visible` class. Count-up utility function for number animations. All animations via CSS transitions (no additional library needed beyond existing framer-motion).

**Typography**: Import Sora (headlines) and DM Sans (body) from Google Fonts in `index.html`. Landing page uses these via inline style overrides. Monospace numbers already use JetBrains Mono from existing config.

**Color handling**: The landing page wraps all content in a container that overrides CSS custom properties locally (`--background`, `--foreground`, etc.) to the light color scheme, keeping the app's dark theme untouched.

## Files Summary

| File | Action |
|------|--------|
| `src/pages/Landing.tsx` | Replace (full rewrite) |
| `src/pages/Pricing.tsx` | Create |
| `src/components/ui/WaitlistModal.tsx` | Create |
| `src/components/ui/PricingCard.tsx` | Create |
| `src/components/ui/UpgradeCTA.tsx` | Modify (use WaitlistModal) |
| `src/components/settings/EmailPreferences.tsx` | Modify (free-tier disabled state) |
| `src/pages/Dashboard.tsx` | Modify (pace tracker teaser) |
| `src/App.tsx` | Modify (add /pricing route) |
| `index.html` | Modify (add Google Font imports) |
| DB migration | Create `waitlist` table |

## What stays untouched
- All authenticated app pages (dashboard logic, onboarding, calculators)
- Dark theme CSS variables (landing overrides locally)
- Auth flow, calculation logic, existing Supabase schema

