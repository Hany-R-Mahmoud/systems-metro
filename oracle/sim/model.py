"""Reference model for rush-hour (contract section 6, K7-K12) and availability (K7, K8).

All arithmetic is exact: every number becomes a Fraction. Load case JSON with
parse_float=Fraction so that no value ever passes through a float.
"""
from fractions import Fraction
from math import ceil


def _num(value):
    if isinstance(value, float):
        raise TypeError("float input; load JSON with parse_float=Fraction")
    return Fraction(value)


def dec(fraction):
    """Plain decimal notation, no trailing zeros, no exponent."""
    value = _num(fraction)
    rest, twos, fives = value.denominator, 0, 0
    while rest % 2 == 0:
        rest, twos = rest // 2, twos + 1
    while rest % 5 == 0:
        rest, fives = rest // 5, fives + 1
    if rest != 1:
        raise ValueError(f"{value} has no finite decimal form")
    places = max(twos, fives)
    digits = str(abs(value.numerator) * 10**places // value.denominator).zfill(places + 1)
    if places:
        digits = f"{digits[:-places]}.{digits[-places:]}"
    return "-" + digits if value < 0 else digits


def _stage(availability, copies):
    """K8: up if at least one of the independent copies is up."""
    return 1 - (1 - _num(availability)) ** copies


def _whole(value):
    """Integers stay JSON integers; other values are decimal strings (contract 3.4)."""
    return int(value) if value.denominator == 1 else dec(value)


def rush(case):
    scenario, build = case["scenario"], case["build"]
    app, db, cache = scenario["app"], scenario["db"], scenario["cache"]
    targets = scenario["targets"]
    app_servers, db_nodes, cached = build["appServers"], build["dbNodes"], build["cache"]

    rps = _num(scenario["requestsPerSecond"])
    hit = _num(cache["hitRatio"]) if cached else Fraction(0)
    db_read = rps * (1 - hit)  # K9
    app_needed = ceil(rps / _num(app["capacityRps"]))  # K10
    db_needed = ceil(db_read / _num(db["capacityRps"]))

    latency = _num(app["latencyMs"]) + (1 - hit) * _num(db["latencyMs"])  # K11
    cost = app_servers * _num(app["unitCost"]) + db_nodes * _num(db["unitCost"])  # K12
    if cached:
        latency += hit * _num(cache["latencyMs"])
        cost += _num(cache["unitCost"])
    # K7; a failed cache is not counted.
    availability_ = _stage(app["availability"], app_servers) * _stage(db["availability"], db_nodes)

    result = {
        "dbReadRps": dec(db_read),
        "appServersNeeded": app_needed,
        "dbNodesNeeded": db_needed,
        "capacityOk": app_servers >= app_needed and db_nodes >= db_needed,
        "meanLatencyMs": dec(latency),
        "latencyOk": latency <= _num(targets["meanLatencyMs"]),
        "cost": _whole(cost),
        "budgetOk": cost <= _num(targets["budget"]),
        "availability": dec(availability_),
        "availabilityOk": availability_ >= _num(targets["availability"]),
    }
    result["pass"] = all(
        result[key] for key in ("capacityOk", "latencyOk", "budgetOk", "availabilityOk")
    )
    return result


def availability(case):
    total = Fraction(1)
    for stage in case["stages"]:
        total *= _stage(stage["availability"], stage["copies"])  # K7 over K8
    return {"availability": dec(total), "meetsTarget": total >= _num(case["target"])}
