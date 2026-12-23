"""Oracle for which side of a split can commit, from rules K817 and K818."""
import json
import sys


def side(item):
    # a majority is of all members, stopped ones included
    for name in ("a", "b"):
        if 2 * item[name] > item["members"]:
            return name
    return "neither"


def solve(case):
    return {"id": case["id"], "answer": {i["id"]: side(i) for i in case["items"]}, "rules": ["K818", "K817"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "split-sides", "answers": [solve(c) for c in cases]}))
