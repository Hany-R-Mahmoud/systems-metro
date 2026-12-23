// Display only. A readout has as many decimal places as its target, and is cut toward missing it: up for
// "<=", down for ">=". So a missed target never reads as met, and a met one never reads as missed.
const fraction = (text) => /^\d+\.(\d+)$/.exec(text)?.[1] ?? '';

function cut(text, places, up) {
  const frac = fraction(text);
  if (frac.length <= places) return text;
  let n = BigInt(text.split('.')[0] + frac.slice(0, places));
  if (up && /[1-9]/.test(frac.slice(places))) n += 1n;
  const digits = String(n).padStart(places + 1, '0');
  return places ? `${digits.slice(0, -places)}.${digits.slice(-places)}`.replace(/\.?0+$/, '') : digits;
}

// A target worked out from other numbers may never end (666.666...): it shows 2 places.
const placesOf = (limit) => {
  const { length } = fraction(limit);
  return length > 6 ? 2 : length;
};

// [actual, limit] of one check as shown.
export function compare({ actual, limit, op }) {
  const places = placesOf(String(limit));
  return [cut(String(actual), places, op === '<='), cut(String(limit), places, op !== '<=')];
}
