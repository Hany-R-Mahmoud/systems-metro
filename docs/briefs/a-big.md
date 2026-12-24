# Brief a-big

Goal: larger text on a large monitor breaks nothing, and the map's names are easy to press on a turned phone.
Files you own: `systems-metro/game/styles/tokens.css` (the `min-width: 1600px` block), `systems-metro/production/evidence/greybox/` (from 226 on), `docs/worker-notes/a-big.md`. Any other fault goes in the notes with its file.
Just changed, never looked at: that block in `tokens.css`; taller press areas in `src/world/map.js` (`half`); `restore` redraws the screen (`src/main.js`, `current.stale`).

1. At 1920x1080 and 1600x900: title, How to play, map, line 4, a card, its More dialog, L04-S05 before Run, its wrong ruling, a `build` station (L03-S09), Progress, Credits, the line-complete card, the menu open. No text cut, overlapping or out of its box, no sideways scroll; names on the map stay clear of the lines and badges. List shell texts still under 18px. Look at every picture.
2. At 1599x899 and 1280x800 the same screens keep the old sizes: read the computed size of the body text on the title and a card.
3. At 844x390 with touch: a tap on each of the 13 names opens that line, also 25px above and below the middle of the name for lines 3, 5 and 11; no tap opens a neighbour.
Fix what fails in 1 by the numbers in your block, never by hiding text.
Done when: a table for 1 (screen, size, pass or fail), answers for 2 and 3, about six stills.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no other test suites and no production builds (test once). No `npm` or `npx` command that could fetch a package. Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Use `agent-browser` (session `a-big`, run `agent-browser skills get core` first), or Playwright as in `tests/journeys/`. One browser at a time. Before a browser run read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then report. Debug pictures go under `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-big/` and are deleted when done. Close the session and stop your server.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to the notes, and report.
Report in 12 lines or fewer: first line "large monitor: pass" or "fail", then the points, files touched, checks, open issues. Details go to the notes.
