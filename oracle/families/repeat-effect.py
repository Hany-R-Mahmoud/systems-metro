"""Oracle for repeated requests: every accepted copy is applied by its method's meaning (K208 to K210)."""
import json
import sys

RULE = {"get": "K208", "post": "K209", "put": "K209", "delete": "K209", "patch": "K210"}


def solve(case):
    notes = set(range(1, case["notesStart"] + 1))
    last = case["notesStart"]
    stock = case["stockStart"]
    for line in case["log"]:
        for _ in range(line["times"]):
            op = line["op"]
            if op == "post":  # not idempotent: each copy adds a note
                last += 1
                notes.add(last)
            elif op == "delete":  # gone stays gone
                notes.discard(line["note"])
            elif op == "put":  # the same whole value again
                stock = line["value"]
            elif op == "patch":  # "add this much" applies every time
                stock += line["add"]
            else:
                assert op == "get", op
    return {
        "id": case["id"],
        "answer": {"notes": len(notes), "stock": stock},
        "rules": sorted({RULE[line["op"]] for line in case["log"]}),
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "repeat-effect", "answers": [solve(c) for c in cases]}))
