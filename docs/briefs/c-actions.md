Goal: every control in the `build` template can be found and played by its `data-ga-action` name.
Worktree: `.worktrees/c-sim-build`, branch `c/build`.
Files you own there: `systems-metro/game/src/play/build/`, `tests/c/build-template.check.mjs`, `tests/c/build-page.html`, `docs/worker-notes/c-actions.md`. Edit nothing else.
Read: `systems-metro/game/src/play/build/index.js`, `systems-metro/game/src/ga-adapter.js`, amendment 6 in `docs/contract-amendments.md`, `docs/worker-notes/c-screen.md` (how the check is run).
Steps:
1. Names: `run` for Run, `minus` and `plus` for the control. Each diagram node with a part gets `node:<node id>`, but only when the board has not named it already (`node.dataset.gaAction ??= ...`), because lead B will name board nodes in `board.js` and those names win.
2. Among the visible controls each name is used once, stays the same between two mounts of one case, and never gives the answer away. After Run, a locked control does not change the build.
3. The adapter plays with a plain bubbling `click` event and no focus. Make sure a node picked that way is selected and the control then changes that part.
4. Check: play one case each of `rush-hour`, `rush-pool` and one family with a toggle part to a passing build, using only names and that click event. Take the names from the page, never written in the check for nodes. Use `cheapestPass` or `findPass` from the engine for the target build.
5. Run the template check on all 14 families at 358x620, 390x844, 390x788 and 1280x800. The shell and the board changed on `main` since the last run.
6. In the real game (`systems-metro/game/`, with `L04-S09` open at 390x844), play one build through `window.__GA__.step` and confirm that the plus and minus control covers no name, count or cost before and after Run. The files in `systems-metro/game/content/` are generated: do not edit or rebuild them.
Rules: no git commits, no sub-agents, no web. One simple command at a time with absolute paths. Long output to `.logs/`. Never `pkill` or kill by name: stop only a server you started, by its PID. Screenshots only in `/private/tmp/claude-502/s/850531324409/scratchpad/codex-debug-screenshots/`, deleted at the end. Step cap about 40 tool calls; if you reach it, write what remains in your notes and report.
Done when: steps 4 to 6 pass, or your notes say exactly what fails.
Report in 12 lines or fewer: names used, each check with its counts, open issues.
