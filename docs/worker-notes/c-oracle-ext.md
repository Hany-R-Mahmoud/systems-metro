# c-oracle-ext notes

Status: done. Nothing left over.

## What is there
- `oracle/sim/model.py`: `report(case, build)`, `solve(case)`, one function per kind, `run_family`. `judge` was not in the brief and is not written.
- `oracle/families/rush-*.py` (14). Cases on standard input; `--report` prints reports in the same `{family, answers}` envelope.
- `oracle/sim/hand_cases.json` (26 cases) and `check_hand.py`, which also checks that the base report's `pass` matches `solve` on the gold rush-hour cases.
- `content/knowledge/L13.json`: K1301 to K1320.

## Readings chosen (compare with the engine)
1. A `limit` whose decimal never ends is cut half up, like `values`. The spec only names `values` and `actual`. Only `limiter.storeCapacity` can hit this.
2. After cutting to 12 places, trailing zeros are dropped.
3. `fleet`: the biggest kind is the one with the larger `capacityRps` among kinds with a count above 0.
4. `shortener` with 0 database copies: `dbLoad` is false even when `dbNodeRps` fits one node.
5. `notify` without record nodes: `record` is true with actual "0" and limit "0"; its `op` stays `>=`.
6. Rule `url` points at `docs/model-extensions.md`, where the sentences are. The source entry keeps the `data/contract.md` URL from the data file.

No legal build divides by zero: every count used as a divisor has `min` 1 or a stated 0 case.

## Checks
- `python3 oracle/sim/check_gold.py`: rush-hour 9 and availability 9, 0 differences.
- `python3 oracle/sim/check_hand.py`: base 9 and 13 kinds x 2, 0 differences.
- `L13.json` parses with 20 rules.
- Only `rush-hour.py` was run as a script; the other 13 are the same file with another family name.
