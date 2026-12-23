"""Oracle for Lamport numbers, from rules K803 and K804."""
import json
import sys


def solve(case):
    last = dict(case["start"])
    carried = {}
    answer = {}
    for event in case["events"]:
        proc = event["proc"]
        if "gets" in event:
            number = max(last[proc], carried[event["gets"]]) + 1
        else:
            number = last[proc] + 1
        if "sends" in event:
            carried[event["sends"]] = number
        last[proc] = answer[event["id"]] = number
    return {"id": case["id"], "answer": answer, "rule": "K804"}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "lamport-stamp", "answers": [solve(c) for c in cases]}))
