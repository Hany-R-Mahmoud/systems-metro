"""Oracle for the order of failover steps, from rules K920, K921 and K922."""
import json
import sys
from itertools import permutations

# (earlier, later): a reported failure comes before the cut off and the cut off before promoting (card,
# K921 and K922); promote, then send writes, then build the new standby (K921).
BEFORE = [("detect", "fence"), ("fence", "promote"), ("promote", "send"), ("promote", "rebuild"), ("send", "rebuild")]


def solve(case):
    done = ["detect", "fence", "promote"][: case["done"]]
    left = [s for s in ["rebuild", "send", "promote", "fence", "detect"] if s not in done]
    valid = [
        list(order) for order in permutations(left)
        if all(order.index(a) < order.index(b) for a, b in BEFORE if a in left and b in left)
    ]
    assert len(valid) == 1, f"{case['id']}: {len(valid)} right orders"
    return {"id": case["id"], "answer": valid[0], "rules": ["K920", "K921", "K922"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "failover-order", "answers": [solve(c) for c in cases]}))
