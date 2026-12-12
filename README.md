# Navis Portfolio

Personal portfolio for Muhammad Navis Ihsan, built with [Astro](https://astro.build) and a Material 3 Expressive design system (sage, terracotta, cobalt seeds with light/dark toggle).

## Stack

- Astro 5 (static output)
- Vanilla JS interactivity (theme switcher, 3D tilt, scroll reveal, project filter, modal, clipboard copy)
- Google Sans Flex + Material Symbols Rounded

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Output is in `dist/`.

## Deploy on Vercel

1. Push this repo to GitHub.
2. Import the repo on [vercel.com](https://vercel.com/new).
3. Vercel auto-detects Astro. No config needed.

## Content

- Profile, projects, and skills data live in `src/data/site.ts`.
- Profile photo is inlined as a base64 data URL in `src/data/photo.ts`.
- Design tokens (M3E) live in `src/styles/global.css`.
