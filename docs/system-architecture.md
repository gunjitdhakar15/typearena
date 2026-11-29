---
type: note
title: System architecture
description: "How TypeArena fits together: React assets served by Cloudflare, a Worker routing /ws, and one global Durable Object holding rooms."
tags: [architecture, cloudflare, flag/key]
related:
  - index.md
  - what-is-typearena.md
  - frontend.md
  - durable-object.md
  - deployment-cloudflare.md
---

> 🔵 **Key note** — read this first to understand where the frontend, backend and state live.

# System architecture

There is no server we own. Three pieces, all on Cloudflare:

| Layer | Where it lives | Built from |
|---|---|---|
| UI | Visitor's browser; static files served from Cloudflare's CDN | `src/**` → `dist/` |
| Routing / backend logic | Worker, created per request, runs for milliseconds | `worker/index.ts` |
| Shared game state | One SQLite-backed Durable Object (`ArenaRoom`) | `worker/room.ts` |

## Request flow

**Normal page load**
1. Browser requests `https://typearena.gunjit15.workers.dev`.
2. Cloudflare edge runs the Worker `fetch` handler (`worker/index.ts:11-18`).
3. Path is not `/ws`, so `env.ASSETS.fetch(request)` serves `dist/index.html` / hashed `.js` / `.css`.
4. `wrangler.jsonc:9` sets `not_found_handling: single-page-application`, so client-side routes fall back to `index.html`.

**Multiplayer connection**
1. `src/lib/multiplayer.ts:41-47` picks the socket URL: `VITE_WS_URL` if set; on local ports 5173/5174 → `ws://localhost:3000`; otherwise `wss://<current-host>/ws`.
2. Worker sees `/ws` (`worker/index.ts:13-15`), gets the stub `env.ARENA.get(env.ARENA.idFromName('global'))` and forwards the upgrade request.
3. `ArenaRoom.fetch` (`worker/room.ts:143-160`) creates a `WebSocketPair`, calls `state.acceptWebSocket(server)`, attaches a random `playerId`, returns 101 with the client socket.
4. Client sends JSON messages; `webSocketMessage` (`worker/room.ts:162-277`) updates rooms and broadcasts snapshots.

## Configuration that binds it together

`wrangler.jsonc` (as of 2026-11-29):

| Key | Value | Meaning |
|---|---|---|
| `name` | `typearena` | Worker name → URL subdomain |
| `main` | `worker/index.ts` | Worker entry point |
| `compatibility_date` | `2026-11-29` | Runtime version |
| `assets.directory` | `./dist` | Built frontend files |
| `assets.binding` | `ASSETS` | How the Worker serves them |
| `durable_objects.bindings` | `ARENA` → `ArenaRoom` | How the Worker reaches game state |
| `migrations` | `v1`, `new_sqlite_classes: ["ArenaRoom"]` | Creates SQLite-backed DO namespace |

## Local vs live

| Environment | Command | URL |
|---|---|---|
| Vite dev (UI) | `npm run dev` | http://localhost:5173 (socket points to localhost:3000) |
| Local Node arena (legacy) | `npm run server` | http://localhost:3000 |
| Local Cloudflare sim | `npm run dev:cloud` | http://localhost:8787 |
| Live | `npm run deploy` | https://typearena.gunjit15.workers.dev |

The local processes are **not** part of the live site.

## Status

- Verified in code: `worker/index.ts`, `worker/room.ts`, `wrangler.jsonc`, `src/lib/multiplayer.ts` read on 2026-11-29.
- Verified live: page load and WebSocket matchmaking on the deployed Worker.
- To confirm: whether Workers Builds is connected to GitHub; single global DO may need sharding at high traffic.
