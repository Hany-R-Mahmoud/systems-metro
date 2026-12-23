"""Oracle for which forged requests move money, from rules K1129 and K1130."""
import json
import sys

# (method, loads the whole page)
REQUEST = {
    "link": ("GET", True),
    "get-form": ("GET", True),
    "image": ("GET", False),
    "frame": ("GET", False),
    "post-form": ("POST", True),
    "script": ("POST", False),
}


def solve(case):
    def moves(name):
        method, whole_page = REQUEST[name]
        sent = case["cookie"] == "None" or (case["cookie"] == "Lax" and whole_page and method == "GET")
        if not sent:
            return False
        if method == "GET":
            return case["getPays"]  # no token check on GET
        return not case["token"]

    return {"id": case["id"], "answer": [r for r in case["requests"] if moves(r)],
            "rules": ["K1129", "K1130"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "csrf-lands", "answers": [solve(c) for c in cases]}))
