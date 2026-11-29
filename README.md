# TypeArena

A fast, keyboard-first typing game with live 1v1 and small-group races.

**Live demo:** https://typearena.gunjit15.workers.dev

![TypeArena solo typing test](docs/demo.png)

## Features

- Solo tests: time (15/30/60/120s), words, quotes, custom text, zen
- Live WPM, accuracy, raw speed, consistency, and a speed graph
- Arena: rated 1v1 Quick Play, public challenge matches and private rooms by code
- Same passage for everyone, countdown, live standings, one-click rematch
- Progression: earn keys on every race, Elo rating with rank badges, and a top-10 leaderboard (guest profile saved in your browser)
- Themes, caret styles, blind mode, key sounds, and an `Esc` command palette
- Local history and personal bests — no account required

## Stack

React + TypeScript + Vite · Cloudflare Workers · Durable Objects (SQLite)

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173. For local multiplayer, use `npm run dev:all` (also starts the arena server on port 3000).

## Deploy

`npm run deploy` builds and deploys to Cloudflare's free tier. Pushes to `main` deploy automatically via Workers Builds.

## How it works

- `src/` — React UI, typing engine, and components
- `worker/index.ts` — serves the built app and routes `/ws` to the arena
- `worker/room.ts` — Durable Object holding rooms, matchmaking, and results

Results and settings live in the browser; no account or database needed.
