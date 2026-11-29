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

## Status

- Verified in browser at `http://127.0.0.1:5174` on 2026-11-29 — landing and solo stage compared visually.
- To confirm: how it reads on mobile; whether Gunjit wants even more of a "game" feel on the landing page.
