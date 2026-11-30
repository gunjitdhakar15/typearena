---
type: note
title: Decisions
description: "Dated decision log for TypeArena: platform, accounts, GitHub, key architecture choices and their reasons."
tags: [decisions, log]
related:
  - index.md
  - system-architecture.md
  - deployment-cloudflare.md
  - github-source-of-truth.md
  - open-items.md
---

# Decisions

| Date | Decision | Why | Alternative not taken |
|---|---|---|---|
| 2026-11-29 | Build on **Cloudflare Workers + Durable Objects**, not Pages or a VPS | Needs WebSockets and shared room state; free 24x7, global edge, no machine to manage | Cloudflare Pages (no native Durable Objects), dedicated server (cost + ops) |
| 2026-11-29 | Use **one global Durable Object** (`idFromName('global')`) for all rooms | Simplest correct design for a game with no users yet; one consistent coordinator | Sharded objects per room/region — deferred to scaling time |
| 2026-11-29 | Deploy first to the logged-in secondary account, then **move to main** `gunjit15@gmail.com` | User wanted the live site on the main account; secondary stays isolated | Keep secondary as the only home |
| 2026-11-29 | Keep the old secondary deployment alive until the main one is verified, then delete | Avoid downtime/confusion during the move | Delete immediately (risky) |
| 2026-11-29 | Make **GitHub the source of truth**, PC is a working copy | PC loss must not lose the source; enables future CI | Local-only source with manual `wrangler deploy` |
| 2026-11-29 | Use browser sign-in for `git push` instead of `gh auth login` | User chose the easiest path; Git Credential Manager handles it | GitHub CLI token / SSH key |
| 2026-11-29 | Repo is **public** (as created on GitHub) | Observed on the repo page; no action was taken to change it | Private (can still be changed later) |
| 2026-11-29 | Prefer **Workers Builds** over GitHub Actions for auto-deploy | No API token to manage; native dashboard integration | Actions + `CLOUDFLARE_API_TOKEN` secret |
| 2026-11-29 | Keep scores client-side for v1, with risk recorded | Fastest path to a playable version; validation can be added later | Server-authoritative scoring up front |
| 2026-11-29 | Create this **OKF Obsidian vault** inside `docs/` | User wants every decision/command/result logged in minute detail so nothing is lost in chat | Ad-hoc chat-only history |
| 2026-11-29 | **Guest identity first**; Gmail/email/GitHub login optional and deferred | No users yet; profile is keyed by `accountId`, so login can replace the guest UUID later without a data migration | Building OAuth before the game loop |
| 2026-11-29 | Rewards: **+30 keys win / +10 loss**, Elo start **1000**, K=**32**, floor **100** | User approved these defaults; both sides always earn keys | No-reward or win-only economy |
| 2026-11-29 | Quick Play is **strict 1v1**, with rating tolerance ±100 widening ±50/5s to ±400 | User confirmed 1v1 only; fair matches without long waits | Group matches of up to 4 |
| 2026-11-29 | **Public challenge** rooms that searching players join first | Satisfies "start a match and others get matchmaking with them" | Only anonymous queue pairing |
| 2026-11-29 | **Private rooms stay unrated and multi-player** | User said private rooms are a separate task to tackle later | Forcing 1v1 on private rooms now |
| 2026-11-29 | **Top-10 leaderboard** in the profile panel | User wants a leaderboard; minimal UI, no separate page | Full leaderboard page / cloud accounts |
| 2026-11-29 | Open on a **landing page**, not the typing test | User said the first screen looked like a bad Monkeytype copy; the competitive layer needs to be visible immediately | Keeping the bare test as the home screen |
| 2026-11-29 | Wrap the solo test in a **framed stage** with progress bar | Same typing engine, distinct game feel; minimal change | Full visual redesign of the typing engine |
| 2026-11-30 | Rebuild landing v3 from **Pinterest esports/gaming design research**: condensed type, single accent, ticker, angled live-feed panel, HUD stat strip | User said v2 still looked like a generic AI-generated site | Keeping the hero + three feature cards layout |
| 2026-11-30 | Landing v4: **minimal layout, ice/cyan palette, Space Grotesk**, and a cursor-revealed glowing keyboard background | User said v3 was still cluttered and the amber/condensed direction was wrong | Condensed esports poster look with multiple stat strips |
| 2026-11-30 | Keep the name **TypeArena**; build a line-art keycap+bolt mark for favicon and header | User chose to keep the name but wanted a real logo instead of an emoji/text wordmark | Renaming the product or keeping the keyboard emoji |
| 2026-11-30 | Landing v5 follows the **Pinterest pin video**: cinematic hero, floating fragments, four feature cards, product mockup | User shared the pin and asked if we could achieve that look | Staying with the single-screen minimal landing |
| 2026-11-30 | Landing v6: **brutalist editorial, single full-screen, flat/hard-edged**, no glow | User called v5 glowing AI slop with bad alignment and not full page | Keeping the cinematic glowing scroll page |
| 2026-11-30 | Ranks v2: **Duolingo-style leagues** (Bronze→Diamond) with a visible ladder, playful colors on a dark base | User asked for a more game-like ranks screen | Keeping the plain Rookie→Legend badge list |
| 2026-11-30 | Global theme: **light iOS palette + Inter everywhere**, replace `//` labels with a blue dot, restore cursor keyboard | User asked for a clean iOS-app look and a different font | Keeping the dark brutalist theme and `//` prefixes |

## How to add a decision

Append a row with the date, the decision, the reason, and the rejected alternative. Link to the relevant note. If it is blocked or not yet done, put it in [open-items.md](open-items.md) instead.

## Status

- Verified: all decisions above came from the 2026-11-29 session; see [session-2026-11-29.md](session-2026-11-29.md).
- To confirm: Workers Builds connection and the `rea` repo question.
