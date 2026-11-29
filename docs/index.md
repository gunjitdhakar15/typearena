---
type: index
title: TypeArena Vault
description: "Front desk of the TypeArena notes vault. Start here for how the game works, how it is deployed, and what is still open."
tags: [index, vault, navigation, flag/key]
related:
  - what-is-typearena.md
  - system-architecture.md
  - frontend.md
  - typing-engine.md
  - multiplayer-protocol.md
  - durable-object.md
  - deployment-cloudflare.md
  - github-source-of-truth.md
  - commands.md
  - decisions.md
  - open-items.md
  - maintenance.md
  - session-2026-11-29.md
  - reverse-engineer-anything.md
  - arena-gamification.md
  - ui-identity.md
  - brand-assets.md
  - landing-reference-pin.md
---

> 🔵 **Key note** — this is the room index. Every note below uses the five-key OKF frontmatter (`type`, `title`, `description`, `tags`, `related`), kebab-case filenames, and relative links that resolve in Obsidian and on GitHub.

# TypeArena vault

Open this folder in Obsidian: **File → Open folder as vault → `D:\Projects\01CRIX\docs`**.

This vault is the record of what TypeArena is and what we did to build and ship it. Chat history is temporary; these notes are permanent. Work happens in the repo, notes are updated as it happens.

**Live game:** https://typearena.gunjit15.workers.dev
**Source:** https://github.com/gunjitdhakar15/typearena (branch `main`)
**Demo image:** [demo.png](demo.png)

## Rooms and notes

| Note | Holds | Start at |
|---|---|---|
| What TypeArena is | Product goal, features, screens, non-goals | [what-is-typearena.md](what-is-typearena.md) |
| System architecture | Browser → Worker → Durable Object, request flow, config | [system-architecture.md](system-architecture.md) |
| Frontend | React entry, state, components, keyboard model | [frontend.md](frontend.md) |
| Typing engine | WPM, accuracy, consistency, modes, results | [typing-engine.md](typing-engine.md) |
| Multiplayer protocol | Client/server message types, state machine | [multiplayer-protocol.md](multiplayer-protocol.md) |
| Durable Object | Rooms, players, queue, persistence, alarms | [durable-object.md](durable-object.md) |
| Deployment (Cloudflare) | Accounts, URLs, version IDs, free tier | [deployment-cloudflare.md](deployment-cloudflare.md) |
| GitHub source of truth | Repo, branch, commits, push workflow | [github-source-of-truth.md](github-source-of-truth.md) |
| Commands | Every command we use, what/why/expected | [commands.md](commands.md) |
| Decisions | Dated decision log with reasons | [decisions.md](decisions.md) |
| Open items | What is not done or not confirmed | [open-items.md](open-items.md) |
| Maintenance | How Gunjit and Claude keep this vault good | [maintenance.md](maintenance.md) |
| Session 2026-11-29 | Chronological log of the build/launch day | [session-2026-11-29.md](session-2026-11-29.md) |
| Reverse Engineer Anything | Open question about `morluto/rea` | [reverse-engineer-anything.md](reverse-engineer-anything.md) |
| Arena gamification | 1v1, keys, Elo ratings, badges, leaderboard | [arena-gamification.md](arena-gamification.md) |
| UI identity | Landing page and framed solo stage (no Monkeytype copy) | [ui-identity.md](ui-identity.md) |
| Brand assets | Favicon, logo mark and wordmark | [brand-assets.md](brand-assets.md) |
| Landing reference pin | Pinterest video analysis and cinematic adaptation | [landing-reference-pin.md](landing-reference-pin.md) |

## Conventions

- **File names:** kebab-case, no spaces, so links never break.
- **Links:** relative markdown links `[text](relative-path)` — work in Obsidian and on GitHub.
- **Code references:** repo-relative paths with line numbers, as read on the date in the note.
- **Status:** each note says what was verified in code, what was verified live, and what is still to confirm.
- **Colours:** 🔵 key (tag `flag/key`), 🟠 pending (`flag/pending`), 🔴 bug (`flag/bug`), 🟢 shipped (`flag/done`).

## Status

- Verified in code: all notes written from the actual files in `D:\Projects\01CRIX` on 2026-11-29.
- Verified live: homepage loads and two-player quick match worked on the main Cloudflare account.
- To confirm: Workers Builds connection, whether the pending README/docs commit was pushed, and what the `rea` repo means to Gunjit.
