// Frames for the lru-evict fixture (docs/template-views.md section 8). The real family's replay is lead D's.
export function replay(c) {
  let held = [];
  return c.accesses.map((key, at) => {
    const again = held.includes(key);
    held = [...held.filter((k) => k !== key), key];
    const out = held.length > c.capacity ? held.shift() : null;
    const what = again ? `${key} is read again` : out ? `${key} is new: ${out} leaves` : `${key} is new: it is loaded`;
    return { at, holds: [...held], note: what };
  });
}
