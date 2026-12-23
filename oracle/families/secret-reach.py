"""Oracle for how far a taken service reaches, from rule K1132."""
import json
import sys


def solve(case):
    got = {case["taken"]}
    grew = True
    while grew:  # every secret held by a place the thief is in opens one more place
        grew = False
        for holder, target in case["holds"]:
            if holder in got and target not in got:
                got.add(target)
                grew = True
    answer = [n["id"] for n in case["nodes"] if n["id"] != case["taken"] and n["id"] in got]
    return {"id": case["id"], "answer": answer, "rule": "K1132"}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "secret-reach", "answers": [solve(c) for c in cases]}))
