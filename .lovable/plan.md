

# Fix: Onboarding Freeze After Reset

## Root Cause

The Onboarding container uses `fixed inset-0` positioning, which on mobile (especially iOS WebKit) can cause touch events to become completely unresponsive after programmatic navigation (e.g., `navigate("/get-started")` from the Dashboard reset flow). This is a known iOS bug with full-viewport `position: fixed` containers combined with `overflow-hidden`.

The `fixed inset-0` was added previously to prevent the virtual keyboard from resizing the layout (which `100dvh` caused). But it introduced this freeze.

## Fix

**`src/pages/Onboarding.tsx`** — Replace `h-screen fixed inset-0` with `h-[100svh]` (small viewport height). `svh` is the viewport height excluding the keyboard — it stays stable when the keyboard opens (unlike `dvh`) AND doesn't use `position: fixed` (which causes the freeze).

```
- <div className="h-screen bg-background flex flex-col overflow-hidden fixed inset-0">
+ <div className="min-h-screen h-[100svh] bg-background flex flex-col overflow-hidden">
```

This gives us:
- No `position: fixed` — eliminates the iOS touch freeze
- `100svh` — stable height that doesn't resize with keyboard (fixes the original keyboard-dismiss bug)
- `min-h-screen` — fallback for browsers that don't support `svh`

Single line change in one file.

