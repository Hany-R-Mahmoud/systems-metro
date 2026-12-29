// The store (plan section 6). Pure apart from the injected content and save.
import { hashSeed, pickCase } from './seq/pick.js';
import { lineDone, nextStep, stationDone } from './seq/station.js';
import { MAX_BEST } from './save.js';

const BLANK = {
  screen: 'title', line: null, station: null, step: 0, attempt: 0, seed: null,
  case: null, outcome: null, justCompleted: null, error: null,
};
const copy = (value) => JSON.parse(JSON.stringify(value));

export function createGame({ content, save, seed = null }) {
  const lines = content.curriculum.lines;
  const lineById = new Map(lines.map((line) => [line.id, line]));
  const stationById = new Map(lines.flatMap((line) => line.stations.map((station) => [station.id, { station, line }])));
  const listeners = new Set();
  const loaded = new Map(); // "station#step" -> { family, first }
  let fixed = seed;
  let state = { ...BLANK };
  // What a snapshot needs beside the state.
  let extra = { base: 0, replay: false, streak: {}, from: 'title' };

  const stepsOf = (id) => content.stations[id] ?? [];
  let quiet = false;
  const emit = () => { if (!quiet) for (const fn of [...listeners]) fn(state); };
  const set = (patch) => { state = { ...state, ...patch }; emit(); };

  function play(step, attempt) {
    const id = state.station;
    const def = stepsOf(id)[step];
    const caseSeed = hashSeed(extra.base, id, step, attempt);
    const patch = { screen: 'play', step, attempt, seed: caseSeed, case: null, outcome: null, error: null };
    const key = `${id}#${step}`;
    const deal = ({ family, first }) => {
      try {
        const generateFirst = def.required === false && !first;
        return { case: pickCase(family, def.tag, caseSeed, attempt, first, extra.replay ? 1 : 0, (n) => hashSeed(extra.base, id, step, n), { generateFirst }) };
      } catch (error) {
        return { error: error.message };
      }
    };
    if (loaded.has(key)) {
      set({ ...patch, ...deal(loaded.get(key)) });
      return Promise.resolve(true);
    }
    set(patch);
    // The player may have left, or retried, while this loaded.
    const current = () => state.screen === 'play' && state.station === id && state.step === step && state.seed === caseSeed;
    return Promise.all([content.station(id), content.family(def.family)]).then(([data, family]) => {
      loaded.set(key, { family, first: data.steps[step]?.first });
      if (current()) set(deal(loaded.get(key)));
      return true;
    }, (error) => {
      if (current()) set({ error: error.message });
      return false;
    });
  }

  function submit(result) {
    if (state.screen !== 'play' || !state.case || !result) return false;
    const { station, step, line } = state;
    const family = stepsOf(station)[step].family;
    const ok = result.ok === true;
    let justCompleted = state.justCompleted;
    if (ok) {
      const whole = () => lineDone(lineById.get(line), content.stations, save.read());
      const before = whole();
      const run = (extra.streak[family] ?? 0) + 1;
      extra.streak[family] = run;
      save.write((s) => ({
        ...s,
        done: [...s.done, `${station}#${step}`],
        best: { ...s.best, [family]: Math.max(s.best[family] ?? 0, Math.min(run, MAX_BEST)) },
      }));
      if (!before && whole()) justCompleted = line;
    } else {
      extra.streak[family] = 0;
    }
    const outcome = {
      ok, rules: result.rules ?? state.case.rules ?? [], solution: result.solution ?? null, notes: result.notes ?? [],
    };
    set({ screen: 'ruling', outcome, justCompleted });
    return true;
  }

  const UP = {
    map: () => ({ screen: 'title' }),
    line: () => ({ screen: 'map' }),
    card: () => ({ screen: 'line', station: null }),
    play: () => ({ screen: 'card', case: null, error: null }),
    ruling: () => ({ screen: 'card', case: null, outcome: null }),
    lineEnd: () => ({ screen: 'map', justCompleted: null }),
    credits: () => ({ screen: extra.from }),
    progress: () => ({ screen: extra.from }),
    howto: () => ({ screen: extra.from }),
    network: () => ({ screen: 'map', justCompleted: null }),
  };
  const ASIDE = ['credits', 'progress', 'howto'];

  // Leaving a line-complete card: the network card comes first when that line was the last one.
  function onward() {
    const now = save.read();
    const all = state.screen === 'lineEnd' && lines.every((line) => lineDone(line, content.stations, now));
    set({ screen: all ? 'network' : 'map', justCompleted: null });
  }

  function act(id, payload) {
    const [verb, arg] = id.split(':');
    const { screen } = state;
    if (verb === 'open') {
      // Start on an untouched save explains the game first (`start` is set by the title's Start only).
      const untouched = () => { const now = save.read(); return !now.seen.length && !now.done.length; };
      if (arg === 'map' && screen === 'title' && payload?.start && untouched()) {
        extra.from = 'title';
        set({ screen: 'howto' });
      } else if (arg === 'map') onward();
      else if (arg === 'title') set({ screen: 'title' });
      else if (ASIDE.includes(arg)) {
        if (!ASIDE.includes(screen)) extra.from = screen;
        set({ screen: arg });
      } else return false;
    } else if (verb === 'line') {
      if (!lineById.has(arg)) return false;
      set({ screen: 'line', line: arg, station: null });
    } else if (verb === 'station') {
      const entry = stationById.get(arg);
      if (!entry) return false;
      save.write((s) => ({ ...s, seen: [...s.seen, arg] }));
      set({
        screen: 'card', line: entry.line.id, station: arg, step: nextStep(arg, content.stations, save.read()) ?? 0,
        case: null, outcome: null, error: null, justCompleted: null,
      });
    } else if (verb === 'start') {
      const steps = stepsOf(state.station);
      if (screen !== 'card' || !steps.length) return false;
      const now = save.read();
      const finished = stationDone(state.station, content.stations, now);
      extra.base = fixed ?? Math.floor(Math.random() * 2 ** 32);
      const step = steps[payload?.step] ? payload.step : (finished ? 0 : nextStep(state.station, content.stations, now) ?? 0);
      extra.replay = finished;
      return play(step, finished && steps[step].required !== false ? 1 : 0);
    } else if (verb === 'submit') {
      return submit(payload);
    } else if (verb === 'retry') {
      if (screen !== 'ruling' || state.outcome.ok === true) return false;
      return play(state.step, state.attempt + 1);
    } else if (verb === 'practice') {
      if (screen !== 'ruling' || !state.outcome.ok || stepsOf(state.station)[state.step + 1]?.required !== false) return false;
      return play(state.step + 1, 0);
    } else if (verb === 'next') {
      if (screen === 'lineEnd' || screen === 'network') onward();
      else if (screen === 'howto') set({ screen: extra.from === 'title' ? 'map' : extra.from });
      else if (screen !== 'ruling' || state.outcome.ok !== true) return false;
      else if (stepsOf(state.station).slice(state.step + 1).some(step => step.required !== false)) return play(state.step + 1, extra.replay ? 1 : 0);
      else if (state.justCompleted === state.line) set({ screen: 'lineEnd', case: null, outcome: null });
      else set({ screen: 'line', station: null, case: null, outcome: null });
    } else if (verb === 'back') {
      if (!UP[screen]) return false;
      // Back on the last line's card must not skip the network card.
      if (screen === 'lineEnd') onward();
      else set(UP[screen]());
    } else return false;
    return true;
  }

  function legal() {
    const item = (id, label = id) => ({ id, label });
    const nav = [item('back'), item('open:map')];
    switch (state.screen) {
      case 'title': return [item('open:map'), item('open:progress'), item('open:credits')];
      case 'map': return [...lines.map((l) => item(`line:${l.id}`, l.name)), item('back')];
      case 'line': return [...lineById.get(state.line).stations.map((s) => item(`station:${s.id}`, s.title)), ...nav];
      case 'card': return [...(stepsOf(state.station).length ? [item('start')] : []), ...nav];
      case 'ruling': {
        const practice = state.outcome.ok && stepsOf(state.station)[state.step + 1]?.required === false;
        return [item(state.outcome.ok === true ? 'next' : 'retry'), ...(practice ? [item('practice')] : []), ...nav];
      }
      case 'lineEnd':
      case 'network': return [item('next'), item('open:map')];
      case 'howto': return [item('next'), ...nav];
      default: return nav;
    }
  }

  return {
    get state() { return state; },
    act,
    legal,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    snapshot: () => copy({ state, extra }),
    restore(snap) {
      ({ state, extra } = copy(snap));
      emit();
    },
    // Moves tried and taken back inside `run` are not drawn (test runs).
    quietly(run) {
      quiet = true;
      try { return run(); } finally { quiet = false; }
    },
    // A fresh episode with a fixed seed (test runs).
    reset(next) {
      fixed = next;
      extra = { base: 0, replay: false, streak: {}, from: 'title' };
      set({ ...BLANK });
    },
  };
}
