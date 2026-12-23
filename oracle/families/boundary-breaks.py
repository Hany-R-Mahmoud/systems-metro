"""Oracle for module boundaries, from rules K1202 and K1203."""
import json
import sys


def solve(case):
    modules = {m["name"]: m for m in case["modules"]}
    bins = {}
    for use in case["uses"]:
        owner = modules[use["module"]]
        # Allowed: only a call of something the owner's public interface lists.
        allowed = use["kind"] == "call" and use["target"] in owner["offers"]
        bins[use["id"]] = "keeps" if allowed else "breaks"
    return {"id": case["id"], "answer": bins, "rules": ["K1202", "K1203"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "boundary-breaks", "answers": [solve(c) for c in cases]}))
