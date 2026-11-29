---
type: note
title: GitHub as source of truth
description: "The TypeArena repo, branch and commit history, and the workflow that makes GitHub - not the PC - the canonical source."
tags: [github, git, workflow]
related:
  - index.md
  - deployment-cloudflare.md
  - commands.md
  - decisions.md
  - open-items.md
---

# GitHub as source of truth

## Repo facts (checked 2026-11-29)

| Item | Value |
|---|---|
| Repo | https://github.com/gunjitdhakar15/typearena (public) |
| Branch | `main` |
| Remote | `origin` → `https://github.com/gunjitdhakar15/typearena.git` |
| Initial commit | `f86bbdf chore: initial TypeArena v1` |
| Git identity | `gunjitdhakar` / `gunjit15@gmail.com` |
| Working copy | `D:\Projects\01CRIX` |

Note: the account is `gunjitdhakar15` (not `gunjitdhakar`). An earlier guess at the URL 404'd; the remote above is the correct one.

## Why GitHub is canonical

- `wrangler deploy` originally uploaded directly from the PC — GitHub was not involved, and the local folder was the only copy of the source.
- After the switch, the repo is the record: local folder is just a working copy. If the PC dies, the code survives.
- Pushes to `main` are intended to trigger Cloudflare Workers Builds so deploys come from GitHub; confirm in [open-items.md](open-items.md).

## Daily workflow

```powershell
cd D:\Projects\01CRIX
git status
git add <specific-files>          # never git add .
git commit -m "feat: what changed"
git push                          # upstream is set to origin/main
```

`git push -u origin main` was the initial command; `-u` set upstream, so plain `git push` works now. First push used the browser sign-in popup (Git Credential Manager); `gh auth login` is optional and was not required.

## Files in the repo

`src/**`, `worker/**`, `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `wrangler.jsonc`, `README.md`, `.gitignore`, `docs/**`. Ignored: `node_modules/`, `dist/`, `.wrangler/`, `.env*`, `server/` (legacy local Node server).

## Pending change

On 2026-11-29 a README rewrite, demo image, `.gitignore` update and socket error-text fix were written locally but **not yet committed/pushed** at the time these notes were created. See [open-items.md](open-items.md).

## Status

- Verified: `git status` clean except that pending change; remote and commit id confirmed.
- Verified live: repo page loads on GitHub and lists the expected files.
- To confirm: Workers Builds connection; whether the pending change was pushed after this note was written.
