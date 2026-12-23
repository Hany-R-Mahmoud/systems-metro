"""Oracle for where a value can be read, from rules K1123 to K1125."""
import json
import sys


def solve(case):
    sealed = case["field"]  # encrypted by the app before it is stored
    readable = {
        "wire-user": not case["tlsUser"],
        "balancer": True,  # it ends HTTPS, so it holds the plain request
        "wire-inner": not case["tlsInner"],
        "wire-db": not sealed and not case["tlsDb"],
        "db-login": not sealed,  # encryption at rest is undone for whoever may query
        "disk": not sealed and not case["diskEncrypted"],
        "export": not sealed and not case["exportEncrypted"],
    }
    return {"id": case["id"], "answer": [spot for spot, yes in readable.items() if yes],
            "rules": ["K1123", "K1124", "K1125"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "exposed-spots", "answers": [solve(c) for c in cases]}))
