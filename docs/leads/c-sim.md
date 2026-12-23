# Lead C, Simulator

Read `docs/leads/COMMON.md` first. Your worktree: `.worktrees/c-sim`, branch `lead/c-sim`, progress file `docs/progress-c.md`.

## Specs
C1 to C3 in `main-prompt.md`: the Build Under Load model, the `build` template, the eight scenarios of line 13, and the last station of lines 3, 4, 5, 6, 7 and 9.

## Order
1. **Oracle first.** A worker writes `/oracle/sim/model.py` from contract section 6 and rules K7 to K12, from a literal reading, without opening the package's `_writer/gen_gold.py`. It must reproduce `data/expected/rush-hour.json` and `data/expected/availability.json` with 0 differences. A mismatch is a finding: record it under `## Prompt findings` and tell the dispatcher.
2. C1: the model engine in `game/src/sim/`, ported from the oracle, exact decimal or rational arithmetic, equal to the oracle on the gold cases and on 200 seeds. Send `MERGE READY`.
3. C2: the `build` template in `game/src/play/build/` on lead B's `mountBoard`. Until the board reaches you, build the panel (parts, counts, targets, live numbers, Run) on a plain test page under `game/src/sim/_dev/`, then move it onto the board.
4. C3: scenarios. Write them in `/content/lines/L13/` and as the `build` family of each Build Under Load station, in the shapes of contract section 3. Each scenario teaches one trade-off and has at least one passing build and one build that fails each target.

## Extending the model
The base model covers read traffic with a cache. Line 13 and the stations of lines 5, 6, 7 and 9 need more (a connection pool, shards, a queue and its workers, zones). For each extension, in this order: a new K rule with the `systems-metro-model` source and its boundary said plainly, a section in `docs/model-extensions.md`, the Python oracle, cases with keys, then the engine. Keep every extension a simplified steady-state model and label it so. Ask the dispatcher to add the section to the contract amendments.

## Rules of the screen
- "Simplified model" is shown on every `build` screen and ruling.
- The ruling names each target that failed and the rule behind it.
- The player composes by moves on the board (add, remove, step a count), never by picking from worded answers.

## When your specs are done
Tell the dispatcher. It will give you lines of content from lead D's list.
