

# GTM Features Build Plan (8 Features)

This is a large multi-feature build. Each feature will be completed fully before starting the next, in the order specified.

---

## Feature 1: Comp Plan Reality Score

**New files:**
- `src/lib/reality-score.ts` — Scoring algorithm with 3 sub-scores (Quota Difficulty 0-33, Activity Feasibility 0-33, Win Rate Realism 0-34), using existing `solveForAttainment()` and `reverseEngineerPlan()` from `income-plan.ts`, and benchmark win rates from presets
- `src/components/onboarding/RealityScoreCard.tsx` — Animated card with score/100, label, 3 progress bars, dynamic "What this means" paragraph, and "Share My Score" button
- `src/pages/ScorePage.tsx` — Public page at `/score/:id` showing score, sub-scores, summary bullets, CTA to `/calculator`

**DB migration:** Create `shared_scores` table (id uuid PK, score int, label text, sub_scores jsonb, summary_bullets jsonb, created_at timestamptz) with open RLS SELECT policy, INSERT for anyone

**Modifications:**
- `src/components/onboarding/StepPreview.tsx` — Add RealityScoreCard below execution plan, before save button
- `src/App.tsx` — Add `/score/:id` route
- `src/pages/Dashboard.tsx` — Add "View my Reality Score" link

---

## Feature 2: Public Calculator Page

**New files:**
- `src/pages/Calculator.tsx` — Standalone page at `/calculator` (replaces current Index route). Input form with comp fields + sales profile fields, "Calculate My Plan" button, output section showing income at 80/100/125/150% quota, execution plan metrics, Reality Score card, and signup CTA

**Modifications:**
- `src/App.tsx` — Point `/calculator` to new Calculator page (keep Index accessible if needed)
- SEO meta tags via `index.html` or react-helmet

---

## Feature 3: Income Goal Plan Builder

**New files:**
- `src/pages/PlanBuilder.tsx` — Public page at `/plan-builder` with quick-select goal buttons ($150k-$300k + custom), comp plan inputs, sales profile inputs, output showing required attainment/revenue, execution breakdown, Reality Score, share + save CTAs
- `src/pages/SharedPlanPublic.tsx` — Public shareable result at `/plan/:id` (extend existing SharedPlan or add new route pattern)

**DB migration:** Create `shared_plans` table (id uuid PK, income_goal numeric, execution_plan jsonb, score int, summary_bullets jsonb, created_at timestamptz) with open RLS

**Modifications:**
- `src/App.tsx` — Add `/plan-builder` and `/plan/:id` routes (note: `/plan/:token` already exists for authenticated shared plans — will use a different route pattern like `/shared-plan/:id`)

---

## Feature 4: Recruiter Workflow

**New files:**
- `src/pages/OfferAnalysis.tsx` — Recruiter input page at `/offer-analysis` with offer details (role title, company, base/OTE/quota, commission model) + role profile fields
- `src/pages/SharedOffer.tsx` — Candidate view at `/offer/:id` showing offer analysis, income at attainment levels, execution requirements, Reality Score, save/share CTAs

**DB migration:** Create `offer_analyses` table (id uuid PK, role_title text nullable, company_name text nullable, score int, sub_scores jsonb, summary_bullets jsonb, income_scenarios jsonb, execution_plan jsonb, created_at timestamptz) with open RLS

**Modifications:**
- `src/App.tsx` — Add `/offer-analysis` and `/offer/:id` routes

---

## Feature 5: Free / Pro / Team Tier Gating

**New files:**
- `src/lib/tier.ts` — Tier utilities (`isProUser()`, `isTeamUser()`, `getUserTier()`)
- `src/components/ui/UpgradeCTA.tsx` — Reusable upgrade prompt component
- `supabase/functions/stripe-webhook/index.ts` — Handles `checkout.session.completed`, `customer.subscription.deleted`, `invoice.payment_failed`

**DB migration:** Add columns to profiles table: `tier TEXT DEFAULT 'free'`, `stripe_customer_id TEXT`, `stripe_subscription_id TEXT`, `tier_expires_at TIMESTAMPTZ`

**Modifications:**
- `src/pages/Dashboard.tsx` — Add tier-gated teasers (blurred Scenario Simulator for free, blurred Pace Dashboard)
- `src/contexts/AuthContext.tsx` — Expose tier in context
- Stripe connector integration

---

## Feature 6: Weekly Habit Email

**New files:**
- `supabase/functions/send-weekly-digest/index.ts` — Edge function for weekly email via Resend
- `src/components/settings/EmailPreferences.tsx` — Toggle for weekly digest + timezone

**DB migration:** Add columns to profiles: `weekly_digest_enabled BOOLEAN DEFAULT true`, `digest_timezone TEXT DEFAULT 'America/New_York'`

**Modifications:**
- `src/pages/Settings.tsx` — Add EmailPreferences component
- Requires RESEND_API_KEY secret

---

## Feature 7: Offer Evaluator Reframe (Onboarding)

**Modifications:**
- `src/components/onboarding/StepCompPlan.tsx` — Add context selector at top: "Planning my income at my current job" vs "Evaluating a job offer"
- `src/components/onboarding/StepPreview.tsx` — Show "Offer Reality Check" variant with income at 80/100/125/150% when in offer evaluation mode
- `src/pages/Onboarding.tsx` — Pass mode prop through steps

---

## Feature 8: Two-Audience Landing Page

**Modifications:**
- `src/pages/Landing.tsx` — Complete redesign with hero, "For Sales Reps" section with animated execution plan card, "What You Get (Free)" section, "For Recruiters" section with CTA to `/offer-analysis`, "For Sales Managers" team section, footer CTA
- `src/components/layout/NavBar.tsx` — Update logged-out nav: Free Calculator, For Recruiters, Pricing, Sign In, Get Started

---

## Implementation Order & Dependencies

```text
Feature 1 (Reality Score)     ← foundation for Features 2, 3, 4
Feature 2 (Public Calculator) ← uses Reality Score
Feature 3 (Plan Builder)      ← uses Reality Score
Feature 4 (Recruiter)         ← uses Reality Score
Feature 7 (Offer Reframe)     ← lightweight onboarding mod
Feature 8 (Landing Page)      ← links to Features 2, 3, 4
Feature 5 (Tier Gating)       ← Stripe integration, gates Features on dashboard
Feature 6 (Weekly Email)      ← requires tiers + Resend
```

Each feature is self-contained and will be committed before starting the next. Existing calculation logic, dark theme, auth flow, and AI Assumption Coach remain untouched.

