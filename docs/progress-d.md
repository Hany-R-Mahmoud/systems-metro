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
- 2026-12-23: line 1 (9 families, 85 cases, 1800 seeds) and line 2 (11 families, 97 cases, 2200 seeds) written, 0 failures each.
- 2026-12-23: line 4 reviews done. Facts: 15 rules OK, 1 wrong (K404, an expired edge copy still asks the origin). Originality: 156 sentences, 13 flags, 4 of them on gold rules. Fix round running.
- 2026-12-23: lines 1 to 4 reviewed and fixed. Fact reviews: line 1, 29 OK and 3 only partly backed; line 2, 29 OK, 1 partly backed, 1 wrong heading; line 3, 22 OK and 1 partly backed. All fixed. Originality flags fixed: 7, 25 and 10.
- 2026-12-23: harder repeat visits (`level`, `levels`) in every family of lines 1 to 4. Few different harder cases in 100 seeds: `webhook-retry` 18, `ttl-fresh` 23.
- 2026-12-23: `lru-evict` has one tray; it and `evict-compare` export `replay`.
- 2026-12-23: line 5 rules (K501 to K529), eight cards and eleven families written: 97 cases, 2200 seeds. Line 6 rules (K601 to K628), eight cards and twelve designs written.
- 2026-12-23: usage limit stopped three workers at about 19:00; resumed at 20:00, nothing lost.

## Rounds
- L04: rules 1, families 1, reviews 1, fix 1, levels and replay 1.
- L01, L02, L03: rules 1, families 1, reviews 1, fix 1.
- L05: rules 1, families 1, reviews 1, fix 1.
- L06: rules 1, families 1, reviews 1, fix 1.
- L07: rules 1, families 1, reviews 1, fix 1.
- L08: rules 1, families 1, reviews 1, fix 1.
- L09: rules 1, families 1, reviews 1, fixes 1, merged; 5 cause steps merged.
- L10: rules 1, families 1, reviews 1, fixes 1, merged; 3 cause steps merged.

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-23
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- `owf-worker` has no web tools. Workers that must open sources (rules writers, fact and originality reviewers) run as `general-purpose` with `model: "sonnet"`, `effort: "high"`. All others run as `owf-worker`.

- The central hook failed closed three times on `git` calls (`The value of "timeout" is out of range. It must be an unsigned integer`), at a load average near 28. It works again on a later try. Reported to the owner; not edited or bypassed.

## Appendix D — Deferred blockers

| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 | 19 owner images missing (shared) | `assets/` absent | The owner generates them |

## Prompt findings
- Gold rules K2, K3, K4 and K6 (originality review of line 4, `docs/reviews/originality-L04.md`): K2 follows its source's read steps, K3 and K4 share seven words in a row with theirs, K6 names Redis though the rule isn't about it. The gold file is copied unchanged, so the wording waits for the package owner.
- `curriculum.json` L04-S02 "read path": the gold `cache-aside` cases also hold updates and write-through. Title and goal corrected in `content/lines/L04/titles.json`.
- K1 to K4 don't say what a write-through read does on a miss. No gold case has one, so the generator leaves it out.

## Next
- Lines 1 to 8: call steps reviewed, fixed and merged into `lead/d-content`. Cause steps merged: lines 2 to 10 (24 of 24).
- Running: the points in `docs/worker-notes/dispatcher-for-d.md`: lines 2, 3, 6 (`d-content-L04`), lines 7, 8 (`d-content-L05`), replays of L09-S05 and S07 (`d-content-L09`).
- Next: small merge with those and the RFC source fixes (merged here, e6b0093), full check, `MERGE READY`. `81caeb6` is sent as ready. Point 3 (`ring-place-cause`, first frame with links) waits for lead B; findings on lines 9 and 10 wait for the screen play. Then `DONE: D`.
- Per line: commit rules, merge `lead/d-content` in, two family writers, two reviewers, fix, check tool, merge, `MERGE READY`.
- Cards: parts and the plain rule only; the tempting case is left to the board (concept, section 4). Done on lines 1 to 5; writers of later lines are told.
- `lru-evict` and `evict-compare` have `view.replay`. A family that exports `replay` must have the field (amendment 6).
- Cause steps (amendment 4): plan section 8, 27 stations. The hook's timeout error was fixed at its source, and the plan was then written the normal way, with the hook running. Done: check tool and `lru-evict-cause` (L04-S05), the pattern to copy. Order: `docs/briefs/d-cause.md` for L04-S04, S06, S08, then lines 2 and 3, then later lines after their reviews. Those of lines 11 and 12 come last.
- Lines 11 and 12 belong to lead C (amendment 6), except the cause steps of L11-S02, L11-S03 and L12-S08.
- Full checks run only on a committed version in the clean folder `d-content-check` (`.logs/full.sh`), never in a folder where someone is working.
- The hook failed twice with "Child failed" on 2026-12-23, both on a command that commits and then merges; each retry passed. The earlier timeout error has not come back.
- Cards or rulings that use K7 (L09-S07) say that the product holds when parts fail independently. The gold text stays.
