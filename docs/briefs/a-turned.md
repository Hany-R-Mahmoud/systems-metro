# Brief a-turned

Goal: on a phone turned sideways the ruling can be read and answered, and the shell's own screens work, on the build with lead B's sideways layout.
Files you own: `systems-metro/game/styles/ui.css`, `systems-metro/game/styles/card.css`, `systems-metro/game/src/ui/play-host.js` (`settle()`, `turned()`), `systems-metro/production/evidence/greybox/` (from 220 on), `docs/worker-notes/a-turned.md`.
Read: `docs/worker-notes/a-final3.md`, and the `max-height: 500px` rules in `ui.css` and `card.css`: written without a browser, never looked at.

Sizes: 844x390, 740x360, 667x375, 932x430. With touch, `?hook=1&seed=7`. One script per point, then look at the stills.
1. A wrong ruling on L04-S05 step 1 (`mark`), L01-S02 (`order`), L01-S04 (`sort`), L01-S01 (`trace`), L04-S01 (`place`), L03-S04 step 2 (`connect`), L02-S03 (`dial`), L03-S09 (`build`), all four sizes. For each: Retry whole on the screen; the sentence on the wrong answer whole without scrolling; how many whole lines of text show (at least five, or all there are); the text box scrolls by touch, with its shade; the board beside it scrolls to the right answer; ruling and board don't overlap. Then one right ruling on L04-S05.
2. "See it again" from a ruling at 844x390 and 932x430, to the end: the replay and its buttons can be reached, and the ruling comes back.
3. Turn with a ruling open, 390x844 to 844x390 and back, on L04-S05 and L04-S01: ruling and Retry on the screen each time, the right answer reachable.
4. The shell's screens at 844x390 and 667x375: title, How to play, map, a line, a card with More, Progress: every button can be scrolled to and pressed, no text cut.
5. Unchanged: the wrong ruling of L04-S05 and L04-S01 at 390x844, 360x640 and 1280x800 against stills `97`, `102`, `104`, `214` to `216`.
6. Last, own browser closed: `node tests/journeys/run.mjs` once, output to `.logs/journeys.log`. `SIDEWAYS_KNOWN` is already `false`: any `fail` goes in the notes with whose file.
Fix what fails in 1, 3 and 5 in your files. A fault in `src/play/` or `src/board/` goes in the notes for lead B. Point 4: fix only what can't be pressed or read.
Done when: a table for 1 (station, size, lines shown, pass or fail), answers for 2 to 6, `node --test tests/a/*.test.mjs` passes, `node --check` on changed JavaScript.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no other test suites and no production builds (test once). No `npm` or `npx` command that could fetch a package. Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Use `agent-browser` (session `a-turned`, run `agent-browser skills get core` first), or Playwright as in `tests/journeys/`. One browser at a time. Before a browser run read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then report. Debug pictures go under `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-turned/` and are deleted when done. Close the session and stop your server.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to the notes, and report.
Report in 12 lines or fewer: first line "turned ruling: pass" or "fail", then the points, files touched, checks, open issues. Details go to the notes.
