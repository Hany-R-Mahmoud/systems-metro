# Systems Metro: lead D (Content) progress

## Tasks
- [ ] P1: plan, red-team, gold oracles equal to the four gold keys
- [ ] D1: line 4, the slice
- [ ] D2: lines 1, 2, 3
- [ ] D3: lines 5, 6, 7
- [ ] D4: lines 8, 9, 10
- [ ] D5: lines 11, 12

## Phase notes
- 2026-12-23: spec, contract, amendment 1 and lead brief read.

- 2026-12-23: gold oracles equal the gold keys, 0 differences in 41 cases (cache-aside 8, ttl-fresh 12, lru-evict 12, availability 9); re-run by the lead.
- 2026-12-23: red-team done (`docs/red-team-d.md`); findings applied in `docs/plan-d.md` section 7. Views follow lead B's `docs/template-views.md` (f3f7479 on `lead/b-board`); the `play(c)` proposal is withdrawn.
- 2026-12-23: line 4 rules (K401 to K416), cards S01 to S08 and designs committed on `d/L04` (`042280b`).
- 2026-12-23: line 1 rules (K101 to K132), nine cards and designs committed on `d/L01`. `answer.js` isn't built yet: the `judge` part of the check comes last (dispatcher).
- 2026-12-23: check tool and gold families done: `node tests/d/check.mjs` 4 families, 41 cases, 800 seeds, 0 failures (re-run by the lead). `judge` and `check-view` parts print SKIPPED until lead B's files are on `main`.
- 2026-12-23: line 2 rules (K201 to K231), nine cards and eleven family designs committed on `d/L02`.
- 2026-12-23: line 3 rules (K301 to K323), eight cards and twelve designs committed on `d/L03`; goals of L03-S04 and L03-S08 corrected in `titles.json`.
- 2026-12-23: line 4 families written (8 families, 77 cases, 1600 seeds), views judged with lead B's `answer.js`. Line 1 families a written (5).
- 2026-12-23: `judge` and `check-view` are on (`02d4de5`). Line 4: 8 families, 77 cases, 1600 seeds, 8 stations, 0 failures, both parts included; a label made too long on purpose was caught.

## Rounds
- L04: rules 1, families 1.
- L01: rules 1, families 1.
- L02, L03: rules 1.

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-23
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- `owf-worker` has no web tools. Workers that must open sources (rules writers, fact and originality reviewers) run as `general-purpose` with `model: "sonnet"`, `effort: "high"`. All others run as `owf-worker`.

## Appendix D — Deferred blockers

| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 | 19 owner images missing (shared) | `assets/` absent | The owner generates them |

## Prompt findings
- K1 to K4 don't say what a write-through read does on a miss. No gold case has one, so the generator leaves it out.

## Next
- Running: L04 fact and originality reviews (`d-content-L04`), L02 families a and b, L01 families b.
- Waiting for slots, in this order: L04 fix, L03 families a (S01 to S03 and `sticky-cookie`, `d-content-L03`) and b (`hash-route`, S05 to S08, `d-content-L03b`), L01 reviews, L02 reviews, then rules for lines 5, 6, 7.
- Per line: commit rules, merge `lead/d-content` in, two family writers, two reviewers, fix, check tool, merge, `MERGE READY`. Line 4 goes first at every step.
- Concept gate is with the owner; it may add second steps to some stations. Don't start on that before the dispatcher sends it.
- Amendment 2: lead C writes the `rush-hour` stations, cards included.
- Lines unassigned: 5 to 12. Running: 4, 1, 2, 3. Merged: gold families.
