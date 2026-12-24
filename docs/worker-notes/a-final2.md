# a-final2 notes

Turned phone: **not tested**. No point from 1 to 5 was run in a browser. No stills, no code changed.

## Why

The load stayed far above the limit of 20: 52, 55, 38, 36, 62, 59, 99, 68, 82, 77, 68 (10:22 to 10:35). Four 100 s waits, then one 500 s sleep for the other five or six, which had not finished when the step cap (about 40 calls) was reached. No server and no browser session were started.

## Answers

| Point | Answer |
| --- | --- |
| 1 L04-S05 turned, then height only | Not run |
| 2 L01-S06 wrong | Not run |
| 3 L01-S01 with 3 stops | Not run |
| 4 L09-S07 card | Not run |
| 5 L06-S05 `ring-place-cause` replay | Not seen; code read only, below |

## From reading the code (not proof)

- Point 1: `turned()` acts on a width change only, and only with a ruling open; it then calls `settle()`, which does nothing while `.is-replay` is on the board.
- Point 3: the "stops short" sentence is built by `lengths()` in `game/src/play/notes.js` (about line 200). The L01-S01 family is `dns-lookup`.
- Point 5: the first frame (`joining()` in `content/families/ring-place-cause/solve.js`) draws links before–D and D–next and drops before–next, which matches the caption's wording. D is a fixed node in `family.json`, so check in the picture that it looks to be between the two neighbours, not only linked to them. There is no joining frame when `at` is on a node or a key.

## To do

1. Point 1. Script ready and never run (not syntax-checked either): `/private/tmp/claude-502/s/987697445908/scratchpad/a-final2/p1.mjs [step 0|1|2] [first still]`, helpers in `lib.mjs` beside it (session `a-final2`). It uses `?hook=1` and `__sm.jump`, then real clicks, and writes stills 106 to 109.
2. Serve first: `python3 -m http.server 4315 --bind 127.0.0.1 --directory <worktree>/systems-metro/game`.
3. Points 2 to 5.

## Check

`node --test tests/a/*.test.mjs` from the worktree root: 60 pass, 0 fail. No JavaScript changed, so no `node --check`.
