"""Oracle for which calls get a pool slot, from rules K916, K917 and K918."""
import json
import sys


def solve(case):
    shared = case.get("shared")
    free = {p["name"]: p["slots"] - p["busy"] for p in case.get("pools", [])}
    if shared:
        free = {None: shared["slots"] - shared["busy"]}
    answer = {}
    for event in case["events"]:
        kind = None if shared else event.get("call", event.get("end"))
        if "end" in event:
            free[kind] += 1
            continue
        got = free[kind] > 0
        free[kind] -= got
        answer[f"c{len(answer) + 1}"] = "in" if got else "out"
    return {"id": case["id"], "answer": answer, "rules": ["K916", "K917", "K918"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "pool-admit", "answers": [solve(c) for c in cases]}))
