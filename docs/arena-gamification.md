---
type: note
title: Arena gamification - 1v1, keys, ratings and leaderboard
description: "Detailed design of the 1v1 arena: guest identity, persistent profiles, Elo ratings, key rewards, rank badges, rating-aware matchmaking, public challenges and leaderboard."
tags: [arena, gamification, feature, flag/key]
related:
  - index.md
  - multiplayer-protocol.md
  - durable-object.md
  - decisions.md
  - open-items.md
  - session-2026-11-29.md
---

> 🔵 **Key note** — this is the current design of the competitive layer. Read with [multiplayer-protocol.md](multiplayer-protocol.md) and [durable-object.md](durable-object.md).

# Arena gamification

## Goal

Turn TypeArena's arena into a real 1v1 competitive game with persistent progression, while staying visually minimal: keys as currency, a rating with badge/level names, and a leaderboard.

## Identity (guest-first)

- `src/lib/profile.ts` — `getAccountId()` reads/writes `localStorage['typearena.account.v1']`, generating a UUID on first visit.
- The browser sends `{ type: 'hello', accountId, name }` when the WebSocket opens (`src/App.tsx` socket effect).
- The Worker maps `accountId` → profile and overwrites the random per-socket `playerId` with the stable account for progression.
- **Real login (Gmail / email / GitHub) is deliberately optional and not implemented yet.** Profiles are keyed by `accountId`, so a future login can replace the guest UUID without changing the data model. See [open-items.md](open-items.md).
- Trade-off: progress is per browser; clearing site data loses it.

## Profile record

Stored in the global Durable Object's SQLite storage under key `profiles` (one map of `accountId → record`), written by `persistProfiles()`:

| Field | Initial | Meaning |
|---|---|---|
| `name` | display name | Last used name (max 16 chars) |
| `rating` | `1000` | Elo-style rating |
| `keys` | `0` | In-game currency |
| `wins` | `0` | Rated wins |
| `losses` | `0` | Rated losses |
| `updatedAt` | timestamp | Last change |

Loaded in the constructor alongside the `arena` snapshot; `getProfile(accountId, name)` creates on first sight and caches in memory.

## Rating and rewards (`src/lib/rating.ts`)

- Start rating **1000**, K-factor **32**, minimum rating floor **100**.
- Expected score: `1 / (1 + 10^((opponent - me) / 400))`.
- Winner delta: `round(32 * (1 - expected))`; loser delta is the negative of it.
- Keys: **win +30**, **loss +10** (participation award, as requested).
- Only **rated 1v1** rooms change rating/keys. Private rooms stay unrated. Same `accountId` on both sides gets no reward (prevents self-farming).

## Badges (`src/lib/ranks.ts`)

Duolingo-style **leagues** (renamed on 2026-11-30; the solo WPM tiers in `typing.ts` are separate and unchanged). Names and colours are defined once in `src/lib/ranks.ts` and shared by the Worker, header chips, arena and leaderboard:

| Rating | League | Icon | Colour |
|---|---|---|---|
| 0–799 | Bronze | ◇ | `#d0874f` |
| 800–999 | Silver | ◈ | `#cbd5e1` |
| 1000–1199 | Gold | ★ | `#f5c451` |
| 1200–1399 | Sapphire | ✦ | `#60a5fa` |
| 1400–1599 | Ruby | ◆ | `#fb7185` |
| 1600+ | Diamond | ♛ | `#a78bfa` |

Helpers: `getRank(rating)`, `nextRank(rating)`, `rankProgress(rating)` (0–1 for the progress bar).

## Matchmaking (`worker/room.ts`)

- **Quick Play** now pairs **exactly 2** players (`rated: true`, mode `quick`).
- Rating tolerance starts at **±100** and widens by **±50 every 5 seconds**, capped at **±400**; the closest rating in the queue wins.
- **Start 1v1 Match** (`challenge`) opens a public rated room with a code. Searching players are matched into open challenge rooms **before** new quick rooms are created.
- **Private rooms** (`create` / `join` by code) remain as before: unrated, up to 8 players — explicitly parked as a separate task.
- Open challenges are broadcast to every connected player as `{ type: 'open-matches', matches }` and shown on the Arena screen.

## Protocol additions

Client → server: `hello {accountId, name}`, `challenge {name}`, `leaderboard`.
Server → client: `profile {profile}`, `leaderboard {entries}`, `open-matches {matches}`, and `searching` now carries `rating`.
`RoomState` adds `mode` (`quick`/`challenge`/`private`) and `rated`; players carry `rating`/`rank`; results carry `keys`, `ratingDelta`, `rank`.

## Basic validation

`worker/room.ts` clamps incoming WPM to 0–300 and accuracy/consistency to 0–100 before storing results. Full server-authoritative scoring is still an open item.

## UI (minimal)

- Header chips: badge icon + rating + tier name, and a keys counter. Both open one compact profile panel.
- Profile panel: badge, rating, keys, W/L, win rate, progress bar to next rank, and a top-10 leaderboard (self highlighted).
- Arena screen: your badge/rating/keys, Quick Play, Start 1v1 Match, private room tools, and an Open Matches list.
- Searching screen: shows your rating and explains that the range widens.
- Race lobby: shows each racer's badge/rating; results screen has a slim reward strip (`+keys`, `▲/▼ rating`, new rank).

## Files touched

`src/lib/ranks.ts` (new), `src/lib/rating.ts` (new), `src/lib/profile.ts` (new), `src/components/Profile.tsx` (new), `src/lib/multiplayer.ts`, `worker/room.ts`, `src/App.tsx`, `src/components/Lobby.tsx`, `src/components/Results.tsx`, `src/styles.css`.

## Verification (2026-11-29)

- `npm run build` passed; `npx wrangler deploy --dry-run` bundled the Worker cleanly.
- Local Cloudflare E2E test (two simulated clients) passed:
  - `hello` → both profiles start at 1000.
  - Quick Play → 1v1 room `BVWW0`, `mode: quick`, `rated: true`.
  - Ready → countdown → racing.
  - Finish 80 WPM vs 60 WPM → winner `+30 keys / +16 rating`, loser `+10 keys / −16 rating`; profiles persisted as `1016/30` and `984/10`.
  - Leaderboard returned the winner with 1016 rating and 30 keys.
  - Public challenge opened by A and joined by B via Quick Play.

## Not in this version

- Gmail/email/GitHub login (optional step — guest works; needs OAuth credentials).
- Private-room 1v1 and private-room matchmaking.
- Server-authoritative scoring, cross-device profiles, ranked seasons.

## Status

- Verified in code and locally on Cloudflare simulator on 2026-11-29.
- To confirm: deployed behavior on the main account after push; OAuth provider credentials if Gunjit wants real login.
