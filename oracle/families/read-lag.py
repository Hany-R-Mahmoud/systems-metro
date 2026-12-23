"""Oracle for a read store that lags, from rules K1221 and K1222."""
import json
import sys


def solve(case):
    write = read = case["start"]
    refused = []
    for change in case["changes"]:
        at, delta = change["atS"], change["delta"]
        if at > case["readAtS"]:
            break  # not asked for yet
        if write + delta < 0:
            refused.append(at)  # the write model refuses it (K1221)
            continue
        write += delta
        if at + case["lagS"] <= case["readAtS"]:  # landed in the read store (K1222)
            read += delta
    return {"id": case["id"], "answer": {"writeSeats": write, "readSeats": read},
            "rules": ["K1221", "K1222"], "refusedAtS": refused}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "read-lag", "answers": [solve(c) for c in cases]}))
