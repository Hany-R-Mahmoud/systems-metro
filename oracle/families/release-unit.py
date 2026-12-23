"""Oracle for what ships again after a change, from rule K1201."""
import json
import sys


def solve(case):
    shipped = []
    for module in case["modules"]:
        unit = next(u for u in case["units"] if module in u)
        # A unit ships whole, so one changed module takes its whole unit with it.
        if any(changed in unit for changed in case["changed"]):
            shipped.append(module.lower())
    return {"id": case["id"], "answer": shipped, "rule": "K1201"}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "release-unit", "answers": [solve(c) for c in cases]}))
