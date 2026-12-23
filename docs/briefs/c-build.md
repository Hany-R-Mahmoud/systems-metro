# c-build

Goal: the `build` play template on a plain test page. The player composes a system by adding, removing and stepping parts, sees live numbers, and presses Run. About 40 tool calls.

Worktree (work only here): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/c-sim-build`, branch `c/build`.
Files you own: `systems-metro/game/src/play/build/` (`index.js`, `build.css`, helpers), `systems-metro/game/src/sim/_dev/`, `docs/worker-notes/c-build.md`. Don't write `systems-metro/game/src/sim/model.js`: another worker is writing it now.

Read: `data/contract.md` sections 4, 5, 6 and 8; `docs/plan-c.md` sections 3, 4 and 5; `docs/model-extensions.md` sections "Shapes", "shards", "shortener" and "Base model in `report`"; `data/cases/rush-hour.json` (first case).

Build:
1. `index.js`: `export function mount(el, { family, view, case: c, onSubmit })` returning `{ destroy() }`. It imports `report` from `../../sim/model.js`. For your test page, until that file exists, use a small stub in `_dev/` through an import map; never put a stub in `play/build/`.
2. Screen: the label "Simplified model", always visible; the scenario facts; a diagram area with one node per part, the count on the node, and an empty slot when the count is 0 or the toggle is off; the checks as live meters (value, target, met or not met, in words or a shape as well as colour); a Run button.
3. Moves: tapping a node or slot selects it and shows minus and plus controls at the node; a toggle part is added to or removed from its slot. No worded choice buttons: controls are plus, minus and Run. Counts stay within `min`, `max`, `step`.
4. The diagram area sits behind one small function in its own file, so lead B's `mountBoard(el, { diagram, slots, interactive })` can replace it later without touching the rest. Until then draw simple labelled boxes and lines as SVG.
5. Run calls `onSubmit(build)` once per attempt with the build object, then the controls lock until the shell remounts. The template shows no ruling; the shell does.
6. Keyboard: Tab moves between parts and Run; arrow up and down or plus and minus change the count; Enter or Space toggles. Visible focus. An `aria-live` region says the changed count and any meter that changed state.
7. Fits 390×844 and 1280×800 with no page scroll, up to 4 facts, 4 parts and 5 meters. Touch targets at least 44 px. Honour reduced motion. Colours only through the tokens `--tile`, `--ink`, `--concrete`, `--pale` and `--line-01` to `--line-13`; the test page defines them. CSS class names start with `bul-`.
8. Long exact values are shortened for display only (at most 4 significant decimals; an availability never rounds up to its target).
9. Test page `_dev/index.html` with two sample cases (the first gold case, and one with four parts and five meters), served by `python3 -m http.server 4731 --bind 127.0.0.1`. Look at it with Playwright from `node_modules` at both sizes; save screenshots under `/private/tmp/claude-502/s/850531324409/scratchpad/codex-debug-screenshots/`, look at them, fix what is wrong, then delete them. Stop your server by its PID.

Rules: no git commits, no sub-agents, no test suites, no `pkill`/`killall`. Read files with Read; simple single commands with absolute paths. All wording is your own.
Done when both sizes fit, both samples play by pointer and by keyboard, and `node --check` passes on each file. After about 45 tool calls stop, write what remains in your notes and report.
Report in 12 lines or fewer: done or not, files touched, what you saw at each size, open issues.
