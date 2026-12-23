# Content lines 11 and 12 (lead C, taken from lead D)

Read this with the lead D brief your prompt names (`docs/briefs/d-rules.md`, `d-families.md`, `d-facts.md`, `d-originality.md` or `d-fix.md`) and `docs/plan-d.md`. Those are binding. Where this file differs, this file wins: it holds lead D's later points.

Line 3 is the finished pattern: `content/knowledge/L03.json`, `content/lines/L03/`, its families, oracles and `tests/d/answers/` files.

1. A card shows the parts and the plain rule only. No answer to the tempting case and no coaching line. This replaces "the last one points at the mistake the challenge tests" in `docs/plan-d.md` section 2, point 5.
2. `generate(seed, tag, level = 0)`. `family.json` has `levels`: one line on what level 1 tightens, or `same`. Run seeds 0 to 99 at level 1 against the oracle and give the result in your report.
3. A case `note` says what the case tests, never its answer. Starting states and simplifications of the game are shown on the board.
4. No `view.replay` for now.
5. Every rule names the exact heading of a section you opened and read. Nobody opens the repository named in `data/owner-words.md` or its site.
6. Leave out the cause steps of L11-S02, L11-S03 and L12-S08. They wait for the owner. The stations themselves are written.
7. Rule ids: K1101 and up for line 11, K1201 and up for line 12.
8. Do not edit `tests/d/check.mjs`, the lead D briefs or `docs/plan-d.md`. If one is wrong, say so in your report.
9. If the machine is busy, an oracle may hit the check tool's 60 second limit (`ETIMEDOUT`). Run that family once more on its own before you change anything.
