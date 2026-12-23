"""Oracle for which deliveries run when saved ids expire, from rules K708 and K709."""
import json
import sys


def solve(case):
    saved, done, skipped = {}, [], []
    for d in case["deliveries"]:
        until = saved.get(d["msg"])
        if until is not None and d["at"] < until:
            skipped.append(d["id"])  # a skipped copy does not renew the record
        else:
            done.append(d["id"])
            saved[d["msg"]] = d["at"] + case["keep"]
    return {"id": case["id"], "answer": done, "skipped": skipped, "rules": ["K708", "K709"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "dedup-window", "answers": [solve(c) for c in cases]}))
