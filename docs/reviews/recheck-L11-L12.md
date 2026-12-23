# Recheck of the fix rounds, lines 11 and 12

## Coverage

- All 29 families, every written case and level 1 seeds 1 and 2, at 390x844 and 1280x800: 608 screens on the dev page, fed from `content/families/` (these families have no file in `data/cases/`).
- The expected answer was judged right on every screen. No page scroll, cut text, small target, covered target or console error.
- A badge check added afterwards (four trace families only) found the hidden `code-flow` badge below. The first sweep did not catch it.
- Answers were set through the page hooks, not by taps or dragging. Findings were judged from screenshots of the named cases, not of every case.

## Board findings fixed in family files

| Family | Finding | Verdict |
|---|---|---|
| `grant-trim` | tenth card below the tray edge | fixed: 8 cards, all in view |
| `attack-stop` | E and F off screen | fixed: five attacks; the bottom edge of E is still a few px under the tray edge |
| `code-flow` | the two auth lines cross | fixed at both sizes; see the new fault below |
| `code-flow`, `id-token-walk` | one-way arrowheads | fixed |
| `key-reach` | "A+B" reads as "needs both" | fixed: "A, B" |
| `exposed-spots` | balancer ending HTTPS not said | fixed |
| `id-token-walk` | "It holds" | fixed: "ID token holds" |
| `data-owner` | tables hidden on phone | fixed: 6 tables, all in view (seeds 1 and 2) |
| `function-bill` | cents too hard to set | fixed: dollar digit wheels at both sizes |
| `store-links` | two remove buttons on each other | fixed |
| `must-wait` | "wait" listed first | fixed; all 8 written cases now start with "send" |
| `cqrs-route` | write and read alternate | fixed |
| `boundary-breaks` | grouped items; "Shop: Bill.charge" unexplained | fixed, both |
| `warm-or-cold` | fact read as a fact about the run | fixed |
| `name-to-instance` | lines share a path and cross | fixed |
| `event-fanout` | narrow nodes with four instances | better: "cancel" fits and "Points" is gone, but "Stock sub" and "Stats sub" still take three lines and the icon shrinks |
| `replay-state` | position and value read as one number; "count" against "Free seats" | better: "1 7 free" still sits close (spacing is lead B); the wording agrees |

## Hidden cards at the start, phone, `mark` and `sort`

Only `attack-stop` (five written cases shown, plus seeds 1 and 2): "Attack E" is 93% in view. The label reads and the card can be tapped.

## New

| Family | Size | What is wrong | How bad |
|---|---|---|---|
| `code-flow` | phone | When Browser and App server sit side by side, the hop badge between them is wider than the gap and its first and last numbers are hidden under the two nodes ("1 4 7 10" shows as "4 7 1"). While walking: `cf-code-used`, `cf-code-late`, level 1 seeds 1 and 2. After Run: `cf-first-visit`, `cf-ended-only`, `cf-refresh-refused` (there "10 11" is also clipped by 4 px). | small: the walk list still numbers the hops. Fix in node positions or board (lead B) |
| `store-links` | phone | `sl-07` and seed 1: links share one trunk line, so it takes a moment to see which remove button belongs to which link. | small (lead B) |

Nothing blocks play.
