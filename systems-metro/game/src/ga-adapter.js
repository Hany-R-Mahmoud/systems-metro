// window.__GA__ version 1 (game-api.md) and the ?hook=1 test hook (plan section 6).
import { solutionFor } from './ui/play-host.js';
import { stationDone } from './seq/station.js';

const controls = () => [...document.querySelectorAll('[data-ga-action]')].filter((el) => (
  el.dataset.gaAction !== 'source' && !el.disabled && el.getClientRects().length > 0
  && getComputedStyle(el).visibility !== 'hidden'));

const labelOf = (el) => (el.getAttribute('aria-label') ?? el.textContent).trim();

export function installAdapter({ game, content, store, hook, redraw }) {
  const ids = Object.keys(content.stations);
  const done = () => {
    const save = store.read();
    return save.done.length && ids.filter((id) => stationDone(id, content.stations, save)).length;
  };
  // A screen is drawn a moment after the state changes. Until then its buttons don't exist, but its moves do.
  let trying = false;
  const drawn = () => !trying && Boolean(document.querySelector('.sm-ui-view')?.childElementCount);

  window.__GA__ = {
    version: 1,
    reset(seed) {
      store.scratch(true);
      game.reset(seed >>> 0);
    },
    state: () => game.snapshot().state,
    status: () => (ids.length && done() === ids.length ? 'won' : 'playing'),
    legalActions() {
      const moves = drawn() ? controls().map((el) => [el.dataset.gaAction, labelOf(el)]) : game.legal().map(({ id, label }) => [id, label]);
      // Sorted, so that the order is the same drawn or not.
      const found = [...new Map(moves)].sort(([a], [b]) => (a < b ? -1 : 1));
      return [...found.map(([id, label]) => ({ id, label })), { id: 'wait', label: 'Wait', idle: true }];
    },
    step(action) {
      const id = typeof action === 'string' ? action : action.id;
      if (drawn()) controls().find((el) => el.dataset.gaAction === id)?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      else if (game.legal().some((move) => move.id === id)) game.act(id, { start: true }); // Start on the title, as its button does
    },
    progress: () => (ids.length ? done() / ids.length : 0),
    snapshot: () => ({ game: game.snapshot(), save: store.read() }),
    restore(snap) {
      store.scratch(true, snap.save);
      if (!trying) redraw?.(); // an open dialog or a half-filled board is not part of the snapshot
      game.restore(snap.game);
    },
    withoutNotifications(run) {
      trying = true;
      try { return game.quietly(run); } finally { trying = false; }
    },
    actionTags: () => [],
    // Beat ids of design/levels.json during play, else the screen.
    phase() {
      const { screen, attempt } = game.state;
      if (screen !== 'play' && screen !== 'ruling') return screen;
      if (document.querySelector('.sm-ui-play')?.dataset.template === 'build') return 'build';
      return attempt > 0 ? 'retry' : 'first-try';
    },
  };

  if (!hook) return;
  async function jump(stationId, step = 0) {
    game.act(`station:${stationId}`);
    return game.act('start', { step });
  }
  window.__sm = {
    get state() { return game.state; },
    jump,
    async finish() {
      const { screen, station, step, case: c } = game.state;
      if (screen !== 'play' || !c) return false;
      const family = await content.family(content.stations[station][step].family);
      return game.act('submit', { ok: true, solution: await solutionFor(family, c) });
    },
    async finishAll() {
      for (const id of ids) {
        for (let step = 0; step < content.stations[id].length; step += 1) {
          await jump(id, step);
          game.act('submit', { ok: true });
        }
      }
      game.act('open:map');
    },
  };
}
