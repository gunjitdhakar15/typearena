---
type: note
title: UI identity - landing page and solo stage
description: "Why the site no longer opens on a Monkeytype-like test screen, and how the landing page and solo stage are structured."
tags: [ui, design, flag/key]
related:
  - index.md
  - what-is-typearena.md
  - arena-gamification.md
  - session-2026-11-29.md
---

> 🔵 **Key note** — the first screen is now a landing page, not a bare typing test.

# UI identity

## Problem

The old first screen was a dark page with a mode bar and centered words — visually a close copy of Monkeytype. Gunjit called it a "bad copy". It also hid the new competitive layer (keys, rating, ranks, leaderboard).

## Design direction

Keep the minimal dark/amber aesthetic, but make the product feel like a **game arena**, not a typing utility:

- **Landing first:** opening the site shows [landing-v2.png](landing-v2.png) — huge `TYPE ARENA` wordmark, a live-match preview card (two lanes, progress bars, WPM), two clear CTAs (Solo sprint / Enter arena), your rank + rating + keys, three feature tiles, and a guest-profile note.
- **Framed solo stage:** clicking Solo sprint opens [solo-stage-v2.png](solo-stage-v2.png) — a bordered panel with an amber accent rail, `// SOLO SPRINT` label, mode tag, live stats, a thin progress bar, then the words. This replaces the naked word list while keeping the typing engine identical.
- **Arena screens** keep the existing cards and use the same badge/rating chips.
- **No new palette:** same CSS variables (`--bg`, `--surface`, `--accent`), so everything stays visually consistent.

## Files

- `src/components/Home.tsx` — new landing screen.
- `src/App.tsx` — new `home` screen as the initial view; brand button returns home; config bar hidden on home.
- `src/components/TypingTest.tsx` — wraps the test in a `test-stage` frame; `arena-stage` variant stays frameless inside a race.
- `src/styles.css` — landing hero, match preview, feature tiles, stage frame and progress bar.

## Bug found during visual check

The socket `error` handler used to force every screen to `arena`. In local dev (no arena server on 5174) this hijacked the landing page. It now only redirects if the player is already in an arena screen.

## Finish-timer fix

Gunjit reported that finishing all words in solo words/quote/custom mode sometimes left the test "still running". I could not reproduce it in automation (words, quote, custom and time expiry all reached Results), so I hardened the finish path:

- `finishedRef.current` is now checked at the top of the 100 ms timer callback, so no late tick can update the clock after finishing.
- The displayed time is frozen with `frozenTime` when the test finishes; it cannot keep counting.
- `onFinish` is called immediately instead of after a 220 ms timeout.
- The completion check uses `>=` rather than `===` so an extra character still finishes the test.

Verified in browser after the change: typing the full passage shows Results immediately.

## All-screen revamp

Gunjit asked for every screen, not just the landing page. Applied one shared visual language:

- **Config bar / header:** control-console feel with `mode` / `value` / `rules` labels, bordered active pills and a subtle top-bar gradient.
- **Results:** [results-v2.png](results-v2.png) — scorecard panel with accent rail, framed hero number, bordered graph and stats divider. Room results reuse the same card.
- **Arena:** [arena-v2.png](arena-v2.png) — framed panel, elevated option cards with icon tiles, brighter room-code card.
- **Searching / room lobby:** same framed panel, thicker spinner with glow.
- **Settings / History drawers:** section cards, kicker labels in the header, larger theme swatches.
- **Command palette / profile panel:** centered modal with amber-tinted border and stronger shadow.
- **Combat lanes:** bordered lane cards with glowing progress fill and highlighted self lane.

No behavior changed in this pass — only JSX class names/kickers and CSS. `npm run build` passed and all screens were visually checked in the browser.

## Landing v3 — Pinterest research

Gunjit said v2 still looked like a generic AI-generated site and asked for Pinterest research. I opened Pinterest (needed his login) and searched *dark esports landing page design*. The recurring patterns in the pins:

- oversized **condensed uppercase** display type, often a two-line statement
- one aggressive accent against near-black, not several soft colors
- atmospheric/angled panels, scanlines, glows and HUD-style stat strips
- minimal nav, direct CTAs, almost no rounded "feature card" grids

Rebuilt the landing page around those patterns ([landing-v3.png](landing-v3.png)):

- new display font **Barlow Condensed** (loaded in `index.html`); headline `DOMINATE / THE ARENA`, first line white and second line amber with glow
- top **ticker strip** (`QUICK PLAY ◆ RATED 1V1 ◆ EARN KEYS …`) for arcade feel
- angled **live match feed** panel with scanline texture, amber halo, outlined `VS`, and two WPM lanes
- **HUD stat strip** (`1V1`, `+30`, `TOP 10`, `6`) instead of feature cards
- numbered `01 QUEUE / 02 RACE / 03 CLIMB` steps in a row

The solo stage and all other screens from the earlier revamp are unchanged.

## Landing v4 — minimal, ice palette, cursor keyboard

Gunjit said v3 was still cluttered and the color/font were wrong. He chose **ice/cyan glow** and **clean geometric type** (Space Grotesk for headlines, JetBrains Mono for labels).

- Removed the ticker, match-feed panel, HUD stat strip and numbered steps. The page is now just: kicker, headline, one-line tagline, two CTAs, player chip and a footer line.
- Palette: default theme `serika` renamed **Midnight Ice** — bg `#080c12`, surface `#101722`, text `#e8f1f5`, sub `#7f8fa3`, accent `#5eead4`, line `#25313d`. All hardcoded amber values in CSS were replaced with cyan equivalents.
- Fonts: dropped Barlow Condensed; headlines use Space Grotesk, labels keep JetBrains Mono. Applied to arena/results/countdown headings too.
- **Interactive keyboard background:** a dim keyboard layer and a cyan `kb-lit` layer stacked behind the content. `onPointerMove` on the landing section writes `--mx` / `--my` CSS variables; a radial mask on the lit layer reveals only keys within ~250 px of the cursor. The rest of the keyboard stays nearly invisible. Two screenshots: [landing-v4.png](landing-v4.png) (cursor left) and the equivalent cursor-right capture during verification.
- Verified in browser: moving the cursor from left to right moved the glow with it; only nearby keys lit up.

## Landing v6 — brutalist editorial

Gunjit said v5 was still "glowing AI slop", not full page, with bad button alignment. He chose a **brutalist editorial** direction.

- Single full-screen view: top strip → two-column asymmetric main → three-cell action bar. No scroll sections.
- Flat: no glow, blur, gradients, rounded pills or floating animations. Hard 1px borders, sharp corners, solid cyan block behind `RANK.`.
- Typography: Space Grotesk display (left-aligned), JetBrains Mono labels.
- Left column = premise + headline + profile; right column = a flat live-match table; bottom = three equal-width action buttons (`SOLO SPRINT`, `ENTER ARENA`, `VIEW RANKS`).

Bugs found and fixed during browser verification:
1. An old `place-items: center` on `.home-screen` made every grid item auto-width and centered — buttons and panels were misaligned. Overrode with `place-items: stretch` plus `grid-template-columns: 1fr`.
2. `.main` had 60px bottom padding on the home route, making the page taller than the viewport and hiding the header when scrolled. Overrode with `.main:has(.home-screen) { padding-bottom: 0; }`.
3. Headline was too large for one screen; reduced to `clamp(48px, 5.6vw, 88px)` and tightened paddings.

Final browser metrics: viewport 1266×672, landing screen 1124×612 at y=60, `scrollHeight` 672, `scrollY` 0 — exactly one screen. See [landing-v6.png](landing-v6.png).

## UI cleanup — solo, arena, ranks, navigation

Gunjit's feedback on v6: solo was a cheap Monkeytype copy, arena was sloppy/cluttered, ranks was horrible, and the back button was unclear.

- **Navigation:** added a persistent `TEST / ARENA / RANKS` nav in the top bar with an active state. `goNav()` leaves the room cleanly when navigating away from a race. Contextual back links remain but are now bordered buttons. Only one nav item is highlighted at a time.
- **Solo** ([solo-flat.png](solo-flat.png)): removed rounded card/glow. Stats sit in bordered cells above the passage, config pills are square with a solid-cyan active state, words sit in a flat bordered stage, hint row is a footer. Passage is bounded to 260px so the header never gets pushed off-screen.
- **Arena** ([arena-flat.png](arena-flat.png)): replaced feature cards with a numbered flat table of rows (`01 QUICK PLAY`, `02 START 1V1 MATCH`, `03 CREATE ROOM`, `04 JOIN ROOM`). Offline error is now a quiet bordered strip, not a loud red box.
- **Ranks** ([ranks-flat.png](ranks-flat.png)): profile modal is square with a cyan border, a real leaderboard table (`# / RACER / RANK / RATING / W/L`), flat stat cells and no glow.

Bugs fixed during verification:
1. Removing `max-height` from the words wrap let a 720px passage push the whole page down; bounded to 260px with a fade mask again.
2. Both ARENA and RANKS nav items highlighted when the profile was open; arena active now requires `!profileOpen`.
3. Old rounded stat cells in the profile panel were still rounded; forced `border-radius: 0`.

`npm run build` passed and all screens were re-checked in the browser.

## Ranks v2 — Duolingo-style leagues

Gunjit asked for the ranks screen to be more like Duolingo. He chose **League ladder** + **playful but dark** colours.

- Renamed the six rating tiers in `src/lib/ranks.ts` to leagues: **Bronze / Silver / Gold / Sapphire / Ruby / Diamond**, each with its own color. Thresholds unchanged (0 / 800 / 1000 / 1200 / 1400 / 1600), so no rating migration was needed. Worker, header chips, arena and leaderboard all use the same shared data.
- Profile panel now has: a league hero with a colored round badge and top border, progress label (`200 TO SAPPHIRE`), a six-step ladder with a connector line (reached leagues filled, current league marked `YOU`), compact stat cells, and a leaderboard table whose League column is color-coded.
- Dark base kept; color comes only from league badges, borders and progress. See [league-ranks.png](league-ranks.png) and updated [arena-gamification.md](arena-gamification.md).

`npm run build` passed and the panel was visually checked in the browser.

## Ranks v3 — visual badges, fewer words

Gunjit: "make it less words more visual or assets." Branch `feat/ranks-visual`.

- Added `src/components/LeagueBadge.tsx`: real SVG artwork per league — a ribboned medal for Bronze/Silver/Gold, a faceted gem for Sapphire/Ruby/Diamond. Colors come from the shared `RANKS` data.
- Rewrote `src/components/Profile.tsx` around the badges: large current badge + rating, a small next-league badge, a badge-only ladder, icon+number stat cells, and a leaderboard of badge + name + rating rows.
- Removed the long "Sign-in…" note, the "CURRENT LEAGUE" caption, threshold labels, W/L column and rank-name column from the leaderboard. See [league-visual.png](league-visual.png).

`npm run build` passed; 8 badge SVGs rendered in the browser check.

## iOS clean theme (2026-11-30)

Gunjit pointed at the `// MULTIPLAYER` label and asked to change the slash, use a different font everywhere, bring back the keyboard, and make the colors clean like an iOS app. He chose light iOS, a small blue dot, and Inter.

- Palette: background `#f2f2f7`, surface `#ffffff`, text `#1c1c1e`, secondary `#8e8e93`, accent iOS blue `#007aff`, separators `#e5e5ea`. Default theme renamed `iOS Light` in `src/lib/themes.ts`; `index.html` theme-color updated.
- Font: **Inter** loaded from Google Fonts and used everywhere (replaced JetBrains Mono and Space Grotesk in `src/styles.css`).
- Labels: `// ` prefix removed from all section kickers; a small blue dot is drawn with `::before` on section labels, panel heads and command palette head. Example: `• MULTIPLAYER`.
- Keyboard: restored on the landing page — a dim keyboard layer plus a blue lit layer revealed through a radial mask following `--mx` / `--my` on pointer move. See [ios-home.png](ios-home.png) and [ios-arena.png](ios-arena.png).
- Verified in browser: body background `rgb(242,242,247)`, text `rgb(28,28,30)`, font `Inter, system-ui, sans-serif`, dot rendered, glow coordinates tracked the cursor from left to right. `npm run build` passed.

## iOS clean (2026-12-01)

Gunjit asked to change the slash labels, use a different font site-wide, bring back the keyboard and make the colors clean like an iOS app. Branch `feat/ios-clean`. He chose: light iOS palette, small blue dot labels, Inter font.

- Palette now `#f2f2f7` background, `#ffffff` surfaces, `#1c1c1e` text, `#8e8e93` secondary, `#007aff` accent, `#e5e5ea` lines. Default theme `serika` renamed **iOS Light** in `src/lib/themes.ts`; `index.html` theme-color updated.
- All `@font-face` links replaced with **Inter**; every `JetBrains Mono` / `Space Grotesk` / `DM Sans` declaration in CSS swapped to Inter.
- Removed the `// ` prefix from every section label across components; added a small accent dot via `::before` on section-kicker, brut-kicker, brut-top and panel heads.
- Keyboard background restored on the landing page: dim layer + blue lit layer revealed by a radial mask driven by `--mx` / `--my` from `onPointerMove`. See [ios-home.png](ios-home.png) and [ios-arena.png](ios-arena.png).
- Browser check: body background `rgb(242,242,247)`, text `rgb(28,28,30)`, font `Inter, system-ui, sans-serif`, arena label `MULTIPLAYER` with a visible dot, glow coordinates changed with cursor position. `npm run build` passed.

## Status

- Verified in browser at `http://127.0.0.1:5174` on 2026-11-29 — landing and solo stage compared visually.
- To confirm: how it reads on mobile; whether Gunjit wants even more of a "game" feel on the landing page.
