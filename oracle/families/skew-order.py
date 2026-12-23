"""Oracle for stamps from skewed clocks, from rule K801."""
import json
import sys


def solve(case):
    error = {m["id"]: m["error"] for m in case["machines"]}
    stamps = []
    early = []
    for message in case["messages"]:
        # Each machine writes what its own clock shows: the true moment plus its fixed error.
        send = message["sent"] + error[message["from"]]
        receive = message["sent"] + message["travel"] + error[message["to"]]
        stamps.append([send, receive])
        if receive < send:
            early.append(message["id"])
    return {"id": case["id"], "answer": early, "rule": "K801", "stamps": stamps}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "skew-order", "answers": [solve(c) for c in cases]}))
