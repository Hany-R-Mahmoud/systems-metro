// Preload for `ga verify` only. The game's page forbids inline scripts (Content-Security-Policy in
// game/index.html), and the Game-Anything harness injects its player as an inline script
// (harness/cli/lib/runtime.mjs, page.addScriptTag). This makes the TEST browser ignore the page's
// policy, so the suites can run. The game and its policy are not changed.
//
// Use: node --import ./tests/verify/csp-preload.mjs node_modules/.bin/ga verify systems-metro --only <suite>
import * as playwright from 'playwright';

for (const engine of ['chromium', 'firefox', 'webkit']) {
  const type = playwright[engine];
  const launch = type.launch.bind(type);
  type.launch = async (...args) => {
    const browser = await launch(...args);
    const newContext = browser.newContext.bind(browser);
    browser.newContext = (options = {}) => newContext({ ...options, bypassCSP: true });
    const newPage = browser.newPage.bind(browser);
    browser.newPage = (options = {}) => newPage({ ...options, bypassCSP: true });
    return browser;
  };
}
