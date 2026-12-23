# c-board notes

## Done
- `play/build/` draws with `mountBoard`; `diagram.js` is deleted.
- Test page `sim/_dev/index.html` lists every `rush-*` family, its cases and two seeds. Serve the worktree root.
- `tests/c/build-template.check.mjs [shot folder] [width]`: 134 case screens per width, 0 faults at 358x620, 390x844, 1280x800.
  Run one width at a time (port 4731).
- `sim/_dev/format-check.mjs` also covers `compare`.
- Last CSS line (link names above the selection ring) was added after the browser run. It changes paint order only.

## Workarounds in `play/build/`
- All part nodes get `tabindex=0`, `spinbutton` / `aria-pressed`; up and down are caught before the board moves focus.
- Small boards use 11 px node text with no side padding, so words like "Partitions" don't break.
- The copy count sits in the top corner, so it stays off the name.
- A link or zone name that a node covers is hidden (the board description still reads it).

## Requests to lead B
1. An option to let arrows up and down belong to the template.
2. Fit whole words in small nodes (now overridden in CSS).
3. Keep the count badge off the label on low nodes (now overridden).
4. Route or drop link names that have no room in column layouts.
5. A way to keep every node in the tab order.

## Families
- All 14 fit at all three sizes. No text to change.
- Content to look at: `rush-limiter` "Report batch" and `rush-zones` "Zones" have no link. `rush-pool` "Pool size per server" has no stats and no cost, so its info line shows the name only.
- Height is tight at 358x620 with 4 facts and 5 meters (`rush-chat`, `rush-limiter`); longer asks or meter names could overflow.
