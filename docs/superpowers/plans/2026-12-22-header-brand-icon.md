# Header Brand Icon Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the header's `Navis` wordmark with the user's transparent pink bird icon and reuse that exact asset as the favicon.

**Architecture:** Keep one optimized transparent image in `public/`, reference it in the existing `HeroNavbar` brand anchor and `Layout.astro` favicon link. Preserve the anchor destination and accessible brand name.

**Tech Stack:** Astro, React, TypeScript, static public image asset.

**Spec:** `docs/superpowers/specs/2026-12-22-header-brand-icon-design.md`

## Global Constraints
- Use the supplied transparent pink-and-black icon without redrawing or recoloring it.
- Preserve the existing header link destination and accessible name `Navis, back to top`.
- Give the header image explicit dimensions and no background box.
- Do not modify navigation, theme controls, page colors, or unrelated branding.
- Preserve unrelated untracked files; no commit or push unless requested.

## Review Focus
- Source attachment availability: confirm the provided transparent icon file can be accessed and is the source used for the public asset.
- Transparency and contrast: confirm alpha transparency is preserved and black outline/pink fill remain visible on both theme surfaces.
- Small-size recognition: check favicon rendering at browser tab size and wordmark sizing on desktop and narrow mobile.
- Accessible brand semantics: confirm the link remains named and keyboard-focusable after its text child is replaced.
- Build output: confirm the favicon asset is emitted and referenced correctly, with no console/page errors in a production preview.

---

### Task 1: Replace header wordmark and favicon

**Files:**
- Create: `public/navis-bird-icon.png` (or an optimized equivalent retaining the exact source artwork and transparency)
- Modify: `src/components/ui/elias-author-hero.tsx`
- Modify: `src/layouts/Layout.astro`
- Test: production build plus browser verification of header and favicon

**Interfaces:**
- Consumes: user's transparent pink-and-black bird icon.
- Produces: one public image URL shared by the header image and favicon link; existing brand anchor remains `href={BRAND.href}` and keeps `aria-label={`${BRAND.name}, back to top`}`.

- [ ] **Step 1: Verify and stage the supplied transparent icon asset**

Confirm the currently supplied attachment is the transparent icon, then copy/optimize it to `public/navis-bird-icon.png` (retain alpha, use lossless optimization, do not redraw). Record its intrinsic dimensions.

- [ ] **Step 2: Update the header brand image**

In `HeroNavbar` in `src/components/ui/elias-author-hero.tsx`, replace the animated text child with an `<img>` using `/navis-bird-icon.png`, explicit intrinsic width and height, `alt=''` because the existing anchor already has the accessible brand name, and the existing reveal animation wrapper if it can be retained without changing the icon's aspect ratio. Keep the anchor's href and aria-label unchanged. Set a restrained responsive width so it fits the existing logo slot on desktop and mobile.

- [ ] **Step 3: Point the favicon to the same asset**

In `src/layouts/Layout.astro`, replace the current inline PNG data URI favicon with `<link rel="icon" type="image/png" href="/navis-bird-icon.png" />` (or the correct MIME type for the actual preserved file format).

- [ ] **Step 4: Verify source and accessibility behavior**

Run a production build, then use a browser at 1440px and 375px widths to verify the image loads, the header anchor retains the accessible name and keyboard focus, and no horizontal overflow or console errors appear. Verify the favicon link resolves to the same image and inspect its transparency and appearance at tab scale.

- [ ] **Step 5: Run typecheck and inspect the diff**

Run `npx tsc --noEmit` and `git diff --check`; inspect that only the specified asset, source files, and design/plan docs are changed. Do not commit or push without a separate request.
