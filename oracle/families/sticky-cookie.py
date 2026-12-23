"""Oracle for cookie stickiness, from rules K310 and K311."""
import json
import sys


def solve(case):
    answer = {}
    for request in case["requests"]:
        cookie = request["cookie"]
        # K311: no cookie, an expired one or a server that is not healthy means a new pick.
        kept = cookie is not None and not request["expired"] and cookie in case["healthy"]
        answer[request["id"]] = cookie.lower() if kept else "new"
    return {"id": case["id"], "answer": answer, "rules": ["K310", "K311"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "sticky-cookie", "answers": [solve(c) for c in cases]}))
