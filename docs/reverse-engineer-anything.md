---
type: note
title: Reverse Engineer Anything repo
description: "Open question about linking the 'Reverse Engineer Anything' repo (morluto/rea) to TypeArena or the model; what it is and why it is not a dependency."
tags: [open-question, external-tool, flag/pending]
related:
  - index.md
  - open-items.md
  - decisions.md
  - maintenance.md
---

> 🟠 **Pending** — Gunjit asked about this but the meaning is not confirmed. Do not add any dependency until he answers.

# Reverse Engineer Anything repo

## What I found

GitHub search for "reverse engineer anything" returned **`morluto/rea`** — description: *"Reverse engineer anything with agents, from app behavior down to native binaries."* It is a public tool repository owned by another GitHub user.

It does **not** appear in `gunjitdhakar15`'s repos (checked via the GitHub API on 2026-11-29), and it is not referenced anywhere in the TypeArena code.

## What it is not

- Not a dependency of TypeArena.
- Not part of the frontend, Worker, Durable Object or deployment.
- Not something that needs to be "linked" for the game to run or for GitHub to be the source of truth.
- Linking an external agent repo into the model would not automatically give us any ability to reverse-engineer a site; it is a tool someone would have to deliberately set up.

## When it could be useful

If the goal is to study competitor products (Matiks, typer.io) in a systematic automated way — e.g. reproduce their flows or analyze their bundled JS — a reverse-engineering toolkit could be used as a **separate research tool**, with findings written into this vault as notes. It should stay outside the game repo.

## Questions for Gunjit

1. Did you mean `morluto/rea`, or a different "Reverse Engineer Anything" repo? If different, please paste the link.
2. What does "linked with us in the model" mean — added as context to the AI agent, cloned into the workspace, or just documented here?
3. What would we reverse engineer: a competitor site, our own deployed bundle, or something else?
4. Should the answer be "not needed for v1" and we revisit it later?

## Recommendation

Default: **do nothing for v1**. Keep the game independent. If wanted later, add it as a separate research project and record findings in this vault, not as a dependency of TypeArena.

## Status

- Verified: repo search result and absence from Gunjit's repos on 2026-11-29.
- To confirm: all four questions above. See [open-items.md](open-items.md).
