# Build Under Load model, version 1

Copied from `data/contract.md` section 6, which is the authority.

A simplified steady-state model for read traffic. The game shows the label "Simplified model" on every `build` screen and ruling. Reference implementation: `rush()` in `_writer/gen_gold.py`; keys in `data/expected/rush-hour.json`.

| Quantity | Rule | Value |
|---|---|---|
| Database read load | K9 | `rps × (1 − hitRatio)`; `hitRatio` is 0 without a cache |
| Application servers needed | K10 | `ceil(rps ÷ app.capacityRps)` |
| Database nodes needed | K10 | `ceil(dbReadRps ÷ db.capacityRps)` |
| Mean latency | K11 | `app.latencyMs + hitRatio × cache.latencyMs + (1 − hitRatio) × db.latencyMs` |
| Cost | K12 | `appServers × app.unitCost + dbNodes × db.unitCost + cache.unitCost` (cache only if present) |
| Availability | K7, K8 | `(1 − (1 − app.availability)^appServers) × (1 − (1 − db.availability)^dbNodes)` |
| Pass | K12 | capacity, latency, budget and availability all hold |

Boundaries, shown in the ruling where they matter: all database nodes serve reads; a failed cache is not counted in availability; failures are independent; no queueing delay.

Lead C may extend the model for later scenarios (writes, queues, zones). Each extension is a new K rule with the `systems-metro-model` source, a section here, cases with keys, and the Python oracle updated first.
