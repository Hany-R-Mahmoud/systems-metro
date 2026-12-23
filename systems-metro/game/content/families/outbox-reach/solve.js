const ASK = 'Each order starts at the Shopper. Trace it to every place it really reaches, in the order it gets there.';
const DESIGNS = { outbox: 'outbox', 'save-send': 'save, then send', 'send-save': 'send, then save' };
const FAULTS = {
  none: 'no fault',
  'app-dies': 'app dies after step 1',
  'db-rejects': 'database says no',
  'broker-late': 'broker refuses 1st',
};
const PATHS = {
  outbox: { none: 'app db relay broker', 'app-dies': 'app db relay broker', 'db-rejects': 'app', 'broker-late': 'app db relay broker' },
  'save-send': { none: 'app db app broker', 'app-dies': 'app db', 'db-rejects': 'app', 'broker-late': 'app db' },
  'send-save': { none: 'app broker app db', 'app-dies': 'app broker', 'db-rejects': 'app broker', 'broker-late': 'app' },
};

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  return { answer: { parts: c.parts.map((p) => ['shopper', ...PATHS[p.design][p.fault].split(' ')]) }, rules: ['K722', 'K723', 'K724'] };
}

export function generate(seed, tag = 'outbox-reach', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  const designs = Object.keys(DESIGNS);
  const faults = Object.keys(FAULTS);
  let picks;
  if (level) {
    // All three designs, each with a fault, in any order.
    for (let i = designs.length - 1; i > 0; i--) {
      const j = int(0, i);
      [designs[i], designs[j]] = [designs[j], designs[i]];
    }
    picks = designs.map((design) => [design, faults[int(1, 3)]]);
  } else {
    do picks = [0, 1].map(() => [designs[int(0, 2)], faults[int(0, 3)]]);
    while (picks[0].join() === picks[1].join());
  }
  const parts = picks.map(([design, fault], i) => ({
    label: `Order ${i + 1}`, design, fault, says: `${DESIGNS[design]}; ${FAULTS[fault]}`,
  }));
  return { id: `outbox-reach-seed-${seed}`, tag, rules: ['K722', 'K723', 'K724'], ask: ASK, parts };
}
