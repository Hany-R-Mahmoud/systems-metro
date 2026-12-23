"""Oracle for when a leased lock changes hands, from rules K820 and K821."""
import json
import sys


def solve(case):
    lease = case["lease"]
    end = lease  # A takes the lock at 0
    for renewal in case["renews"]:
        assert renewal < end, "a renewal after the lease ran out"
        end = renewal + lease
    b = case["bAsks"] if case["bAsks"] > end else end
    answer = {"end": end, "b": b}
    if "cAsks" in case:
        b_runs_out = b + lease  # B never renews
        answer["c"] = case["cAsks"] if case["cAsks"] > b_runs_out else b_runs_out
    return {"id": case["id"], "answer": answer, "rules": ["K820", "K821"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "lease-handover", "answers": [solve(c) for c in cases]}))
