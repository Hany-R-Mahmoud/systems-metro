"""Compare the extension models with answers worked out by hand. Exit 1 on any difference."""
import json
import sys
from fractions import Fraction
from pathlib import Path

sys.dont_write_bytecode = True
import model

HERE = Path(__file__).resolve().parent
GOLD = HERE.parents[1] / "data" / "cases" / "rush-hour.json"


def load(path):
    return json.loads(path.read_text(encoding="utf-8"), parse_float=Fraction)


def compare(case):
    got = model.solve(case)
    want = case["answer"]
    diffs = [f"{key}: model {got[key]!r}, hand {want[key]!r}"
             for key in ("values", "checks", "pass") if got[key] != want[key]]
    rows = {row["id"]: row for row in model.report(case, case["build"])["checks"]}
    for field in ("actual", "limit"):
        diffs += [f"{field} {check}: model {rows[check][field]!r}, hand {text!r}"
                  for check, text in case.get(field, {}).items() if rows[check][field] != text]
    return diffs


def check_base():
    """The base report must agree with the gold solve on every gold case."""
    cases = load(GOLD)["cases"]
    diffs = [f"{case['id']}: report pass differs from solve"
             for case in cases
             if model.report(case, case["build"])["pass"] is not model.solve(case)["pass"]]
    return len(cases), diffs


if __name__ == "__main__":
    by_kind = {kind: [] for kind in model.KINDS}
    for case in load(HERE / "hand_cases.json")["cases"]:
        by_kind[case["scenario"]["model"]].append(case)
    results = {"base": check_base()}
    for kind, cases in by_kind.items():
        diffs = [f"{case['id']} {diff}" for case in cases for diff in compare(case)]
        if len(cases) < 2:
            diffs.append("fewer than 2 hand cases")
        results[kind] = (len(cases), diffs)
    for kind, (count, diffs) in results.items():
        print(f"{kind}: {count} cases, {len(diffs)} differences")
        for diff in diffs:
            print(f"  {diff}")
    sys.exit(1 if any(diffs for _, diffs in results.values()) else 0)
