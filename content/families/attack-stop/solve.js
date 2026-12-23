const ASK = 'Put each attack on the defence that stops it.';
const RULE = { param: 'K1127', escape: 'K1128', token: 'K1129' };
const CRAFTED_LINK = "A crafted search link makes the site's own results page run its script.";

const POOL = {
  param: [
    'A quote mark in product search makes the database query return every row.',
    'Text typed as a username removes the password test from the login query.',
    "Extra words in an order number make the query list other people's orders.",
    "A city filter value makes the delete command remove other cities' rows.",
    'A coupon code makes the price query match every coupon in the database.',
    'SQL words in an API field make the update command change every account.',
  ],
  escape: [
    'A review holding a script tag runs in the browser of everyone who reads it.',
    'A display name draws a fake login box on the page that other people see.',
    CRAFTED_LINK,
    'A ticket subject runs a script when staff open the ticket list page.',
    'A profile bio runs code in the browser of each visitor to the profile.',
    'An error page shows the address you asked for, and a script in it runs.',
  ],
  token: [
    'Another site auto-sends a hidden form that changes your account email.',
    'A page elsewhere posts a money transfer while you are signed in to your bank.',
    'A hidden form on some other forum makes your browser follow a user here.',
    'A button on another site posts "delete project" to us with your cookie.',
    'A game site posts a password change to a shop you are signed in to.',
    "A different site's page submits a new delivery address to your store.",
  ],
};

// Items that come grouped by answer, or in a repeating turn, give the answer away.
function telling(seq) {
  const kinds = new Set(seq).size;
  if (kinds < 2 || kinds === seq.length || seq.length < 4) return false;
  return seq.filter((x, i) => i && x !== seq[i - 1]).length === kinds - 1 || seq.every((x, i) => x === seq[i % kinds]);
}

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const defenceOf = (text) => Object.keys(POOL).find((bin) => POOL[bin].includes(text));

export function solve({ attacks }) {
  const answer = Object.fromEntries(attacks.map((a) => [a.id, defenceOf(a.text)]));
  return { answer, rules: [...new Set(Object.values(answer).map((bin) => RULE[bin]))].sort() };
}

export function generate(seed, tag = 'attack-stop', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const count = level === 1 ? 5 : 4 + int(2);
  const rest = Object.values(POOL).flat();
  const take = (from) => rest.splice(rest.indexOf(from[int(from.length)]), 1)[0];
  // One per defence first, then any.
  const texts = level === 1 ? [take([CRAFTED_LINK]), take(POOL.param), take(POOL.token)]
    : Object.values(POOL).map(take);
  while (texts.length < count) texts.push(take(rest));
  do {
    for (let i = texts.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [texts[i], texts[j]] = [texts[j], texts[i]];
    }
  } while (telling(texts.map(defenceOf)));
  const c = { id: `attack-stop-seed-${seed}`, tag, ask: ASK, attacks: texts.map((text, i) => ({ id: 'abcdef'[i], text })) };
  return { ...c, rules: solve(c).rules };
}
