"""Oracle for finishing an OpenID Connect sign-in, from rules K1119 to K1122."""
import json
import sys


def solve(case):
    token = case["idToken"]
    path = ["app", "auth", "app"]  # swap the code for the tokens
    used = ["K1119", "K1120"]
    accepted = all([
        token["iss"] == case["issuer"],
        token["aud"] == case["clientId"],
        case["now"] < token["ends"],
        token["nonce"] == case["nonce"],
    ])
    shown = accepted
    if accepted and case["needs"] not in token["carries"]:
        path += ["info", "app"]
        used += ["K1121", "K1122"]
        shown = case["infoSub"] == token["sub"]
    path.append("browser")
    answer = {"parts": [path], "flags": {"signedIn": accepted, "shown": shown}}
    return {"id": case["id"], "answer": answer, "rules": used}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "id-token-walk", "answers": [solve(c) for c in cases]}))
