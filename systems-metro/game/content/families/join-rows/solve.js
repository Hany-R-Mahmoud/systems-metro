const ASK = 'Join Customers to Orders. Set the row count of the inner join and the left join.';
const NAMES = ['Amira', 'Bilal', 'Chen', 'Dana', 'Eli'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const inner = c.orders.filter((o) => c.customers.includes(o.customer)).length;
  const unmatched = c.customers.filter((name) => !c.orders.some((o) => o.customer === name));
  return { answer: { inner, left: inner + unmatched.length }, rules: ['K516', 'K517'], unmatched };
}

export function generate(seed, tag = 'join-rows', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const size = level ? 3 + int(3) : 2 + int(4);
  const customers = shuffle([...NAMES]).slice(0, size);
  let owners;
  if (level) {
    // customers[0] has 3 or more orders; customers[1] and [2] have none.
    const buying = [customers[0], ...customers.slice(3)];
    owners = [customers[0], customers[0], customers[0], 'none'];
    const extra = int(4);
    for (let i = 0; i < extra; i++) owners.push(buying[int(buying.length)]);
  } else {
    const count = 2 + int(7);
    do {
      owners = Array.from({ length: count }, () => (random() < 0.15 ? 'none' : customers[int(size)]));
    } while (owners.every((o) => o === 'none'));
  }
  const orders = shuffle(owners).map((customer, i) => ({ label: `o${i + 1}`, customer }));
  return { id: `join-rows-seed-${seed}`, tag, rules: ['K516', 'K517'], ask: ASK, customers: customers.sort(), orders };
}
