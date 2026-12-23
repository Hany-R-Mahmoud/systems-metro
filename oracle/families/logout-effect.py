"""Oracle for stolen copies after sign-out, from rules K1109, K1110 and K1113."""
import json
import sys


def accepted(case, copy):
    who = copy["who"]
    if copy["kind"] == "session":  # the server record is gone after sign-out
        return who not in case["signedOut"]
    if not case["now"] < copy["ends"]:
        return False
    if not case["denyList"]:  # nothing asks the issuer, so sign-out changes nothing
        return True
    return who not in case.get("listed", case["signedOut"])


def solve(case):
    answer = {c["id"]: "in" if accepted(case, c) else "out" for c in case["copies"]}
    return {"id": case["id"], "answer": answer, "rules": ["K1109", "K1110", "K1113"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "logout-effect", "answers": [solve(c) for c in cases]}))
