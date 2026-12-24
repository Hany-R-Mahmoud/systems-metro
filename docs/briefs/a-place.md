# Brief a-place

Goal: the `place` rules left `styles/ui.css`; prove that a wrong `place` ruling looks the same as before.
Files you own: `docs/worker-notes/a-place.md`, stills in `systems-metro/production/evidence/greybox/` from 210 on. Change no game code: a difference goes in the notes with the rule that causes it.

Before: the folder `/private/tmp/claude-502/s/987697445908/scratchpad/a-place/before/game`. After: `systems-metro/game` in your worktree. Serve each with `python3 -m http.server <port> --bind 127.0.0.1 --directory <folder>`, ports 4317 and 4318.
1. L04-S01 with `?hook=1&seed=7`, the same wrong answer by real clicks on both, replay skipped, at 360x640, 390x844 and 1280x800. Compare the two pictures byte by byte, and if they differ the boxes of the ask, board, right answers, tray, ruling and Retry. Also once the right answer at 390x844.
2. L04-S01 and L01-S02 before Run at 390x664 and 360x640, scrolled to the top: count the signs that say there is more below. `.sm-play-run.has-below::before` and a visible `.sm-ui-play-more` must never show together. One still each.
3. Then, with your own browser closed, run `node tests/journeys/run.mjs` once from the worktree root, output to `.logs/journeys.log`; its lines go in the notes. `known` lines for `sideways` are expected. A `fail`: write down the line and whose file; fix nothing.
Open the after pictures of point 1 and look at them.
Done when: same or not for each size, the count for each screen of point 2, the lines of point 3.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no other test suites and no production builds (test once). No `npm` or `npx` command that could fetch a package. Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Use `agent-browser` (session `a-place`, run `agent-browser skills get core` first). Before a browser run read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then report. Close the session and stop your servers when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: about 30 tool calls. Report in 8 lines or fewer: first line "place: same" or "place: different", then the sizes, the sign counts, the journeys, files touched.
