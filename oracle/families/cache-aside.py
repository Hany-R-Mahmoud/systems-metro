"""Oracle for cache-aside and write-through, from rules K1 to K4."""
import json
import sys


def solve(case):
    cached = case["cachedAtStart"]
    ops = []
    for op in case["ops"]:
        if op == "read":
            if cached:  # K1
                entry = {"result": "hit", "steps": ["read-cache", "return"], "rule": "K1"}
            else:  # K2
                steps = ["read-cache", "read-store", "add-to-cache", "return"]
                entry = {"result": "miss", "steps": steps, "rule": "K2"}
            cached = True
        elif case["strategy"] == "write-through":  # K4: both writes, either order
            entry = {"steps": ["write-store", "write-cache"], "orderMatters": False, "rule": "K4"}
            cached = True
        else:  # K3
            entry = {"steps": ["write-store", "invalidate-cache"], "orderMatters": True, "rule": "K3"}
            cached = False
        ops.append({"op": op, **entry})
    return {"id": case["id"], "ops": ops, "cachedAtEnd": cached}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "cache-aside", "answers": [solve(c) for c in cases]}))
