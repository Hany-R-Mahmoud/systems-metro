// Test data only, never shipped. Reading and setting can repeat; creating and adding can't.
export const solve = () => ({ bins: { get: 'safe', post: 'unsafe', put: 'safe', add: 'unsafe' } });
