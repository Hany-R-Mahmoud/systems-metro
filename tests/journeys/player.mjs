// What a person does on the screen: tap or click, answer each template, watch or skip the replay.
export const WAIT = 10_000;
const q = (value) => JSON.stringify(String(value)); // quoted for a CSS attribute selector

export class Fault extends Error {
  constructor(expected, seen) {
    super(`expected ${expected}; seen ${seen}`);
    Object.assign(this, { expected, seen });
  }
}

export function check(ok, expected, seen) {
  if (!ok) throw new Fault(expected, typeof seen === 'string' ? seen : JSON.stringify(seen));
}

export function player(page, { touch }) {
  const shown = (selector) => page.locator(`${selector} >> visible=true`).first();
  const tapOn = (locator, options) => (touch ? locator.tap(options) : locator.click(options));
  const tap = (selector, options) => tapOn(shown(selector), { timeout: WAIT, ...options });
  const act = (id, scope = '') => tap(`${scope} [data-ga-action=${q(id)}]`.trim());
  // a line is pressed on its name: the list button on a phone, the label of the drawing on a wide screen
  const line = (id) => tap(['button', 'g'].map((tag) => `${tag}[data-ga-action=${q(`line:${id}`)}]${tag === 'g' ? ' .name' : ''}`).join(', '));
  const node = (id) => `.sm-ui-play-board .sm-board-node[data-id=${q(id)}]`;

  const state = () => page.evaluate(() => window.__GA__.state());
  const save = () => page.evaluate(() => window.__GA__.snapshot().save);

  // Waits for a state of the game; `want` runs in the page on the state.
  async function until(what, want, arg) {
    try {
      // a plain function: the page forbids eval, so nothing is built from a string
      await page.waitForFunction(want, arg, { timeout: WAIT });
    } catch (error) {
      if (error.name !== 'TimeoutError') throw error;
      const s = await state().catch(() => null);
      throw new Fault(what, `screen=${s?.screen} station=${s?.station} step=${s?.step} address=${new URL(page.url()).hash}`);
    }
  }
  // pictures in view have arrived, as a person sees them: leaving earlier cancels the load, which counts as a failed request
  const pictures = () => page.waitForFunction(() => [...document.images].every((img) => {
    const box = img.getBoundingClientRect();
    return img.complete || !box.height || box.bottom < 0 || box.top > innerHeight;
  }), null, { timeout: WAIT });
  // a card is up once its Start is: the state changes before the station's text has been fetched
  const screen = async (name) => { await arrived(name); if (name === 'card') await visible('[data-ga-action="start"]'); await pictures(); };
  const arrived = (name) => until(`the ${name} screen`, (v) => window.__GA__?.state().screen === v, name);
  const visible = async (selector, what) => {
    try {
      await shown(selector).waitFor({ timeout: WAIT });
    } catch (error) {
      if (error.name !== 'TimeoutError') throw error;
      throw new Fault(what ?? selector, 'it is not on screen');
    }
  };

  // The board of this step is up and can be answered.
  async function playing(step) {
    await until(`step ${step + 1} in play`, (v) => { const s = window.__GA__?.state(); return s?.screen === 'play' && s.step === v && Boolean(s.case); }, step);
    await visible('.sm-ui-play [data-ga-action="run"]', 'a board with a Run button');
  }

  // The case on screen and its right answer, worked out by the game's own judge. Reads only.
  const solve = () => page.evaluate(async () => {
    const at = (path) => new URL(path, document.baseURI).href;
    const { loadContent } = await import(at('src/content.js'));
    const { solutionFor } = await import(at('src/ui/play-host.js'));
    const { plain } = await import(at('src/play/answer.js'));
    const s = window.__GA__.state();
    const content = await loadContent(at('content/'));
    const family = await content.family(content.stations[s.station][s.step].family);
    // a family with its own judge() gives no expected answer to an empty one: take one it accepts
    const answer = await solutionFor(family, s.case) ?? family.accepts?.(s.case)?.[0];
    const view = family.meta.view;
    const template = family.meta.template;
    return {
      template,
      case: s.case,
      answer: template === 'build' ? answer : plain(answer),
      nodes: template === 'build'
        ? Object.fromEntries(view.parts.map((p) => [p.id, view.diagram?.nodes?.find((n) => n.part === p.id)?.id ?? `bul-${p.id}`]))
        : null,
    };
  });

  async function setDial(id, want) {
    const box = `.sm-dial-item[data-dial=${q(id)}]`;
    const slider = page.locator(`${box} input[type=range]`);
    if (await slider.count()) {
      const range = await slider.evaluate((el) => ({ min: Number(el.min), max: Number(el.max), step: Number(el.step) || 1 }));
      const track = await (await slider.elementHandle()).boundingBox();
      check(track, `a slider for ${id}`, 'no box');
      // a finger lands near the value, then − and + close the gap
      if (Math.abs(Number(await slider.inputValue()) - want) / range.step > 5) {
        const share = (want - range.min) / (range.max - range.min);
        await tapOn(slider, { timeout: WAIT, position: { x: Math.min(track.width - 1, Math.max(1, share * track.width)), y: track.height / 2 } });
      }
      for (let press = 0; press < 150; press += 1) {
        const now = Number(await slider.inputValue());
        if (now === Number(want)) return;
        await act(`${now < want ? 'plus' : 'minus'}:${id}`);
      }
      throw new Fault(`${id} set to ${want}`, `${await slider.inputValue()} after 150 presses`);
    }
    const wheels = page.locator(`${box} [role=spinbutton]`);
    const read = () => wheels.evaluateAll((all) => Number(all.map((el) => el.getAttribute('aria-valuenow')).join('')));
    const digits = await wheels.count();
    const places = String(want).split('.')[1]?.length ?? 0;
    const target = Math.round(Number(want) * 10 ** places);
    for (let press = 0; press < 80; press += 1) {
      const diff = target - await read();
      if (!diff) return;
      const i = [...Array(digits).keys()].find((n) => Math.abs(diff) >= 10 ** (digits - 1 - n));
      await act(`${diff > 0 ? 'plus' : 'minus'}:${id}:${i}`);
    }
    throw new Fault(`${id} set to ${want}`, `${await read()} (in last places)`);
  }

  async function setBuild(build, nodes) {
    for (const [part, want] of Object.entries(build)) {
      const target = page.locator(node(nodes[part]));
      const read = () => target.evaluate((el) => (el.hasAttribute('aria-pressed')
        ? Number(el.getAttribute('aria-pressed') === 'true') : Number(el.getAttribute('aria-valuenow'))));
      if (await read() === Number(want)) continue;
      await tap(node(nodes[part]));
      for (let press = 0; press < 40 && await read() !== Number(want); press += 1) {
        await tap(`.bul-step[data-ga-action="${await read() < Number(want) ? 'plus' : 'minus'}"]`);
      }
      check(await read() === Number(want), `${part} at ${want}`, String(await read()));
    }
  }

  // Puts `found.answer` on the board by taps. Run is not pressed.
  async function enter(found) {
    const { template, answer } = found;
    if (template === 'build') {
      check(answer, 'a build the game accepts', 'none for this case');
      return setBuild(answer, found.nodes);
    }
    check(answer !== undefined && answer !== null, 'a right answer for this case', 'none');
    const wrapped = Array.isArray(answer.parts);
    const parts = wrapped ? answer.parts : [answer];
    for (const [i, part] of parts.entries()) {
      if (parts.length > 1) {
        const tray = page.locator(`.sm-mark-head[data-ga-action="place:${i}"] >> visible=true`);
        if (await tray.count()) await tapOn(tray.first(), { timeout: WAIT });
        else await act(`part:${i}`);
      }
      if (template === 'mark') {
        const cards = await page.locator('.sm-mark-sources').count();
        for (const id of part) await (cards ? act(`item:${id}`, '.sm-mark-sources') : tap(node(id)));
      } else if (template === 'order') {
        for (const id of part) await act(`item:${id}`, '.sm-order-tray');
      } else if (template === 'sort') {
        for (const [id, bin] of Object.entries(part)) {
          await act(`item:${id}`, '.sm-sort-tray');
          await act(`place:${bin}`);
        }
      } else if (template === 'trace') {
        for (const id of part.slice(1)) await tap(node(id));
      } else if (template === 'place') {
        for (const [slot, tile] of Object.entries(part)) {
          await tap(node(slot));
          await act(`item:${tile}`, '.sm-place-tiles');
        }
      } else if (template === 'connect') {
        for (const [a, b] of part) {
          await tap(node(a));
          await tap(node(b));
        }
      } else if (template === 'dial') {
        for (const [id, value] of Object.entries(part)) await setDial(id, value);
      } else check(false, 'a template this player knows', template);
    }
    for (const [id, want] of Object.entries(wrapped ? answer.flags ?? {} : {})) {
      const flag = page.locator(`[data-ga-action=${q(`flag:${id}`)}]`);
      if (await flag.getAttribute('aria-checked') !== String(want)) await act(`flag:${id}`);
    }
  }

  // Goes through the replay until it closes. `watch` steps picture by picture, else it is skipped.
  async function replay({ watch }) {
    const box = page.locator('.sm-replay');
    for (let press = 0; press < 80; press += 1) {
      if (!await box.count()) return;
      const has = async (name) => await page.locator(`.sm-replay [data-ga-action="${name}"] >> visible=true`).count() > 0;
      const name = await has('next') ? 'next' : await has('back') ? 'back' : watch && await has('step') ? 'step' : 'skip';
      // a press this soon after a picture came up counts as a double press (replay.js)
      if (name === 'step') await page.waitForTimeout(400);
      try {
        await tap(`.sm-replay [data-ga-action="${name}"]`, { timeout: 3000 });
      } catch (error) {
        if (await box.count()) throw error;
      }
    }
    throw new Fault('the replay to end', 'still running after 80 presses');
  }

  // Run, the replay, then the ruling. Returns the ruling's verdict.
  async function run({ watch = false } = {}) {
    await act('run', '.sm-ui-play');
    await visible('.sm-replay, .sm-ruling', 'a replay or a ruling after Run');
    await replay({ watch });
    await visible('.sm-ruling-verdict', 'the ruling');
    await screen('ruling');
    return (await page.locator('.sm-ruling-verdict').innerText()).trim();
  }

  async function answerRight(options) {
    const found = await solve();
    await enter(found);
    const verdict = await run(options);
    check(verdict.includes('That holds.'), `"That holds." for ${found.case.id}`, verdict);
    return found;
  }

  return { page, shown, tap, tapOn, act, line, state, save, until, screen, visible, playing, solve, enter, replay, run, answerRight };
}
