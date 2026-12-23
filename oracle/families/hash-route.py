"""Oracle for hash routing by remainder, from rules K308 and K309."""
import json
import sys


def solve(case):
    # K308: only working servers have a position, counted from 0 in list order.
    working = [name for name in case["servers"] if name != case["down"]]
    links = []
    for client in case["clients"]:
        position = client["hash"] % len(working)
        links.append([client["id"], working[position]])
    return {"id": case["id"], "working": working, "answer": links, "rules": ["K308", "K309"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "hash-route", "answers": [solve(c) for c in cases]}))
