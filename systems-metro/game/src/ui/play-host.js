// Mounts the template for one attempt, judges it and shows the ruling beside the board.
import { button, h, linkStyle, optional } from './dom.js';
import { mountNotice } from './notice.js';
import { mountStub, stubJudge } from './stub-play.js';
import { allStrings } from '../i18n.js';
import { picture } from './frame.js';
import { lineColours } from '../card/card.js';

const at = (path) => new URL(path, import.meta.url);

const answerModule = () => import('../play/answer.js');

// The template, or null while its folder is missing.
async function loadTemplate(name) {
  const [template, strings] = await Promise.all([
    optional(at(`../play/${name}/index.js`)),
    optional(at('../play/strings.js')),
  ]);
  if (!template) return null;
  strings?.setStrings?.(allStrings());
  if (name !== 'build') linkStyle(at(`../play/${name}/${name}.css`));
  return template;
}

// The expected answer, for the test hook.
export async function solutionFor(family, c) {
  const accepted = family.accepts?.(c)?.[0];
  if (family.meta.template === 'build') return accepted ?? null;
  const { judge } = await answerModule();
  return judge({ family: family.meta, module: family, case: c, answer: null }).expected;
}

// A replay is only a show: if it throws, the ruling still comes. false only when it was cut short.
export async function replayEnded(handle, family, c, answer) {
  if (!handle.replay) return true;
  try {
    return (await handle.replay(family.replay?.(c, answer))).ended;
  } catch (error) {
    console.warn(error);
    return true;
  }
}

export function mountPlay(el, { game, content, t, from = null }) {
  const board = h('div', { class: 'sm-ui-play-board' });
  const side = h('div', { class: 'sm-ui-play-side' });
  const { line, station, step } = game.state;
  // The line's sign, as on the card but lower.
  const metro = content.curriculum.lines.find((each) => each.id === line);
  const sign = h('header', { class: 'sm-ui-play-sign' },
    h('span', { class: 'sm-ui-play-number' }, String(Number(line.slice(1)))),
    h('h1', { class: 'sm-ui-play-title' }, metro.stations.find((each) => each.id === station).title));
  lineColours(sign, metro);
  const root = h('div', { class: 'sm-ui-play' }, sign, h('div', { class: 'sm-ui-play-body' }, board, side));
  el.append(root);
  const def = content.stations[station][step];
  let alive = true;
  let handle = null;
  let ruling = null;
  let notice = null;
  let ready = null;
  let shown = false;

  function fail(error) {
    if (!alive || notice) return;
    console.warn(error);
    handle?.destroy();
    handle = null;
    board.replaceChildren();
    notice = mountNotice(board, {
      title: t('play.failed', "This board couldn't be opened."),
      actions: [{ id: 'back', label: t('nav.back', 'Back'), onClick: () => game.act('back') }],
    });
  }

  // The play area starts at the card diagram's box and moves to its own. --t-move is 0 with reduced motion.
  function grow(box) {
    const to = board.getBoundingClientRect();
    const duration = parseFloat(getComputedStyle(board).getPropertyValue('--t-move')) || 0;
    if (!duration || !to.width || !to.height) return;
    board.animate([
      { transformOrigin: '0 0', transform: `translate(${box.x - to.x}px, ${box.y - to.y}px) scale(${box.width / to.width}, ${box.height / to.height})` },
      { transformOrigin: '0 0', transform: 'none' },
    ], { duration, easing: 'ease' });
  }

  async function open(c) {
    const family = await content.family(def.family);
    const name = family.meta.template;
    root.dataset.template = name;
    const [answering, template] = await Promise.all([answerModule(), loadTemplate(name)]);
    if (!alive) return;
    const host = h('div', { class: 'sm-ui-play-work' });
    board.append(host);

    async function onSubmit(answer) {
      try {
        const input = { family: family.meta, module: family, case: c, answer };
        const result = template ? answering.judge(input) : stubJudge(answering, input);
        // template-views section 8: the ruling waits until the replay has ended.
        const ended = await replayEnded(handle, family, c, answer);
        if (!ended || !alive || game.state.case?.id !== c.id) return;
        if (result.correct !== null) handle.reveal(result.expected, result);
        game.act('submit', {
          ok: result.correct,
          solution: result.expected,
          rules: c.rules ?? family.meta.rules,
          notes: result.notes,
        });
      } catch (error) {
        fail(error);
      }
    }

    const options = { family: family.meta, view: family.meta.view, data: family.data, case: c, onSubmit };
    handle = template ? template.mount(host, options) : mountStub(host, { t, case: c, onSubmit });
    board.querySelector('[tabindex="-1"], button, [tabindex="0"]')?.focus({ preventScroll: true });
    if (from) grow(from);
    from = null;
  }

  async function rule(outcome) {
    const family = await content.family(def.family);
    const rules = await Promise.all(outcome.rules.map((id) => content.rule(id))).catch(() => []);
    const sources = await Promise.all(rules.map((r) => content.source(r.sourceId))).catch(() => []);
    const card = await optional(at('../card/ruling.js')).catch(() => null);
    if (!alive) return;
    handle?.lock?.();
    root.classList.add('is-ruled');
    const args = {
      t,
      outcome,
      rules,
      sources,
      simplified: family.meta.template === 'build' || rules.some((r) => r.boundary === 'simplified'),
      last: step + 1 >= content.stations[station].length,
      pose: picture(outcome.ok ? 'conductor-cheer' : 'conductor-oops', { width: 768, height: 768 }),
      onRetry: () => game.act('retry'),
      onNext: () => game.act('next'),
    };
    if (card && outcome.ok !== null) ruling = card.mountRuling(side, args);
    else {
      const ok = outcome.ok === true;
      ruling = mountNotice(side, {
        title: ok ? t('ruling.ok', 'That holds.') : outcome.ok === false ? t('ruling.no', 'Not this time.') : t('ruling.unjudged', 'Not judged yet.'),
        text: rules.map((r) => r.statement).join(' '),
        actions: [ok
          ? { id: 'next', label: t('play.next', 'Next'), onClick: args.onNext }
          : { id: 'retry', label: t('play.retry', 'Retry'), onClick: args.onRetry }],
      });
    }
    side.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });
  }

  function update(state) {
    if (!alive) return;
    if (state.error) return fail(new Error(state.error));
    if (state.case && !ready) ready = open(state.case).catch(fail);
    if (state.screen === 'ruling' && !shown) {
      shown = true;
      ready?.then(() => rule(state.outcome)).catch(fail);
    }
  }

  update(game.state);
  return {
    update,
    destroy() {
      alive = false;
      handle?.destroy();
      ruling?.destroy();
      root.remove();
    },
  };
}
