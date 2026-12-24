# Brief a-fix-look

Goal: after the fix round every ruling reads well on a phone and on a desktop, and nothing got worse.
Files you own: `docs/worker-notes/a-fix-look.md`, stills in `systems-metro/production/evidence/greybox/` from 330 to 339. Change no game code: a fault goes in the notes with its file.
What changed: on every phone (under 800 px wide, or 500 px high or less) Retry or Next stands beside the verdict and the conductor's picture is gone (`styles/card.css`, `styles/ui.css`, `src/card/ruling.js`); the boards of `sort`, `mark` and `trace`, the card letters (`docs/worker-notes/a-fix-boards.md`); the labels of parallel arrows (`docs/worker-notes/a-fix-arrows.md`); new rules on some builds. `systems-metro/production/evidence/greybox/240` to `306` show rulings from before.

1. Rulings at 390x844, 412x915, 360x640 and 844x390 by touch: one wrong and one right of each template (`mark` L04-S05, `order` L04-S03, `sort` L01-S08, `trace` L01-S01, `place`, `connect`, `dial` L09-S07 and three dials L10-S02, `build` L04-S09 with four failed checks). Verdict and button whole, no overlap with a long verdict, every sentence on the wrong answer whole without scrolling, how many whole lines show (at 390x844 it was 4 or 5), the last line reached by touch, the right answer on the board above in sight as before. Tab goes from the button to the text as drawn. Turning the phone with a ruling open keeps both.
2. One failed build on each of L13-S01, L03-S09, L05-S09, L07-S09, L13-S02, L13-S03, L13-S05, L13-S07 at 390x844 and 1280x800. Write down the first sentence of the rules as shown. Expected: L13-S01 starts with rule K1304, L13-S07 with K1312, the others show K1321 where K10 stood (`content/knowledge/L13.json`). Does it speak of what failed? L13-S07 showing K11 alone when only the answer time fails is known.
3. Leave out the card of L01-S01: that change isn't merged yet.
4. `node tests/journeys/run.mjs --size 390` and `--size 1280`.
5. Boards nobody looked at after the last edit: `mark` with several trays (L02-S01) at 390x844 and 844x390; one `order` at 360x640 and 844x390; one `place` at 360x640 and 844x390; the "More below" band at the foot of the left part on L04-S05 at 844x390 (does it hide a card's text at rest, and does scrolling free it?); L01-S08 at 390x844 before the first move (the third bin's lower edge).
6. `node tests/b/actions.check.mjs` and `node tests/b/replay-shell.check.mjs`.
Look at every picture.
Done when: a table for 1, the eight sentences for 2, the journeys' counts, up to eight stills.
Report in 14 lines or fewer: first line "look: pass" or "look: fail", then the points and open issues.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no production build. No `npm` or `npx`, nothing that fetches a package. Run `node --check` on each JavaScript file you change. One simple command at a time, absolute paths. Strings go through `addStrings`, plain words. Comments only for what the code can't show.
Original work: nobody opens the repository named in `data/owner-words.md` or its site. No name, logo or look of a course, publisher or real transit system.
Use Playwright as in `tests/b/` and `tests/journeys/`, or `agent-browser` with session `a-fix-look`. One browser at a time. Before a browser run read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then report. Debug pictures go under `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-fix-look/` and are deleted when done. Stop only processes you started, by PID; never `pkill`, `killall` or a kill by name.
No hiding of text, no smaller letters to make things fit, no test weakened. A check that must change because the look changed: change it and say so.
Step cap: after about 90 tool calls stop starting new work, write what is done and what remains, and report.
