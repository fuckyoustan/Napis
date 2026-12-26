# SoNara and project websites implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax for tracking.

**Goal:** Add SoNara and move project websites into Details.

**Architecture:** Use `Repo.homepage: string | null` in the current dialog. The project list and carousel already share data.

**Tech Stack:** Astro, React, TypeScript, Playwright.

**Spec:** [SoNara and project websites](../specs/2026-12-26-sonara-project-links-design.md)

## Global constraints

Keep the header, existing projects, GitHub links and footer credits. Use the two exact website URLs in the spec. No new dependencies or assets.

## Review focus

Check the Kotlin filter, carousel wrap, missing homepages, keyboard focus and narrow screens in both modes.

### Task 1: Project discovery and links

- [x] Write and run `%TEMP%/opencode/napis-sonara.mjs` against the baseline build. Expect failure for `assert.equal(rows.length, 9)`, missing Website links and `assert.equal(footerLinks, 0)`.
- [x] In `src/data/site.ts`, set PingPimp's homepage and append SoNara using the GitHub snapshot. In `src/components/Sections.tsx`, link `selected.homepage` conditionally and include Android apps in the project summary.
- [x] Remove the footer links and wrapper in `src/pages/index.astro` and the unused selectors in `src/styles/global.css`.
- [x] Run `npm run build`, `npx tsc --noEmit`, and `git diff --check`. Expect exit 0.
- [x] Run the browser test. Verify both URLs in new tabs, GitHub links, no Website for other projects, Kotlin results, carousel, footer, Tab, Escape and responsive contrast.
- [x] Review only the scoped diff and keep changes local.
