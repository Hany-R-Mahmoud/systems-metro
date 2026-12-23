import { report } from '../../sim/model.js';
import { mountDiagram } from './diagram.js';
import { shorten } from './format.js';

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

  const host = make('div', 'bul-host', el); // the size container the layout queries
  const root = make('div', 'bul-root', host);
  make('p', 'bul-label', root, view.label ?? 'Simplified model');
  const facts = make('dl', 'bul-facts', root);
  for (const fact of view.facts ?? []) {
    const item = make('div', 'bul-fact', facts);
    make('dt', '', item, fact.label);
    make('dd', '', item, `${shorten(read(c, fact.path))} ${fact.unit ?? ''}`.trim());
  }
  const area = make('div', 'bul-area', root);
  const info = make('p', 'bul-info', root); // the selected part, when the nodes are too small to list it
  const meters = make('ul', 'bul-meters', root);
  meters.setAttribute('aria-label', 'Targets');
  const run = make('button', 'bul-run', root, 'Run');
  run.type = 'button';
  const live = make('p', 'bul-live', root);
  live.setAttribute('aria-live', 'polite');

  // Every part gets a node, even one the diagram left out.
  const nodes = [...(view.diagram?.nodes ?? [])];
  for (const p of parts) {
    if (!nodes.some((n) => n.part === p.id)) nodes.push({ id: `bul-${p.id}`, label: p.label, part: p.id });
  }
  const partOf = {};
  for (const n of nodes) {
    const part = parts.find((p) => p.id === n.part);
    if (part) partOf[n.id] = part;
  }

  const stepper = make('div', 'bul-stepper');
  const [minus, plus] = [['−', -1], ['+', 1]].map(([sign, dir]) => {
    const button = make('button', 'bul-step', stepper, sign);
    button.type = 'button';
    button.tabIndex = -1; // keyboard users change the focused part with arrows or + and -
    button.addEventListener('click', () => change(partOf[selected], dir));
    return button;
  });
  stepper.hidden = true;

  const diagram = mountDiagram(area, {
    diagram: { nodes, links: view.diagram?.links ?? [] },
    slots: partOf,
    interactive: true,
    onPick: select,
    onLayout(detailed) {
      info.hidden = detailed;
      placeStepper();
    },
  });
  area.append(stepper);

  const rows = {};
  let last = report(c, { ...build });
  for (const check of last.checks) {
    const row = make('li', 'bul-meter', meters);
    const info = view.checks?.[check.id] ?? {};
    make('span', 'bul-mark', row).setAttribute('aria-hidden', 'true');
    make('span', 'bul-name', row, info.label ?? check.id);
    rows[check.id] = {
      row, label: info.label ?? check.id, unit: info.unit ?? '',
      state: make('strong', 'bul-state', row),
      numbers: make('span', 'bul-numbers', row),
    };
  }

  function paintMeters(checks = last.checks) {
    for (const check of checks) {
      const meter = rows[check.id];
      if (!meter) continue;
      meter.row.classList.toggle('bul-ok', check.ok);
      meter.state.textContent = check.ok ? 'Met' : 'Not met';
      if (check.actual === undefined) continue;
      const target = `${check.op === '<=' ? 'at most' : 'at least'} ${shorten(check.limit, check.op)} ${meter.unit}`;
      meter.numbers.textContent = `${shorten(check.actual, check.op)} (${target.trim()})`;
    }
  }

  // What one of this part does, e.g. "Takes 500 req/s".
  function statsOf(p) {
    return (p.stats ?? []).map((s) => `${s.label} ${shorten(read(c, s.path))} ${s.unit ?? ''}`.trim());
  }

  function paintDiagram() {
    diagram.setState(Object.fromEntries(Object.entries(partOf).map(([id, p]) => {
      const toggle = p.kind === 'toggle';
      const count = toggle ? Number(build[p.id]) : build[p.id];
      const cost = p.cost ? read(c, p.cost) : undefined;
      return [id, {
        count,
        value: count === 0 ? 'empty' : toggle ? 'in place' : String(count),
        note: cost === undefined ? '' : toggle ? `cost ${cost}` : `cost ${cost} each`,
        stats: statsOf(p),
        empty: count === 0,
        selected: id === selected && !locked,
        locked,
      }];
    })));
  }

  function paintInfo() {
    const p = partOf[selected];
    if (!p) {
      info.textContent = 'Select a part to see what one does.';
      return;
    }
    const cost = p.cost ? read(c, p.cost) : undefined;
    const line = [...statsOf(p), cost === undefined ? '' : `Cost ${cost}`].filter(Boolean).join(' · ');
    info.textContent = `${p.label}: ${line}`;
  }

  function placeStepper() {
    const target = selected && area.querySelector(`[data-node="${CSS.escape(selected)}"]`);
    stepper.hidden = !target || locked;
    if (stepper.hidden) return;
    const box = area.getBoundingClientRect();
    const node = target.getBoundingClientRect();
    const wide = stepper.offsetWidth;
    const tall = stepper.offsetHeight;
    const others = [...area.querySelectorAll('[data-node]')].filter((n) => n !== target).map((n) => n.getBoundingClientRect());
    const inside = (y) => y >= 0 && y + tall <= box.height;
    const clear = ([x, y]) => inside(y) && !others.some((o) => o.left - box.left < x + wide
      && o.right - box.left > x && o.top - box.top < y + tall && o.bottom - box.top > y);
    // Under the node, else over it, centred or lined up with one edge; cover a neighbour only if all are taken.
    const start = node.left - box.left;
    const xs = [start + (node.width - wide) / 2, start + node.width - wide, start]
      .map((x) => Math.max(0, Math.min(x, box.width - wide)));
    const ys = [node.bottom - box.top + 2, node.top - box.top - tall - 2];
    const spots = ys.flatMap((y) => xs.map((x) => [x, y]));
    const [left, top] = spots.find(clear) ?? [xs[0], ys.find(inside) ?? ys[0]];
    stepper.style.left = `${left}px`;
    stepper.style.top = `${top}px`;
    const p = partOf[selected];
    const value = build[p.id];
    const toggle = p.kind === 'toggle';
    minus.setAttribute('aria-label', toggle ? `Remove ${p.label}` : `One step fewer: ${p.label}`);
    plus.setAttribute('aria-label', toggle ? `Add ${p.label}` : `One step more: ${p.label}`);
    minus.setAttribute('aria-disabled', String(toggle ? !value : value <= p.min));
    plus.setAttribute('aria-disabled', String(toggle ? value : value >= p.max));
  }

  function select(id) {
    if (locked) return;
    selected = id;
    paintInfo();
    paintDiagram();
    placeStepper();
  }

  function change(part, dir) {
    if (locked || !part) return;
    const next = part.kind === 'toggle'
      ? dir > 0
      : Math.min(part.max, Math.max(part.min, build[part.id] + dir * (part.step ?? 1)));
    if (next === build[part.id]) return;
    build[part.id] = next;
    const before = Object.fromEntries(last.checks.map((k) => [k.id, k.ok]));
    refresh();
    const changed = last.checks.filter((k) => k.ok !== before[k.id])
      .map((k) => ` ${rows[k.id].label} ${k.ok ? 'met' : 'not met'}.`);
    const said = part.kind === 'toggle' ? (next ? 'added' : 'removed') : next;
    live.textContent = `${part.label}: ${said}.${changed.join('')}`;
  }

  function refresh() {
    last = report(c, { ...build });
    paintDiagram();
    paintMeters();
    placeStepper();
  }

  function lock() {
    locked = true;
    selected = null;
    root.classList.add('bul-locked');
    run.setAttribute('aria-disabled', 'true');
    paintDiagram();
    placeStepper();
  }

  function submit() {
    if (locked) return;
    lock();
    run.textContent = 'Run sent';
    onSubmit({ ...build });
  }

  area.addEventListener('keydown', (event) => {
    const id = event.target.closest('[data-node]')?.getAttribute('data-node') ?? selected;
    const part = partOf[id];
    if (!part || event.ctrlKey || event.metaKey || event.altKey) return;
    const dir = { ArrowUp: 1, '+': 1, '=': 1, ArrowDown: -1, '-': -1, _: -1 }[event.key];
    const press = (event.key === 'Enter' || event.key === ' ') && !event.target.closest('button');
    if (!dir && !press && event.key !== 'Escape') return;
    event.preventDefault();
    if (event.key === 'Escape') return select(null);
    if (id !== selected) select(id);
    if (dir) change(part, dir);
    else if (part.kind === 'toggle' && !event.repeat) change(part, build[part.id] ? -1 : 1);
  });

  area.addEventListener('click', (event) => {
    if (!event.target.closest('[data-node], .bul-stepper')) select(null);
  });

  run.addEventListener('click', submit);

  paintInfo();
  paintDiagram();
  paintMeters();

  return {
    destroy() {
      diagram.destroy();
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
      paintMeters(checks);
      root.classList.add('bul-revealed');
      live.textContent = checks.map((k) => `${rows[k.id]?.label ?? k.id} ${k.ok ? 'met' : 'not met'}.`).join(' ');
    },
  };
}
