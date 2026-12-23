"""Oracle for partitions shared inside a consumer group, from rules K713 and K714."""
import json
import sys


def solve(case):
    answer = {}
    for group in case["groups"]:
        # A stopped member's partitions go to those that remain; each partition gets one reader, evenly.
        held = [0] * (group["members"] - group["stopped"])
        for partition in range(case["partitions"]):
            held[partition % len(held)] += 1
        answer[group["id"] + "-busiest"] = max(held)
        answer[group["id"] + "-idle"] = held.count(0)
    return {"id": case["id"], "answer": answer, "rules": ["K713", "K714"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "group-share", "answers": [solve(c) for c in cases]}))
