---
type: note
title: Durable Object ArenaRoom
description: "Internal design of the ArenaRoom Durable Object: in-memory rooms/players/queue, WebSocket attachment, SQLite snapshot, alarms and hibernation."
tags: [backend, durable-object, state]
related:
  - index.md
  - system-architecture.md
  - multiplayer-protocol.md
  - deployment-cloudflare.md
---

# Durable Object: ArenaRoom

`worker/room.ts` exports `class ArenaRoom`. The Worker obtains **one global instance** with `env.ARENA.get(env.ARENA.idFromName('global'))` (`worker/index.ts:14`), so all players currently share one room coordinator. This is fine for v1; sharding is a later scaling decision ([decisions.md](decisions.md)).

## In-memory structures (`worker/room.ts:98-100`)

| Field | Type | Purpose |
|---|---|---|
| `rooms` | `Map<string, Room>` | Room code → room state |
| `players` | `Map<string, Player>` | Player id → socket + stats |
| `queue` | `Player[]` | Quick Play matchmaking queue |
| `ready` | `Promise<void>` | Resolves after SQLite snapshot restore |

A `Room` holds `code`, `state`, `passage`, `startAt`, `countdownEnds`, `players: Map`, `results`. A `Player` holds `id`, `ws`, `name`, `roomCode`, `ready`, `finished`, `wpm`, `accuracy`, `progress`, `result`, `place`.

## WebSocket upgrade (`:143-160`)

1. Reject non-upgrade requests with 426.
2. `new WebSocketPair()` → client + server sockets.
3. `this.state.acceptWebSocket(server)` (hibernation-capable API).
4. `server.serializeAttachment({ playerId })` so handlers can identify the player after hibernation.
5. Return `Response(null, { status: 101, webSocket: client })`.

Messages arrive in `webSocketMessage(ws, message)` (`:162`); closures in `webSocketClose` (`:279`). Both await `this.ready` first.

## Persistence (`:101-140`, `:380-394`)

- Snapshot key: `'arena'` in `state.storage` (SQLite backend, migration `v1`).
- Saved after every meaningful mutation via `persist()`: rooms (with players/results), queue.
- Restored in the constructor: reads snapshot, gets `state.getWebSockets()`, maps attachments back to player ids, rebuilds rooms/queue. Players whose sockets are gone are skipped.

## Alarms (`:286-299`, `:375-378`)

- `scheduleTick()` sets an alarm 1 second ahead while `rooms.size > 0`, otherwise deletes it.
- `alarm()` advances countdown → racing, ends races after 120 s, broadcasts snapshots, then schedules the next tick.

## Public snapshot (`:68-94`)

`publicRoom(room)` builds the client-facing object: ordered players by progress/wpm, live `place` during racing, `countdown` seconds remaining, `standings`, `results`.

## Hibernation

The object uses `state.acceptWebSocket` plus `webSocketMessage`/`webSocketClose`/`alarm` handlers rather than manual event listeners, which allows Cloudflare to hibernate it between events. Idle objects do not burn duration while eligible for hibernation.

## Status

- Verified in code: `worker/room.ts` and `worker/index.ts` read in full on 2026-11-29.
- Verified live: room `MC9VZ` created and broadcast to two clients on the deployed Worker.
- To confirm: behavior across Durable Object restarts with live sockets; duration/request usage on free tier at real traffic; whether to shard the global object.

## Update 2026-11-29 — profiles and rewards

- A second SQLite key, `profiles`, holds `accountId → {name, rating, keys, wins, losses, updatedAt}`, loaded in the constructor and written by `persistProfiles()`.
- `hello` maps a stable guest `accountId` to a profile; `leaderboard` returns the top 10 by rating.
- Rated 1v1 finishes compute Elo deltas and key rewards, update both profiles, send fresh `profile` messages and broadcast the new leaderboard.
- Incoming WPM is clamped to 0–300 and accuracy/consistency to 0–100 before results are stored.
- See [arena-gamification.md](arena-gamification.md) for the full design and verification.
