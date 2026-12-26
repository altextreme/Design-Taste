// The browser half of evals/habits.mjs needs Playwright; these cover how it names and counts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { family, field, habits } from '../evals/habits.mjs';

test('colors are named by family, and pale tints and near-blacks are neutral', () => {
  const cases = { yellow: [254, 200, 30], red: [130, 36, 28], blue: [29, 58, 143], green: [18, 90, 47], purple: [70, 16, 86], pink: [233, 30, 120], orange: [232, 119, 34], teal: [20, 140, 140] };
  for (const [name, rgb] of Object.entries(cases)) assert.equal(family(...rgb), name);
  for (const rgb of [[252, 252, 250], [245, 241, 244], [20, 18, 18], [0, 0, 0]]) assert.equal(family(...rgb), 'neutral');
});

test('the field is the largest color covering a quarter of the first screen', () => {
  assert.equal(field({ neutral: 0.6, yellow: 0.3, blue: 0.1 }), 'yellow');
  assert.equal(field({ neutral: 0.8, yellow: 0.12, blue: 0.08 }), 'neutral');
});

test('a habit needs three different briefs, not three pieces for one brief', () => {
  const piece = (brief, field, face = brief) => ({ id: brief, brief, field, face, opening: 'no picture' });
  assert.deepEqual(habits([piece('a', 'yellow'), piece('a', 'yellow'), piece('a', 'yellow'), piece('b', 'blue'), piece('c', 'red')]), []);
  const [h, ...rest] = habits([piece('a', 'yellow'), piece('a', 'yellow'), piece('b', 'yellow'), piece('c', 'yellow'), piece('d', 'neutral')]);
  assert.deepEqual([h.trait, h.value, h.briefs, h.of, h.pieces, rest.length], ['field', 'yellow', ['a', 'b', 'c'], 4, 4, 0]);
});

test('no color and no picture are not habits', () => {
  assert.deepEqual(habits(['a', 'b', 'c'].map((b) => ({ brief: b, field: 'neutral', face: b, opening: 'no picture' }))), []);
});
