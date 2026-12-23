"""Oracle for key owners on a ring, from rules K617 and K618."""
import json
import sys


def owner(nodes, pos):
    # walk clockwise one position at a time until a node is met
    for step in range(1, 101):
        for name, at in nodes.items():
            if at == (pos + step) % 100:
                return name
    raise ValueError("empty ring")


def solve(case):
    nodes = {n["id"]: n["pos"] for n in case["nodes"]}
    stages = [dict(nodes)]
    for change in case["changes"]:
        if change["type"] == "join":
            nodes[change["node"]["id"]] = change["node"]["pos"]
        else:
            del nodes[change["id"]]
        stages.append(dict(nodes))
    parts = [{k["id"]: owner(stage, k["pos"]) for k in case["keys"]} for stage in stages]
    return {"id": case["id"], "answer": {"parts": parts}, "rules": ["K617", "K618"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "ring-place", "answers": [solve(c) for c in cases]}))
