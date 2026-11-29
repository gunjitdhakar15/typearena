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

1. **Push the pending change.** README rewrite, `docs/demo.png`, `.gitignore` (`server/`) and the socket error-text fix were written locally on 2026-11-29 but not committed/pushed at the time of writing.
   ```powershell
   git add README.md docs src/lib/multiplayer.ts .gitignore
   git commit -m "docs: refresh README with demo, add OKF vault, fix socket error text"
   git push
   ```
2. **Confirm Workers Builds is connected** to `gunjitdhakar15/typearena` (branch `main`, build `npm run build`, deploy `npx wrangler deploy`). If not, a push updates GitHub but not the live site.
3. **Delete the old secondary deployment** at `typearena.claimed.workers.dev` once the main site is confirmed good. Dashboard: switch account to `kento.nanamiii@protonmail.com` → Workers & Pages → typearena → Settings → Delete Worker. Or log Wrangler into it and run `npx wrangler delete`.
4. **Decide on a custom domain** for the main account (e.g. `arena.<domain>`). Not required to share the workers.dev URL.

## Product / engineering follow-ups

- **Anti-cheat:** scores are computed client-side; add server-side validation before any ranked/competitive mode.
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
