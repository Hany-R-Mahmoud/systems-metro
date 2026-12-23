# Line 11 fix round

## Done
- All fact review findings (K1108 now cites the Django page the reviewer opened) and all 8 originality flags.
- Board findings fixable in family files: 8-grant cap, five attacks, key labels, code-flow layout, two-way arrows, "ID token holds", balancer fact.
- No sort or mark family lists items grouped or in a repeating turn by answer (seeds 0 to 199, both levels, written cases). Lists under 4 items are exempt, so `token-verdict` (3 fixed checks) is not covered.

## Judgment calls
- `attack-stop`: the cap of five also covers level 0, because six there hides cards the same way.
- "Alternating" means a repeating turn (ABAB, ABCABC). "No two neighbours alike" would ban every order of four items in three bins.
- Written `sort` cases keep ids and file names in place; what each id holds moved.
- `ex-field-only` now has TLS from the user and a new note; with the path order fixed, the old setup was always grouped. `kr-data-key-same-locks` leaks the other file's key.
- The error page attack was reworded so it cannot be read as a `javascript:` link.
- `logout-effect`: token end times stop at 99, so the new labels stay within 18 characters.

## Not checked
- No browser pass after the change (layout, two-way arrows, longer facts).

## For lead B
- `attack-stop`: the tray gets its height only after the empty bins (phone).
- Mark tray does not fit 10 cards; `exposed-spots` cuts off the seventh pick (phone).
- `secret-reach`: some arrows pass 5 to 9 px from a box they do not belong to.
- `code-flow`: the walk list shows about three rows (phone).
