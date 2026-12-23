"""Oracle for freshness, from rule K5."""
import json
import sys


def solve(case):
    # K5: fresh only when lifetime is greater than age; equal is stale.
    fresh = case["freshnessLifetimeSeconds"] > case["currentAgeSeconds"]
    return {"id": case["id"], "fresh": fresh}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "ttl-fresh", "answers": [solve(c) for c in cases]}))
