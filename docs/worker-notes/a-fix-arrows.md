# a-fix-arrows

Done. Labelled parallel links now stand apart; each label is on or right beside its own arrow.

## Change (`systems-metro/game/src/board/layout.js`)
- A return pair stays 10 px apart where both labels already touch their own arrow and are clearly nearer to it.
- Otherwise the diagram is laid out again: arrows farther apart, nodes leaving room for the labels, the orientation unchanged.
- Arrows that stand apart read in data order: top to bottom, or left to right.
- A label of such a link must be nearer its own arrow than any other; on or beside it is tried in every shape first.

## The list (all cards; no family view or case has two links between one pair)
| Card | Links between one pair | 360x640 | 390x844 | 1280x800 |
|---|---|---|---|---|
| L01-S03 | SYN, SYN-ACK, ACK | pass | pass | pass |
| L01-S04 | TCP: resends, UDP: no resend | pass | pass | pass |
| L01-S05 | request, response | pass | pass | pass |
| L01-S06 | 1.1: in turn, 2: one TCP, 3: QUIC streams | pass | pass | pass |
| L01-S07 | ClientHello, ServerHello, Finished | pass | pass | pass |
| L01-S08 | request, news; forward, news | pass | pass | pass |
| L02-S02 | request, status code | pass | pass | pass |
| L02-S07 | one query, same shape | pass | pass | pass |
| L07-S03 | deliver, confirm | pass | pass | pass |
| L07-S06 | push; ask, confirm | pass | pass | pass |
| L10-S07 | readings; add, remove | pass | pass | pass |
| L10-S08 | requests, replies | pass | pass | pass |

Each size: the card in the shell, the same diagram on a play board (sideways), and on a tall board (down). Also 310 px wide, lowest board (220 px).

## Other diagrams
- Layout of all content diagrams compared at 7 boxes (14105 layouts): only the 12 above differ.
- Ten other cards in pictures, 30 before and after: 29 identical. L01-S09 at 360x640 differed; it lands in either of two arrangements from load to load, with the old `layout.js` too.

## Checks
`board` 12 pass 1 skipped (screenshots), `labels` 2, `layout` 23, and `families`, `connect`, `trace`, `pieces`, `mount` 53 together: no failures.
`labels.check.mjs` changed: two new faults, "not at its own arrow" and "arrow heads touch", for links sharing a pair.

## Stills
`production/evidence/greybox/320` to `323`.

## Open
- L01-S09: the card's arrangement depends on load timing (not from this change).
- Vertical return pairs that read well keep their old side order (first link on the right).
