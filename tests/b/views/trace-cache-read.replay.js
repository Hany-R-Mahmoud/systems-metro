// Test data for replay.check.mjs: board frames only.
export const replay = () => [
  { board: { token: 'app', path: ['app'], off: ['cache'] }, note: 'The cache is down' },
  { board: { token: 'cache', path: ['app', 'cache'] }, note: 'The app asks the cache' },
  { board: { token: 'app', path: ['app', 'cache', 'app'] }, note: 'No answer comes back' },
  { board: { token: 'store', path: ['app', 'cache', 'app', 'store'], badges: { store: '40 ms' }, off: [] }, note: 'The store answers' },
];
