# Worker a-journeys

Command: `node tests/journeys/run.mjs [--only newcomer|retry|line-end|saved|types|sideways] [--size 390|1280]`
Files: `tests/journeys/run.mjs` (server, runner, limits), `journeys.mjs` (the six), `player.mjs` (taps).

## Last full run (exit 0)

```
pass   newcomer  390x844
pass   newcomer  1280x800
pass   retry     390x844
pass   retry     1280x800
pass   line-end  390x844
pass   line-end  1280x800
pass   saved     390x844
pass   saved     1280x800
pass   types     390x844
pass   types     1280x800
known  sideways  844x390  mark L01-S06: item:logo, the Run button intercepts the press
known  sideways  844x390  order L01-S02: item:data, the empty stop (place:0) intercepts
known  sideways  844x390  sort L01-S04: item:m1, the Run button intercepts
known  sideways  844x390  place L04-S01: item:t1, the diagram (sm-board-wires) intercepts
known  sideways  844x390  connect L03-S04: the sort step before it, item:R1 can't be tapped
```

(The sideways lines are shortened here.) `trace`, `dial` and `build` had no sideways fault.
`sideways` has one size, so it has no 1280 run; `--size 1280` leaves it out.

## Faults in the game

1. Turned phone, 844x390: cards and tiles under other things, as listed above. Lead B (turned-phone fix).
   Seen through Playwright's hit test only; not checked by eye. Each station stops at its first blocked control,
   so more may follow. Once the fix is on `main`, set `SIDEWAYS_KNOWN = false` in `run.mjs`.
2. Minor, test hook only: `solutionFor` in `systems-metro/game/src/ui/play-host.js` returns `undefined` for a
   family with its own `judge()` (seen with `lru-evict-cause`). The player falls back to `accepts()[0]`.

## How it plays

- No `?hook=1`. It reads the case through `window.__GA__` and works out the answer with the game's own modules.
- `?seed=7` makes the cases the same on every run.
- `retry`, `types` and `sideways` open their station by its address, then press Start.
- "About the same size" (retry): list entries of the new case within max(2, a quarter) of the first.
- A screen counts as up once the pictures in view have loaded (and, for a card, Start shows). Leaving earlier
  cancels the load, which the run would report as a failed request. No error is filtered out.
- Map lines are pressed on their name: the middle of the drawn line's box is empty.

## Not run

No other test suites, no build. No screenshots taken.
