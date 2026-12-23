# L01 families, set a

Done: `dns-lookup` (10 cases), `wrap-layers` (9), `tcp-exchange` (10), `transport-pick` (8), `http-message` (10). `check.mjs --family` passes for each over 200 seeds.

## Design changes

- `tcp-exchange`: the ask says "steps", not "messages", because TIME-WAIT is a state. The `data` phase shows the byte count as "Client then sends".
- Order tiles (`wrap-layers`, `tcp-exchange`, `http-message`) are sorted by label, so the tray order does not give the answer.
- `http-message`: the wrong length is 0 for HEAD and the true length plus 2 otherwise. The wrong status is 200 for delete and missing, 204 for a found HEAD, 404 for a found GET.

## Open

- Views are not checked by lead B's code: `answer.js` and `check-view.mjs` are not in this tree. A throwaway binder written from `docs/template-views.md` found no problem in the hand cases and 200 seeds per family. Run `check.mjs` again after lead B's files are merged.
