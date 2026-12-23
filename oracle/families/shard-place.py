"""Oracle for where keys go under range and hashed sharding, from rules K613, K614 and K616."""
import json
import sys


def solve(case):
    owner = {v: s["id"] for s in case["shards"] for v in range(s["lo"], s["hi"] + 1)}
    by_range = {k["id"]: owner[k["key"]] for k in case["keys"]}
    by_hash = {k["id"]: owner[k["hash"]] for k in case["keys"]}
    top = max(case["shards"], key=lambda s: s["hi"])["id"]
    # K616: a bunch of neighbouring high keys all landing on the top range shard
    hot = sum(1 for s in by_range.values() if s == top) >= 3
    rules = ["K613", "K614"] + (["K616"] if hot else [])
    return {"id": case["id"], "answer": {"parts": [by_range, by_hash]}, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "shard-place", "answers": [solve(c) for c in cases]}))
