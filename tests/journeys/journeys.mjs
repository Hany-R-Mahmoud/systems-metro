// The six journeys. Each gets `open(address)`, which gives a player on a fresh page, and `step(name)`.
import { check } from './player.mjs';

export const PHONE = { width: 390, height: 844, touch: true };
export const DESKTOP = { width: 1280, height: 800, touch: false };
export const SIDEWAYS = { width: 844, height: 390, touch: true };

// One station of each template. `step` is the one that uses it; earlier steps are answered on the way.
const TYPES = [
  ['mark', 'L01-S06', 0], ['order', 'L01-S02', 0], ['sort', 'L01-S04', 0], ['trace', 'L01-S01', 0],
  ['place', 'L04-S01', 0], ['connect', 'L03-S04', 1], ['dial', 'L02-S03', 0], ['build', 'L03-S09', 0],
];

const doneLabel = async (p, id) => {
  await p.visible(`[data-ga-action="station:${id}"]`);
  return p.shown(`[data-ga-action="station:${id}"]`).getAttribute('aria-label');
};
const isDone = (label) => /,\s*done$/i.test(label ?? '');

async function toStation(p, step, line, station) {
  step(`line ${line}`);
  await p.line(line);
  await p.screen('line');
  step(`station ${station}`);
  await p.act(`station:${station}`);
  await p.screen('card');
  step('Start on the card');
  await p.act('start');
  await p.playing(0);
}

async function fromTitle(p, step) {
  step('title, Start');
  await p.screen('title');
  await p.act('open:map');
  step('How to play, Got it');
  await p.screen('howto');
  await p.act('next');
  await p.screen('map');
}

async function newcomer({ open, step }) {
  const p = await open('');
  await fromTitle(p, step);
  await toStation(p, step, 'L04', 'L04-S05');
  step('first step right');
  await p.answerRight({ watch: true });
  step('See it again');
  await p.act('replay', '.sm-ui-play');
  await p.visible('.sm-replay', 'the replay again');
  await p.replay({ watch: true });
  await p.visible('.sm-ruling [data-ga-action="next"]', 'the ruling still there after the replay');
  step('Next');
  await p.act('next', '.sm-ruling');
  await p.playing(1);
  step('second step right');
  await p.answerRight();
  step('back on the line, station 5 done');
  await p.act('next', '.sm-ruling');
  await p.screen('line');
  const label = await doneLabel(p, 'L04-S05');
  check(isDone(label), 'station 5 marked done', label);
}

// Entries in every list of a case, to compare sizes.
const size = (x) => (x && typeof x === 'object'
  ? Object.values(x).reduce((n, v) => n + size(v), Array.isArray(x) ? x.length : 0) : 0);

async function retry({ open, step }) {
  const p = await open('#/L04-S05');
  step('Start on the card');
  await p.screen('card');
  await p.act('start');
  await p.playing(0);
  step('answer wrong');
  const first = await p.solve();
  const right = first.answer.parts[0];
  const cards = await p.page.locator('.sm-mark-sources [data-ga-action^="item:"]')
    .evaluateAll((all) => all.map((el) => el.dataset.gaAction.slice(5)));
  const wrong = cards.find((id) => right.length !== 1 || right[0] !== id);
  check(wrong !== undefined, 'a card that makes a wrong answer', cards);
  await p.act(`item:${wrong}`, '.sm-mark-sources');
  step('the ruling says it is wrong');
  const verdict = await p.run();
  check(verdict.includes('Not this time.'), '"Not this time."', verdict);
  step('the right answer shows');
  await p.visible('.sm-mark-answer-row', 'the right answer under the tray');
  const seen = await p.page.locator('.sm-mark-answer-row .sm-mark-name').allInnerTexts();
  check(seen.join() === right.join(), `the right answer ${right.join()}`, seen.join());
  step('Retry gives a new case of about the same size');
  await p.act('retry', '.sm-ruling');
  await p.playing(0);
  const next = await p.solve();
  check(JSON.stringify(next.case) !== JSON.stringify(first.case), 'a different case', next.case.id);
  const [was, now] = [size(first.case), size(next.case)];
  check(Math.abs(was - now) <= Math.max(2, was / 4), `about ${was} list entries`, `${now} (${first.case.id} then ${next.case.id})`);
  step('then right');
  await p.answerRight();
}

async function lineEnd({ open, step, index }) {
  const p = await open('');
  step('a save with line 4 done but its last step');
  await p.visible('[data-ga-action="open:map"]', 'the title');
  const stations = index.curriculum.lines.find((line) => line.id === 'L04').stations.map((s) => s.id);
  const steps = stations.flatMap((id) => index.stations[id].map((_, i) => `${id}#${i}`));
  const last = steps.pop();
  const [station, at] = [last.split('#')[0], Number(last.split('#')[1])];
  await p.page.evaluate(([done, seen]) => localStorage.setItem('systems-metro:v1', JSON.stringify({ v: 1, done, best: {}, seen })), [steps, stations]);
  await p.page.reload();
  step('title to the last station');
  await p.screen('title');
  await p.act('open:map');
  await p.screen('map');
  await p.line('L04');
  await p.screen('line');
  await p.act(`station:${station}`);
  await p.screen('card');
  await p.act('start');
  await p.playing(at);
  step('play the last step by hand');
  await p.answerRight();
  step('the line-complete card');
  await p.act('next', '.sm-ruling');
  await p.screen('lineEnd');
  await p.visible('[data-ga-action="open:map"]', 'the way back to the map');
  step('the map shows the line as done');
  await p.act('open:map', '.sm-ui-view');
  await p.screen('map');
  await p.visible('[data-ga-action="line:L04"]');
  const label = await p.page.locator('button[data-ga-action="line:L04"], [data-ga-action="line:L04"][aria-label]').first().getAttribute('aria-label');
  const counted = /(\d+) of (\d+) stations done/.exec(label ?? '');
  check(Boolean(counted) && counted[1] === counted[2], 'line 4 with all its stations done on the map', label);
}

async function saved({ open, step }) {
  const p = await open('');
  await fromTitle(p, step);
  await toStation(p, step, 'L01', 'L01-S01');
  step('finish the station');
  await p.answerRight();
  await p.act('next', '.sm-ruling');
  await p.screen('line');
  step('reload, the progress is there');
  await p.page.reload();
  await p.screen('line');
  const { done } = await p.save();
  check(done.includes('L01-S01#0'), 'L01-S01#0 in the save', done);
  const label = await doneLabel(p, 'L01-S01');
  check(isDone(label), 'station 1 marked done', label);
  const place = async (what, screen, hash) => {
    await p.screen(screen);
    const seen = new URL(p.page.url()).hash;
    check(seen === hash, `${what}: address ${hash}`, seen);
  };
  await place('after reload', 'line', '#/L01');
  step('the address opens the same place');
  await p.act('station:L01-S02');
  await place('the card', 'card', '#/L01-S02');
  await p.page.reload();
  await place('the card after reload', 'card', '#/L01-S02');
  const q = await open('#/L01-S02', { samePage: true });
  await q.screen('card');
  const at = await q.state();
  check(at.station === 'L01-S02', 'station L01-S02 from the address', at.station);
  step('Back and Forward');
  await p.page.goBack();
  await place('Back', 'line', '#/L01');
  await p.page.goForward();
  await place('Forward', 'card', '#/L01-S02');
  await p.page.goBack();
  await place('Back again', 'line', '#/L01');
  await p.page.goBack();
  await place('Back to the map', 'map', '#/map');
  await p.page.goForward();
  await place('Forward to the line', 'line', '#/L01');
}

// Every control of the board can be scrolled to and pressed, without scrolling what a finger can't scroll.
async function reachAll(p) {
  const controls = p.page.locator('.sm-ui-play [data-ga-action]:not([data-ga-action="source"], [aria-disabled="true"], :disabled) >> visible=true');
  const count = await controls.count();
  check(count > 0, 'controls on the board', 'none');
  for (let i = 0; i < count; i += 1) {
    const control = controls.nth(i);
    const name = await control.getAttribute('data-ga-action');
    try {
      await p.tapOn(control, { trial: true, timeout: 4000 });
    } catch (error) {
      const why = error.message.split('\n').findLast((line) => /intercepts|outside|not stable|not enabled|not visible/.test(line));
      check(false, `${name} can be reached and pressed`, why?.trim() ?? error.message.split('\n')[0]);
    }
    await noHiddenScroll(p, name);
  }
}

async function noHiddenScroll(p, name) {
  const moved = await p.page.evaluate(() => [...document.querySelectorAll('html, body, #app, #app *')]
    .filter((el) => el.scrollTop > 1 && /hidden|clip/.test(getComputedStyle(el).overflowY))
    .map((el) => el.className || el.tagName));
  check(!moved.length, `${name} reachable by a finger`, `only by scrolling a fixed box: ${moved.join(', ')}`);
}

async function eight({ open, step, soft }, { reach = false } = {}) {
  for (const [template, station, at] of TYPES) {
    await soft(`${template} ${station}`, async () => {
      const p = await open(`#/${station}`);
      step(`${template} ${station}: Start on the card`);
      await p.screen('card');
      await p.act('start');
      await p.playing(0);
      for (let i = 0; i < at; i += 1) {
        step(`${template} ${station}: step ${i + 1} on the way`);
        await p.answerRight();
        await p.act('next', '.sm-ruling');
        await p.playing(i + 1);
      }
      step(`${template} ${station}: answer by taps`);
      const found = await p.solve();
      check(found.template === template, `a ${template} board`, found.template);
      if (reach) await reachAll(p);
      await p.enter(found);
      if (reach) {
        await p.tapOn(p.shown('.sm-ui-play [data-ga-action="run"]'), { trial: true, timeout: 4000 });
        await noHiddenScroll(p, 'run');
      }
      step(`${template} ${station}: the ruling says it holds`);
      const verdict = await p.run();
      check(verdict.includes('That holds.'), '"That holds."', verdict);
    });
  }
}

export const JOURNEYS = [
  { name: 'newcomer', sizes: [PHONE, DESKTOP], play: newcomer, limit: 120_000 },
  { name: 'retry', sizes: [PHONE, DESKTOP], play: retry, limit: 90_000 },
  { name: 'line-end', sizes: [PHONE, DESKTOP], play: lineEnd, limit: 90_000 },
  { name: 'saved', sizes: [PHONE, DESKTOP], play: saved, limit: 120_000 },
  { name: 'types', sizes: [PHONE, DESKTOP], play: (t) => eight(t), limit: 240_000 },
  { name: 'sideways', sizes: [SIDEWAYS], play: (t) => eight(t, { reach: true }), limit: 240_000 },
];
