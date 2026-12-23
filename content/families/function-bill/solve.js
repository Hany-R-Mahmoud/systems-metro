const ASK = "Set the billed GB-seconds and the month's bill, at these game prices.";

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  // millions * 1e6 requests * ms/1000 s * MB/1024 GB, counted in thousands of GB-s.
  const gbThousands = (c.millions * c.ms * c.memoryMb) / 1024;
  const runCents = gbThousands * c.centsPerThousandGbS;
  const requestCents = c.millions * c.centsPerMillion;
  const dollars = ((runCents + requestCents) / 100).toFixed(2);
  return { answer: { gbThousands, dollars }, rule: 'K1229', runCents, requestCents };
}

export function generate(seed, tag = 'function-bill', level = 0) {
  const random = mulberry32(seed >>> 0);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const millions = pick([0, 1, 2, 3, 4, 5, 8, 10]);
  const ms = pick([100, 200, 300, 500]);
  const memoryMb = pick(level === 1 ? [512, 2048] : [512, 1024, 2048]);
  const centsPerThousandGbS = pick([1, 2]);
  return {
    id: `function-bill-seed-${seed}`, tag, rules: ['K1229'], ask: ASK, millions, ms, memoryMb, centsPerThousandGbS,
    centsPerMillion: 20,
    board: {
      // A dial never starts on its answer: with no requests both answers are 0.
      start: millions ? { gbThousands: 0, dollars: '0.00' } : { gbThousands: 500, dollars: '10.00' },
      gb: { 512: '0.5', 1024: '1', 2048: '2' }[memoryMb],
      price: `${centsPerThousandGbS} ${centsPerThousandGbS === 1 ? 'cent' : 'cents'}`,
    },
    note: 'A month of requests and its bill.',
  };
}
