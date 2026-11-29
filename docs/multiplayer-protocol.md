---
type: note
title: Multiplayer protocol
description: "Client-to-server and server-to-client message types, room state machine, matchmaking, countdown, scoring and rematch."
tags: [multiplayer, websocket, protocol]
related:
  - index.md
  - durable-object.md
  - system-architecture.md
  - frontend.md
  - typing-engine.md
---

# Multiplayer protocol

All multiplayer traffic is JSON over a WebSocket at `/ws`. The client code is `src/lib/multiplayer.ts`; the server code is `worker/room.ts`.

## Client → server messages

| `type` | Payload | Sent from | Effect |
|---|---|---|---|
| `quick` | `name` | ArenaMenu Quick Play (`src/App.tsx:232`) | Adds player to matchmaking queue |
| `cancel` | — | Searching screen | Removes player from queue |
| `create` | `name` | ArenaMenu Create | Creates a private room |
| `join` | `code`, `name` | ArenaMenu Join | Joins room by code |
| `ready` | `ready: boolean` | RoomLobby | Toggles ready; starts countdown if all ready |
| `progress` | `wpm`, `rawWpm`, `accuracy`, `progress` | `handleArenaProgress` | Updates live standings (ignored unless racing) |
| `finish` | `result:{wpm,rawWpm,accuracy,consistency}` | `handleArenaFinish` | Marks finished, records result |
| `rematch` | — | RoomResults | Resets room to lobby |
| `leave` | — | `leaveRoom` | Removes player from room/queue |

## Server → client messages

Defined in `src/lib/multiplayer.ts:34-39`:

| `type` | Payload | Meaning |
|---|---|---|
| `searching` | — | Player queued; show searching screen |
| `cancelled` | — | Queue canceled; back to arena |
| `joined` | `code`, `playerId`, `room` | Player admitted to a room |
| `room` | `room` (full snapshot) | State broadcast on every change |
| `error` | `message` | e.g. "No room with that code", "Room is full" |

`RoomState` shape (`src/lib/multiplayer.ts:23-32`): `code`, `state`, `passage`, `startAt`, `countdown`, `players[]`, `standings[]`, `results[]`.

## State machine (`worker/room.ts`)

```
lobby ──(all ready, >=2 players)──> countdown ──(3s alarm tick)──> racing ──(all finished or 120s)──> results
  ^                                                                                      |
  └────────────────────────────(rematch / join in results)──────────────────────────────────┘
```

- Countdown length: 3000 ms (`worker/room.ts:228`).
- Race timeout: 120000 ms (`worker/room.ts:295`).
- Alarm ticks every 1000 ms while any room exists (`worker/room.ts:375-378`).
- Passage: 35 random words from `src/data/words.ts`, generated once per race (`worker/room.ts:58-62`, `:229`).
- Final ranking: sort by `wpm * (accuracy / 100)` descending (`worker/room.ts:357`).

## Matchmaking and room rules

- `quick` pushes to a global queue; when ≥2 are waiting, up to 4 are grouped into one room (`worker/room.ts:171-185`).
- `create` makes a room with a 5-character uppercase code; `join` accepts codes in lobby or results, max 8 players (`worker/room.ts:194-216`).
- `broadcast` sends a fresh snapshot to every player in the room (`worker/room.ts:368-373`).
- Disconnect (`webSocketClose`) removes the player from queue/room (`worker/room.ts:279-284`, `:318-335`).

## Error text

`src/lib/multiplayer.ts:55` now says: "Arena server is offline — please refresh and try again." (fixed on 2026-11-29 from the old "Start it with: npm run server" text). This fix is written locally and **pending push** — see [open-items.md](open-items.md).

## Status

- Verified in code: `worker/room.ts`, `src/App.tsx`, `src/lib/multiplayer.ts` read on 2026-11-29.
- Verified live: two simulated clients sent `quick` and both received `joined` with the same room code (`MC9VZ`) on the main account.
- To confirm: countdown → racing → results transitions under real human latency; server-side score validation.

## Update 2026-11-29 — gamification protocol

The tables above describe the base protocol. The 1v1/rewards layer adds:

- **Client → server:** `hello {accountId, name}`, `challenge {name}`, `leaderboard`.
- **Server → client:** `profile {profile}`, `leaderboard {entries}`, `open-matches {matches}`; `searching` now includes `rating`.
- `RoomState` gains `mode` (`quick`/`challenge`/`private`) and `rated`; each player carries `rating` and `rank`; each result carries `keys`, `ratingDelta` and `rank`.
- Quick Play pairs exactly 2 players; open `challenge` rooms are filled by searching players first.
- See [arena-gamification.md](arena-gamification.md) for the full design and verification.
