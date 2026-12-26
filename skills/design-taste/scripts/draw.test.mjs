import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { draw, HUES, FACES, OPENINGS } from './draw.mjs';

const many = Array.from({ length: 4000 }, (_, i) => draw(`s${i}`));
const count = (values) => values.reduce((m, v) => m.set(v, (m.get(v) ?? 0) + 1), new Map());

test('the same seed gives the same draw', () => {
  assert.deepEqual(draw('abc'), draw('abc'));
  assert.notDeepEqual(draw('abc'), draw('abd'));
});

test('no hue, face or opening is favored', () => {
  for (const [all, values, each] of [[HUES, many.flatMap((d) => d.colors.map((c) => c.hue)), 800], [FACES, many.flatMap((d) => d.faces.map((f) => f.kind)), 800], [OPENINGS, many.map((d) => d.opening), 800]]) {
    const n = count(values);
    for (const v of all) assert.ok(Math.abs((n.get(v) ?? 0) - each) < each * 0.2, `${v}: ${n.get(v)}`);
  }
});

test('the two hues are different ideas, and each candidate has its own plan', () => {
  for (const d of many) {
    const [a, b] = d.colors.map((c) => HUES.indexOf(c.hue)), gap = Math.abs(a - b);
    assert.ok(Math.min(gap, 10 - gap) >= 3);
    assert.equal(new Set([...d.colors.map((c) => c.plan), d.ownPlan]).size, 3);
    assert.equal(new Set(d.faces.flatMap((f) => f.letters)).size, 6);
  }
});

test('--avoid keeps named values out and passes font names through', () => {
  for (let i = 0; i < 300; i++) {
    const d = draw(`a${i}`, ['yellow', 'Slab', 'full-bleed', 'Gabarito']);
    assert.ok(!d.colors.some((c) => c.hue === 'yellow') && !d.faces.some((f) => f.kind === 'slab serif') && !d.opening.startsWith('full-bleed'));
  }
  const out = execFileSync(process.execPath, [fileURLToPath(new URL('./draw.mjs', import.meta.url)), '--seed', 'x', '--avoid', 'yellow,Gabarito'], { encoding: 'utf8' });
  assert.match(out, /^DRAW x\n/);
  assert.match(out, /Skip {5}yellow, gabarito/);
});

test('avoiding almost everything still returns a draw', () => {
  const d = draw('z', HUES.slice(0, 9));
  assert.deepEqual(d.colors.map((c) => c.hue), ['pink']);
  const all = draw('z', [...HUES, ...FACES, ...OPENINGS]);
  assert.ok(all.colors.length === 2 && all.faces.length === 2 && all.opening);
});
