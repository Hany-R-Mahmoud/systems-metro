"""Oracle for new rows against a primary key and a foreign key, from rules K501 and K502."""
import json
import sys


def refusal(case, row):
    # K501: the key is never empty and never shared by two rows.
    if row["id"] is None:
        return "key empty"
    if row["id"] in {order["id"] for order in case["orders"]}:
        return "key taken"
    # K502: a value must be some customer's key; empty passes unless forbidden.
    if row["customer"] is None:
        return None if case["mayBeEmpty"] else "customer empty"
    return None if row["customer"] in set(case["customers"]) else "no such customer"


def solve(case):
    why = {}
    for row in case["rows"]:
        reason = refusal(case, row)
        if reason:
            why[row["tile"]] = reason
    return {"id": case["id"], "answer": list(why), "rules": ["K501", "K502"], "why": why}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "insert-check", "answers": [solve(c) for c in cases]}))
