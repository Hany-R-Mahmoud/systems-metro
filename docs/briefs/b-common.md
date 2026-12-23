# Rules for every worker of lead B

- Read `docs/plan-b.md` (sections 1 to 6) and the parts of `docs/template-views.md` your brief names before you write. Paths in the plan are under `systems-metro/game/src/`.
- Work only in the worktree your brief names, with absolute paths. Edit only the files you own. If you must touch another, stop and say so.
- No git commits, no sub-agents, no full suites, no `ga verify`, no production build. Never run `pkill`, `killall` or a kill by name; stop only a process you started, by PID.
- Read files with Read, search with Grep or `rg`. One simple command at a time: no `cd … &&`, loops, `$(…)` or nested shells.
- Before you report: `node --check` on every file you touched and the check files of your own modules, printing only the last 20 lines.
- If a player can see your change: take screenshots at 390×844 and 1280×800 into `/private/tmp/claude-502/s/666250323310/scratchpad/codex-debug-screenshots/<your id>/`, open them with Read, and fix what looks wrong. Delete your folder there when you are done.
- Original work only (`data/contract.md` section 9): never open the repository named in `data/owner-words.md` or its site; no name, logo, icon or look of a course, cloud vendor, publisher or real transit system; draw every icon yourself.
- Player text is plain wording. No emoji. No pictures or stand-in images.
- Step cap: after about 40 tool calls, stop starting new work, write what is done and what remains to `docs/worker-notes/b-<id>.md`, and report.
- Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/b-<id>.md`.
