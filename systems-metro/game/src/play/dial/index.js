// Set numbers. Whole numbers get a slider with minus and plus; decimals get one wheel per digit.
// A decimal value is held as a whole number of its last place, so no sum is ever done on floats.
import { bindView, plain } from '../answer.js';
import { mountFrame, markIcon } from '../frame.js';
import { addStrings, text } from '../strings.js';
import { mountBoard } from '../../board/board.js';
import { pieceSvg } from '../../icons/pieces.js';

addStrings({
  'dial.lower': 'Lower {name}',
  'dial.raise': 'Raise {name}',
  'dial.digit': '{name}, digit {n} of {total}',
  'dial.digitValue': '{digit}, value {value}',
  'dial.answer': 'Right: {value}',
  'dial.diagram': 'Diagram',
  'dial.yours': 'You set: {values}',
  'dial.total': '{sum} of {limit} in all',
  'dial.over': '{sum} of {limit} in all: over the limit',
});

const SWIPE = 22; // px of finger travel per step
const LEAST = 120; // px: under this a phone's drawing is not given up to fit the controls

const make = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = String(content);
  return node;
};

/** "0.5" at 4 places is 5000. Null if it is not a plain number with at most that many places. */
function scaled(value, places) {
  const m = /^(\d+)(?:\.(\d+?)0*)?$/.exec(String(value));
  const frac = m?.[2] === '0' ? '' : (m?.[2] ?? '');
  return m && frac.length <= places ? Number(m[1] + frac.padEnd(places, '0')) : null;
}

/** Reads one bound dial, or throws naming where the view is wrong. */
function model(dial, where) {
  const bad = (why) => { throw new Error(`${where}: ${why}`); };
  const places = dial.decimals ?? 0;
  if (!(Number(dial.min) < Number(dial.max))) bad('min must be under max');
  if (!places) {
    const step = dial.step ?? 1;
    if (![dial.min, dial.max, step, dial.start].every(Number.isInteger) || step < 1) bad('min, max, step and start must be whole numbers');
    const top = dial.max - ((dial.max - dial.min) % step);
    return { ...dial, places, step, lo: dial.min, hi: top, value: dial.start };
  }
  if (!(Number.isInteger(places) && places >= 1 && places <= 6)) bad('decimals must be 1 to 6');
  const [lo, hi, value] = ['min', 'max', 'start'].map((k) => scaled(dial[k], places) ?? bad(`${k} must be 0 or more, with at most ${places} decimals`));
  const digits = Math.max(String(hi).length, places + 1);
  if (digits > 7) bad('over 7 digits');
  return { ...dial, places, digits, lo, hi, value };
}

/** The answer form of a held value: an integer, or a string with exactly `places` decimals. */
function answerOf(d, value) {
  if (!d.places) return value;
  const s = String(value).padStart(d.places + 1, '0');
  return `${s.slice(0, -d.places)}.${s.slice(-d.places)}`;
}

const withUnit = (d, value) => (d.unit ? `${value} ${d.unit}` : String(value));
const clamp = (d, value) => Math.min(d.hi, Math.max(d.lo, value));

export function mount(el, { family, view, case: c, onSubmit }) {
  const bound = bindView({ ...family, view }, c);
  const where = `family ${family.family}, case ${c.id}, view.dials`;
  if (!Array.isArray(bound.dials) || bound.dials.length < 1 || bound.dials.length > 6) throw new Error(`${where}: 1 to 6 dials`);
  const dials = bound.dials.map((dial, i) => model(dial, `${where}[${i}]`));
  const wrapped = bound.parts !== undefined || bound.flags.length > 0;
  const { total } = bound;
  if (total && !(Number.isFinite(total.limit) && dials.every((d) => !d.places))) {
    throw new Error(`family ${family.family}, case ${c.id}, view.total: needs a number \`limit\` and whole-number dials`);
  }
  let locked = false;
  let last = {}; // the replay's last picture
  let stopHold = () => {};

  const frame = mountFrame(el, { bound, onRun: () => submit() });
  const root = make('div', 'sm-dial');
  const list = make('div', `sm-dial-list${dials.length > 3 ? ' sm-dial-many' : ''}`);
  // the live sum beside its limit; it reports and never blocks
  const sum = total ? make('p', 'sm-dial-total') : null;
  sum?.setAttribute('role', 'status');
  const drawTotal = () => {
    if (!sum) return;
    const now = dials.reduce((all, d) => all + d.value, 0);
    const line = text(now > total.limit ? 'dial.over' : 'dial.total', { sum: now, limit: total.limit });
    if (sum.textContent !== line) sum.textContent = line;
  };

  const say = (d) => frame.announce(`${d.label} ${withUnit(d, answerOf(d, d.value))}`);

  function set(d, value) {
    if (locked || value === d.value) return;
    d.value = value;
    d.draw(true);
    drawTotal();
  }
  const move = (d, delta) => set(d, clamp(d, d.value + delta));

  const digitAt = (d, place) => Math.floor(d.value / place) % 10;
  // A wheel digit turns alone: a press never carries, borrows or clamps into the others.
  // shortcut: a min over 0 with a round max (0.95 to 1.00) leaves the max to the End key; allow a clamp there if a view needs it.
  const canTurn = (d, place, way) => digitAt(d, place) !== (way > 0 ? 9 : 0) && clamp(d, d.value + way * place) === d.value + way * place;
  const turn = (d, place, way) => { if (canTurn(d, place, way)) set(d, d.value + way * place); };

  // a small settle on the part the player changed; never on the first frame
  const settle = (node, up) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    node.animate([{ transform: `translateY(${up ? 6 : -6}px)`, opacity: 0.4 }, { transform: 'none', opacity: 1 }], 140);
  };

  /** A step button: one step per press, repeating while held, faster after a second. */
  function stepper(d, label, shape, act, focus, action) {
    const node = make('button', 'sm-dial-step');
    node.dataset.gaAction = action;
    node.type = 'button';
    node.tabIndex = -1; // the slider or wheel is the tab stop and takes the arrow keys
    node.setAttribute('aria-label', label);
    const ns = 'http://www.w3.org/2000/svg';
    const icon = document.createElementNS(ns, 'svg');
    icon.setAttribute('viewBox', '0 0 16 16');
    icon.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', shape);
    icon.append(path);
    node.append(icon);
    node.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || locked) return;
      e.preventDefault();
      stopHold();
      focus().focus({ preventScroll: true });
      node.setPointerCapture(e.pointerId);
      let held = 400;
      act();
      let timer = setTimeout(function again() {
        act();
        const gap = held < 1000 ? 150 : 40;
        held += gap;
        timer = setTimeout(again, gap);
      }, held);
      stopHold = () => { clearTimeout(timer); stopHold = () => {}; say(d); };
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) node.addEventListener(type, () => stopHold());
    node.addEventListener('contextmenu', (e) => e.preventDefault());
    // Enter, Space and screen readers click without a pointer
    node.addEventListener('click', (e) => { if (e.detail === 0 && !locked) { act(); say(d); } });
    return node;
  }

  const keyDelta = (key, one) => ({ ArrowUp: one, ArrowDown: -one, PageUp: 10 * one, PageDown: -10 * one })[key];

  function slider(d, box) {
    const output = make('span', 'sm-dial-value');
    output.setAttribute('aria-hidden', 'true');
    const number = make('strong', '');
    output.append(number, ...(d.unit ? [make('span', 'sm-dial-unit', d.unit)] : []));
    const input = make('input', 'sm-dial-slider');
    Object.assign(input, { type: 'range', min: d.lo, max: d.hi, step: d.step });
    input.setAttribute('aria-label', d.label);
    input.dataset.gaAction = `set:${d.id}`;
    input.addEventListener('input', () => {
      if (locked) input.value = d.value;
      else set(d, Number(input.value));
    });
    input.addEventListener('keydown', (e) => {
      const delta = keyDelta(e.key, d.step) ?? { ArrowRight: d.step, ArrowLeft: -d.step }[e.key];
      const limit = { Home: d.lo, End: d.hi }[e.key];
      if (delta === undefined && limit === undefined) return;
      e.preventDefault();
      if (limit === undefined) move(d, delta);
      else set(d, limit);
      if (!locked) say(d);
    });
    const lower = stepper(d, text('dial.lower', { name: d.label }), 'M3 8h10', () => move(d, -d.step), () => input, `minus:${d.id}`);
    const raise = stepper(d, text('dial.raise', { name: d.label }), 'M3 8h10 M8 3v10', () => move(d, d.step), () => input, `plus:${d.id}`);
    d.head.append(output);
    const row = make('div', 'sm-dial-row');
    row.append(lower, input, raise);
    box.append(row);
    let shown = d.value;
    d.draw = (moved) => {
      number.textContent = String(d.value);
      input.value = String(d.value);
      input.setAttribute('aria-valuetext', withUnit(d, d.value));
      lower.setAttribute('aria-disabled', String(locked || d.value <= d.lo));
      raise.setAttribute('aria-disabled', String(locked || d.value >= d.hi));
      if (moved && d.value !== shown) settle(number, d.value > shown);
      shown = d.value;
    };
  }

  function wheels(d, box) {
    const row = make('div', 'sm-dial-wheels');
    const items = [];
    const focusAt = (i) => {
      items.forEach((w, n) => { w.spin.tabIndex = n === i ? 0 : -1; });
      items[i].spin.focus({ preventScroll: true });
    };
    for (let i = 0; i < d.digits; i += 1) {
      const place = 10 ** (d.digits - 1 - i);
      const name = text('dial.digit', { name: d.label, n: i + 1, total: d.digits });
      const column = make('div', 'sm-dial-wheel');
      const spin = make('div', 'sm-dial-digit');
      const glyph = make('span', '');
      spin.append(glyph);
      spin.tabIndex = i === 0 ? 0 : -1;
      spin.setAttribute('role', 'spinbutton');
      spin.dataset.gaAction = `digit:${d.id}:${i}`;
      spin.setAttribute('aria-label', name);
      spin.setAttribute('aria-valuemin', '0');
      spin.setAttribute('aria-valuemax', '9');
      const up = stepper(d, text('dial.raise', { name }), 'M3 11l5-6 5 6', () => turn(d, place, 1), () => spin, `plus:${d.id}:${i}`);
      const down = stepper(d, text('dial.lower', { name }), 'M3 5l5 6 5-6', () => turn(d, place, -1), () => spin, `minus:${d.id}:${i}`);
      spin.addEventListener('focus', () => items.forEach((w) => { w.spin.tabIndex = w.spin === spin ? 0 : -1; }));
      spin.addEventListener('keydown', (e) => {
        const delta = keyDelta(e.key, place);
        const limit = { Home: d.lo, End: d.hi }[e.key];
        const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        const digit = /^\d$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey ? Number(e.key) : undefined;
        if (delta === undefined && limit === undefined && side === undefined && digit === undefined) return;
        e.preventDefault();
        if (side !== undefined) focusAt(Math.min(d.digits - 1, Math.max(0, i + side)));
        else if (limit !== undefined) set(d, limit);
        else if (delta !== undefined) turn(d, Math.abs(delta), Math.sign(delta));
        else if (!locked) {
          const next = d.value + (digit - digitAt(d, place)) * place;
          if (clamp(d, next) === next) { // a digit past a limit is refused, and the focus stays
            set(d, next);
            if (i + 1 < d.digits) focusAt(i + 1);
          }
        }
        if (side === undefined && !locked) say(d);
      });
      let from = null;
      let before = 0;
      spin.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || locked) return;
        e.preventDefault();
        focusAt(i);
        spin.setPointerCapture(e.pointerId);
        from = e.clientY;
        before = d.value;
      });
      spin.addEventListener('pointermove', (e) => {
        if (from === null) return;
        while (Math.abs(from - e.clientY) >= SWIPE) {
          const way = Math.sign(from - e.clientY); // finger up counts up
          turn(d, place, way);
          from -= way * SWIPE;
        }
      });
      const end = () => {
        if (from !== null && d.value !== before) say(d);
        from = null;
      };
      spin.addEventListener('pointerup', end);
      spin.addEventListener('pointercancel', end);
      column.append(up, spin, down);
      if (i === d.digits - d.places) row.append(make('span', 'sm-dial-point', '.'));
      row.append(column);
      items.push({ spin, glyph, up, down, place });
    }
    box.append(row);
    d.draw = (moved) => {
      const value = answerOf(d, d.value);
      const padded = String(d.value).padStart(d.digits, '0');
      items.forEach((w, i) => {
        const up = Number(padded[i]) > Number(w.glyph.textContent);
        const changed = w.glyph.textContent !== padded[i];
        w.glyph.textContent = padded[i];
        w.spin.setAttribute('aria-valuenow', padded[i]);
        w.spin.setAttribute('aria-valuetext', text('dial.digitValue', { digit: padded[i], value: withUnit(d, value) }));
        w.up.setAttribute('aria-disabled', String(locked || !canTurn(d, w.place, 1)));
        w.down.setAttribute('aria-disabled', String(locked || !canTurn(d, w.place, -1)));
        if (moved && changed) settle(w.glyph, up);
      });
    };
  }

  for (const d of dials) {
    const box = make('div', `sm-dial-item sm-dial-${d.places ? 'digits' : 'whole'}`);
    box.dataset.dial = d.id;
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', d.label);
    d.head = make('div', 'sm-dial-head');
    const name = make('div', 'sm-dial-name');
    const label = make('span', 'sm-dial-label', d.label);
    d.note = make('span', 'sm-dial-answer');
    name.append(label, d.note);
    d.verdict = make('span', 'sm-dial-verdict');
    if (d.places && d.unit) label.append(make('span', 'sm-dial-unit', ` (${d.unit})`));
    d.head.append(...(d.piece ? [pieceSvg(d.piece)] : []), name, d.verdict);
    box.append(d.head);
    (d.places ? wheels : slider)(d, box);
    d.draw();
    list.append(box);
  }

  let board = null;
  let boardBox = null;
  if (bound.diagram) {
    boardBox = make('div', 'sm-dial-board');
    root.append(boardBox);
  }
  else root.classList.add('sm-dial-bare');
  root.append(list, ...(sum ? [sum] : []));
  drawTotal();
  frame.work.append(root);
  // after the dials, so the board measures the height it keeps
  if (boardBox) board = mountBoard(boardBox, { diagram: bound.diagram, interactive: [], label: text('dial.diagram') });

  // A phone keeps 260px for the drawing (dial.css). When that puts the last control under Run, the drawing gives
  // height back before the answer, and then keeps it through the ruling, so it stays the same picture.
  let scroller = boardBox && el;
  while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
  const fit = () => {
    if (locked || !scroller?.clientHeight) return;
    boardBox.style.height = '';
    if (!matchMedia('(max-width: 700px), (max-height: 500px)').matches) return;
    const over = scroller.scrollHeight - scroller.clientHeight;
    const height = boardBox.offsetHeight - over;
    if (over > 0 && height >= LEAST) boardBox.style.height = `${height}px`;
  };
  const fitter = scroller ? new ResizeObserver(fit) : null;
  fitter?.observe(scroller);
  if (scroller) document.fonts.ready.then(fit);

  const coreAnswer = () => Object.fromEntries(dials.map((d) => [d.id, answerOf(d, d.value)]));
  const getAnswer = () => (wrapped
    ? { parts: [coreAnswer()], ...(bound.flags.length ? { flags: frame.getFlags() } : {}) }
    : coreAnswer());

  function lock() {
    if (locked) return;
    stopHold();
    locked = true;
    root.classList.add('sm-dial-locked');
    frame.lock();
    for (const d of dials) d.draw();
    for (const node of root.querySelectorAll('input, [role="spinbutton"]')) node.setAttribute('aria-disabled', 'true');
  }

  function submit() {
    if (locked) return;
    const answer = getAnswer();
    lock();
    onSubmit(answer);
  }

  return {
    destroy() { stopHold(); fitter?.disconnect(); board?.destroy(); frame.destroy(); },
    getAnswer,
    setAnswer(answer) {
      const core = wrapped ? answer.parts[0] : answer;
      for (const d of dials) {
        d.value = d.places ? (scaled(core[d.id], d.places) ?? d.value) : core[d.id];
        d.draw();
      }
      drawTotal();
      frame.setFlags(answer.flags);
    },
    submit,
    lock,
    replay(frames) {
      last = Object.assign({}, ...(frames ?? []).map((f) => f.board));
      const values = dials.map((d) => `${d.label} ${withUnit(d, answerOf(d, d.value))}`).join(', ');
      return frame.replay(frames, { name: `${family.family}, case ${c.id}`, chosen: text('dial.yours', { values }), board: { keep: board?.arrangement() } });
    },
    reveal(expected, result) {
      lock();
      if (last.badges) board?.setState({ badges: last.badges });
      if (expected === undefined) return frame.judged(result);
      const key = plain(expected);
      const want = wrapped ? key.parts[0] : key;
      for (const d of dials) {
        const right = Math.abs(Number(answerOf(d, d.value)) - Number(want[d.id])) <= 1e-9;
        d.verdict.replaceChildren(markIcon(right));
        d.note.textContent = right ? '' : text('dial.answer', { value: withUnit(d, want[d.id]) });
      }
      frame.markFlags(key.flags);
      return undefined;
    },
  };
}
