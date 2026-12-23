// Test data only, never shipped. A resolver that asked a moment ago answers without asking again.
const up = (server) => [server, 'resolver'];
export const solve = () => ({
  paths: [
    ['browser', 'resolver', ...['root', 'tld', 'auth'].flatMap(up), 'browser', 'site'],
    ['browser', 'resolver', 'browser', 'site'],
  ],
});
