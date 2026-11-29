---
type: note
title: Open items
description: "Unfinished, unverified and parked work for TypeArena v1 and the docs vault - the single list of what to do next."
tags: [status, open-items, flag/pending]
related:
  - index.md
  - decisions.md
  - maintenance.md
  - reverse-engineer-anything.md
  - deployment-cloudflare.md
---

> 🟠 **Pending** — items here are not done or not confirmed. Update this note as they close.

# Open items

## Must do before calling v1 "done"

1. ~~Push the README/docs/error-text change~~ **DONE** — Gunjit pushed it as commit `5290ada` on `main`.
2. **Ship the arena gamification work.** It is written and locally verified on branch `feat/Arena` but not committed or deployed yet. Commit, push, then either let Workers Builds deploy or run `npm run deploy`.
3. **Confirm Workers Builds is connected** to `gunjitdhakar15/typearena` (branch `main`, build `npm run build`, deploy `npx wrangler deploy`). If not, a push updates GitHub but not the live site.
3. **Delete the old secondary deployment** at `typearena.claimed.workers.dev` once the main site is confirmed good. Dashboard: switch account to `kento.nanamiii@protonmail.com` → Workers & Pages → typearena → Settings → Delete Worker. Or log Wrangler into it and run `npx wrangler delete`.
4. **Decide on a custom domain** for the main account (e.g. `arena.<domain>`). Not required to share the workers.dev URL.

## Product / engineering follow-ups

- **Optional login:** Gmail / email / GitHub sign-in is still not implemented. Guest profiles work; the profile is keyed by `accountId`, so login can replace it later. Needs OAuth app credentials (client ID/secret) and Wrangler secrets. Email magic link also needs an email provider choice.
- **Private rooms:** user said this is a separate task — decide whether they stay unrated groups or become 1v1 with invites, and whether they affect keys/rating.
- **Cross-device profiles:** guest identity is per browser; real login would fix this.
- **Anti-cheat:** scores are computed client-side; the Worker now clamps WPM/accuracy, but full server-authoritative scoring is still needed before serious ranked play.
- **Scaling:** the single global Durable Object will need sharding if traffic grows; monitor duration/requests on the free tier.
- **Persistence:** results and settings are local `localStorage` only; no cloud leaderboard yet.
- **UX feedback:** compare against Matiks / typer.io again after real users try it; iterate on visual polish.
- **Mobile and accessibility:** not yet tested in depth.
- **Countdown/race transition test:** verify with real clients, not just simulated sockets.

## Docs vault / maintenance

- Get Gunjit's answers on the questions in [maintenance.md](maintenance.md).
- Decide what "Reverse Engineer Anything repo linked in the model" means — see [reverse-engineer-anything.md](reverse-engineer-anything.md).
- Keep [index.md](index.md) links valid when adding new notes; add a session note for each working day.

## Status

- Verified: items listed here were open as of 2026-11-29.
- To confirm: whether any were closed after these notes were written — ask Gunjit and update.
