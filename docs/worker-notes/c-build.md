# c-build notes

State: `build` template done, with contract amendment 2 and `view.parts[].stats`.

- Files: `systems-metro/game/src/play/build/{index.js,diagram.js,format.js,build.css}`, `systems-metro/game/src/sim/_dev/{index.html,format-check.mjs}`.
- Test page: `python3 -m http.server 4731 --bind 127.0.0.1 --directory <.worktrees folder>`, then `/c-sim-build/systems-metro/game/src/sim/_dev/index.html`. `?case=2` is four parts and five meters; `&box=1` is the smallest promised size.
- The import map points at `../c-sim-engine`. After the merge, remove the map.
- `diagram.js` is the swap point for `mountBoard`. The template needs `[data-node]` elements, `onPick`, `onLayout(detailed)` and a `setState` per node.
- `reveal(result)` accepts a report or a `judge` result (`result.report.checks`). `setAnswer` clamps to `min`/`max`.
- Big diagrams list each part's stats on its node; small ones show the selected part's line under the diagram.

Open
- The engine had only the `base` model at test time, so no extension model was tried. Both samples use the gold scenario.
- Four parts with authored `at` in three rows at 358x620: the minus and plus pair covers part of a neighbour for two of the parts.
- Not tried: a screen reader, a real touch device, Safari, Firefox.
