# c-board

Goal: move the `build` template onto lead B's board, and prove it on `rush-hour`. Four other workers are writing the 13 extension families now; a later worker checks those. About 40 tool calls.

Worktree (work only here): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/c-sim-build`, branch `c/build`.
Files you own: `systems-metro/game/src/play/build/`, `systems-metro/game/src/sim/_dev/`, `tests/c/` (new template checks only), `docs/worker-notes/c-board.md`.

Read: `docs/plan-b.md` sections 5 and 6, `docs/template-views.md` sections 1, 4 and 6, `systems-metro/game/src/board/board.js`, `docs/plan-c.md` sections 5 and 9, `systems-metro/game/src/play/build/`, and one `content/families/rush-*/family.json`.

Lead B's note: with `interactive: true` or a list of node ids the board takes its height from your screen; with `interactive: false` it sets its own height, fixed at mount.

Build:
1. Replace the drawing in `diagram.js` by `mountBoard`: parts are board nodes with their piece icon; `counts` for copies; a part at 0 or off is an empty slot in the place where it stood; `badges` or `load` for live values where they help. Delete drawing code the board makes unnecessary. If the board lacks something you need, work around it inside `play/build/` and write the request in your notes; don't edit `board/`.
2. Show the case's `ask` at the top, as the other templates do.
3. The minus and plus controls never cover a neighbour's name or count, at 358×620 too. If there is no free place at the node, put them in the info line of the selected part.
4. Meters whose value is a long exact decimal stay short, and a target that is not met never reads as equal to its limit.
5. Keep the behaviour of the first version: keyboard, one `onSubmit` per attempt, `setAnswer`, `reveal`, `lock`, `destroy`, the live region, reduced motion, "Simplified model" always visible.
6. Extend the test page: a list of all `rush-*` families with their cases, loaded from `content/families/`, plus "seed" cases from `generate`. Serve the worktree root with `python3 -m http.server 4731 --bind 127.0.0.1`.
7. With Playwright from `node_modules`, go through every family the page finds (today only `rush-hour`, plus one made sample per extension kind that has four parts and five checks, such as `limiter` and `chat`) at 358×620, 390×844 and 1280×800: no page scroll, no clipped or overlapping text, touch targets at least 44 px, no console errors; press Run on a build from `accepts(c)` and on the starting build, and check `judge` says correct and not correct. Keep the script as `tests/c/build-template.check.mjs`. Look at each at 390×844, 358×620 and 1280×800, fix what is wrong, then delete them. Screenshots go to `/private/tmp/claude-502/s/850531324409/scratchpad/codex-debug-screenshots/`. Stop your server by its PID.
8. A family whose texts don't fit is listed in your notes with the text and the space it has; don't edit `content/`.

Rules: no git commits, no sub-agents, no other suites, no `pkill`/`killall`. Read files with Read; simple single commands with absolute paths.
After about 45 tool calls stop, write what remains in your notes and report.
Report in 12 lines or fewer: done or not, files touched, what you saw per size, families that don't fit, requests to lead B.
