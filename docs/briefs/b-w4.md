Read `docs/briefs/b-template.md` and do it for the template `order`. Your id: w4. Your worktree: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/b-board-w4`.

Special to `order`:
- The sequence is a stretch of metro track: numbered stops on a line, filled left to right on desktop and top to bottom on phone. Tiles wait in the tray. A tap on a tray tile sends it to the next free stop; a drag can put it between two others; placed tiles can be moved and taken out, and the rest close up.
- Distractor tiles stay in the tray. Don't show how many stops the answer has: there is always one open stop at the end.
- Several `parts` (cache-aside has up to 4 here, 5 from a seed): one track at a time, moved between with the frame's stops.
- `{ list, orderMatters: false }` in `expected`: `reveal` marks by membership, not by place.
- Gold family: `cache-aside`, all 8 cases in check 1; `aside-read-update-read-read` or the longest one, and `through-update` played in both orders, in check 2.
