"""Oracle for the key each policy drops, from rules K6, K409 and K410."""
import json
import sys


def solve(case):
    *before, new = case["accesses"]
    held = list(dict.fromkeys(before))  # order of entry
    assert len(held) == case["capacity"] and new not in held, "exactly one eviction"
    assert before[: case["capacity"]] == held, "the first uses fill the cache"
    uses = {k: before.count(k) for k in held}
    age = {k: before[::-1].index(k) for k in held}  # uses since this key was last used
    return {
        "id": case["id"],
        "answer": {
            "lru": max(held, key=age.get),
            "lfu": min(held, key=lambda k: (uses[k], -age[k])),
            "fifo": held[0],
        },
        "rules": ["K6", "K409", "K410"],
        "uses": uses,
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "evict-compare", "answers": [solve(c) for c in cases]}))
