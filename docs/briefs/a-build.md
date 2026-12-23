# Brief a-build

Goal: the content build tool and the run-time content loader, with answer comparison and case picking.
Files you own: `systems-metro/tools/build-content.mjs`, `systems-metro/game/src/content.js`, `systems-metro/game/src/seq/compare.js`, `systems-metro/game/src/seq/pick.js`, `systems-metro/tests/content.test.mjs`, `systems-metro/tests/compare.test.mjs`, `systems-metro/tests/pick.test.mjs`, `systems-metro/tests/fixtures/`.
Spec: `docs/plan-a.md` sections 3 to 6; `data/contract.md` sections 3, 4 and 7. Look at every file in `data/cases/` and `data/expected/` for real shapes.
1. `build-content.mjs [--content <dir>] [--out <dir>] [--check]`: reads `/content/` at the worktree root (`knowledge/*.json`, `lines/<line>/<station>.json`, `families/<family>/`, `transfer-code.json` not copied) and `data/curriculum.json`; checks the shapes of contract section 3 and prints each problem as `file: problem`; copies what the game needs into `systems-metro/game/content/` (not `expected.json`, not oracles); writes `index.json` with the curriculum, the station ids that have content, the families with their template and tags, and a `version` hash of everything copied. The output is the same bytes for the same input. Missing stations are listed as a count and are not an error unless `--strict`. It deletes only its own output folder.
   Checks: 3 to 6 points of at most 160 characters; every rule id resolves and has a source with an `https://` url (or the `systems-metro-model` source); link ends exist in `nodes`; `piece` is one of contract section 5; every step's family exists and has at least one case with the step's `tag`; the template is one of the eight; station id and folder agree with the curriculum.
2. `content.js`: `loadContent(base, { fetchJson, importModule } = browser defaults)` as in plan section 6. Loads `index.json` first, everything else on demand and once. A failed load rejects with a clear message and can be tried again.
3. `compare.js`: `matches(answer, key)` exactly as contract section 3.4: booleans and integers exact; decimal strings and numbers within 1e-9 absolute; lists in order unless the key object says `"orderMatters": false`; objects by key, ignoring `id`, `rule`, `note` and `orderMatters` in the key. A missing or extra item is a mismatch. `connect` answers are lists of pairs.
4. `pick.js`: `hashSeed(...parts)` and `pickCase(family, tag, seed, attempt)` as plan section 6 says.
5. Tests use small fixtures you write in `tests/fixtures/` (made-up neutral data, one family) and the real gold files read from `data/`: every gold key matches itself, and each fails when one value is changed.
Other leads fill `/content/`; it may be missing or half full when you run. The tool must cope.
Done when: `node systems-metro/tools/build-content.mjs --content systems-metro/tests/fixtures/content --out <a temp folder>` works and your tests pass.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-build`, branch `a/build`. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.

Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 40 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-build.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-build.md`.
