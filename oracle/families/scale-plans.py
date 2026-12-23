"""Oracle for which scaling plans cope, from rules K601 to K604."""
import json
import sys


def solve(case):
    good = []
    left = {}
    for plan in case["plans"]:
        machines = [plan["cap"]] * plan["count"]
        remaining = sum(machines[case["spare"]:])
        left[plan["id"]] = remaining
        if remaining < case["load"]:
            continue  # K603: the machines left must carry the load
        if case["noStop"] and plan["kind"] == "swap":
            continue  # K602: a resize stops the service
        if case["sessionInMemory"] and plan["count"] > 1:
            continue  # K604: such an app runs on one machine only
        good.append(plan["id"])
    rules = ["K601", "K603"] + (["K602"] if case["noStop"] else []) + (["K604"] if case["sessionInMemory"] else [])
    return {"id": case["id"], "answer": good, "rules": sorted(rules), "left": left}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "scale-plans", "answers": [solve(c) for c in cases]}))
