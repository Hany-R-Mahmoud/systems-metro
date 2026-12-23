"""Oracle for time to OK without a fault, from rules K621 and K625."""
import json
import sys


def solve(case):
    copies = len(case["rtts"]) + 1
    if case["wait"] == "none":
        needed = 0
    elif case["wait"] == "all":
        needed = copies - 1
    else:
        # the leader counts as one of the majority
        needed = next(k for k in range(copies) if 2 * (k + 1) > copies)
    ms = case["leaderSave"] + ([0] + sorted(case["rtts"]))[needed]
    answer = {"parts": [{"ms": ms}], "flags": {"stale": needed < copies - 1}}
    return {"id": case["id"], "answer": answer, "rules": ["K621", "K625"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "else-cost", "answers": [solve(c) for c in cases]}))
