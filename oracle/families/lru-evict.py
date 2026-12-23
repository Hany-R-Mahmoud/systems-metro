"""Oracle for least recently used eviction, from rule K6."""
import json
import sys


def solve(case):
    held = []  # least recently used first
    evicted = []
    hits = 0
    for key in case["accesses"]:
        if key in held:
            held.remove(key)  # a read counts as a use
            hits += 1
        elif len(held) == case["capacity"]:
            evicted.append(held.pop(0))
        held.append(key)
    return {
        "id": case["id"],
        "hits": hits,
        "misses": len(case["accesses"]) - hits,
        "evicted": evicted,
        "leastToMostRecent": held,
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "lru-evict", "answers": [solve(c) for c in cases]}))
