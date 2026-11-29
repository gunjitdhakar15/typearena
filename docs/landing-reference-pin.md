---
type: note
title: Cinematic landing reference and adaptation
description: "Analysis of the Pinterest pin video Gunjit shared, and how its design language was translated into TypeArena's landing page."
tags: [reference, landing, design, flag/key]
related:
  - index.md
  - ui-identity.md
  - brand-assets.md
  - decisions.md
  - session-2026-11-29.md
---

> 🔵 **Key note** — this is the reference for the current landing page direction.

# Cinematic landing reference

## Source

https://www.pinterest.com/pin/935482153865056813/ — a ~1:40 video posted by Can Uzun, tagged `#UIUX #DesignProcess #Brainstorming #ProductDesign #Figma`. I watched frames at 0:07, 0:30, 0:55 and 1:22 in the browser.

## What the video shows

| Time | Screen | Details |
|---|---|---|
| 0:07 | Hero | Near-black cinematic background, slow drifting math fragments (`12+12`, `-16+6`, `24`), small pill label, centered large headline `No Time Limit Prop Firm / Conquer the market`, two CTAs, carousel dots, floating bottom control bar (Options / Apply) |
| 0:30 | Section intro | Dark panel with thin corner marks and centered text |
| 0:55 | Features | `Why choose our Prop trading company?` — four slim cards with glowing lineart-style icons, very small body text |
| 1:22 | Product | `All in one place` — centered heading with a product screenshot mockup underneath |

Common traits: one accent color (green), large negative space, small monospace-ish labels, soft glows, thin borders, no loud gradients.

## What we built ([landing-v5.png](landing-v5.png))

- Hero: pill label `// TYPE · RACE · RANK`, headline `NO LIMITS. / JUST KEYS.` with the second line in cyan glow, one-line copy, two CTAs.
- Floating typing fragments (`82 WPM`, `100%`, `+30 KEYS`, `1V1`, `asdf`, `120`) drifting slowly, replacing the reference's math equations.
- Cursor-revealed glowing keyboard from v4 kept as the hero background.
- Carousel dots and a floating `MODE — Solo / Arena / Ranks` control bar (all functional, replacing the reference's decorative Options/Apply bar).
- `Why TypeArena?` — four slim cards with new line SVG icons from [brand-assets.md](brand-assets.md).
- `All in one place` — a CSS mockup of the live race UI (lanes, progress, words).

## Deliberate differences

- Accent is **cyan/ice**, not green — matches the chosen TypeArena palette.
- The play CTAs stay above the fold; the reference is a marketing page, ours is a game.
- No video or raster assets: everything is CSS + SVG, so it stays fast and free to host.

## Status

- Verified in browser on branch `feat/landing-cinematic` on 2026-11-30; `npm run build` passed.
- To confirm: whether Gunjit wants the floating fragments faster/slower, or the hero headline changed.
