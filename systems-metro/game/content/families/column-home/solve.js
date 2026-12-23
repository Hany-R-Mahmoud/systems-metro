const ASK = 'Split the wide table. Each new table already has its own id: place each column where its fact belongs.';
const DOMAINS = {
  school: {
    key: 'student + course',
    bins: ['Student + course', 'Course', 'Student', 'Teacher'],
    facts: [['Student', 'has one name and one phone'], ['Course', 'has one title and one teacher'],
      ['Teacher', 'has one office'], ['Mark, start date', 'one per student per course']],
    columns: [['mark', 'start date'], ['course title', 'teacher id'], ['student name', 'student phone'], ['teacher office']],
    link: 'teacher id',
  },
  shop: {
    key: 'order + product',
    bins: ['Order + product', 'Order', 'Product', 'Customer'],
    facts: [['Order', 'has one date and one customer'], ['Product', 'has one name and one list price'],
      ['Customer', 'has one name and one city'], ['Quantity, discount', 'one per product per order']],
    columns: [['quantity', 'line discount'], ['order date', 'customer id'], ['product name', 'list price'], ['customer name', 'customer city']],
    link: 'customer id',
  },
  flights: {
    key: 'flight + passenger',
    bins: ['Flight + passenger', 'Flight', 'Passenger', 'Aircraft'],
    facts: [['Flight', 'has one date and one aircraft'], ['Passenger', 'has one name and one passport'],
      ['Aircraft', 'has one model and one seat count'], ['Seat, meal', 'one per passenger per flight']],
    columns: [['seat number', 'meal choice'], ['flight date', 'aircraft id'], ['passenger name', 'passport number'], ['aircraft model', 'seat count']],
    link: 'aircraft id',
  },
};
const BINS = ['pair', 'one', 'two', 'three'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function boardOf({ domain }) {
  const d = DOMAINS[domain];
  return {
    facts: [['One wide table, key', d.key], ...d.facts].map(([label, value]) => ({ label, value })),
    bins: d.bins.map((label, i) => ({ id: BINS[i], label })),
  };
}

export function solve(c) {
  const { columns } = DOMAINS[c.domain];
  const answer = Object.fromEntries(c.items.map((x) => [x.id, BINS[columns.findIndex((list) => list.includes(x.label))]]));
  return { answer, rules: ['K514'] };
}

export function generate(seed, tag = 'column-home', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const domain = ['school', 'shop', 'flights'][int(3)];
  const { columns, link } = DOMAINS[domain];
  const one = (list) => list[int(list.length)];
  // One column of the pair table, one fact about a fact, and one from another table come first.
  const chosen = [one(columns[0]), one(columns[3]), level ? link : one([...columns[1], ...columns[2]])];
  const size = level ? 6 : 5 + int(2);
  chosen.push(...shuffle(columns.flat().filter((label) => !chosen.includes(label))).slice(0, size - chosen.length));
  const items = shuffle(chosen).map((label, i) => ({ id: `c${i + 1}`, label }));
  return { id: `column-home-seed-${seed}`, tag, rules: ['K514'], ask: ASK, domain, items, board: boardOf({ domain }) };
}
