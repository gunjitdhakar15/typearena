---
type: note
title: Deployment on Cloudflare
description: "Where TypeArena is hosted: accounts, live URL, version IDs, Wrangler config, free-tier limits, and cleanup of the old deployment."
tags: [deployment, cloudflare, flag/key]
related:
  - index.md
  - system-architecture.md
  - durable-object.md
  - github-source-of-truth.md
  - commands.md
  - open-items.md
---

> 🔵 **Key note** — the live game is on Gunjit's **main** Cloudflare account, not the secondary one.

# Deployment on Cloudflare

## Current live state (verified 2026-11-29)

| Item | Value |
|---|---|
| Live URL | https://typearena.gunjit15.workers.dev |
| Cloudflare account | `gunjit15@gmail.com` (main) |
| Worker name | `typearena` |
| Version ID | `fb370df2-4e75-4f4d-998c-301b1f968056` |
| Bindings | `ASSETS` (static files), `ARENA` (Durable Object) |
| Homepage check | Loaded "TypeArena — Typing Arena & Live Races" |
| Multiplayer check | Two simulated players matched into room `MC9VZ` |

## Earlier deployment (secondary account, still live)

- URL: https://typearena.claimed.workers.dev
- Account: `kento.nanamiii@protonmail.com`, Account ID `20906fd805af8adb97e1811f21d3716b`.
- It is a separate, isolated copy: separate Durable Object, no shared players.
- Cleanup is **open** — delete from the Cloudflare dashboard while signed into that account, or run `npx wrangler delete` after logging into it. See [open-items.md](open-items.md).

## Deploy commands

```powershell
npm run build          # tsc --noEmit && vite build → dist/
npm run deploy         # build + wrangler deploy (goes to the logged-in account)
npx wrangler tail      # live logs
npx wrangler rollback  # revert to previous Worker version
npx wrangler whoami    # which account is active
```

Expected deploy output: `Uploaded typearena`, `Deployed typearena triggers`, a `workers.dev` URL and a Version ID.

## Automation

Intended setup: Cloudflare **Workers Builds** connected to the GitHub repo (branch `main`, build command `npm run build`, deploy command `npx wrangler deploy`). Then every push auto-deploys. **To confirm** whether this was actually connected — see [open-items.md](open-items.md). If not connected, deploys remain manual via `npm run deploy`.

## Free tier (checked 2026-11-29)

| Resource | Free allowance |
|---|---|
| Worker requests | 100,000/day; static asset requests free/unlimited |
| Durable Objects | SQLite only on free plan; 100,000 requests/day; 13,000 GB-s/day duration |
| WebSocket messages | Incoming messages counted 20:1 for billing; outgoing free |
| Storage | 5 GB total, 5M row reads/day, 100k rows written/day |

One always-connected object uses about 10,800 GB-s/day, so the duration allowance is comfortable for a small game.

## Custom domain

Optional: Cloudflare dashboard → Workers & Pages → typearena → Settings → Domains & Routes → Add. HTTPS/WSS is automatic and the client adapts to the host with no code change.

## Status

- Verified live: main-account URL and WebSocket matchmaking on 2026-11-29.
- Verified in docs: Cloudflare pricing/limits pages read on 2026-11-29.
- To confirm: Workers Builds connection; old secondary deployment cleanup; custom domain decision.
