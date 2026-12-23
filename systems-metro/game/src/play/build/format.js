// Display only. A long decimal keeps 4 places after its leading run of 0s or 9s (at most 6 of it),
// and rounds away from meeting the target: up for "<=", down otherwise.
const fraction = (text) => /^\d+\.(\d+)$/.exec(text)?.[1] ?? '';
const usual = (text) => Math.min(/^(9+|0*)/.exec(fraction(text))[0].length, 6) + 4;

function cut(text, places, up) {
  const frac = fraction(text);
  if (frac.length <= places) return text;
  let n = BigInt(text.split('.')[0] + frac.slice(0, places));
  if (up && /[1-9]/.test(frac.slice(places))) n += 1n;
  const digits = String(n).padStart(places + 1, '0');
  return `${digits.slice(0, -places)}.${digits.slice(-places)}`.replace(/\.?0+$/, '');
}

export function shorten(value, op) {
  const text = String(value);
  return cut(text, usual(text), op === '<=');
}

// [actual, limit] of one check as shown. A missed target never reads as equal to its limit.
export function compare({ actual, limit, op, ok }) {
  const texts = [String(actual), String(limit)];
  const most = Math.max(...texts.map((t) => fraction(t).length));
  let places = Math.max(...texts.map(usual));
  // a chance stays within 9 characters, unless that would hide the miss
  if (texts.every((t) => t.startsWith('0.'))) places = Math.min(places, 7);
  const at = () => texts.map((t) => cut(t, places, op === '<='));
  let shown = at();
  while (!ok && shown[0] === shown[1] && places < most) {
    places++;
    shown = at();
  }
  return shown;
}
