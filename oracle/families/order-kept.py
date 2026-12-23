"""Oracle for which pairs are sure to be read in order, from rules K710, K711 and K712."""
import json
import sys


def solve(case):
    grow = case["grow"]
    where = {}
    for number, m in enumerate(case["messages"], start=1):
        count = grow["to"] if grow and number > grow["after"] else case["count"]
        where[m["id"]] = m["key"] % count  # a stored message stays where it was written
    sure = [f"{a}-{b}" for a, b in case["pairs"] if where[a] == where[b]]
    rules = ["K710", "K711", "K712"] if grow else ["K710", "K711"]
    return {"id": case["id"], "answer": sure, "partitions": where, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "order-kept", "answers": [solve(c) for c in cases]}))
