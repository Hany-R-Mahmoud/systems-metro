"""Oracle for what a caller knows after a call, from rules K901, K902, K903."""
import json
import sys


def bin_of(call, wait):
    if call["refused"]:  # K901
        return "never"
    if call["after"] is None or call["after"] > wait:  # K902
        return "unknown"
    return {"ok": "done", "error": "failed", "garbled": "unknown"}[call["reply"]]  # K903


def solve(case):
    answer = {c["id"]: bin_of(c, case["wait"]) for c in case["calls"]}
    return {"id": case["id"], "answer": answer, "rules": ["K901", "K902", "K903"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "fail-sight", "answers": [solve(c) for c in cases]}))
