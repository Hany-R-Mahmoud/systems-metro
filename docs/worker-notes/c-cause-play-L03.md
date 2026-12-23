# c-cause-play L03

Status: done. Both L03 cause steps played at 390x844 and 1280x800. Nothing blocks play.

Note: at L03-S02 the cause step is the third step (`jump('L03-S02', 2)`), not the second. At L03-S03 it is the second.

## Can a new player tell (390x844, written before `expected.json`)
| Station | Given | Asked | Controls |
| --- | --- | --- | --- |
| L03-S02 (`weight-share-cause`) | yes: shares and the limit | yes | yes: one slider with -/+ per server, then Run; no running total |
| L03-S03 (`least-conn-cause`) | yes: open counts and five rule chips | yes | yes: one slider with -/+ per server, then Run |

## Faults

### Lead D (words, cases, judge)
| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| S03 | both | The ruling says "the game's cases never have a tie." The board shows ties: "Server B 2 open" and "Server D 2 open". With 1 close on B the second request meets a tie, and the ruling still says this. The chip says "Ties don't count: the server must be lowest". | `least-conn-cause-seed-234456976` at 1280x800 | confusing |
| S02, S03 | both | No replay. Run goes straight to the ruling (about 0.15 s). Nothing shows who got the requests. Neither `solve.js` has a `replay` export. | all played | confusing |
| S02 | 390x844 | Wrong ruling gives only the general rule. Weights 4 and 4 give each server half, and total 8 against "at most 4"; neither is said. | `weight-share-cause-01` | confusing |
| S03 | 390x844 | Wrong ruling gives only the general rule. It does not say the request went to A (2 open against C's 3). | `least-conn-cause-07` | confusing |
| S02 | both | "whole cycles" is in the chip and the ruling. The station card (read from the station file) never says "cycle". | any | small |
| S02 | both | One thing, three wordings: "weights totalling", "Weights add up to", "the sum of all weights". | any | small |
| S03 | both | "Close in all at most 3" can be read as "close all". | any | small |

### Lead B (templates, board, replay drawing)
| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| S02, S03 | both | No total of the sliders is shown, and they go past the limit in the ask (weights 4 and 4 against "at most 4"; S03 sliders go up to each open count). | `weight-share-cause-01` | small |
| S02, S03 | both | The icon beside each slider name is a triangle in a hexagon. It looks like a play button; it is not one. | any | small |

### Lead A (shell, ruling sheet)
| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| S02, S03 | 390x844 | After the ruling the board is scrolled down: the ask is cut through a line (S02) or gone (S03). Same as `c-cause-play-L23.md`. | `weight-share-cause-01`, `least-conn-cause-07` | small |

## Played
- S02 phone: 4 and 4 (belief), ruling, Retry, right answer on a new case (1 and 2), ruling, Next. Desktop: right answer, four servers (2, 0, 1, 3), ruling.
- S03 phone: 1 close on C (belief), ruling, Retry, right answer (2 closes on A), ruling, Next. Desktop: a tie answer, Retry, right answer (2 closes on C), ruling.
- Page errors and console: nothing printed, read once at the end.

## How it was run
- `?seed=1&hook=1`, own server on port 57007 (stopped), agent-browser session `owf-L03` (closed). Earlier steps passed with `__sm.finish()`. Values set by pressing the + buttons (mostly by script click; one real click), then Run through `.logs/run.js`.
- Nothing built or changed in `game/content/`. Screenshots deleted.

## Not played
- Nothing from L03-S02 and L03-S03 cause steps. Sliders were not dragged; no replay existed to watch.
