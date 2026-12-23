# Line 10 families, set a

Done, each passing `tests/d/check.mjs --family <f>` (levels 0 and 1): `signal-pick`, `percentile-read`, `percentile-bucket`, `good-events`, `error-budget`, `span-walk`.

Not started: `slow-span` (step cap). No file of it exists, and `L10-S04.json` names it, so `--line L10` fails until it is written. Cause steps left out, as asked.

## Design changes

- `signal-pick`: "Value #5 received?" is now "What did #5 send?". New fact: "#81 means request number 81".
- `percentile-read`: the two facts that restated the card's place rule are now one, "Each p dial: same place rule as p90 on the card", so no fact settles the boundary.
- `percentile-bucket`: the case carries `total`; the "Each tile" fact says the count is for that band only.
- `good-events`: `limitMs` became `limits` (one, or one per route) with `split`. New fact "Server errors: 500 and 503".
- `error-budget`: cases carry `daily` and `days`; both dials start at 2500.
- `span-walk`: the fact is only "Calls: one at a time" (the card covers the replies). The view holds six fixed nodes; each case holds its links in `board.links`.

## For the worker who writes `slow-span`

Copy `span-walk` (oracle checks, case shape, view, timing code in `solve.js`). Rules K1011 and K1013, ask and design as in `d-L10-design.md`. Drop the "Own time" fact (the card states it); keep "Calls: one at a time". Put `own` (node to ms) in the key.

Level 1 in the generator: winner 3 calls deep, own time 10 or 20 above the next (root included), one parent with two children. At level 0, pick a winner that is not the longest span under the root.

Cases already worked by hand, as `node start/length<parent`, then the answer:

1. gw 0/300; auth 10/40<gw; orders 60/220<gw; db 70/30<orders. gw, orders.
2. gw 0/600; auth 10/40<gw; orders 60/500<gw; pricing 70/420<orders; stock 80/90<pricing; db 495/60<orders. gw, orders, pricing.
3. gw 0/500; orders 10/470<gw; pricing 20/440<orders; db 40/380<pricing. gw, orders, pricing, db.
4. gw 0/700; auth 10/250<gw; orders 280/400<gw; db 290/200<orders; stock 500/170<orders. gw, auth.
5. gw 0/400; stock 10/300<gw; pricing 20/100<stock; db 130/40<stock; auth 330/50<gw. gw, stock.
6. gw 0/800; auth 20/30<gw; orders 60/720<gw; stock 70/330<orders; db 80/100<stock; pricing 420/340<orders. gw, orders, pricing.
7. gw 0/350; orders 20/310<gw; auth 30/40<orders; db 80/240<orders. gw, orders, db.
8. gw 0/500; auth 10/150<gw; orders 170/310<gw; pricing 180/140<orders. gw, orders.

Wrong samples: case 2 answered gw, orders (the longest span).
