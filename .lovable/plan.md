

## Pending Items (Non-Integration) — Polish & UX Pass

After reviewing all pages and components, here's what remains to complete the MVP:

### 1. Landing Page Enhancement
The current landing page is functional but minimal. Add:
- **Feature highlights section** below the hero: 3 cards (Income-First Planning, Scenario Simulator, Team Coaching) with icons and short descriptions
- **Social proof / testimonial placeholder**: A simple quote block with placeholder text
- **Footer** with basic links and branding

### 2. Loading Skeletons & Empty States
Replace plain "Loading..." text with proper skeleton UI:
- **Dashboard**: Skeleton cards for execution plan, pace tracker, and header stats
- **Manager Dashboard**: Skeleton for team table
- **Settings**: Already decent, just needs skeleton for data loading
- **Shared Plan**: Skeleton card while fetching

### 3. Mobile Responsiveness Fixes
- **NavBar**: Ensure avatar dropdown works well on small screens; collapse tools dropdown properly
- **Dashboard header**: The share/export row can overflow — ensure proper wrapping
- **Manager table**: Already has `overflow-x-auto`, verify column widths
- **Onboarding**: Already responsive, no changes needed

### 4. Error Boundaries & Toast Feedback
- Add a simple **ErrorBoundary** component wrapping the app for crash recovery
- Add error toasts for failed data loads (currently silent failures in `loadProfileFromSupabase`, `loadWeeklyFromSupabase`)
- Add toast feedback when Google sign-in fails on landing page

### 5. Guest Mode Polish  
Currently unauthenticated users can access `/dashboard` and `/get-started` but the nav shows "Sign In" — this is fine. Add a subtle **banner on Dashboard** for guest users: "Sign in to save your plan and track progress across sessions."

---

### Files

**New:**
- `src/components/ErrorBoundary.tsx` — React error boundary with fallback UI
- `src/components/ui/skeleton-cards.tsx` — Reusable skeleton compositions for dashboard cards

**Modified:**
- `src/pages/Landing.tsx` — Add features section, testimonial, footer
- `src/pages/Dashboard.tsx` — Add skeleton loading state, guest banner
- `src/pages/ManagerDashboard.tsx` — Add skeleton loading state
- `src/pages/SharedPlan.tsx` — Add skeleton loading state
- `src/App.tsx` — Wrap routes in ErrorBoundary
- `src/index.css` — Minor utility if needed for skeleton sizing

