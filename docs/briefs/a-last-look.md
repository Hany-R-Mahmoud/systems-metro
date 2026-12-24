# Brief a-last-look

Goal: one look at the frozen build before the owner plays it: a written list of what is on the screen, and any fault.
Files you own: `docs/worker-notes/a-last-look.md`; up to 16 stills in `systems-metro/production/evidence/greybox/` from 330. Change no game code, no test, no content. No second round, no other sizes, nothing beyond this list.

Phone 390x844 by touch, unless a size is named. One browser. A save with everything open is not needed: every station can be opened from the map.
Build: tag `frozen-2`. Models and passing settings: `content/families/<family>/cases.json` and `expected.json`.
1. The six new stations at 390x844: L01-S10 `rush-lanes`, L02-S10 `rush-poll`, L08-S10 `rush-log`, L10-S09 `rush-traces`, L11-S10 `rush-signin`, L12-S09 `rush-calls`. On each: open the card (readable, no empty picture slot), first one build that PASSES, then one that FAILS. Write down the first sentence of the ruling's rules word for word, both times; for the failed one say whether it is about what failed. Then one of the six at 1280x800, pass and fail. Known already: on a phone the ruling covers the Cost row on five of them, and on L10-S09 also the row that failed. Say how a player reaches those rows with the ruling open: does the board above scroll, or is the row out of reach until Retry?
2. The new phone rulings. Nobody has seen them. L04-S05 wrong and right, L04-S09 with four failed checks, L10-S02 wrong: Retry or Next beside the verdict, no conductor picture, the sentence on what was wrong whole without scrolling, how many whole lines of text show, the last line reached by touch.
3. The six fixes, one screen each:
   - L01-S08 half way: all three bins, "More below" on no card.
   - L04-S05 before the first move: the tray is low, not a tall grey field.
   - L01-S01: tap a box that isn't linked: the sentence shows and goes away with the next step.
   - Card of L01-S03: three arrows, each label at its own arrow.
   - L01-S06, a step with short and long card words: one letter size.
   (The ruling is point 2.)
4. The first sentence for one failed build on L13-S01 and L13-S07.
5. The map at 390x844 and 1280x800: 120 stations, the six lines one station longer, all 13 names readable, no ring on another line's ring; the line view of L01 with ten stations at 390x844.
Look at every picture.
Done when: the list, point by point, each with "as it should be" or the fault and its file; say of each fault whether it stops play.
Report in 14 lines or fewer: first line "last look: nothing stops play" or "last look: play stops at ...", then the faults; the sentences go in the notes.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no production build. No `npm` or `npx`, nothing that fetches a package. Run `node --check` on each JavaScript file you change. One simple command at a time, absolute paths. Strings go through `addStrings`, plain words. Comments only for what the code can't show.
Original work: nobody opens the repository named in `data/owner-words.md` or its site. No name, logo or look of a course, publisher or real transit system.
Use Playwright as in `tests/b/` and `tests/journeys/`, or `agent-browser` with session `a-last-look`. One browser at a time. Before a browser run read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then report. Debug pictures go under `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-last-look/` and are deleted when done. Stop only processes you started, by PID; never `pkill`, `killall` or a kill by name.
No hiding of text, no smaller letters to make things fit, no test weakened. A check that must change because the look changed: change it and say so.
Step cap: after about 90 tool calls stop starting new work, write what is done and what remains, and report.
