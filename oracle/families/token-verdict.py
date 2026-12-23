"""Oracle for which token checks fail, from rules K1111 to K1114."""
import json
import sys


def solve(case):
    token = case["token"]
    failed = []
    # K1112: only the receiver's algorithm. K1111: its key, over unchanged content.
    if token["alg"] != "RS256" or token["key"] != case["trustedKey"] or token["edited"]:
        failed.append("signature")
    if not case["now"] < token["ends"] + case["leeway"]:  # K1113
        failed.append("expiry")
    if token["aud"] != case["api"]:  # K1114
        failed.append("audience")
    answer = {"parts": [failed], "flags": {"accept": not failed}}
    return {"id": case["id"], "answer": answer, "rules": ["K1111", "K1112", "K1113", "K1114"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "token-verdict", "answers": [solve(c) for c in cases]}))
