import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lintText } from './lint.mjs';

const read = (f) => readFileSync(new URL(`./fixtures/${f}`, import.meta.url), 'utf8');

test('bad fixture trips every rule', () => {
  const rules = new Set(lintText('bad.html', read('bad.html')).map((f) => f.rule));
  for (const r of ['pure-black-on-white', 'justified-text', 'italic-heading', 'tracked-lowercase', 'focus-outline-removed', 'img-missing-alt', 'positive-tabindex', 'placeholder-content', 'transition-all', 'no-reduced-motion', 'glass-blur', 'gradient-text', 'glow-shadow', 'pills-everywhere', 'emoji-as-icon', 'placeholder-as-label', 'missing-lang']) {
    assert.ok(rules.has(r), `expected ${r}`);
  }
});

test('good fixture is clean', () => {
  assert.deepEqual(lintText('good.html', read('good.html')), []);
});

test('tracked caps are allowed, tracked lowercase is not', () => {
  assert.equal(lintText('a.css', '.a{letter-spacing:.15em;text-transform:uppercase}').length, 0);
  assert.equal(lintText('a.css', '.a{letter-spacing:.15em}').length, 1);
});

const NEW_RULES = ['straight-quotes', 'hyphen-as-dash', 'faux-bold', 'faux-italic', 'faked-outline', 'stretched-type', 'all-caps-body', 'cramped-leading', 'full-grid-table', 'too-many-typefaces', 'centered-paragraph', 'instant-hover', 'near-duplicate-colors', 'overshoot-easing'];

test('bad2 fixture trips every v2.16 rule', () => {
  const rules = new Set(lintText('bad2.html', read('bad2.html')).map((f) => f.rule));
  for (const r of NEW_RULES) assert.ok(rules.has(r), `expected ${r}`);
});

test('good2 fixture is clean (real weights and italics loaded, curly quotes, eased hover, row hairlines)', () => {
  assert.deepEqual(lintText('good2.html', read('good2.html')), []);
});

const rulesOf = (file, text) => lintText(file, text).map((f) => f.rule);

test('faux bold needs a known web font: system fonts and font-synthesis: none are left alone', () => {
  assert.deepEqual(rulesOf('a.css', 'body{font-family:system-ui}.b{font-weight:700}'), []);
  const page = (extra) => `<html lang="en"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400"><style>body{font-family:Inter}.b{font-weight:700}${extra}</style></html>`;
  assert.ok(rulesOf('a.html', page('')).includes('faux-bold'));
  assert.ok(!rulesOf('a.html', page('body{font-synthesis:none}')).includes('faux-bold'));
});

test('faux bold reads @font-face ranges, including variable fonts', () => {
  const css = (w) => `@font-face{font-family:"Grot";src:url(g.woff2);font-weight:${w}}body{font-family:Grot}h2{font-weight:700}`;
  assert.ok(rulesOf('a.css', css('400')).includes('faux-bold'));
  assert.ok(!rulesOf('a.css', css('100 900')).includes('faux-bold'));
});

test('small tracked caps and headings are not body text', () => {
  assert.deepEqual(rulesOf('a.css', 'p.kicker{text-transform:uppercase;letter-spacing:.1em;font-size:12px}'), []);
  assert.deepEqual(rulesOf('a.css', 'h1{text-align:center;line-height:1}'), []);
  assert.deepEqual(rulesOf('a.css', '.bar{transform:scaleX(.5)}'), []);
});

test('hover color is fine when the base rule transitions it, or transitions all', () => {
  const hover = (css) => rulesOf('a.css', css).filter((r) => r === 'instant-hover');
  assert.deepEqual(hover('.a{transition:color .2s}.a:hover{color:#123}'), []);
  assert.deepEqual(hover('.a{transition:.2s ease}.a:hover{color:#123}'), []);
  assert.deepEqual(hover('.a{transition:transform .2s}.a:hover{color:#123}'), ['instant-hover']);
});

test('quotes inside tags, code and attributes with ">" are not visible text', () => {
  const html = '<html lang="en"><title>Shop - Home</title><body><input data-action="keydown->x#y" aria-label="Search"><pre>"x" - y</pre><p>It’s open 10–4.</p></body></html>';
  assert.deepEqual(rulesOf('a.html', html), []);
});

test('a text symbol such as © is not an emoji icon', () => {
  assert.deepEqual(rulesOf('a.html', '<html lang="en"><li>© 2026</li></html>'), []);
});
