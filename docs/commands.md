---
type: note
title: Command reference
description: "Every command used in the TypeArena build/launch, with what it does, why it is needed, and what output to expect."
tags: [reference, commands, flag/key]
related:
  - index.md
  - deployment-cloudflare.md
  - github-source-of-truth.md
  - maintenance.md
---

> 🔵 **Key note** — copy/paste reference. Gunjit runs these; Claude explains and verifies.

# Command reference

## Local development

| Command | What / why | Expected output |
|---|---|---|
| `npm install` | Install dependencies from `package-lock.json` | `added N packages` |
| `npm run dev` | Start Vite UI on port 5173 | `VITE v8.4.0 ready` + `http://localhost:5173` |
| `npm run server` | Legacy local Node WebSocket server on port 3000 | Node server listening |
| `npm run dev:all` | Both UI and local arena together | Two colored log streams |
| `npm run dev:cloud` | Local Cloudflare simulation | `Ready on http://localhost:8787` |
| `npm run build` | Type-check + build `dist/` | `✓ built`, ~3 assets |

## Deploy / inspect Cloudflare

| Command | What / why | Expected output |
|---|---|---|
| `npm run deploy` | Build + upload to Cloudflare | `Uploaded typearena`, URL, Version ID |
| `npx wrangler deploy` | Deploy already-built code | Same as above |
| `npx wrangler whoami` | Check which Cloudflare account is active | Email + Account ID |
| `npx wrangler login` | Switch Cloudflare account (browser) | `Successfully logged in` |
| `npx wrangler tail` | Stream live Worker logs | Request log lines |
| `npx wrangler rollback` | Revert to previous version | New active version |
| `npx wrangler delete` | Delete Worker from the *current* account | Deletion confirmation |

## Git / GitHub

| Command | What / why | Expected output |
|---|---|---|
| `git status` | See staged/unstaged/untracked files | Branch + file list |
| `git init -b main` | Initialize repo on `main` (one time) | `Initialized empty Git repository` |
| `git add <files>` | Stage specific files — never `git add .` | (silent) |
| `git commit -m "..."` | Save staged changes | `[main <hash>] message` |
| `git remote add origin <url>` | Link local repo to GitHub (one time) | (silent) |
| `git push -u origin main` | First push; sets upstream | `Branch 'main' set up to track...` |
| `git push` | Later pushes | `main -> main` |
| `git log --oneline -3` | Show recent commits | Hash + messages |
| `gh auth login` | Optional CLI login; not needed for browser push | `Logged in to github.com` |
| `gh repo create ... --push` | Alternative: create + push in one command | Repo URL |

## Land-and-deploy script

`scripts/land-and-deploy.ps1` (Windows/PowerShell) and `scripts/land-and-deploy.sh` (Git Bash) automate the safe land flow:

```powershell
.\scripts\land-and-deploy.ps1              # merge current feature into main + push
.\scripts\land-and-deploy.ps1 -Deploy      # also run npm run deploy
.\scripts\land-and-deploy.ps1 -Feature feat/assets -Deploy
```
```bash
./scripts/land-and-deploy.sh               # merge current feature into main + push
./scripts/land-and-deploy.sh deploy        # also run npm run deploy
```

Safety rules baked in:
- refuses to run on `main`, `master`, `sb-staging` or `sb-prod`
- refuses if the working tree is dirty
- never force-pushes; never merges `main` into the feature branch
- deploy is opt-in (`-Deploy` / `deploy` argument)

## Docs vault

- Open `D:\Projects\01CRIX\docs` as an Obsidian vault.
- New session: create `session-YYYY-MM-DD.md`, link it from [index.md](index.md), and add back-links.
- Commit docs with the code: `git add docs/...` then commit/push.

## Status

- Verified: commands were run during 2026-11-29 session with the described results (see [session-2026-11-29.md](session-2026-11-29.md)).
- To confirm: exact Workers Builds settings in the Cloudflare dashboard.
