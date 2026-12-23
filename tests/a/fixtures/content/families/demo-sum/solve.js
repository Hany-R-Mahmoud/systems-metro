import { add } from '../_shared/add.js';

export function solve(c) {
  return { total: add(c.numbers) };
}

export function generate(seed, tag) {
  return { id: `gen-${seed}`, tag, rules: ['K499'], numbers: [seed % 9, 1] };
}
