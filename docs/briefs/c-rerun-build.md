Goal: the build boards still work and read well after lead B's update changed `frame.js` and `play.css`. A rerun, not a new review.
Worktree: the one the prompt names. Files you own there: `docs/worker-notes/c-play.md`. Edit nothing else; a fault is reported, not fixed.
Read: `docs/worker-notes/c-play.md` (the last run and how it was done).
Steps:
1. Run `tests/c/build-template.check.mjs` on all families and all four sizes.
2. Look yourself at 390x844 and 1280x800 at `rush-hour`, `rush-files`, `rush-complete`, `rush-limiter` and `rush-shards`, before Run and after a failing and a passing one.
3. In the real game (`systems-metro/game/`), play `L04-S09` by name at 390x844: a failing build, then a passing one. Say whether the ruling sheet still covers the Cost row and Run, and whether a player can still get to both.
4. In the real game, open `L11-S02`, `L11-S03` and `L12-S08` at 390x844 and play through to the cause step and its ruling: right once, wrong once.
The files in `systems-metro/game/content/` are generated: do not edit or rebuild them.
Rules: no git commits, no sub-agents, no web. One simple command at a time with absolute paths. Long output to `.logs/`. Never `pkill` or kill by name: stop only a server you started, by its PID. Screenshots only in `/private/tmp/claude-502/s/850531324409/scratchpad/codex-debug-screenshots/build/`; delete only that subfolder at the end. If a hook or permission check blocks a command, retry it once later; if it fails again, stop that part and report the exact error. Step cap about 45 tool calls.
Report in 12 lines or fewer: each check with counts, each fault with whose file it is in, what was not checked.
