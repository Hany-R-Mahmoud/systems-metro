"""Shape of lead C's stations (contract 3.2): python3 tests/c/check_stations.py"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PIECES = set("client dns cdn balancer gateway service cache database replica queue worker store "
             "search lock clock monitor zone".split())
load = lambda path: json.loads(path.read_text(encoding="utf-8"))

wanted = [s["id"] for line in load(ROOT / "data/curriculum.json")["lines"]
          for s in line["stations"] if s.get("play") == "rush-hour"]
# Amendment 12: stations that data/curriculum.json does not have.
wanted += [s["id"] for path in sorted((ROOT / "content/lines").glob("*/added.json"))
           for s in load(path) if s.get("play") == "rush-hour"]
rules = {r["id"] for path in (ROOT / "content/knowledge").glob("*.json") for r in load(path)["rules"]}
problems = []


def check(ok, station, what):
    if not ok:
        problems.append(f"{station}: {what}")


def diagram(d, where, most):
    ids = [n["id"] for n in d["nodes"]]
    check(len(ids) == len(set(ids)) and len(ids) <= most, where, f"{len(ids)} nodes, ids unique, at most {most}")
    check(all(n["piece"] in PIECES for n in d["nodes"]), where, "unknown piece")
    check(all(l[end] in ids for l in d["links"] for end in ("from", "to")), where, "link to a missing node")


for sid in wanted:
    path = ROOT / f"content/lines/{sid[:3]}/{sid}.json"
    if not path.exists():
        check(False, sid, "file missing")
        continue
    station = load(path)
    card, steps = station["card"], station["steps"]
    check(station["id"] == sid, sid, "wrong id")
    check(3 <= len(card["points"]) <= 6, sid, "3 to 6 points")
    for point in card["points"]:
        check(len(point) <= 160 and "\u2014" not in point, sid, f"point too long or em dash: {point}")
    check(card["rules"] and set(card["rules"]) <= rules, sid, f"unknown rule in {card['rules']}")
    diagram(card["diagram"], f"{sid} card", 6)
    check(len(steps) == 1, sid, "one step")
    for step in steps:
        folder = ROOT / "content/families" / step["family"]
        cases = load(folder / "cases.json")["cases"]
        check(any(c["tag"] == step["tag"] for c in cases), sid, "no case with the step's tag")
        first = next((c for c in cases if c["id"] == step.get("first", cases[0]["id"])), None)
        check(first is not None, sid, "`first` is not a case")
        if first:
            answer = next(a for a in load(folder / "expected.json")["answers"] if a["id"] == first["id"])
            check(not answer["pass"], sid, "the opening build already passes")
        diagram(load(folder / "family.json")["view"]["diagram"], f"{step['family']} view", 7)

print("\n".join(problems))
print(f"stations: {len(wanted)}, problems: {len(problems)}")
sys.exit(bool(problems))
