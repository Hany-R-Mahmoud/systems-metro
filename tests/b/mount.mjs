// Helpers for the mount check of plan section 8. Drives tests/b/page.html in Playwright Chromium.
//
//   const dev = await openDev({ t: 'order', f: 'cache-aside', c: 'aside-read-hit', size: 'phone' });
//   const key = await expectedAnswer(dev.page);
//   await setAnswer(dev.page, key); await submit(dev.page);
//   const { submits, correct } = await readResult(dev.page);
//   await smallTargets(dev.page); await pageScroll(dev.page); await leftovers(dev.page);
//   await dev.close();
import { chromium } from 'playwright';
import { startServer } from './server.mjs';

export const SIZES = { phone: { width: 390, height: 844 }, desktop: { width: 1280, height: 800 } };

export async function openDev({ t, f, c, size = 'phone', replay = false }) {
  const server = await startServer();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: SIZES[size], reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // the page asks which CSS files exist (board.css and <template>.css may not yet); those 404s are expected
  page.on('console', (m) => { if (m.type() === 'error' && !m.location().url.endsWith('.css')) errors.push(m.text()); });
  const close = async () => { await browser.close(); await server.close(); };
  try {
    const query = new URLSearchParams({ t, f, ...(c ? { c } : {}), ...(replay ? { replay: '1' } : {}) });
    await page.goto(`${server.url}/tests/b/page.html?${query}`);
    await page.waitForFunction(() => window.__dev?.handle, null, { timeout: 5000 });
  } catch (err) {
    await close();
    throw new Error(`dev page did not mount: ${errors.join('; ') || err.message}`);
  }
  return { page, errors, close };
}

/** The key of the open case in the template's answer shape. */
export const expectedAnswer = (page) => page.evaluate(() => window.__dev.expected);
export const setAnswer = (page, answer) => page.evaluate((a) => window.__dev.handle.setAnswer(a), answer);
export const getAnswer = (page) => page.evaluate(() => window.__dev.handle.getAnswer());
export const submit = (page) => page.evaluate(() => window.__dev.handle.submit());

/** Every answer onSubmit received, and the verdict on the last one. */
export const readResult = (page) => page.evaluate(() => ({ submits: window.__dev.submits, correct: window.__dev.verdict?.correct ?? null }));

/** Interactive elements under 44 by 44 px. */
export const smallTargets = (page) => page.evaluate(() => [...document.querySelectorAll('#host :is(button, input, select, a[href], [role="button"], [role="slider"], [tabindex])')]
  .map((el) => ({ el, box: el.getBoundingClientRect() }))
  .filter(({ box }) => box.width && box.height && (box.width < 43.5 || box.height < 43.5))
  .map(({ el, box }) => `${el.tagName.toLowerCase()}.${el.getAttribute('class')} ${Math.round(box.width)}x${Math.round(box.height)}`));

/** Page scroll, what sticks out of the host, and what the frame clips. Empty means clean. */
export const pageScroll = (page) => page.evaluate(() => {
  const out = [];
  const doc = document.documentElement;
  if (doc.scrollWidth > innerWidth || doc.scrollHeight > innerHeight) out.push(`page ${doc.scrollWidth}x${doc.scrollHeight}`);
  const host = document.getElementById('host');
  const frame = host.getBoundingClientRect();
  for (const el of host.querySelectorAll('button, p, li, dd, input')) {
    const box = el.getBoundingClientRect();
    if (box.width > 1 && (box.right > frame.right + 1 || box.bottom > frame.bottom + 1 || box.left < frame.left - 1)) {
      out.push(`clipped ${el.tagName.toLowerCase()}.${el.getAttribute('class')} ${el.textContent.trim().slice(0, 20)}`);
    }
  }
  return out;
});

/** Destroys the mount and lists what stayed behind. Empty means clean. */
export const leftovers = (page) => page.evaluate(() => {
  window.__dev.handle.destroy();
  const host = document.getElementById('host');
  const out = [...host.childNodes].map((n) => `host ${n.nodeName}`);
  for (const n of document.body.children) if (!window.__dev.shell.includes(n)) out.push(`body ${n.nodeName}`);
  return out;
});
