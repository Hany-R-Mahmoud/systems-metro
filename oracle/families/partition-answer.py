"""Oracle for reads during a network split, from rules K622, K623 and K624."""
import json
import sys


def solve(case):
    copies = sum(len(side) for side in case["sides"])
    bins = {}
    for read in case["reads"]:
        index = next(i for i, side in enumerate(case["sides"]) if read["copy"] in side)
        if case["store"] == "majority":
            bins[read["id"]] = "latest" if 2 * len(case["sides"][index]) > copies else "refused"
        else:
            bins[read["id"]] = "latest" if index == case["writeSide"] else "old"
    rule = "K623" if case["store"] == "majority" else "K624"
    return {"id": case["id"], "answer": bins, "rules": ["K622", rule]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "partition-answer", "answers": [solve(c) for c in cases]}))
