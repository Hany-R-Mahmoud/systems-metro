"""Oracle for the steps of a blue-green or canary release, from rules K1019 and K1020."""
import json
import sys


def flow(release):
    strategy, fails = release["strategy"], release["fails"]
    steps = ["start"]
    if strategy == "blue-green":
        steps.append("test")  # tested before real traffic reaches it
        if fails == "private-test":
            return steps + ["drop-new"]  # traffic never moved
        steps += ["all", "watch"]
    else:
        assert strategy == "canary" and fails != "private-test"
        steps += ["some", "watch"]  # a small share of real traffic, compared
    if fails == "real-traffic":
        return steps + ["back", "drop-new"]
    if strategy == "canary":
        steps.append("all")
    return steps + ["drop-old"]


def solve(case):
    used = sorted({"K1019" if r["strategy"] == "blue-green" else "K1020" for r in case["releases"]})
    return {"id": case["id"], "answer": {"parts": [flow(r) for r in case["releases"]]}, "rules": used}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "traffic-shift", "answers": [solve(c) for c in cases]}))
