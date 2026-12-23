"""Oracle for the authorization code flow, from rules K1115 to K1118."""
import json
import sys


def solve(case):
    used = ["K1115"]
    holds = case["holds"]
    path = ["browser", "app"]  # the user clicks
    if holds == "token":
        path += ["api", "app", "browser"]
    elif holds == "ended-refresh":
        used.append("K1118")
        path += ["auth", "app", "api", "app", "browser"]
    else:
        if holds == "ended-refused":  # the refresh is tried and refused: start over
            used.append("K1118")
            path += ["auth", "app"]
        path += ["browser", "auth", "browser"]  # redirect there, the answer comes to the browser
        if case["address"] == "unknown":
            used.append("K1116")  # told there, never redirected back
        else:
            path.append("app")  # code, or refusal, carried back
            if case["user"] == "refuses":
                used.append("K1116")
                path.append("browser")
            else:
                path += ["auth", "app"]  # swap the code
                if case["code"] != "fresh":
                    used.append("K1117")
                    path.append("browser")
                else:
                    path += ["api", "app", "browser"]
    return {"id": case["id"], "answer": path, "rules": sorted(used)}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "code-flow", "answers": [solve(c) for c in cases]}))
