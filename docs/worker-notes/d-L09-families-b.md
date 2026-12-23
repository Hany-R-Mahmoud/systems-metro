# L09 families, set b

Done: `pool-admit`, `pool-size`, `failover-path`, `failover-order`, `shed-reject`, `still-worth`.
`check.mjs --family` passes for each. No `replay` exports. No cause steps.

Design changes:
- `failover-order`: tiles read "Writes go to B" and "A back as main", so labels stay within 18 characters with node names of up to 5.
- `failover-order`: new fact "Takes over: B", so putting A back as main is not a second right answer.
- `failover-path`: new facts "Standby: healthy" and "Other servers: up".
- `pool-admit`: cases carry the board text (`facts`, `strips`, `calls`), because a view cannot filter events.

Open:
- `failover-order` level 1 has only 26 fact sets (13 name pairs, done 0 or 1); the rest of its variety is tile order.
- `--line L09` fails only for the S01 to S04 families, which are another worker's.
