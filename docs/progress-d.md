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

## Rounds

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
- Running: L04 families a and b; L01 families a and b; rules and cards for L03.
- Waiting for slots: L02 families a (design sections 1 to 6, `d-content-L02`) and b (7 to 11, `d-content-L02b`); L04 reviewers as soon as both L04 family sets are in.
- Per line: commit rules, merge `lead/d-content` in, two family writers, two reviewers, fix, check tool, merge, `MERGE READY`. Line 4 goes first at every step.
- Views are tested with `judge` when lead B's `game/src/play/answer.js` is on `main`.
- Amendment 2: lead C writes the `rush-hour` stations, cards included.
- Lines unassigned: 5 to 12. Running: 4, 1, 2, 3. Merged: none.
