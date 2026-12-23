"""Oracle for which clients a release breaks, from rules K215 to K217 and K232."""
import json
import sys

RULE = {
    "add-reply": "K215", "add-optional": "K215",
    "remove-reply": "K216", "rename-reply": "K216",
    "retype-reply": "K217", "require": "K232",
}


def breaks(change, client):
    kind, field = change["kind"], change["field"]
    if kind in ("remove-reply", "rename-reply", "retype-reply"):
        return field in client["reads"]
    if kind == "require":
        return field not in client["sends"]
    assert kind in ("add-reply", "add-optional"), kind
    return False


def solve(case):
    broken = [c["id"] for c in case["clients"] if any(breaks(change, c) for change in case["changes"])]
    rules = {RULE[change["kind"]] for change in case["changes"]}
    if any(change["kind"] == "require" for change in case["changes"]):
        rules.add("K215")  # a new field callers must send
    return {"id": case["id"], "answer": broken, "rules": sorted(rules)}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "client-break", "answers": [solve(c) for c in cases]}))
