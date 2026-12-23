# d-cause-tool

## Done

- Pattern family `lru-evict-cause` (rule K6): oracle, 9 cases, keys, `solve.js` (`solve`, `accepts`, `judge`, `generate`, `replay`), view of template-views section 9 with `replay`, 6 hand-written answers, step added to L04-S05.
- `tests/d/check.mjs`: cause checks, level 1 seeds, `levels` required, 6 cases enough for a cause family, `sort` counts the items of its parts.
- Proof on a copy in `.logs/` (deleted): a `judge` that accepts the belief answer is reported; a `sort` view with items only in its parts passes the view checks.

## Copying the pattern

- A family is a cause family when `solve.js` exports `judge`.
- Oracle input is `{"cases", "answers": [{"case": index, "answer"}]}`; it prints the keys and `verdicts`.
- `expected.json` entry: `answer`, `accepts`, `belief {text, answer}`, `extremes`, `rule`.
- `extremes` here: nothing added, and every place filled with the keys in turn. No extreme may be right on every case.
- At most a third of all possible answers may be right, on every case and seed.
- The check tool lists every answer (up to 2000) from the bound view, for `mark`, `connect`, `place` and `dial` only. Another template needs a branch in `allAnswers`.
- Replay frames are checked by `tests/b/check-view.mjs`, not by this tool.

## Results

- `--line L04`: only the known `systems-metro-model` source failure.
- All families, level 0 and level 1: 53 families, the same one failure.
