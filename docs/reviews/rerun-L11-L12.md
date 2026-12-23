# Rerun of lines 11 and 12 after the board and template update

Nothing blocks play. Every expected answer was judged right. Some cards and walk lists on the phone now sit partly outside a scrolling tray.

## What was run

- All 32 families, every written case and level 1 seeds 1 and 2, at 390x844 and 1280x800: 664 screens on the dev page (`content/families/`), each checked at the start, with the answer set and after Run. 664 judged right. No page scroll, small target or console error.
- `crack-cost-cause`, `revoke-window-cause`, `warm-or-cold-cause`: every written case at both sizes with the right answer, the belief answer and both extremes. Reduced motion once per family, answer and size (first case). 200 plays: all verdicts match `expected.json`, all replays ran to the end.
- Last replay frame: ticks and crosses match the verdict (crack, revoke: every case and answer). Cold starts and cents match it (warm: every case). Looked at right and belief for the first case of each family at both sizes, and the reduced-motion tables.
- Looked at the first case of each of the 19 `place`, `sort`, `mark` and `order` families on the phone, before and after Run. No fault there.

## Faults found (all on the phone)

| Family | Cases | What is wrong | File (lead B) |
|---|---|---|---|
| `exposed-spots`, `csrf-lands` | `ex-nothing`, `cl-wide-open` | With many cards picked, "Your picks" is cut off: the last row is half hidden, or "Background POST" is fully hidden. The empty outlines of the picked cards keep their space below. The area scrolls | `play/mark` |
| `hash-match` | seed 2 | At the start the eighth card shows only its top edge. The tray scrolls | `play/mark` or `play/play.css` |
| `id-token-walk` | most cases | After Run the walk list is squeezed (43 of 69 px in `id-plain-name`): later hops and their ticks are hidden. It scrolls | `play/trace` or `play/play.css` |
| `code-flow` | `cf-code-used`, `cf-code-late`, `cf-refresh-refused`, seeds 1 and 2 | Same: the last hops of the walk list are below the fold after Run | same |
| `release-unit` | `ru-01` (the one looked at) | After Run the ring on a marked module overlaps the group name "App 1". Still readable. Small | `board/` |
| `crack-cost-cause`, `revoke-window-cause`, `warm-or-cold-cause` | all | With motion on, the last frame stays 0.8 s, then the input board returns with only "Right" or "Wrong": the numbers are gone. "Step" holds a frame. The reduced-motion table keeps them until "Next". Seen on the dev page only | `play/replay.js` |

## Points the last recheck left open

| Point | Now |
|---|---|
| `code-flow`: hop badge hidden between two nodes | fixed (`cf-code-used`, seed 1, `cf-first-visit`, `cf-refresh-refused`) |
| `store-links`: links share one trunk line | fixed (`sl-07`, seed 1, after Run) |
| `event-fanout`: narrow nodes with four instances | same: "Stock sub" and "Stats sub" take three lines |
| `replay-state`: "1 7 free" reads as one number | fixed |
| `attack-stop`: bottom edge of "Attack E" under the tray edge | same (`as-six`, seed 1) |

## Not checked

- Answers were set through page hooks, not by taps or dragging. Scrolling the cut trays by hand was not tried.
- The real app shell: only `tests/b/page.html`.
- Whether the tray faults existed before the update: the old build was not run, and the last recheck's check did not look inside scrolling areas.
- The script also flagged "covered" hop badges and link names under the transparent node layer. These are false alarms where looked at (`code-flow`, `event-fanout`, `id-token-walk`); `name-to-instance` and `wait-time` were not looked at.
