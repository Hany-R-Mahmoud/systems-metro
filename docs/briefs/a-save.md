# Brief a-save

Goal: the transfer code samples and keys first, then the save and transfer engine that matches them.
Files you own: `content/transfer-code.json`, `systems-metro/game/src/save.js`, `systems-metro/game/src/seq/transfer.js`, `systems-metro/tests/save.test.mjs`, `systems-metro/tests/transfer.test.mjs`, `systems-metro/tools/transfer_oracle.py`.
Spec: `docs/plan-a.md` sections 4 and 5; `data/contract.md` section 7.
Reuse (the owner's own MIT code; port the logic, rename to this game's terms): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/agent-book-game/agent-book-game/game/src/save.js`, `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/agent-book-game/agent-book-game/game/src/seq/transfer.js`, format file `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/agent-book-game/data/expected/transfer-code.json`.
Order, and keep to it:
1. `systems-metro/tools/transfer_oracle.py` (standard library only) builds `content/transfer-code.json`: `format`, `canonicalJson`, at least four `samples` ({progress, code}) with real station ids from `data/curriculum.json` (one empty save, one with one step, one with several lines, one with `best` and `seen`), `mergeRule`, one `merged` with `mergedCode` from two samples, and `rejects` (wrong checksum, wrong prefix, prefix of another game, empty, truncated, valid checksum over a wrong shape, a `__proto__` key, an unknown newer `v`), each with the reason.
   Payload: `{ "v": 1, "done": [...], "best": {...}, "seen": [...] }`, sorted keys, no spaces, UTF-8, `SM1-` prefix, crc32 as 8 lowercase hex.
2. `transfer.js`, pure, no DOM and no storage: `encode(save)`, `decode(code)` returning `{ ok, data }` or `{ ok: false, error }`, `merge(local, incoming)`, `summary(data)` returning `{ stations, steps, families }` counts for the screen. Bad input never throws. Refuse codes over 64 KB before parsing. `best` holds integers 1 to 9.
3. `save.js`: `KEY`, `blankSave()`, `createStore(storage?)` returning `{ read(), write(update), onChange(fn), isSaved(), issue() , scratch(on, from?) }`. Reads again before each write, so a second tab's progress is kept: `done` and `seen` merge as unions. Drops only fields of the wrong type. A corrupt save is reported by `issue()` and never overwritten without `{ replaceCorrupt: true }`; a newer version is never overwritten. Works when storage throws (private mode). No access to `localStorage` at import time, so Node can import it.
4. Tests: every sample, the merge, every reject, two tabs, storage that throws, corrupt and newer saves.
Done when: the oracle's file, the JavaScript and the tests agree.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-save`, branch `a/save`. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.

Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 40 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-save.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-save.md`.
