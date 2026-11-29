---
type: note
title: Maintaining this vault
description: "How Gunjit and Claude keep the TypeArena OKF vault accurate, linked and useful: roles, cadence, rules and open questions for Gunjit."
tags: [process, maintenance, flag/key]
related:
  - index.md
  - commands.md
  - decisions.md
  - open-items.md
  - session-2026-11-29.md
---

> 🔵 **Key note** — read this before adding notes. The vault only works if both of us maintain it the same way.

# Maintaining this vault

## Open folder in Obsidian

**File → Open folder as vault → `D:\Projects\01CRIX\docs`**. The vault is also in Git, so commit docs changes with the code they describe.

## Roles

**Claude**
- Write/update notes **as work happens**, not only at the end.
- One topic per note; keep filenames kebab-case.
- Keep the five-key frontmatter valid and every `related:` path relative and existing.
- Add back-links both ways: hub links to node, node links to hub.
- Update [index.md](index.md) when a note is added, and [open-items.md](open-items.md) when something is pending or closed.
- Flag important notes only (🔵 key, 🟠 pending, 🔴 bug, 🟢 shipped).
- Record decisions in [decisions.md](decisions.md) with date, reason and rejected alternative.

**Gunjit**
- Make product/platform calls (what goes in v1, account/domain choices, whether to use `rea`).
- Do the browser-only steps (Cloudflare/GitHub logins, authorizations, deleting old Worker).
- Review the notes after each session and correct anything that is wrong or missing.
- Tell Claude the cadence you want (per session? per feature? per decision?).

## Cadence

| When | Update |
|---|---|
| Each working session | Add `session-YYYY-MM-DD.md`, link from [index.md](index.md) |
| Each decision | Append to [decisions.md](decisions.md) |
| Each command with a notable result | Log in the session note; reference [commands.md](commands.md) |
| Something becomes blocked/pending | Add to [open-items.md](open-items.md) |
| Something ships | Mark 🟢 shipped / remove from open items |

## OKF rules (from Gunjit's vault rules)

1. Five frontmatter keys: `type`, `title`, `description`, `tags`, `related`.
2. `related` entries are **relative paths that exist**.
3. Filenames: kebab-case, no spaces — links never break.
4. Body links: relative markdown `[text](path)` — resolves in Obsidian and on GitHub.
5. Code references: repo-relative path + line numbers, with the date read.
6. Each note ends with a **Status** block: verified in code / verified live / to confirm.
7. Colour flags only on important notes; flagged note gets a coloured callout at the top.

## Questions for Gunjit (please answer)

1. Is this OKF shape exactly what you want for this project, or should it mirror a specific room in `E:\Stapubox Vault\Stapubox` more closely?
2. Should the docs live only in this repo, or also be mirrored into the Stapubox vault?
3. Do you want me to update notes automatically after every session, or only when you ask?
4. What does "Reverse Engineer Anything repo linked with us in the model" mean — see [reverse-engineer-anything.md](reverse-engineer-anything.md)?
5. Should v1 be shared publicly now, or after the custom domain and cleanup in [open-items.md](open-items.md)?

## Status

- Verified: rules copied from `E:\Stapubox Vault\Stapubox\home\index.md` and the memory note `log-everything-in-obsidian.md` on 2026-11-29.
- To confirm: Gunjit's answers to the five questions above.
