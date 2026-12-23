"""Oracle for the order of a request's calls, from rules K1011 and K1012."""
import json
import sys


def solve(case):
    spans = {span["id"]: span for span in case["spans"]}
    children = {sid: [] for sid in spans}
    roots = []
    for span in case["spans"]:
        if span["parent"] is None:
            assert span["by"] == "no parent"
            roots.append(span)
        else:
            assert span["by"] == "by " + spans[span["parent"]]["name"], "the screen must name the real parent"
            children[span["parent"]].append(span)
    assert len(roots) == 1 and roots[0]["node"] == "gw"
    links = {frozenset((l["from"], l["to"])) for l in case["board"]["links"]}

    def walk(span):
        path, free = [], span["startMs"]
        for child in sorted(children[span["id"]], key=lambda s: s["startMs"]):
            # One call at a time, inside the parent.
            assert child["startMs"] >= free and child["startMs"] + child["ms"] <= span["startMs"] + span["ms"]
            free = child["startMs"] + child["ms"]
            assert frozenset((span["node"], child["node"])) in links, "a call needs a link on the board"
            path += [child["node"]] + walk(child) + [span["node"]]
        return path

    return {"id": case["id"], "answer": ["gw"] + walk(roots[0]), "rules": ["K1011", "K1012"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "span-walk", "answers": [solve(c) for c in cases]}))
