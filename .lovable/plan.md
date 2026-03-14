

# Logo, Favicon, PWA & SEO/AEO Optimization

## 1. Generate SVG Logo

Create an inline SVG logo for EarnPlan — a modern mark combining an upward trend arrow with an "E" letterform, using the app's teal accent color. This SVG will be used as:
- Favicon (multiple sizes)
- PWA icon
- In-app navbar logo

**File**: `public/logo.svg` — new SVG logo file
**File**: `public/favicon.svg` — same SVG as favicon (modern browsers support SVG favicons)
**File**: `public/apple-touch-icon.png` — will reference the SVG

## 2. PWA Manifest

**File**: `public/manifest.json` — new
- `name`: "EarnPlan — Sales Income Planner"
- `short_name`: "EarnPlan"
- `description`, `start_url: "/"`, `display: "standalone"`
- `theme_color` and `background_color` matching the app's dark theme
- Icons array referencing the SVG and fallback sizes

## 3. Update `index.html`

- Replace favicon link with SVG favicon + apple-touch-icon
- Add `<link rel="manifest" href="/manifest.json">`
- Add `<meta name="theme-color">`
- Add comprehensive SEO meta tags:
  - Canonical URL
  - `og:url`, `og:site_name`
  - Additional keywords meta
- Add AEO structured data (`<script type="application/ld+json">`) with:
  - `WebApplication` schema (name, description, applicationCategory, operatingSystem, offers)
  - `FAQPage` schema with 3-4 common questions about the product
  - `Organization` schema

## 4. Update `public/robots.txt`

- Add `Sitemap: https://earnplan.lovable.app/sitemap.xml` reference

## 5. Update Navbar

**File**: `src/components/layout/NavBar.tsx`
- Replace text-only logo with the SVG logo mark + "EarnPlan" text

## Files Summary

| File | Action |
|------|--------|
| `public/logo.svg` | Create — SVG logo |
| `public/manifest.json` | Create — PWA manifest |
| `index.html` | Update — favicon, manifest, SEO meta, structured data |
| `public/robots.txt` | Update — add sitemap reference |
| `src/components/layout/NavBar.tsx` | Update — add logo SVG |

