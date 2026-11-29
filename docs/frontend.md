---
type: note
title: Frontend
description: "React frontend of TypeArena: entry files, App state, component map, keyboard shortcuts and local persistence."
tags: [frontend, react]
related:
  - index.md
  - system-architecture.md
  - typing-engine.md
  - multiplayer-protocol.md
---

# Frontend

The frontend is a React 18 + TypeScript + Vite SPA. It runs entirely in the visitor's browser; it never touches a database directly.

## Entry and shell

- `index.html:11-15`: title, fonts (DM Sans, JetBrains Mono, Space Grotesk), `<div id="root">`, `<script src="/src/main.tsx">`.
- `src/main.tsx`: mounts `<App />` into `#root`.
- `src/styles.css`: all styling (dark UI with amber accent, as seen in [demo.png](demo.png)).

## App state (`src/App.tsx:29-47`)

| State | Purpose |
|---|---|
| `screen` | One of six screens (see [what-is-typearena.md](what-is-typearena.md)) |
| `config` | `TestConfig`: mode, mode2, punctuation, numbers, customText (`:21-27`) |
| `text` | Current passage, from `generateText(config)` |
| `restartKey` | Incremented to remount/reset `TypingTest` |
| `result`, `results` | Current solo result and localStorage history |
| `name`, `theme`, `settings` | Player display name, theme ID, behavior settings |
| `settingsOpen`, `historyOpen`, `paletteOpen` | Drawer/modal visibility |
| `ws`, `room`, `playerId`, `codeInput`, `arenaError` | Multiplayer state |

## Component map

| File | Role |
|---|---|
| `src/components/ConfigBar.tsx` | Mode/time/toggle selection; links to Arena, History, Settings |
| `src/components/TypingTest.tsx` | Typing input, live stats, timer, chart sampling; used for solo and arena |
| `src/components/CombatRace.tsx` | Live race lanes for all players |
| `src/components/Lobby.tsx` | `ArenaMenu`, `RoomLobby`, `Searching` screens |
| `src/components/Results.tsx` | `Results` (solo) and `RoomResults` (standings + rematch) |
| `src/components/Graph.tsx` | SVG speed-over-time chart |
| `src/components/SettingsDrawer.tsx` | Theme and behavior settings |
| `src/components/CommandPalette.tsx` | `Esc` action palette |
| `src/components/History.tsx` | Local result history |

## Key flows in code

- Socket opened once on mount (`src/App.tsx:51-69`): `room` → set room + screen, `joined` → set playerId + screen, `searching`/`cancelled`/`error` → corresponding screens.
- Solo finish (`:83-89`) computes personal-best flag and saves via `saveResult`.
- Arena progress (`:91-93`) sends `{type:'progress', wpm, rawWpm, accuracy, progress}`.
- Arena finish (`:95-101`) sends `{type:'finish', result:{wpm,rawWpm,accuracy,consistency}}` and saves a result with mode `arena`.
- Keyboard (`:103-127`): `Tab` then `Enter` restarts; `Esc` closes overlays or opens the command palette / returns from arena.
- Command palette actions (`:151-157`): restart, settings, history, enter arena, back to test.

## Local storage

`src/lib/storage.ts` exposes `getName`, `setName`, `getSettings`, `setSettings`, `getTheme`, `setTheme`, `loadResults`, `saveResult`. No account or server database is involved.

## Status

- Verified in code: `src/App.tsx`, `src/lib/typing.ts`, component list as of 2026-11-29.
- Verified live: solo screen renders; screenshot saved as [demo.png](demo.png).
- To confirm: mobile layout quality and accessibility; visual polish compared with Matiks/typer.io.
