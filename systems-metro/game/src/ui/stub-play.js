// Stand-in play while a template is missing: put the case's items in order by tapping.
// Removed before the last merge (plan section 6).
import { button, h } from './dom.js';

function itemsOf(c) {
  const list = c.items ?? c.tiles ?? c.accesses ?? c.nodes ?? Object.values(c).find(Array.isArray) ?? [];
  const byId = new Map(list.map((x) => (x && typeof x === 'object'
    ? [String(x.id), String(x.label ?? x.id)]
    : [String(x), String(x)])));
  return [...byId].map(([id, label]) => ({ id, label }));
}

// Judged by play/answer.js. The stub gives one list, so a view with trays is judged on its first tray
// only, and an answer that is not a list is "not judged".
export function stubJudge({ judge, plain }, { family, module, case: c, answer }) {
  const trays = Boolean(family.view.parts || family.view.flags);
  const unjudged = { correct: null, expected: null };
  let result;
  try {
    result = judge({ family, module, case: c, answer: trays ? { parts: [answer] } : answer });
  } catch {
    return unjudged;
  }
  const expected = plain(result.expected);
  const list = trays ? expected?.parts?.[0] : expected;
  if (!Array.isArray(list) || list.some((x) => typeof x === 'object')) return unjudged;
  return { correct: trays ? result.parts?.[0] === true : result.correct, expected: list };
}

export function mountStub(el, { t, case: c, onSubmit }) {
  const items = itemsOf(c);
  const label = (id) => items.find((x) => x.id === id)?.label ?? id;
  let answer = [];
  let locked = false;
  let marks = null;

  const row = h('ol', { class: 'sm-ui-stub-row', 'aria-label': t('stub.answer', 'Your order') });
  const pool = h('div', { class: 'sm-ui-row', role: 'group', 'aria-label': t('stub.items', 'Items') });
  const run = button('run', t('play.run', 'Run'), () => submit(), 'sm-ui-btn sm-ui-primary');
  const facts = Object.entries(c)
    .filter(([k, v]) => !['id', 'tag', 'ask', 'note', 'rules'].includes(k)
      && (typeof v !== 'object' || (Array.isArray(v) && v.every((x) => typeof x !== 'object'))))
    .map(([k, v]) => h('p', {}, `${k}: ${[v].flat().join(', ')}`));
  const root = h('div', { class: 'sm-ui-stub' },
    h('h1', { tabindex: '-1' }, c.ask ?? t('stub.ask', 'Put the items in order.')),
    ...facts,
    ...(c.note ? [h('p', {}, c.note)] : []),
    row, pool, run);

  function draw() {
    row.replaceChildren(...answer.map((id, i) => {
      const chip = button(`drop:${id}`, label(id), () => { answer.splice(i, 1); draw(); focus(`pick:${id}`); });
      chip.disabled = locked;
      if (marks) chip.append(marks[i] ? ' ✓' : ' ✗');
      return h('li', {}, chip);
    }));
    pool.replaceChildren(...items.filter((x) => !answer.includes(x.id)).map((x) => {
      const tile = button(`pick:${x.id}`, x.label, () => { answer.push(x.id); draw(); focus(); });
      tile.disabled = locked;
      return tile;
    }));
    run.disabled = locked || !answer.length;
  }
  function focus(action) {
    (root.querySelector(`[data-ga-action="${action}"]`) ?? pool.querySelector('button') ?? run).focus();
  }
  function submit() {
    if (locked || !answer.length) return;
    locked = true;
    draw();
    onSubmit([...answer]);
  }

  el.append(root);
  draw();
  return {
    getAnswer: () => [...answer],
    setAnswer(next) { answer = [...next]; draw(); },
    submit,
    lock() { locked = true; draw(); },
    reveal(expected) {
      locked = true;
      marks = Array.isArray(expected) ? answer.map((id, i) => String(expected[i]) === id) : null;
      draw();
    },
    destroy: () => root.remove(),
  };
}
