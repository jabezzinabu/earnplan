

# Fix: Skip Onboarding for Returning Users

## Root Cause

Two bugs prevent returning users from reaching their dashboard:

1. **AuthContext race condition** — `setLoading(false)` on line 59 runs before the `setTimeout` callback fetches the role. Landing.tsx sees `loading=false` + `userRole=null` and redirects to `/select-role`.

2. **RoleSelect hardcodes `/get-started`** — Even when a returning rep already has a saved profile, selecting "Sales Rep" always sends them to onboarding.

## Changes

### `src/contexts/AuthContext.tsx`
- Move `setLoading(false)` inside the `setTimeout` callback, after profile and role are fetched
- This ensures `loading` stays true until role data is available, preventing premature redirects

### `src/pages/RoleSelect.tsx`
- After setting role to "rep", check if user has a saved profile in the database (call `loadProfileFromSupabase`)
- If profile exists → navigate to `/dashboard`
- If no profile → navigate to `/get-started`
- Manager path stays unchanged (`/manager`)

### `src/pages/Landing.tsx`
- No changes needed — it already routes reps to `/dashboard` once `userRole` is set correctly

