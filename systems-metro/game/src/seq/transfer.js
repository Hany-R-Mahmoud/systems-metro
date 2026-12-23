// Transfer code: SM1-<base64url(canonical JSON, no padding)>-<crc32 hex8>. Pure: no DOM, no storage.
// Format and samples: content/transfer-code.json.
import { MAX_BEST, isFamily, isRecord, isStationId, isStepId, mergeSaves, normalize } from '../save.js';

const PREFIX = 'SM1-';
const MAX_CODE = 64 * 1024;
const TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

const crc32 = (bytes) => {
  let c = 0xffffffff;
  for (const b of bytes) c = TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return ((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
};

// Sorted keys at every level, no spaces. Every key and string is an ASCII id, so this matches the oracle.
const canon = (x) => (Array.isArray(x)
  ? `[${x.map(canon).join(',')}]`
  : isRecord(x)
    ? `{${Object.keys(x).sort().map((k) => `${JSON.stringify(k)}:${canon(x[k])}`).join(',')}}`
    : JSON.stringify(x));

export function encode(save) {
  const bytes = new TextEncoder().encode(canon(normalize(save)));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  const body = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${PREFIX}${body}-${crc32(bytes)}`;
}

// Strict: a pasted code is outside input, so any unknown key or value refuses the whole code.
const shaped = (p) => isRecord(p)
  && Object.keys(p).sort().join() === 'best,done,seen,v'
  && p.v === 1
  && Array.isArray(p.done) && p.done.every(isStepId)
  && Array.isArray(p.seen) && p.seen.every(isStationId)
  && isRecord(p.best)
  && Object.entries(p.best).every(([f, n]) => isFamily(f) && Number.isInteger(n) && n >= 1 && n <= MAX_BEST);

const no = (error) => ({ ok: false, error });

// { ok: true, data } or { ok: false, error: 'size' | 'prefix' | 'encoding' | 'checksum' | 'future' | 'shape' }
export function decode(code) {
  if (typeof code !== 'string') return no('prefix');
  if (code.length > MAX_CODE) return no('size');
  const text = code.trim();
  if (!text.startsWith(PREFIX)) return no('prefix');
  // base64url may hold "-", so the checksum is what follows the last one
  const parts = /^([A-Za-z0-9_-]+)-([0-9a-f]{8})$/.exec(text.slice(PREFIX.length));
  if (!parts) return no('encoding');
  const [, body, crc] = parts;
  let bytes;
  try {
    bytes = Uint8Array.from(atob(body.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));
  } catch {
    return no('encoding');
  }
  if (crc32(bytes) !== crc) return no('checksum');
  let data;
  try {
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    return no('encoding');
  }
  if (Number.isInteger(data?.v) && data.v > 1) return no('future');
  return shaped(data) ? { ok: true, data: normalize(data) } : no('shape');
}

export const merge = (local, incoming) => mergeSaves(local, incoming);

// Counts for the import screen: stations opened or worked on, steps done, families with a best run.
export function summary(data) {
  const { done, best, seen } = normalize(data);
  return {
    stations: new Set([...seen, ...done.map((id) => id.split('#')[0])]).size,
    steps: done.length,
    families: Object.keys(best).length,
  };
}
