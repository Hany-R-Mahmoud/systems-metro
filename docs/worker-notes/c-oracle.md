# c-oracle notes

Done. `python3 oracle/sim/check_gold.py`:

```
rush-hour: 9 cases, 0 differences
availability: 9 cases, 0 differences
```

No rule and key disagree. Written from `data/contract.md` 3.4 and 6, rules K7 to K12, and the cases; `_writer/` and `gen_gold.py` were not opened.

## Readings the gold cases do not settle

The simulator (`game/src/sim/`) should match these.

- A target met exactly holds: latency `<=`, budget `<=`, availability `>=`. The keys test equality for availability only (`avail-exact-target`).
- `capacityOk` is `appServers >= appServersNeeded` and `dbNodes >= dbNodesNeeded`.
- `cost` is a JSON integer when whole, otherwise a decimal string. All gold costs are whole.
- Load case JSON with `parse_float=Fraction`; `model.py` raises on a float.
