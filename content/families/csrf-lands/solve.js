const ASK = "You're signed in to the bank. Another site fires these (you click the link). Which move money?";
const RULES = ['K1129', 'K1130'];
const ALL = ['link', 'get-form', 'image', 'frame', 'post-form', 'script'];
const POSTS = ['post-form', 'script'];
const LAX_SENDS = ['link', 'get-form']; // whole page and a safe method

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

export function solve({ cookie, token, getPays, requests }) {
  const sent = (r) => cookie === 'None' || (cookie === 'Lax' && LAX_SENDS.includes(r));
  const pays = (r) => (POSTS.includes(r) ? !token : getPays);
  return { answer: requests.filter((r) => sent(r) && pays(r)), rules: RULES };
}

export function generate(seed, tag = 'csrf-lands', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const cookie = level === 1 ? ['Lax', 'None'][int(2)] : ['Strict', 'Lax', 'Lax', 'None', 'None'][int(5)];
  const token = random() < 0.5;
  const getPays = random() < 0.6;
  const requests = [...ALL];
  if (level !== 1) {
    for (let drop = int(3); drop > 0; drop--) requests.splice(int(requests.length), 1);
  }
  const { answer } = solve({ cookie, token, getPays, requests });
  do {
    for (let i = requests.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [requests[i], requests[j]] = [requests[j], requests[i]];
    }
  } while (telling(requests.map((r) => answer.includes(r))));
  return { id: `csrf-lands-seed-${seed}`, tag, rules: RULES, ask: ASK, cookie, token, getPays, requests };
}
