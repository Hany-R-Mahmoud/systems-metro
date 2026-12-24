# Systems Metro: lead D (Content) progress

## Tasks
- [x] P1: plan, red-team, gold oracles equal to the four gold keys
- [x] D1: line 4, the slice
- [x] D2: lines 1, 2, 3
- [x] D3: lines 5, 6, 7
- [x] D4: lines 8, 9, 10
- [x] D5: lines 11, 12, built by lead C (amendment 6)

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
- Cause steps of all lines: build 1, one play-through on the screen by lead C, fix rounds 1 (`d-play-fix-*.md`), then one check of every replay mark against its goal.
- Sentences for wrong answers (amendment 8): build 1, wording 2 after lead A's looks (length, a wrong card).
- Retry size (amendment 9): three families 1, engine 1.
- Lines 11 and 12: lead C's rounds are in `docs/progress-c.md`.

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-23
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- `owf-worker` has no web tools. Workers that must open sources (rules writers, fact and originality reviewers) run as `general-purpose` with `model: "sonnet"`, `effort: "high"`. All others run as `owf-worker`.

- The central hook failed closed three times on `git` calls (`The value of "timeout" is out of range. It must be an unsigned integer`), at a load average near 28. It works again on a later try. Reported to the owner; not edited or bypassed.

## Appendix D — Deferred blockers

| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 | CLOSED 2026-12-23: 19 of 19 owner images arrived | root `PROGRESS.md` | - |

## Prompt findings
- Gold rules K2, K3, K4 and K6 (originality review of line 4, `docs/reviews/originality-L04.md`): K2 follows its source's read steps, K3 and K4 share seven words in a row with theirs, K6 names Redis though the rule isn't about it. The gold file is copied unchanged. Since amendment 10 players read the review's wording from `content/knowledge/L04.json` (`rewords`); the package itself still needs the correction.
- `curriculum.json` L04-S02 "read path": the gold `cache-aside` cases also hold updates and write-through. Title and goal corrected in `content/lines/L04/titles.json`.
- K1 to K4 don't say what a write-through read does on a miss. No gold case has one, so the generator leaves it out.

## Next

- Nothing open. The last piece was amendment 11: K3, K4, K7 and K9 to K12 say what they leave out, for players only (`content/knowledge/L04.json`); K1107 left `crack-cost`.
- After the run: 157 rules of lines 1 to 13 are marked `simplified` without a `boundaryNote` (112 on lines 1 to 10). The game shows no such note; `tests/d/check.mjs` asks for one only in reworded gold rules.
- After `DONE: D`: only what the owner's gate, lead A's phone looks or lead B's turned-phone fix ask of these files.
