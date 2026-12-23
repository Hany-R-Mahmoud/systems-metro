"""Oracle for which shards a query asks, from rules K613, K614 and K615."""
import json
import sys


def holding(shards, value):
    found = [s["id"] for s in shards if s["lo"] <= value <= s["hi"]]
    assert len(found) == 1, "shards must cover each value once"
    return found


def asked(case, query):
    shards = case["shards"]
    if query["type"] == "one":
        return holding(shards, query["key"] if case["scheme"] == "range" else query["hash"])
    if case["scheme"] == "hash":
        return [s["id"] for s in shards]
    wanted = range(query["lo"], query["hi"] + 1)
    return [s["id"] for s in shards if any(s["lo"] <= k <= s["hi"] for k in wanted)]


def solve(case):
    rules = ["K613"] if case["scheme"] == "range" else ["K614", "K615"]
    return {"id": case["id"], "answer": {"parts": [asked(case, q) for q in case["queries"]]}, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "shard-reach", "answers": [solve(c) for c in cases]}))
