// Build Under Load: exact steady-state model (data/contract.md section 6, docs/model-extensions.md).
// No imports and no DOM: oracle/sim/sync-model.mjs copies this file into content/families/_model/.

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

function fraction(n, d) {
  if (d === 0n) throw new RangeError('division by zero');
  if (d < 0n) [n, d] = [-n, -d];
  const g = gcd(n < 0n ? -n : n, d);
  return { n: n / g, d: d / g };
}

// Numbers are read through their text, so 0.99 is exactly 99/100.
function num(value) {
  if (typeof value?.n === 'bigint') return value;
  const match = /^(-?\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(String(value));
  if (!match) throw new TypeError(`not a decimal number: ${value}`);
  const [, whole, places = '', exponent = '0'] = match;
  const shift = Number(exponent) - places.length;
  return fraction(BigInt(whole + places) * 10n ** BigInt(Math.max(shift, 0)), 10n ** BigInt(Math.max(-shift, 0)));
}

const add = (a, b) => ((a = num(a)), (b = num(b)), fraction(a.n * b.d + b.n * a.d, a.d * b.d));
const sub = (a, b) => ((b = num(b)), add(a, { n: -b.n, d: b.d }));
const mul = (a, b) => ((a = num(a)), (b = num(b)), fraction(a.n * b.n, a.d * b.d));
const div = (a, b) => ((b = num(b)), mul(a, fraction(b.d, b.n)));
const pow = (a, k) => ((a = num(a)), { n: a.n ** BigInt(k), d: a.d ** BigInt(k) });
const cmp = (a, b) => {
  const { n } = sub(a, b);
  return n > 0n ? 1 : n < 0n ? -1 : 0;
};
const ceil = (a) => fraction(a.n / a.d + (a.n > 0n && a.n % a.d ? 1n : 0n), 1n);

// Plain decimal notation: exact if it ends within `limit` places, else cut to 12 places
// ('half' rounds half up, 'down' and 'up' round toward the named side).
export function dec(value, mode = 'half', limit = 30) {
  const { n, d } = num(value);
  let rest = d;
  let twos = 0;
  let fives = 0;
  for (; rest % 2n === 0n; twos++) rest /= 2n;
  for (; rest % 5n === 0n; fives++) rest /= 5n;
  const length = Math.max(twos, fives);
  const k = rest === 1n && length <= limit ? length : 12;
  const scaled = (n < 0n ? -n : n) * 10n ** BigInt(k);
  const over = scaled % d;
  const bump = mode === 'half' ? over * 2n >= d : over !== 0n && (mode === 'up') === n > 0n;
  const digits = scaled / d + (bump ? 1n : 0n);
  let text = String(digits).padStart(k + 1, '0');
  if (k) text = `${text.slice(0, -k)}.${text.slice(-k)}`.replace(/\.?0+$/, '');
  return n < 0n && digits ? `-${text}` : text;
}

const check = (id, actual, op, limit, rule) => ({
  id,
  ok: op === '<=' ? cmp(actual, limit) <= 0 : cmp(actual, limit) >= 0,
  actual: num(actual),
  limit: num(limit),
  op,
  rule,
});

// K8: a stage is up if at least one of its independent copies is up.
const stage = (availability, copies) => sub(1, pow(sub(1, availability), copies));

function base({ requestsPerSecond: rps, app, db, cache, targets }, build) {
  const hit = build.cache ? num(cache.hitRatio) : num(0);
  const miss = sub(1, hit);
  const dbRead = mul(rps, miss); // K9
  const appNeeded = ceil(div(rps, app.capacityRps)); // K10
  const dbNeeded = ceil(div(dbRead, db.capacityRps));
  let latency = add(app.latencyMs, mul(miss, db.latencyMs)); // K11
  let cost = add(mul(build.appServers, app.unitCost), mul(build.dbNodes, db.unitCost)); // K12
  if (build.cache) {
    latency = add(latency, mul(hit, cache.latencyMs));
    cost = add(cost, cache.unitCost);
  }
  // K7; a failed cache is not counted.
  const up = mul(stage(app.availability, build.appServers), stage(db.availability, build.dbNodes));
  return {
    values: {
      dbReadRps: dbRead,
      appServersNeeded: appNeeded,
      dbNodesNeeded: dbNeeded,
      meanLatencyMs: latency,
      cost,
      availability: up,
    },
    checks: [
      check('appCapacity', build.appServers, '>=', appNeeded, 'K10'),
      check('dbCapacity', build.dbNodes, '>=', dbNeeded, 'K10'),
      check('latency', latency, '<=', targets.meanLatencyMs, 'K11'),
      check('availability', up, '>=', targets.availability, 'K8'),
      check('budget', cost, '<=', targets.budget, 'K12'),
    ],
  };
}

// One entry per scenario.model: (scenario, build) => { values, checks }, all numbers still exact.
const KINDS = { base };

const kindOf = (c) => c.scenario.model ?? 'base';

function run(c, build) {
  const kind = kindOf(c);
  if (!Object.hasOwn(KINDS, kind)) throw new Error(`unknown model: ${kind}`);
  return KINDS[kind](c.scenario, build);
}

export function report(c, build = c.build) {
  const { values, checks } = run(c, build);
  return {
    values: Object.fromEntries(Object.entries(values).map(([name, value]) => [name, dec(value)])),
    // A rounded `actual` leans away from the limit, so a failed check never reads as met.
    checks: checks.map((one) => ({
      ...one,
      actual: dec(one.actual, one.op === '>=' ? 'down' : 'up'),
      limit: dec(one.limit),
    })),
    pass: checks.every((one) => one.ok),
  };
}

export function solve(c) {
  const { values, checks } = run(c, c.build);
  const ok = Object.fromEntries(checks.map((one) => [one.id, one.ok]));
  const pass = checks.every((one) => one.ok);
  if (kindOf(c) !== 'base') return { values: report(c).values, checks: ok, pass };
  // The base gold keys keep integers and are exact beyond 30 places.
  const exact = (value) => dec(value, 'half', Infinity);
  const whole = (value) => (value.d === 1n ? Number(value.n) : exact(value));
  return {
    dbReadRps: exact(values.dbReadRps),
    appServersNeeded: whole(values.appServersNeeded),
    dbNodesNeeded: whole(values.dbNodesNeeded),
    capacityOk: ok.appCapacity && ok.dbCapacity,
    meanLatencyMs: exact(values.meanLatencyMs),
    latencyOk: ok.latency,
    cost: whole(values.cost),
    budgetOk: ok.budget,
    availability: exact(values.availability),
    availabilityOk: ok.availability,
    pass,
  };
}

export function judge(c, answer) {
  const full = report(c, answer);
  const failed = full.checks.filter((one) => !one.ok).map(({ ok, ...rest }) => rest);
  return { correct: full.pass, failed, report: full };
}
