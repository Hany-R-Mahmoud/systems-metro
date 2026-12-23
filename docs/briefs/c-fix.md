# c-fix

Goal: apply the content review to the rules, stations, families and oracle. About 40 tool calls.

Worktree (work only here): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/c-sim-fix`, branch `c/fix`.
Files you own: `content/knowledge/L13.json`, `content/lines/L13/`, `content/lines/L03|L04|L05|L06|L07|L09/*-S09.json`, every `content/families/rush-*/family.json`, `content/families/rush-chat/cases.json` and `expected.json`, `oracle/sim/model.py`, `oracle/sim/hand_cases.json`, `oracle/sim/check_hand.py`, `docs/worker-notes/c-fix.md`. Another worker is changing `model.js` and every `solve.js` now: don't touch or read them.

Read: `docs/worker-notes/c-review.md`; `docs/model-extensions.md` (changed today: rules K1304, K1305, K1308, K1309, K1311, K1313, K1317, K1320, model `chat`, and "Base model in `report`"); `docs/plan-c.md` section 10.

Do:
1. Rules: bring `L13.json` in line with the spec's sentences; fix the source summary; give K1311 a misconception that fits its new meaning (extra workers always add speed).
2. Oracle: model `chat` (`activeWorkers`, `delivery` with K1311, no `ordered`) and the base `report` checks `appCapacity` and `dbCapacity` as the spec now says. Update the hand cases of `chat` by hand. Run `check_gold.py` and `check_hand.py`.
3. `rush-chat`: 4 checks. Rework the cases: one with more workers than partitions fails `delivery` because the extra workers are idle; one passing; one failing each check alone. `expected.json` from the oracle. Keep the count ranges of `view.parts` as they are. Card: order caps the speed at one worker per partition.
4. Apply every medium and low finding of the review in the files you own, with its corrected text or a better one, except: K7 and K11 (gold data) and `curriculum.json` goals; leave those. For the findings on shown answers: `rush-hour` `appCapacity` and `dbCapacity` get the unit `req/s` and sentences about load ("The app servers take {actual} req/s and {limit} req/s arrive."); `rush-pool` `enough` gets `"hideLimit": true` and a sentence that may name both numbers, since it shows after Run; `rush-notify` `record` gets `"needs": "recordNodes"`. In any other family where a live limit is a number the player should work out, add `hideLimit` too, and list it.
5. `rush-shortener`: make the opening case one with many writes, if one of the cases with 800 writes a second starts close to a passing build. Put `first` inside the step in every station.
6. Card points stay at 3 to 6, at most 160 characters each; one idea each; your own words; no em dashes, no slogans.
7. Run `python3 tests/c/check_stations.py`. `tests/c/check_families.mjs` will differ for `rush-chat` until the engine change lands: run it for the other families only.

Rules: no git commits, no sub-agents, no browsers, no web, no `pkill`/`killall`. Read files with Read; simple single commands with absolute paths. Nobody opens the repository named in `data/owner-words.md`.
After about 45 tool calls stop, write what remains in your notes and report.
Report in 12 lines or fewer: done or not, files touched, check results, findings not applied and why.
