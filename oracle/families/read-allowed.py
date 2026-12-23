"""Oracle for the results each read guarantee permits, from rules K626, K627, K610 and K612.

A read reflects some set of the writes. Every subset is tried."""
import json
import sys
from itertools import combinations


def permitted(model, chosen, case):
    writes = case["writes"]
    numbers = {w["n"] for w in chosen}
    if model == "strong":
        return len(chosen) == len(writes)
    if model == "eventual":
        return True
    if model == "prefix":
        return [w["n"] for w in chosen] == [w["n"] for w in writes[: len(chosen)]]
    if model == "bounded":
        return all(w["n"] in numbers for w in writes if w["minutesAgo"] > case["bound"])
    if model == "own":
        return numbers >= set(case["ownWrites"])
    if model == "monotonic":
        return numbers >= set(case["seenWrites"])
    raise ValueError(model)


def results(model, case):
    out = set()
    for size in range(len(case["writes"]) + 1):
        for chosen in combinations(case["writes"], size):
            if not permitted(model, list(chosen), case):
                continue
            shown = dict(case["start"])
            for write in chosen:
                shown[write["key"]] = write["value"]
            out.add((shown["a"], shown["b"]))
    return out


def solve(case):
    parts = []
    for model in case["models"]:
        allowed = results(model, case)
        parts.append([i["id"] for i in case["items"] if (i["a"], i["b"]) in allowed])
    rules = ["K626", "K627", "K628"]
    if "own" in case["models"]:
        rules.append("K610")
    if "monotonic" in case["models"]:
        rules.append("K612")
    return {"id": case["id"], "answer": {"parts": parts}, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "read-allowed", "answers": [solve(c) for c in cases]}))
