

# Landing Page: Add Humans + Compress Features

## Change 1: AI-Generated Images

Generate 3 images using Lovable's built-in image generation (edge function calling the AI gateway), then store them in the project's public storage or embed as base64/uploaded assets.

**Approach**: Use the `google/gemini-3-pro-image-preview` model via an edge function to generate each image, upload results to storage, and reference them by URL in the landing page.

- **Image 1 (Hero)**: Sales professional at desk — placed right side of hero behind the mockup card on desktop, full-width between CTAs and social proof on mobile
- **Image 2 (Testimonial avatar)**: Hispanic woman headshot — 56px circular avatar in testimonial section
- **Image 3 (Simulator feature)**: South Asian sales pro at standing desk — 96px circular in top-right of Income Upside Simulator card

**Styling**: rounded-2xl for hero image, rounded-full for avatars, 8% teal overlay via a pseudo-element or inline gradient overlay.

## Change 2: Testimonial Section

Insert a new section between the Income Upside Simulator (end of Solution section ~line 328) and the Built For tabs (line 332).

**Content**:
- Full-width light gray (#F5F7FA) band
- White card with 24px padding, subtle border, rounded corners
- Teal 64px decorative open quote mark
- 5 teal stars above quote
- Quote text in italic 20px #374151
- Avatar (Image 2) + "Marcus J." + "Senior Account Executive · SaaS"

## Change 3: Compress Feature Sections

Trim the three feature text blocks in the Solution section:

**Feature 1 (Income-First Planning, lines 252-257)**: Remove "deals, meetings, pipeline, win rate — all the way down to what today looks like." Keep first sentence + "No quota math. Just income math."

**Feature 2 (Reality Score, lines 294-298)**: Remove second paragraph about "See if your quota is realistic..." Keep first sentence + "Share your score with peers."

**Feature 3 (Income Upside Simulator, lines 304-309)**: Remove opening questions paragraph. Keep "See what small changes are actually worth in dollars." + "Use it in your 1:1s..." Also add Image 3 as a 96px circular photo in the top-right of the mockup card.

## Implementation Steps

1. **Create an edge function** `generate-images` that calls the AI gateway to generate 3 images, uploads them to a `landing-images` storage bucket, and returns public URLs
2. **Create the storage bucket** via migration (or use existing public bucket)
3. **Actually**: Since edge function image generation adds complexity and the images are static marketing assets, a simpler approach is to generate them at build time and store in `public/`. I'll create a one-time edge function to generate + store the images, then hardcode the URLs in Landing.tsx.

**Revised approach**: Generate images via the edge function, store in Lovable Cloud storage bucket `public-assets`, reference URLs in the landing page. The edge function can be called once to populate the images.

## Files to Modify

| File | Action |
|------|--------|
| `src/pages/Landing.tsx` | Modify — add images, testimonial section, compress features |
| `supabase/functions/generate-landing-images/index.ts` | Create — one-time image generation function |
| DB migration | Create `public-assets` storage bucket |

## Technical Details

- Hero image: positioned with `absolute`/`relative` behind the mockup card, with `z-index` layering
- Teal overlay: `mix-blend-mode` or a semi-transparent teal gradient overlay div
- Testimonial: standalone `<Section>` component between solution and built-for
- Mobile responsiveness: hero image switches from beside-card to between-CTAs-and-social-proof using responsive classes (`hidden lg:block` / `lg:hidden`)
- Image generation uses `google/gemini-3-pro-image-preview` model for highest quality

