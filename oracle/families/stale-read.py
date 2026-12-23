"""Oracle for which value each read returns, from rules K605 and K609."""
import json
import sys


def solve(case):
    writes = case["writes"]
    names = ["old", "new"] if len(writes) == 1 else ["v0", "v1", "v2"]
    answer = {}
    for read in case["reads"]:
        lag = 0 if read["node"] == "leader" else case["lags"][read["node"]]
        arrived = [w + lag for w in writes]
        assert read["atMs"] not in arrived, case["id"]
        answer[read["id"]] = names[sum(1 for t in arrived if t < read["atMs"])]
    return {"id": case["id"], "answer": answer, "rules": ["K605", "K609"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "stale-read", "answers": [solve(c) for c in cases]}))
