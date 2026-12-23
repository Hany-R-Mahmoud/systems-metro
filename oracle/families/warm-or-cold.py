"""Oracle for execution environments, from rules K1227 and K1228."""
import json
import sys


def solve(case):
    ends = []  # one entry per environment: when its current request is done
    bins = {}
    throttled = False
    for t in case["arrivals"]:
        free = [i for i, end in enumerate(ends) if end <= t]
        if free:
            ends[free[0]] = t + case["durationS"]
            bins["t%d" % t] = "warm"
        elif len(ends) < case["limit"]:
            ends.append(t + case["durationS"])
            bins["t%d" % t] = "cold"
        else:  # limit used up: nothing is occupied
            bins["t%d" % t] = "throttled"
            throttled = True
    return {"id": case["id"], "answer": bins, "rules": ["K1227"] + (["K1228"] if throttled else [])}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "warm-or-cold", "answers": [solve(c) for c in cases]}))
