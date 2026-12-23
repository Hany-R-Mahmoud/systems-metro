# L02 families, writer B

Done: shared-cache-answer (8 cases), graphql-fields (9), bucket-gate (9), event-arrival (9), webhook-retry (9). `node tests/d/check.mjs --family <family>` passes for each. Hand-worked answers matched the oracles on every case.

Changes to the design:
1. shared-cache-answer: `POST /Shop/GetStock` is 19 characters (limit 18), so the call is `POST /Stock/Get`.
2. webhook-retry: the list of tries ends at the first success or at the limit. A shorter list ending in a failure would leave the next try unknown.
3. webhook-retry: added the fact "Id check: one visit checks and saves", so there is no second trip to "Seen ids" to record the id.
4. webhook-retry: generated cases have at least 2 tries and at least one that reaches the receiver.
5. event-arrival: tiles are stored by event name, poll tile before hook tile, not at random. The tray can then never equal the answer.

Not checked: the five boards were not looked at in a browser.
