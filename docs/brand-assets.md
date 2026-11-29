---
type: note
title: Brand assets - favicon and app logo
description: "The TypeArena name decision, the line-art mark used in the browser tab and header, and what was deliberately left out."
tags: [brand, assets, svg]
related:
  - index.md
  - ui-identity.md
  - decisions.md
  - session-2026-11-29.md
---

# Brand assets

## Decision

Gunjit chose to **keep the name TypeArena** but revamp its visual identity. Icon style: **clean line SVG**, not emoji. Scope selected for this pass: **favicon + app logo only** — UI icons and rank badges were deliberately left unchanged and can be a later task.

## The mark

A rounded keycap outline with a lightning bolt inside — typing plus speed. Same mark is used in two places:

| Asset | Location | Color |
|---|---|---|
| Favicon | `public/favicon.svg`, linked from `index.html` | fixed `#5eead4` on `#080c12` |
| Header logo | `src/components/Brand.tsx` → `<BrandMark />` | `currentColor`, styled by `.brand-mark` in `src/styles.css` |

`public/` is copied into `dist/` by Vite and served by the Worker's `ASSETS` binding, so the favicon works on the deployed site without extra config.

## Wordmark

`TYPE` in `--text` and `ARENA` in `--accent`, set in Space Grotesk (the new headline font). The old keyboard emoji and mono-letterspacing wordmark were removed. See [brand-header.png](brand-header.png).

## Verification

- `npm run build` passed; `dist/favicon.svg` exists.
- Browser check: `/favicon.svg` returns `200 image/svg+xml`, header renders the new mark and wordmark.

## Not in this pass

- Replacing emoji/unicode icons across buttons, chips, drawers and arena options.
- Redesigning the six rank badges.
- Open Graph / social preview image.

## Status

- Verified in browser on branch `feat/assets` on 2026-11-30.
- To confirm: whether Gunjit wants the rest of the UI icons and rank badges done next.
