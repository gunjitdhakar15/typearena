---
type: note
title: Typing engine
description: "How TypeArena generates passages, measures WPM/accuracy/consistency, and stores solo results and personal bests."
tags: [typing, mechanics]
related:
  - index.md
  - frontend.md
  - what-is-typearena.md
  - multiplayer-protocol.md
---

# Typing engine

## Test configuration

`TestConfig` (referenced in `src/App.tsx:21-27`): `mode` (`time`/`words`/`quote`/`custom`/`zen`), `mode2` (duration or word count), `punctuation`, `numbers`, `customText`. `src/lib/generate.ts` exports `generateText(config)` and `modeLabel(config)`.

## Result shape

`TestResult` in `src/lib/typing.ts:4-18`:
`id`, `wpm`, `rawWpm`, `accuracy`, `consistency`, `seconds`, `chars` (`correct`/`incorrect`/`extra`/`missed`), `chart` (`ChartPoint[]`), `mode`, `mode2`, `timestamp`, optional `isPb` and `timedOut`.

## Formulas (`src/lib/typing.ts`)

| Function | Lines | Formula / behavior |
|---|---|---|
| `calculateWpm` | 35-38 | `round(correctChars / 5 / (seconds / 60))` — standard 5-char word |
| `calculateAccuracy` | 40-43 | `round(correctChars / typedChars * 100)`; returns 100 if nothing typed |
| `calculateConsistency` | 46-54 | `100 - coefficientOfVariation*100` over positive raw-speed samples, clamped 0–100; 100 if fewer than 2 samples |
| `computeCharStats` | 56-69 | Compares target and typed strings; extra = typed beyond target, missed = target beyond typed |
| `getTier` | 22-33 | Rookie 0, Silver 40, Gold 60, Master 80, Diamond 100, Legend 120 WPM |

`ChartPoint` = `{ t, wpm, raw, errors }`; sampled during the test and drawn by `src/components/Graph.tsx`.

## Personal bests and history

`src/App.tsx:83-89`: on solo finish, a result is a personal best if no stored result with the same `mode`/`mode2` has `wpm >=` this result. It is saved through `saveResult` and shown by `src/components/History.tsx`.

## Arena-specific

In a race, the passage comes from the server (`room.passage`, 35 random words) so everyone types the same text. Progress and final stats are computed in the same typing engine and sent to the Durable Object; see [multiplayer-protocol.md](multiplayer-protocol.md).

## Risk noted

Scores are computed client-side and sent to the server. Before any ranked/competitive rollout, add server-side validation — recorded in [open-items.md](open-items.md).

## Status

- Verified in code: `src/lib/typing.ts`, `src/App.tsx` read on 2026-11-29.
- Verified live: stats render correctly in the demo screenshot.
- To confirm: client-side score trust; whether to persist history beyond localStorage.
