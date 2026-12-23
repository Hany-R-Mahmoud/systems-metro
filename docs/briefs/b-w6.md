Read `docs/briefs/b-template.md` and do it for the template `trace`. Your id: w6. Your worktree: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/b-board-w6`.

Special to `trace`:
- The request is a token that rides the links, like a train on its line. A tap on a neighbouring node, a drag of the token along a link, or arrows and Enter move it one node. Nodes that can't be reached from here do nothing but say so in the live region; don't grey them out in a way that hints at the answer.
- The token can go back over a link unless it is `oneWay`, and can visit a node many times. The board's `path` shows the walk with step numbers; a path of 8 or more steps must stay readable, so also show the walk as a short row of stops above the tray area.
- Undo takes back one step. `start` is the first id of the answer and can't be undone. Run is ready after one move.
- `parts`: several journeys on one diagram, each with its own start.
- `reveal`: the walk is right up to its first wrong step; mark that step, then draw the right path.
- No gold family uses it. Make two views with cases in `tests/b/views/`: `trace-cache-read` (app, cache, store; the read miss of `docs/template-views.md`, answer `app, cache, app, store, app, cache, app`) and `trace-lookup` (6 nodes, one `oneWay` link, two parts). Give each a tiny module with `solve(c)` so `judge` runs. They are test data, never shipped.
