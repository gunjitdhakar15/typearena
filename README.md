# TypeArena

A minimal, Monkeytype-inspired typing test with **real-time 1v1 and small-group races**. Built with TypeScript + React + Vite on the frontend and a small Node WebSocket server for rooms.

## Run it

Two terminals (or `npm run dev:all`):

```bash
# terminal 1 — web app
npm run dev

# terminal 2 — arena server (WebSocket + production file server)
npm run server
```

- Web app: `http://localhost:5173`
- Arena server: `http://localhost:3000` (also serves the production build)
- To play the built app with multiplayer, run `npm run build` then `npm run server` and open `http://localhost:3000`

For a different server address, set `VITE_WS_URL` (e.g. `ws://my-host:3000`).

## Features

**Solo test**
- Modes: time (15/30/60/120), words (10/25/50/100), quote, custom, zen
- Toggles: punctuation, numbers
- Live WPM / accuracy / timer, strict in-place typing, no pasting
- Results: net WPM, raw WPM, accuracy, consistency, character stats, and an SVG speed-over-time graph
- Local personal bests and history

**Multiplayer arena**
- Quick Play matchmaking (1v1 or up to 4) and private rooms by code
- Ready-up + 3-second countdown, same passage for everyone
- Live combat race view: lanes, position, speed trails, rank movement, live WPM
- Results standings and one-click rematch

**Customization**
- 5 preset themes (Serika, Carbon, Nord, Dracula, Paper)
- Caret styles, smooth caret toggle, blind mode, key sounds
- Keyboard-first: `Tab + Enter` restart, `Esc` command palette

## Project structure

```
server/index.mjs          HTTP static server + WebSocket rooms, matchmaking, standings
src/
  App.tsx                 screen flow, shortcuts, multiplayer client
  components/
    TypingTest.tsx        typing engine, live stats, chart sampling
    CombatRace.tsx        live race lanes
    Lobby.tsx             menu, searching, room lobby
    Results.tsx           solo results + room standings
    Graph.tsx             SVG speed graph
    ConfigBar.tsx         modes and toggles
    SettingsDrawer.tsx    themes and behavior
    CommandPalette.tsx    Esc commands
    History.tsx           local results
  lib/
    generate.ts           passages and word generation
    typing.ts             WPM, accuracy, consistency, char stats
    multiplayer.ts        WebSocket client + types
    storage.ts            localStorage results/settings
    themes.ts             theme presets
    sound.ts              key sounds
  data/                   words and quotes
```

## Deploy to Cloudflare (free, 24×7)

The same app runs on Cloudflare Workers. `worker/index.ts` serves the static build and routes `/ws` to a SQLite-backed Durable Object (`worker/room.ts`) that holds rooms, matchmaking, and live standings.

```bash
npx wrangler login     # one-time browser login, free account (no card needed for workers.dev)
npm run deploy         # builds dist/ and deploys
```

You get `https://typearena.<your-subdomain>.workers.dev`. Open it in two tabs/devices and use **Arena → Quick Play**. If the name `typearena` is taken, change `name` in `wrangler.jsonc`.

Free-plan limits to know: static asset requests are free/unlimited; Workers allow 100,000 requests/day; Durable Objects (SQLite) allow 100,000 requests/day and 13,000 GB-s/day of compute. The room object uses hibernation so idle connections do not burn duration. For a custom domain, add a route in the Cloudflare dashboard (domain purchased separately).

Local Cloudflare testing without deploying: `npm run build && npm run dev:cloud` (opens `http://localhost:8787`).

## Notes

- Results and settings live in `localStorage`; no account is required.
- The arena server keeps rooms in memory. A restart clears active rooms.
- Scores are computed client-side and sent to the server; add server-side validation before any ranked/competitive rollout.
