"""Oracle for the disk work of a batch of writes, from rules K518 (B-tree) and K519 (LSM)."""
import json
import sys


def solve(case):
    pages = files = held = 0
    for _ in range(case["writes"]):
        pages += 1  # each update writes its own leaf page back
        held += 1
        if held == case["memtableHolds"]:
            files += 1
            held = 0
    return {"id": case["id"], "answer": {"pages": pages, "files": files, "left": held}, "rules": ["K518", "K519"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "engine-write", "answers": [solve(c) for c in cases]}))
