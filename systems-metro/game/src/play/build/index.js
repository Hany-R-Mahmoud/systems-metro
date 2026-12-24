import { mountBoard } from '../../board/board.js';
import { report } from '../../sim/model.js';
import { compare } from './format.js';

const SHEET = new URL('./build.css', import.meta.url).href;

function make(tag, className, parent, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  parent?.append(node);
  return node;
}

// A leading `$.` in a `view` path means the case.
function read(c, path) {
  return path.replace(/^\$\./, '').split('.').reduce((o, key) => o?.[key], c);
}

export function mount(el, { view, case: c, onSubmit }) {
  if (![...document.styleSheets].some((s) => s.href === SHEET)) {
    const link = make('link', '', document.head);
    link.rel = 'stylesheet';
    link.href = SHEET;
  }

  const parts = view.parts;
  const build = { ...c.build };
  for (const p of parts) build[p.id] ??= p.kind === 'toggle' ? false : p.min;
  let selected = null;
  let locked = false;
  let revealed = false;

  const host = make('div', 'bul-host', el); // the size container the layout queries
  const root = make('div', 'bul-root', host);
  const top = make('div', 'bul-top', root);
  make('p', 'bul-label', top, view.label ?? 'Simplified model');
  const ask = view.ask && !view.ask.startsWith('$') ? view.ask : read(c, view.ask ?? '$.ask');
  if (ask) make('p', 'bul-ask', top, ask);
  const facts = make('dl', 'bul-facts', root);
  for (const fact of view.facts ?? []) {
    const item = make('div', 'bul-fact', facts);
    make('dt', '', item, fact.label);
    make('dd', '', item, `${read(c, fact.path)} ${fact.unit ?? ''}`.trim());
  }
  const area = make('div', 'bul-area', root);
  const info = make('div', 'bul-info', root);
  const about = make('p', 'bul-about', info);
  const dock = make('div', 'bul-dock', info); // holds the controls when the diagram has no free place
  const meters = make('ul', 'bul-meters', root);
  meters.setAttribute('aria-label', 'Targets');
  const run = make('button', 'bul-run', root, 'Run');
  run.type = 'button';
  run.dataset.gaAction = 'run';
  const live = make('p', 'bul-live', root);
  live.setAttribute('aria-live', 'polite');

  // Every part gets a node, even one the diagram left out.
  let nodes = [...(view.diagram?.nodes ?? [])];
  const added = parts.filter((p) => !nodes.some((n) => n.part === p.id));
  // the board takes `at` on every node or on none
  if (added.length) nodes = nodes.map(({ at, ...n }) => n);
  nodes.push(...added.map((p) => ({ id: `bul-${p.id}`, label: p.label, part: p.id })));
  const partOf = new Map();
  const settings = new Set(); // nodes whose number is a setting of the part, not how many there are
  const filled = {}; // node id → the tile standing there while the part is present
  nodes = nodes.map((n) => {
    const part = parts.find((p) => p.id === n.part);
    if (!part) return n;
    partOf.set(n.id, part);
    if (part.setting) settings.add(n.id);
    filled[n.id] = { id: n.id, piece: n.piece ?? part.piece, label: n.label };
    return { ...n, slot: true };
  });

  const stepper = make('div', 'bul-stepper');
  const [minus, plus] = [['−', -1, 'minus'], ['+', 1, 'plus']].map(([sign, dir, action]) => {
    const button = make('button', 'bul-step', stepper, sign);
    button.type = 'button';
    button.dataset.gaAction = action;
    button.tabIndex = -1; // keyboard users change the focused part with arrows or + and -
    button.addEventListener('click', () => change(partOf.get(selected), dir));
    return button;
  });
  stepper.hidden = true;

  const board = mountBoard(area, {
    diagram: { ...view.diagram, nodes, links: view.diagram?.links ?? [] },
    interactive: [...partOf.keys()],
    label: 'System diagram',
    onNode(id, event) {
      select(id);
      // a trusted click with no pointer is Enter or Space, which switches a toggle; a scripted one only selects
      const part = partOf.get(id);
      if (event.isTrusted && event.detail === 0 && part.kind === 'toggle') change(part, build[part.id] ? -1 : 1);
    },
  });
  area.append(stepper);

  const rows = {};
  let last = report(c, { ...build });
  for (const check of last.checks) {
    const row = make('li', 'bul-meter', meters);
    const meta = view.checks?.[check.id] ?? {};
    make('span', 'bul-mark', row).setAttribute('aria-hidden', 'true');
    make('span', 'bul-name', row, meta.label ?? check.id);
    row.dataset.check = check.id;
    rows[check.id] = {
      row, label: meta.label ?? check.id, unit: meta.unit ?? '', hideLimit: meta.hideLimit, needs: meta.needs,
      state: make('strong', 'bul-state', row),
      numbers: make('span', 'bul-numbers', row),
    };
  }

  // A check that needs a part which is absent is neither met nor missed.
  function status(check) {
    const needs = rows[check.id]?.needs;
    if (needs && !Number(build[needs])) return 'not used';
    return check.ok ? 'met' : 'not met';
  }

  function paintMeters(checks = last.checks) {
    for (const check of checks) {
      const meter = rows[check.id];
      if (!meter) continue;
      const now = status(check);
      meter.row.classList.toggle('bul-ok', now === 'met');
      meter.row.classList.toggle('bul-off', now === 'not used');
      meter.state.textContent = now[0].toUpperCase() + now.slice(1);
      if (check.actual === undefined) continue;
      const [actual, limit] = compare(check);
      const target = `${check.op === '<=' ? 'at most' : 'at least'} ${limit} ${meter.unit}`.trim();
      const shown = meter.hideLimit && !revealed ? `${actual} ${meter.unit}`.trim() : `${actual} (${target})`;
      meter.numbers.textContent = now === 'not used' ? '' : shown;
    }
  }

  // What one of this part does, e.g. "Takes 500 req/s · Cost 40".
  function describe(p) {
    const stats = (p.stats ?? []).map((s) => `${s.label} ${read(c, s.path)} ${s.unit ?? ''}`.trim());
    if (p.cost) stats.push(`Cost ${read(c, p.cost)}`);
    return stats.join(' · ');
  }

  // The board keeps one node in the tab order; here every part is one, as up and down change it.
  function dressNodes() {
    for (const [id, p] of partOf) {
      const node = board.nodeEl(id);
      const count = Number(build[p.id]);
      // a locked control has no name, so a scripted player is never offered it
      if (locked) delete node.dataset.gaAction;
      else node.dataset.gaAction ??= `node:${id}`; // a name the board gave wins
      node.tabIndex = 0;
      node.setAttribute('aria-disabled', String(locked));
      node.setAttribute('aria-description', describe(p));
      if (p.kind === 'toggle') node.setAttribute('aria-pressed', String(count > 0));
      else {
        node.setAttribute('role', 'spinbutton');
        node.setAttribute('aria-valuemin', p.min);
        node.setAttribute('aria-valuemax', p.max);
        node.setAttribute('aria-valuenow', count);
        node.setAttribute('aria-valuetext', count === 0 ? 'empty' : String(count));
      }
    }
  }

  function paint() {
    const slots = {};
    const counts = {};
    for (const [id, p] of partOf) {
      const count = Number(build[p.id]);
      slots[id] = count ? filled[id] : null;
      counts[id] = p.kind === 'toggle' ? 1 : Math.max(1, count); // an empty slot shows no ×0
    }
    board.setState({ slots, counts, settings: [...settings], selected: selected ? [selected] : [] });
    dressNodes();
    tidy();
    const p = partOf.get(selected);
    const value = p && (p.kind === 'toggle' ? (build[p.id] ? 'in place' : 'empty') : `${p.setting ? '' : '×'}${build[p.id]}`);
    about.textContent = p ? [`${p.label} (${value})`, describe(p)].filter(Boolean).join(': ') : 'Select a part to see what one does.';
    placeStepper();
  }

  // A link or zone name with no room between nodes is hidden whole; the board's description still reads it.
  function tidy() {
    const boxes = [...area.querySelectorAll('.sm-board-node')].map((n) => n.getBoundingClientRect());
    for (const name of area.querySelectorAll('.sm-board-link-name, .sm-board-zone-name')) {
      const r = name.getBoundingClientRect();
      const covered = boxes.some((o) => o.left < r.right && o.right > r.left && o.top < r.bottom && o.bottom > r.top);
      name.style.visibility = covered ? 'hidden' : '';
    }
  }

  // Beside the selected node where that covers no name or count, else in the info line.
  function placeStepper() {
    const target = !locked && selected && board.nodeEl(selected);
    stepper.hidden = !target;
    if (!target) return;
    const part = partOf.get(selected);
    const value = build[part.id];
    const toggle = part.kind === 'toggle';
    minus.setAttribute('aria-label', toggle ? `Remove ${part.label}` : `One step fewer: ${part.label}`);
    plus.setAttribute('aria-label', toggle ? `Add ${part.label}` : `One step more: ${part.label}`);
    // at its limit a button has no name, so a scripted player is never offered a press that does nothing
    for (const [button, action, off] of [[minus, 'minus', toggle ? !value : value <= part.min], [plus, 'plus', toggle ? value : value >= part.max]]) {
      button.setAttribute('aria-disabled', String(off));
      if (off) delete button.dataset.gaAction;
      else button.dataset.gaAction = action;
    }

    stepper.classList.remove('is-docked');
    if (stepper.parentNode !== area) area.append(stepper);
    // The shell may be scaling the board (docs/template-views.md section 10), so rects are taken back
    // to layout pixels inside the area, the unit of `offsetWidth` and `style.left`.
    const outer = area.getBoundingClientRect();
    const kx = outer.width / area.offsetWidth || 1;
    const ky = outer.height / area.offsetHeight || 1;
    const local = (element) => {
      const r = element.getBoundingClientRect();
      const [left, right] = [r.left, r.right].map((x) => (x - outer.left) / kx);
      const [top, bottom] = [r.top, r.bottom].map((y) => (y - outer.top) / ky);
      return { left, right, top, bottom };
    };
    const node = local(target);
    const wide = stepper.offsetWidth;
    const tall = stepper.offsetHeight;
    // Margins hold the count, mark and badge that stick out of a node, shown now or not.
    const taken = [
      ...[...area.querySelectorAll('.sm-board-node')].map((n) => [local(n), 13, 9, 15]),
      ...[...area.querySelectorAll('.sm-board-link-name, .sm-board-zone-name')].map((n) => [local(n), 0, 0, 0]),
    ].map(([r, side, above, below]) => ({ left: r.left - side, right: r.right + side, top: r.top - above, bottom: r.bottom + below }));
    const free = ([x, y]) => x >= 0 && x + wide <= area.offsetWidth && y >= 0 && y + tall <= area.offsetHeight
      && !taken.some((o) => o.left < x + wide && o.right > x && o.top < y + tall && o.bottom > y);
    const xs = [(node.left + node.right - wide) / 2, node.left, node.right - wide];
    const middle = (node.top + node.bottom - tall) / 2;
    const spot = [
      ...[node.bottom + 16, node.top - tall - 10].flatMap((y) => xs.map((x) => [x, y])),
      [node.right + 14, middle], [node.left - wide - 14, middle],
    ].find(free);
    if (spot) {
      stepper.style.left = `${spot[0]}px`;
      stepper.style.top = `${spot[1]}px`;
    } else {
      stepper.classList.add('is-docked');
      dock.append(stepper);
    }
  }

  function select(id) {
    if (locked) return;
    selected = id;
    paint();
  }

  function change(part, dir) {
    if (locked || !part) return;
    const next = part.kind === 'toggle'
      ? dir > 0
      : Math.min(part.max, Math.max(part.min, build[part.id] + dir * (part.step ?? 1)));
    if (next === build[part.id]) return;
    const before = Object.fromEntries(last.checks.map((k) => [k.id, status(k)]));
    build[part.id] = next;
    refresh();
    const changed = last.checks.filter((k) => status(k) !== before[k.id])
      .map((k) => ` ${rows[k.id].label} ${status(k)}.`);
    const said = part.kind === 'toggle' ? (next ? 'added' : 'removed') : next;
    live.textContent = `${part.label}: ${said}.${changed.join('')}`;
  }

  function refresh() {
    last = report(c, { ...build });
    paint();
    paintMeters();
  }

  function lock() {
    locked = true;
    selected = null;
    root.classList.add('bul-locked');
    run.setAttribute('aria-disabled', 'true');
    delete run.dataset.gaAction;
    paint();
  }

  function submit() {
    if (locked) return;
    lock();
    run.textContent = 'Run sent';
    onSubmit({ ...build });
  }

  // capture: up and down must reach the count before the board moves focus with them
  root.addEventListener('keydown', (event) => {
    if (!event.target.closest('.bul-area, .bul-stepper')) return;
    const id = event.target.closest('.sm-board-node')?.dataset.id ?? selected;
    const part = partOf.get(id);
    if (!part || event.ctrlKey || event.metaKey || event.altKey) return;
    const dir = { ArrowUp: 1, '+': 1, '=': 1, ArrowDown: -1, '-': -1, _: -1 }[event.key];
    if (!dir && event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    if (!dir) return select(null);
    if (id !== selected) select(id);
    change(part, dir);
  }, true);

  area.addEventListener('focusin', (event) => {
    const id = event.target.closest('.sm-board-node')?.dataset.id;
    if (!id) return;
    if (id !== selected) select(id);
    dressNodes(); // the board has just narrowed the tab order to this node
  });

  area.addEventListener('click', (event) => {
    if (!event.target.closest('.sm-board-node, .bul-stepper')) select(null);
  });

  run.addEventListener('click', submit);

  paint();
  paintMeters();
  // made after the board's own observer, so it runs once the board has redrawn
  const observer = new ResizeObserver(() => {
    dressNodes();
    tidy();
    placeStepper();
  });
  observer.observe(area);

  return {
    destroy() {
      observer.disconnect();
      board.destroy();
      host.remove();
    },
    getAnswer: () => ({ ...build }),
    setAnswer(next) {
      Object.assign(build, next);
      for (const p of parts) {
        build[p.id] = p.kind === 'toggle' ? Boolean(build[p.id]) : Math.min(p.max, Math.max(p.min, build[p.id]));
      }
      refresh();
    },
    submit,
    lock,
    reveal(result) {
      lock();
      // `result` is a report, or a judge result that carries one.
      const checks = result?.checks ?? result?.report?.checks ?? report(c, { ...build }).checks;
      revealed = true;
      paintMeters(checks);
      root.classList.add('bul-revealed');
      live.textContent = checks.map((k) => `${rows[k.id]?.label ?? k.id} ${status(k)}.`).join(' ');
    },
  };
}
