const ASK = 'What is the availability of the whole system, and does it meet the target?';
const NOTE = 'Stages are in series. Copies in one stage are redundant and fail independently.';
const VALUES = ['0.9', '0.95', '0.98', '0.99', '0.995', '0.999', '0.9995', '0.9999'];
const TARGETS = ['0.9', '0.95', '0.99', '0.995', '0.999', '0.9995', '0.9999'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A decimal below 1 as [numerator, number of decimal places], both exact.
function parse(text) {
  const [whole, fraction = ''] = text.split('.');
  return [BigInt(whole + fraction), fraction.length];
}

function total(stages) {
  let num = 1n;
  let places = 0;
  for (const stage of stages) {
    const [n, p] = parse(stage.availability);
    const all = 10n ** BigInt(p * stage.copies);
    num *= all - (10n ** BigInt(p) - n) ** BigInt(stage.copies);
    places += p * stage.copies;
  }
  return [num, places];
}

function format([num, places]) {
  const digits = num.toString().padStart(places + 1, '0');
  const cut = digits.length - places;
  const fraction = digits.slice(cut).replace(/0+$/, '');
  return digits.slice(0, cut) + (fraction && `.${fraction}`);
}

// Ten-thousandths, rounded half up.
function rounded([num, places]) {
  const one = 10n ** BigInt(places);
  return Number((num * 20000n + one) / (2n * one));
}

export function solve(c) {
  const [num, places] = total(c.stages);
  const [target, targetPlaces] = parse(c.target);
  return {
    availability: format([num, places]),
    meetsTarget: num * 10n ** BigInt(targetPlaces) >= target * 10n ** BigInt(places),
  };
}

export function generate(seed, tag = 'availability', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  // Level 1: 3 or 4 stages, single and copied ones together, and a result within 0.005 of the target.
  const hard = level === 1;
  const equal = !hard && int(6) === 0;
  for (;;) {
    const stages = Array.from({ length: hard ? 3 + int(2) : 1 + int(equal ? 2 : 4) }, () => ({
      availability: VALUES[int(VALUES.length)], copies: 1 + int(3),
    }));
    const value = total(stages);
    // One part with one copy is only copying a number; a result that rounds to 1 is always 9999.
    if (stages.length === 1 && stages[0].copies === 1) continue;
    if (rounded(value) >= 10000) continue;
    const exact = format(value);
    if (equal && exact.length > 8) continue;
    const target = equal ? exact : TARGETS[int(TARGETS.length)];
    // The 4-place answer must not land on the other side of the target from the exact value.
    const [t, places] = parse(target);
    if (hard && !(stages.some((s) => s.copies === 1) && stages.some((s) => s.copies > 1)
      && Math.abs(rounded(value) - Math.round(Number(target) * 10000)) <= 50)) continue;
    if ((BigInt(rounded(value)) * 10n ** BigInt(places) >= t * 10000n) !== solve({ stages, target }).meetsTarget) continue;
    const rules = [];
    if (stages.length > 1) rules.push('K7');
    if (stages.some((s) => s.copies > 1)) rules.push('K8');
    return {
      id: `availability-seed-${seed}`, tag, rules, ask: ASK, stages,
      target, note: NOTE,
    };
  }
}
