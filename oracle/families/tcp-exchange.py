"""Oracle for TCP opening, data and closing, from rules K107 to K110."""
import json
import sys


def solve(case):
    if case["phase"] == "close":
        # K109: each direction closes by itself, so data may follow the first FIN.
        # The case says the second FIN waits until that data is acknowledged.
        answer = ["fin-a", "ack-fin-a"]
        if case["bytes"] > 0:
            answer += ["data", "ack-data"]
        # K108: FIN uses a number. K110: the first closer then waits.
        answer += ["fin-b", "ack-fin-b", "time-wait"]
        rules = ["K108", "K109", "K110"]
    else:
        answer = ["syn", "synack", "ack"]  # K107
        if case["phase"] == "data":
            answer += ["data", "data-ack"]  # K108: ACK names the next number expected
        rules = ["K107", "K108"]
    return {"id": case["id"], "answer": answer, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "tcp-exchange", "answers": [solve(c) for c in cases]}))
