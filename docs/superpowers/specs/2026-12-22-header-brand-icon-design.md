# Header Brand Icon Design

## Intent
Replace the `Navis` text in the header with the user's transparent pink-and-black bird icon, and use the same icon as the website favicon.

## Goals
- Preserve the existing header link to the top of the page and its accessible brand name.
- Use the exact transparent icon supplied by the user in both locations.
- Keep the icon legible at header and favicon sizes, with intrinsic dimensions and no background box.

## Non-goals
- Do not alter navigation, theme controls, page colors, or other branding.
- Do not redraw or recolor the supplied icon.

## Approaches
- Use the supplied transparent raster asset in the header and as favicon. This preserves its exact appearance and transparency, so this is the chosen approach.
- Recreate the icon as SVG. This would require tracing/reinterpreting the supplied art and risks changing its shape; unnecessary because the user has supplied the transparent version.
- Keep the header text and use the image only as favicon. This does not meet the request to replace the header wordmark.

## Implementation calls
- Store one optimized transparent asset under `public/` and reference it from the header and favicon declaration.
- Keep the header anchor's existing destination and accessible name `Navis, back to top`; provide image alt text appropriate to the brand mark.
- Give the header image explicit dimensions to avoid layout shift. Use a favicon link type matching the chosen file format.

## Constraints and verification
- The current header brand is rendered in `HeroNavbar` in `src/components/ui/elias-author-hero.tsx`.
- The existing favicon is an inline PNG data URI in `src/layouts/Layout.astro`.
- Verify the asset is transparent and loads in both places, check header layout at desktop and mobile widths, run `npx tsc --noEmit` and `npm run build`, and inspect the final diff.
- Preserve unrelated untracked `docs/` content; stage only the design note and task files if a commit is later requested.
