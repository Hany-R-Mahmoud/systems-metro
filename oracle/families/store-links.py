"""Oracle for the links between services and stores, from rules K1205 and K1206."""
import json
import sys


def solve(case):
    owner = {s["keeps"]: s["id"] for s in case["services"]}
    links = []
    for service in case["services"]:
        name = service["id"]
        links.append([name, name + "-db"])  # only the owner reaches its store
        for word in service["needs"]:
            if owner[word] != name:
                links.append([name, owner[word]])  # ask the owner, never its store
    rules = ["K1205", "K1206"] if case.get("oneServer") else ["K1205"]
    return {"id": case["id"], "answer": links, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "store-links", "answers": [solve(c) for c in cases]}))
