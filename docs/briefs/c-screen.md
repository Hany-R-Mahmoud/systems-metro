# c-screen

Goal: finish the `build` screen: two view fields, the ruling lines for the shell, two diagrams, and the test page out of the game folder. About 35 tool calls.

Worktree (work only here): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/c-sim-build`, branch `c/build`.
Files you own: `systems-metro/game/src/play/build/`, `systems-metro/game/src/sim/_dev/` (to be removed), `tests/c/build-page.html`, `tests/c/build-template.check.mjs`, `tests/c/format-check.mjs`, `tests/c/ruling.check.mjs`, the `view.diagram` of `content/families/rush-limiter/family.json` and `rush-zones/family.json`, `docs/worker-notes/c-screen.md`.

Read: `docs/plan-c.md` sections 5, 9 and 10; `docs/worker-notes/c-board.md`; `systems-metro/game/src/play/build/`; `tests/c/build-template.check.mjs`.

Build:
1. `hideLimit: true` on a check: the meter shows the value and met or not met; its limit appears only after Run, in `reveal`. The live region doesn't say it either. Used by `rush-pool` `enough`.
2. `needs: "<part id>"` on a check: while that part is 0 or off the meter reads "Not used", neither met nor failed in looks. Used by `rush-notify` `record`.
3. `ruling.js`, pure, no DOM: `rulingLines(family, result)` returns `[{ id, text, rule }]`, one per failed check of a `judge` result, in order, with `{actual}` and `{limit}` filled in through `format.js`. `"never"` reads well in its sentence. A check without a `fail` sentence falls back to its label. `ruling.check.mjs` runs it on every failing case of all 14 families and fails on an unfilled brace, a number longer than 9 characters, or an actual and a limit that read the same.
4. `rush-limiter`: "Report batch" gets links, so the diagram reads servers, then batch, then counter. `rush-zones`: "Zones" gets a link or a frame, so it clearly holds both the servers and the copies. Nodes stay pressable and at most 7.
5. Move the test page to `tests/c/build-page.html` and the format check to `tests/c/`, fix their paths, and delete `systems-metro/game/src/sim/_dev/`, so no test file ships in the game folder.
6. Run `build-template.check.mjs` once per width (358, 390, 1280) for all 14 families, on a server you start on port 4731 and stop by its PID. Look at `rush-pool`, `rush-notify`, `rush-limiter`, `rush-zones` and `rush-chat` at 390×844 and at 1280×800, before and after Run, and fix what is wrong. The meters' numbers must stay readable beside their labels. Screenshots go to `/private/tmp/claude-502/s/850531324409/scratchpad/codex-debug-screenshots/`; delete them when done.

Rules: no git commits, no sub-agents, no other suites, no `pkill`/`killall`. Read files with Read; simple single commands with absolute paths. Don't edit `board/`, `model.js` or any other content.
After about 40 tool calls stop, write what remains in your notes and report.
Report in 12 lines or fewer: done or not, files touched, checks per width, what you saw, open issues.
