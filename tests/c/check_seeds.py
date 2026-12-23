"""python3 tests/c/check_seeds.py <family> <n> [--level 1]: the engine's seeded cases against the oracle."""
import json
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

sys.dont_write_bytecode = True
from check_random import oracle, same  # noqa: E402

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def choices(part):
    if part["kind"] == "toggle":
        return [False, True]
    return range(part["min"], part["max"] + 1, part["step"])


def node(*args):
    run = subprocess.run(
        ["node", str(HERE / "check_engine.mjs"), *args], capture_output=True, text=True, check=True, timeout=600,
    )
    return run.stdout


def first_case(family):
    """The id of the case a station plays first: `first` in content/lines/, else the family's first case."""
    def walk(value):
        if isinstance(value, dict):
            if value.get("family") == family and "first" in value:
                yield value["first"]
            value = list(value.values())
        if isinstance(value, list):
            for one in value:
                yield from walk(one)

    for path in sorted((ROOT / "content/lines").glob("*/*.json")):
        for found in walk(json.loads(path.read_text())):
            return found
    return json.loads((ROOT / "content/families" / family / "cases.json").read_text())["cases"][0]["id"]


def main(family, count, level=0):
    view = json.loads((ROOT / "content/families" / family / "family.json").read_text())["view"]
    parts = view["parts"]
    out = node("--seeds", family, str(count), str(level))
    rows = json.loads(out)
    # Fractions keep long decimals apart when counting distinct cases.
    exact = json.loads(out, parse_float=Fraction)
    failures = [] if len(rows) == count else [f"got {len(rows)} seeds, wanted {count}"]
    cases = [row["case"] for row in rows]
    # Every accepted build of every seed, judged again by the oracle.
    listed = [(row["case"], entry) for row in rows for entry in row["accepts"]]
    judged = oracle(family, [{**case, "build": entry["build"]} for case, entry in listed])
    for (case, entry), answer in zip(listed, judged):
        build = entry["build"]
        if not (entry["correct"] and answer["pass"]):
            failures.append(f"{case['id']}: accepted build does not pass {build}")
        if any(build.get(part["id"]) not in choices(part) for part in parts):
            failures.append(f"{case['id']}: accepted build outside the ranges {build}")
    for row, expected in zip(rows, oracle(family, cases)):
        seed, case = row["seed"], row["case"]
        answer = {key: value for key, value in row["answer"].items() if key != "id"}
        if not same(answer, expected):
            failures.append(f"seed {seed}: engine {answer} oracle {expected}")
        if expected["pass"]:
            failures.append(f"seed {seed}: the starting build passes")
        if any(case["build"][part["id"]] not in choices(part) for part in parts):
            failures.append(f"seed {seed}: starting build outside the ranges {case['build']}")
        if not row["accepts"]:
            failures.append(f"seed {seed}: accepts() is empty")
    if level:
        first = first_case(family)
        if node("--slack", family, first).strip() != "true":
            failures.append(f"{first}: the station's first case has no slack in its budget")
        for (case, entry), answer in zip(listed, judged):
            cost = answer.get("cost", answer.get("values", {}).get("cost"))
            budget = case["scenario"]["targets"]["budget"]
            if cost is None or Fraction(str(cost)) != Fraction(str(budget)):
                failures.append(f"{case['id']}: accepted build costs {cost}, budget {budget}")
        for row in rows:
            seed, case, plain = row["seed"], row["case"], row["plain"]
            if not case["id"].endswith("-level-1"):
                failures.append(f"seed {seed}: id {case['id']} does not end in -level-1")
            if row["cheaper"]:
                failures.append(f"seed {seed}: a build passes with 1 less budget")
            if (case["scenario"], case["build"]) == (plain["scenario"], plain["build"]):
                failures.append(f"seed {seed}: same case as level 0")
    distinct = len({json.dumps({**row["case"], "id": None}, sort_keys=True, default=str) for row in exact})
    if distinct < 0.9 * count:
        failures.append(f"only {distinct} of {count} cases differ")
    for line in failures[:10]:
        print(line)
    print(f"{family} level {level}: {len(rows)} seeds, {distinct} distinct, {len(failures)} failures")
    return 1 if failures else 0


if __name__ == "__main__":
    level = int(sys.argv[sys.argv.index("--level") + 1]) if "--level" in sys.argv else 0
    sys.exit(main(sys.argv[1], int(sys.argv[2]), level))
