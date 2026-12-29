// Mounts the template for one attempt, judges it and shows the ruling beside the board.
import { h, linkStyle } from './dom.js';
import { mountNotice } from './notice.js';
import { allStrings } from '../i18n.js';
import { picture } from './frame.js';
import { lineColours } from '../card/card.js';
import { mountRuling } from '../card/ruling.js';

const at = (path) => new URL(path, import.meta.url);

const answerModule = () => import('../play/answer.js');

// A build template also brings the sentences of its failed checks.
async function loadTemplate(name) {
  const [template, strings, build] = await Promise.all([
    import(at(`../play/${name}/index.js`).href),
    import('../play/strings.js'),
    name === 'build' ? import('../play/build/ruling.js') : null,
  ]);
  strings.setStrings(allStrings());
  if (name !== 'build') linkStyle(at(`../play/${name}/${name}.css`));
  return { mount: template.mount, rulingLines: build?.rulingLines };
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
  const board = h('div', { class: 'sm-ui-play-board', 'data-ga-world': '' });
  const side = h('div', { class: 'sm-ui-play-side' });
  const { line, station, step } = game.state;
  // The line's sign, as on the card but lower.
  const metro = content.curriculum.lines.find((each) => each.id === line);
  const sign = h('header', { class: 'sm-ui-play-sign' },
    h('span', { class: 'sm-ui-play-number' }, String(Number(line.slice(1)))),
    h('h1', { class: 'sm-ui-play-title' }, metro.stations.find((each) => each.id === station).title));
  lineColours(sign, metro);
  const cue = h('div', { class: 'sm-ui-play-more', 'aria-hidden': 'true' });
  cue.hidden = true;
  const body = h('div', { class: 'sm-ui-play-body' }, board, side, cue);
  const root = h('div', { class: 'sm-ui-play' }, sign, body);
  el.append(root);
  const def = content.stations[station][step];
  let alive = true;
  let handle = null;
  let ruling = null;
  let notice = null;
  let observer = null;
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
    ], { duration, easing: 'ease' }).onfinish = reach; // measured mid-grow, the cue would sit in the wrong place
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
        const result = answering.judge(input);
        // template-views section 8: the ruling waits until the replay has ended.
        const ended = await replayEnded(handle, family, c, answer);
        if (!ended || !alive || game.state.case?.id !== c.id) return;
        handle.reveal(result.expected, result);
        const lines = template.rulingLines?.(family.meta, result);
        game.act('submit', {
          ok: result.correct,
          solution: result.expected,
          rules: lines && !result.correct ? [...new Set(lines.map((line) => line.rule))] : answering.rulesFor(family.meta, c, answer, result),
          notes: lines ? lines.map((line) => line.text) : result.notes,
        });
      } catch (error) {
        fail(error);
      }
    }

    const options = { family: family.meta, view: family.meta.view, data: family.data, case: c, onSubmit };
    handle = template.mount(host, options);
    if (def.family === 'dns-lookup') {
      const cold = !c.address && !c.domainNs && !c.tldNs;
      if (cold) host.querySelector('.sm-play-facts').hidden = true;
      const tip = cold ? `Nothing cached for ${c.name}. Tap Resolver first. Return to it after each server.`
        : 'Check the address first. A record expires when its age reaches its TTL.';
      host.querySelector('.sm-play-ask').before(h('p', { class: 'sm-guide' },
        h('img', { src: 'art/conductor-point.webp', alt: '', width: 44, height: 44 }), tip));
    }
    board.addEventListener('scroll', reach, { passive: true });
    observer = new ResizeObserver(reach);
    for (const each of [board, host, host.firstElementChild]) if (each) observer.observe(each);
    // A dial's − and + sit outside the tab order (and one starts spent): land on the slider instead.
    board.querySelector('[tabindex="-1"]:not(button), button:not([tabindex="-1"], :disabled, [aria-disabled="true"]), input:not(:disabled), [tabindex="0"]')?.focus({ preventScroll: true });
    if (from) grow(from);
    from = null;
  }

  async function rule(outcome) {
    const family = await content.family(def.family);
    const rules = await Promise.all(outcome.rules.map((id) => content.rule(id))).catch(() => []);
    const sources = await Promise.all(rules.map((r) => content.source(r.sourceId))).catch(() => []);
    if (!alive) return;
    handle?.lock?.();
    root.classList.add('is-ruled');
    const args = {
      t,
      outcome,
      rules,
      sources,
      simplified: family.meta.template !== 'build' && rules.some((r) => r.boundary === 'simplified'),
      last: !content.stations[station].slice(step + 1).some(s => s.required !== false),
      practice: content.stations[station][step + 1]?.required === false
        ? buttonForPractice(step) : null,
      pose: picture(outcome.ok ? 'conductor-cheer' : 'conductor-oops', { width: 768, height: 768 }),
      onRetry: () => game.act('retry'),
      onNext: () => game.act('next'),
    };
    ruling = mountRuling(side, args);
    side.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });
    reach();
    // two frames, so the template's own scroll has run
    requestAnimationFrame(() => requestAnimationFrame(settle));
  }

  function buttonForPractice(index) {
    const label = ['A saved address', 'An expired address', 'Mixed records'][index];
    const button = h('button', { type: 'button', class: 'sm-ui-btn', 'data-ga-action': 'practice' }, `Practice: ${label}`);
    button.onclick = () => game.act('practice');
    return button;
  }

  // The least scroll from the top that shows what lies between, its top first if it is too tall.
  function bring(top, bottom) {
    const view = board.getBoundingClientRect();
    board.scrollTop = Math.max(0, Math.min(bottom - view.bottom, top - view.top));
  }

  // Marked cards (and the right answer) left under the sheet are brought up, from the replay's end line so no
  // row is cut in half. `place` rests at the top: the template would scroll the ask and the right answers away.
  function settle() {
    if (board.querySelector('.is-replay')) return;
    // A failed build: the rows that failed.
    const missed = [...board.querySelectorAll('.bul-meter:not(.bul-ok, .bul-off)')];
    if (missed.length) {
      board.scrollTop = 0;
      bring(missed[0].getBoundingClientRect().top, missed.at(-1).getBoundingClientRect().bottom);
      return;
    }
    // The right answer of `sort`, `order` and `trace`, and the numbers of `dial`.
    const key = board.querySelector('.sm-order-key, .sm-trace-walks, .sm-sort-bins:has(small), .sm-dial-list');
    if (key?.getClientRects().length) {
      board.scrollTop = 0;
      const at = key.getBoundingClientRect();
      // Dials with no "Right:" line belong to the replay's end line above them, which stays in sight.
      const end = key.matches('.sm-dial-list:not(:has(.sm-dial-answer:not(:empty)))') && board.querySelector('.sm-play-end');
      bring(end ? end.getBoundingClientRect().top : at.top, at.bottom);
      return;
    }
    if (!board.querySelector('.sm-place, .sm-mark-trays')) return;
    board.scrollTop = 0;
    const marked = board.querySelector('.sm-mark-trays');
    // 2px of the tray's own padding under the sheet is not worth a scroll that cuts the ask.
    if (!marked || marked.getBoundingClientRect().bottom <= board.getBoundingClientRect().bottom + 2) return;
    (board.querySelector('.sm-play-after') ?? marked).scrollIntoView({ block: 'start' });
    // Never leave the reads cut in half: show them whole if the trays still fit, else scroll them right out.
    const strip = board.querySelector('.sm-play-strip')?.getBoundingClientRect();
    const view = board.getBoundingClientRect();
    if (!strip || strip.top >= view.top || strip.bottom <= view.top) return;
    const up = view.top - strip.top;
    if (marked.getBoundingClientRect().bottom + up <= view.bottom + 2) {
      board.scrollTop -= up;
      return;
    }
    const down = Math.ceil(strip.bottom - view.top);
    const short = down - (board.scrollHeight - board.clientHeight - board.scrollTop);
    const foot = marked.closest('.sm-mark-root');
    // the board can end too soon for that: lend it the missing room
    if (short > 0 && foot) foot.style.paddingBottom = `${parseFloat(getComputedStyle(foot).paddingBottom) + short}px`;
    board.scrollTop += down;
  }

  // A turned phone keeps the old scroll; width only, as a phone's address bar changes the height while scrolling.
  let width = innerWidth;
  function turned() {
    if (innerWidth === width) return;
    width = innerWidth;
    if (!root.classList.contains('is-ruled')) return;
    requestAnimationFrame(() => requestAnimationFrame(settle));
  }
  addEventListener('resize', turned);

  // The ruling sheet, or a tall question, can leave part of the board below: cue it, and let keys scroll it.
  function reach() {
    const scrolls = board.scrollHeight > board.clientHeight + 1;
    for (const [name, value] of [['tabindex', '0'], ['role', 'region'], ['aria-label', t('play.board', 'Board')]]) {
      if (scrolls) board.setAttribute(name, value);
      else board.removeAttribute(name);
    }
    const more = board.scrollTop + board.clientHeight < board.scrollHeight - 1;
    board.classList.toggle('has-more', more);
    // While answering, the template's Run row may stick over the board's foot: the cue sits on top of that row.
    cue.hidden = !more || root.classList.contains('is-ruled');
    if (cue.hidden) return;
    const run = board.querySelector('.sm-play-run, .bul-run');
    const box = board.getBoundingClientRect();
    const around = body.getBoundingClientRect();
    const foot = run && getComputedStyle(run).position === 'sticky'
      ? Math.min(box.bottom, run.getBoundingClientRect().top - 6) : box.bottom;
    Object.assign(cue.style, {
      top: `${foot - around.top - cue.offsetHeight}px`, left: `${box.left - around.left}px`, width: `${box.width}px`,
    });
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
      observer?.disconnect();
      removeEventListener('resize', turned);
      root.remove();
    },
  };
}
