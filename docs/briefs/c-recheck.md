Goal: confirm on screen that the fix rounds of lines 11 and 12 did what they should. A recheck of what changed, not a new review.
Worktree: `.worktrees/c-sim-recheck`. Files you own there: `docs/reviews/recheck-L11-L12.md`, plus temporary scripts in `.logs/`. Edit nothing else.
Read: `docs/reviews/boards-L11.md` and `boards-L12.md` (what was wrong), `docs/worker-notes/d-L11-fix.md` and `d-L12-fix.md` (what was done), `tests/b/mount.mjs` (how to open, answer and submit).
Steps:
1. By script, open every written case and level 1 seeds 1 and 2 of all 29 families at both sizes of `mount.mjs`. Check: the expected answer is judged right, no page scroll, no cut text, no small or covered targets, no console errors.
2. For each finding of the two board reviews that was fixed in a family's own files, look at the case it named, at the size it named, and say `fixed`, `better` or `not fixed`. Look at `code-flow` (new positions) and `function-bill` (dollars) at both sizes.
3. On the phone, no `mark` or `sort` case of these lines has a card hidden below the tray edge at the start. List any that has.
Rules: no git commits, no sub-agents, no web. One simple command at a time with absolute paths. Long output to `.logs/`. Never `pkill` or kill by name: stop only a server you started, by its PID. Screenshots only in `/private/tmp/claude-502/s/850531324409/scratchpad/codex-debug-screenshots/recheck/`; delete only that subfolder at the end. Step cap about 45 tool calls; if you reach it, write what remains and report.
Report in 12 lines or fewer: screens opened and faults, each finding not fixed, each hidden card, anything new that blocks play.
