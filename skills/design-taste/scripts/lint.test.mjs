import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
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

const has = (rule, file, text) => rulesOf(file, text).includes(rule);

test('focus: a :focus-visible replacement passes; a removal with none fails', () => {
  const gone = (css) => has('focus-outline-removed', 'a.css', css);
  assert.ok(!gone('button:focus{outline:none}button:focus-visible{outline:2px solid #0a5}'));
  assert.ok(!gone('button:focus:not(:focus-visible){outline:none}'));
  assert.ok(!gone('button{outline:none}:focus-visible{outline:2px solid #0a5}'));
  assert.ok(!gone('*{outline:none}a:focus-visible{outline:2px solid #0a5}'));
  assert.ok(!gone('.field:focus-within{border-color:#0a5}.field input{outline:0}'));
  assert.ok(!gone('.a:focus{outline:0;box-shadow:0 0 0 .25rem #06c}'));
  assert.ok(!gone('.r:focus{outline:0}.r:focus::-webkit-slider-thumb{box-shadow:0 0 0 .25rem #06c}'));
  assert.ok(!gone('.card{outline:none}'), 'not a focusable element');
  assert.ok(gone('button{outline:none}'));
  assert.ok(gone('button:focus-visible{outline:none}'));
  assert.ok(gone('button:focus{outline:none !important}'));
  assert.ok(gone('button:focus{outline:none}a:focus-visible{outline:2px solid #0a5}'), 'another element’s ring does not count');
});

test('black on white is caught through rgb(), !important and variables', () => {
  for (const css of ['p{color:rgb(0, 0, 0);background:#fff}', 'p{color:#000 !important;background:white}', ':root{--i:#000;--b:#fff}p{color:var(--i);background:var(--b)}',
    ':root{--i:#000;--b:#fff}@media (prefers-color-scheme:dark){:root{--i:#eee;--b:#123}}p{color:var(--i);background:var(--b)}']) assert.ok(has('pure-black-on-white', 'a.css', css), css);
  assert.ok(!has('pure-black-on-white', 'a.css', 'p{color:rgba(0,0,0,.7);background:#fff}'));
});

test('absolute line-heights are compared with the font size', () => {
  assert.ok(!has('cramped-leading', 'a.css', 'p{font-size:.75rem;line-height:1.125rem}'));
  assert.ok(has('cramped-leading', 'a.css', 'p{font-size:2rem;line-height:2rem}'));
  assert.ok(has('cramped-leading', 'a.css', 'p{font:400 1rem/1.1 Georgia}'));
});

test('a spread-only ring or hairline is not a glow', () => {
  assert.ok(!has('glow-shadow', 'a.css', '.a{box-shadow:0 0 0 3px #06c}'));
  assert.ok(has('glow-shadow', 'a.css', '.a{box-shadow:0 0 24px #06c}'));
});

test('nested CSS keeps the parent declarations and resolves &', () => {
  assert.ok(!has('instant-hover', 'a.css', '.b{color:#123;&:hover{color:#456}transition:color .2s}'));
  assert.ok(has('instant-hover', 'a.css', '.b{color:#123;&:hover{color:#456}}'));
  assert.ok(has('justified-text', 'a.css', '.b{text-align:justify;& p{color:#123}}'));
});

test('semicolons in url() and @import do not break the rule after them', () => {
  assert.ok(has('justified-text', 'a.css', '@import url("https://x.test/a;b");p{background:url(data:image/png;base64,AA==);text-align:justify}'));
});

test('img alt: arrow functions and spreads in JSX, commented and scripted markup', () => {
  assert.ok(!has('img-missing-alt', 'a.jsx', '<img onClick={() => go()} src="a.png" alt="A cup" />'));
  assert.ok(!has('img-missing-alt', 'a.jsx', '<img {...props} />'));
  assert.ok(has('img-missing-alt', 'a.jsx', '<img onClick={() => go()} src="a.png" />'));
  assert.ok(!has('img-missing-alt', 'a.html', '<html lang="en"><!-- <img src=x> --><script>const a = "<img src=x>"</script></html>'));
});

test('each placeholder input needs its own label', () => {
  const n = (h) => rulesOf('a.html', `<html lang="en">${h}</html>`).filter((r) => r === 'placeholder-as-label').length;
  assert.equal(n('<label for="a">A</label><input id="a" placeholder="x"><input id="b" placeholder="y">'), 1);
  assert.equal(n('<label>A <input placeholder="x"></label><input aria-label="B" placeholder="y">'), 0);
});

test('findings report the line the rule starts on', () => {
  assert.equal(lintText('a.css', 'a{color:#123}\n\n.x{\n  text-align:justify\n}').find((f) => f.rule === 'justified-text').line, 3);
});

test('a missing path or a folder with nothing to scan exits 2 instead of reading as a pass', () => {
  const cli = (p) => spawnSync(process.execPath, [fileURLToPath(new URL('./lint.mjs', import.meta.url)), p], { encoding: 'utf8' });
  assert.equal(cli('no-such-file.html').status, 2);
  assert.match(cli(fileURLToPath(new URL('./lint.mjs', import.meta.url))).stderr, /Nothing to scan/);
});
