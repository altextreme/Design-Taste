// Consistency checks across the package: versions, round citations, reference paths and eval briefs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const SKILL = 'skills/design-taste';
const mdUnder = (dir) => readdirSync(join(ROOT, dir), { recursive: true }).filter((f) => f.endsWith('.md')).map((f) => `${dir}/${f.replaceAll('\\', '/')}`);
const skillFiles = mdUnder(SKILL);
const names = new Set(skillFiles.map((f) => basename(f)));

const rounds = [...read(`${SKILL}/references/evidence.md`).matchAll(/^\|\s*(R\d{3})\b/gm)].map((m) => m[1]);

test('the version is the same everywhere and has release notes', () => {
  const v = read(`${SKILL}/SKILL.md`).match(/version: "([\d.]+)"/)[1];
  for (const f of ['.claude-plugin/plugin.json', 'gemini-extension.json']) assert.equal(JSON.parse(read(f)).version, v, f);
  assert.ok(existsSync(join(ROOT, `.github/release-notes/v${v}.md`)), `release notes for v${v}`);
});

test('every round is logged once and the published count matches the log', () => {
  assert.equal(new Set(rounds).size, rounds.length, 'duplicate round');
  for (const f of ['README.md', `${SKILL}/SKILL.md`, `${SKILL}/references/index.md`]) {
    for (const m of read(f).matchAll(/\b(\d{3})(?: side-by-side)? rounds\b/g)) assert.equal(+m[1], rounds.length, `${f}: "${m[0]}"`);
  }
});

test('every cited round exists in the evidence log', () => {
  const known = new Set(rounds);
  for (const f of [...skillFiles, ...mdUnder('evals'), 'README.md']) {
    for (const m of read(f).matchAll(/\bR\d{3}\b/g)) assert.ok(known.has(m[0]), `${f} cites ${m[0]}`);
  }
});

test('every reference path in the skill resolves, and the index lists every reference', () => {
  for (const f of skillFiles) {
    for (const m of read(f).matchAll(/`((?:references|principles|scripts)\/[\w./-]+\.(?:md|mjs))`/g)) {
      assert.ok(['', '/references'].some((d) => existsSync(join(ROOT, SKILL + d, m[1]))), `${f} points to ${m[1]}`);
    }
  }
  const index = read(`${SKILL}/references/index.md`);
  for (const n of names) if (!['SKILL.md', 'index.md'].includes(n)) assert.ok(index.includes(n), `index.md does not list ${n}`);
});

test('eval briefs name real reference files, and none is both expected and poison', () => {
  for (const b of JSON.parse(read('evals/briefs.json')).briefs) {
    for (const f of [...(b.expect ?? []), ...(b.poison ?? [])]) assert.ok(names.has(f), `${b.id}: ${f}`);
    assert.deepEqual((b.expect ?? []).filter((f) => (b.poison ?? []).includes(f)), [], b.id);
  }
});

test('each row of the reading table in SKILL.md resolves and stays within 6 files and 110 KB', () => {
  const skill = read(`${SKILL}/SKILL.md`);
  const table = skill.slice(skill.indexOf('## What to read')).split('\n').filter((l) => /^\| .*\.md`/.test(l));
  assert.ok(table.length >= 10, 'reading table not found');
  const size = (f) => Buffer.byteLength(read(`${SKILL}/references/${f}`));
  const paths = (cell) => [...cell.matchAll(/`([\w/-]+\.md)`/g)].map((m) => m[1]);
  for (const row of table) {
    const [, name, required, optional] = row.split('|');
    const sizes = [Buffer.byteLength(skill), ...paths(required).map(size)];
    const extra = Math.max(0, ...paths(optional).map(size)); // at most one optional file is opened
    assert.ok(sizes.length + (extra ? 1 : 0) <= 6, `${name}: more than 6 files`);
    const total = sizes.reduce((a, b) => a + b, extra);
    assert.ok(total < 110 * 1024, `${name}: ${total} bytes`);
  }
});
