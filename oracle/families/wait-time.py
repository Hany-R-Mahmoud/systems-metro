"""Oracle for reply time and survival of one service being down, from rules K1210 and K1211."""
import json
import sys


def solve(case):
    reply = case["ownMs"]
    works = True
    for call in case["calls"]:
        reply += call["ms"] if call["waits"] else case["sendMs"]
        if call["id"] == case["down"] and call["waits"]:
            works = False
    answer = {"parts": [{"replyMs": reply}], "flags": {"works": works}}
    return {"id": case["id"], "answer": answer, "rules": ["K1210", "K1211"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "wait-time", "answers": [solve(c) for c in cases]}))
