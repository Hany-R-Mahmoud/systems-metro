// Station and line states from the save. Pure. `stations` is content.stations: id -> [{ required }].
const stepKey = (id, i) => `${id}#${i}`;

export function stationDone(stationId, stations, save) {
  const need = (stations[stationId] ?? [])
    .flatMap((step, i) => (step.required === false ? [] : [stepKey(stationId, i)]));
  return need.length > 0 && need.every((key) => save.done.includes(key));
}

// { [stationId]: 'new' | 'seen' | 'done' }. A station without content is never done.
export function states(curriculum, stations, save) {
  return Object.fromEntries(curriculum.lines.flatMap((line) => line.stations.map(({ id }) => {
    if (stationDone(id, stations, save)) return [id, 'done'];
    return [id, save.seen.includes(id) ? 'seen' : 'new'];
  })));
}

// Index of the first step not yet done, or null when there is none.
export function nextStep(stationId, stations, save) {
  const at = (stations[stationId] ?? []).findIndex((_, i) => !save.done.includes(stepKey(stationId, i)));
  return at < 0 ? null : at;
}

export function lineDone(line, stations, save) {
  return line.stations.length > 0 && line.stations.every((s) => stationDone(s.id, stations, save));
}

export function suggestedLine(curriculum, stations, save) {
  return curriculum.lines.find((line) => !lineDone(line, stations, save))?.id ?? null;
}

export function nextStation(curriculum, stations, save, bookmark) {
  const route = curriculum.lines.flatMap(line => line.stations);
  const pending = s => !stationDone(s.id, stations, save);
  const at = save.seen.includes(bookmark) ? route.findIndex(s => s.id === bookmark) : -1;
  if (at >= 0) return route.slice(at).find(pending) ?? route.find(pending);
  return route.find(s => pending(s) && save.done.some(key => key.startsWith(`${s.id}#`)))
    ?? route.find(s => pending(s) && save.seen.includes(s.id)) ?? route.find(pending);
}

export const stages = [
  { name: 'Foundations', lines: [1, 2], goal: 'Trace a request and learn how programs talk.' },
  { name: 'Serving requests', lines: [3, 4, 5], goal: 'Share traffic, reuse answers and store data.' },
  { name: 'Distributed systems', lines: [6, 7, 8], goal: 'Split work across machines and keep them in sync.' },
  { name: 'Production readiness', lines: [9, 10, 11], goal: 'Recover from failure, monitor services and control access.' },
  { name: 'System architecture', lines: [12], goal: 'Choose service boundaries and how parts communicate.' },
  { name: 'Final projects', lines: [13], goal: 'Build eight systems under real design constraints.' },
];
