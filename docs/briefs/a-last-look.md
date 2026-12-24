# Brief a-last-look

Goal: one look at the frozen build before the owner plays it: a written list of what is on the screen, and any fault.
Files you own: `docs/worker-notes/a-last-look.md`; up to 16 stills in `systems-metro/production/evidence/greybox/` from 330. Change no game code, no test, no content. No second round, no other sizes, nothing beyond this list.

Phone 390x844 by touch, unless a size is named. One browser. A save with everything open is not needed: every station can be opened from the map.
1. The six fixes, one screen each:
   - L04-S05, a wrong answer: Retry beside the verdict, no conductor picture, the sentence on what was wrong whole without scrolling, how many whole lines of text show. Then one right answer (Next).
   - L01-S08 half way: all three bins, "More below" on no card.
   - L04-S05 before the first move: the tray is low, not a tall grey field.
   - L01-S01: tap a box that isn't linked: the sentence shows and goes away with the next step.
   - Card of L01-S03: three arrows, each label at its own arrow.
   - L01-S06, a step with short and long card words: one letter size.
2. The six new stations L01-S10, L02-S10, L08-S10, L10-S09, L11-S10, L12-S09: open the card (all of it readable, a picture or no empty slot), start, press Run on a build that fails, write down the first sentence of the ruling's rules word for word, and say whether it is about what failed.
3. The same first sentence for one failed build on L13-S01 and L13-S07.
4. The map at 390x844 and 1280x800: 120 stations, the six lines one station longer, all 13 names readable, no ring on another line's ring; the line view of L01 with ten stations.
Look at every picture.
Done when: the list, point by point, each with "as it should be" or the fault and its file; say of each fault whether it stops play.
Report in 14 lines or fewer: first line "last look: nothing stops play" or "last look: play stops at ...", then the faults, the eight sentences in the notes only.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no production build. No `npm` or `npx`, nothing that fetches a package. Run `node --check` on each JavaScript file you change. One simple command at a time, absolute paths. Strings go through `addStrings`, plain words. Comments only for what the code can't show.
Original work: nobody opens the repository named in `data/owner-words.md` or its site. No name, logo or look of a course, publisher or real transit system.
Use Playwright as in `tests/b/` and `tests/journeys/`, or `agent-browser` with session `a-last-look`. One browser at a time. Before a browser run read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then report. Debug pictures go under `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-last-look/` and are deleted when done. Stop only processes you started, by PID; never `pkill`, `killall` or a kill by name.
No hiding of text, no smaller letters to make things fit, no test weakened. A check that must change because the look changed: change it and say so.
Step cap: after about 90 tool calls stop starting new work, write what is done and what remains, and report.
