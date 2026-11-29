---
type: note
title: What TypeArena is
description: "Product definition of TypeArena: a solo typing test with live 1v1 and small-group racing, its screens, features, and v1 non-goals."
tags: [product, overview]
related:
  - index.md
  - frontend.md
  - typing-engine.md
  - multiplayer-protocol.md
  - decisions.md
---

# What TypeArena is

TypeArena is a browser typing game: a fast, keyboard-first solo typing test plus a **live arena** where 1–4 people race the same passage in real time. It was inspired by Monkeytype (solo test), Matiks and typer.io (competitive feel), but the goal is a cleaner and faster product than those sites.

**Live:** https://typearena.gunjit15.workers.dev
**Repo:** https://github.com/gunjitdhakar15/typearena

## Why it exists

- Gunjit wanted a "fundamental site" first, then slow scaling — no server to rent, no users yet.
- The differentiator is **playing against other people**, not typing against a ghost.
- It had to be free to run 24x7, so Cloudflare's free tier (Workers + Durable Objects) was chosen.

## Screens and flow

From `src/App.tsx:19` the app has six screens:

| Screen | What it does | Source |
|---|---|---|
| `test` | Solo typing test with config bar | `src/App.tsx:199-214` |
| `results` | Solo result + personal best | `src/App.tsx:216-223` |
| `arena` | Quick Play / create room / join by code | `src/App.tsx:225-237` |
| `searching` | Waiting in matchmaking queue, cancel button | `src/App.tsx:239` |
| `room` | Lobby (ready up) or live race with combat lanes | `src/App.tsx:241-266` |
| `roomResults` | Standings, rematch, leave | `src/App.tsx:268-275` |

## Features in v1

- Solo modes: time (15/30/60/120s), words (10/25/50/100), quote, custom text, zen.
- Toggles: punctuation, numbers. Live WPM, accuracy, timer; strict in-place typing; no pasting.
- Results: net WPM, raw WPM, accuracy, consistency, char stats, SVG speed graph, local personal bests and history.
- Arena: Quick Play matchmaking (1v1 or up to 4), private rooms by code, ready-up + 3-second countdown, same passage for everyone.
- Live combat view: lanes, position, speed trails, rank movement, live WPM. Results standings + one-click rematch.
- Customization: 5 themes (Serika, Carbon, Nord, Dracula, Paper), caret styles, smooth caret, blind mode, key sounds, `Esc` command palette.
- No account required: results and settings live in browser `localStorage`.

See [typing-engine.md](typing-engine.md) and [multiplayer-protocol.md](multiplayer-protocol.md) for mechanics.

## Non-goals for v1

- Accounts, cloud leaderboard, ranked validation or anti-cheat.
- Persistent match history on a server (history is local only).
- Custom domain (optional later), admin tooling, spectating.

## Status

- Verified in code: `src/App.tsx`, `README.md` as of 2026-11-29.
- Verified live: solo UI loads; two-player Quick Play matched into one room on the deployed Worker.
- To confirm: which features players actually use most; whether to add a custom domain before sharing widely.
