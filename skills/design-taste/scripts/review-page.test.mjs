import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLOSING, NoBrowser, colorOf, contrast, group, judgeText, parseSizes, print, reviewPage } from './review-page.mjs';

// ---- pure functions (no browser needed) ----

test('sizes: a width is a page, WxH is a canvas', () => {
  assert.deepEqual(parseSizes(['1440,390', '1080x1350']), [{ w: 1440 }, { w: 390 }, { w: 1080, h: 1350 }]);
  assert.throws(() => parseSizes(['wide']), /Bad --size/);
});

test('repeats collapse into one finding with a count and a few selectors', () => {
  const f = (selector, level = 'look') => ({ rule: 'lone-word', level, selector, count: 1, sig: 'p' });
  const out = group([f('a'), f('b'), f('c'), f('d'), f('e'), f('z', 'fix')]);
  assert.deepEqual(out.map((x) => [x.level, x.count]), [['fix', 1], ['look', 5]]);
  assert.deepEqual(out[1].more, ['b', 'c', 'd']);
});

// A strip of pixels: the left half ground is `a`, the right half `b`; every other column is a letter.
const strip = (a, b, text) => {
  const w = 40, h = 10, data = new Uint8Array(w * h * 3);
  for (let i = 0; i < w * h; i++) data.set(text && i % 2 ? text : i % w < w / 2 ? a : b, i * 3);
  return { width: w, height: h, ch: 3, data };
};
test('contrast reads the ground under the letters, not the average of the box', () => {
  const box = { x: 0, y: 0, w: 40, h: 10 }, white = [255, 255, 255], navy = [10, 20, 60], pale = [235, 235, 235];
  const on = (a, b, again) => judgeText(strip(a, b, white), strip(a, b), again ?? strip(a, b, white), box, white);
  assert.ok(Math.min(...on(navy, navy).ratios) > 15);
  const split = on(navy, [150, 150, 150]).ratios.sort((x, y) => x - y);
  assert.ok(split[10] < 3.1 && split.at(-10) > 15, 'both halves are seen');
  assert.equal(judgeText(strip(navy, navy), strip(navy, navy), strip(navy, navy), box, white).changed, 0, 'text that paints nothing is not judged');
  assert.equal(on(navy, navy, strip(pale, pale)).good, 0, 'pixels that moved are ignored');
  assert.ok(contrast(white, [0, 0, 0]) === 21);
});

test('color summary: gray has none, a red field has red', () => {
  assert.equal(colorOf([strip([90, 90, 90], [240, 240, 240])]).saturated, 0);
  const c = colorOf([strip([210, 30, 40], [255, 255, 255])]);
  assert.ok(c.saturated > 0.4 && c.hues[0].name === 'red');
});

const cli = (args, env = {}) => spawnSync(process.execPath, [fileURLToPath(new URL('./review-page.mjs', import.meta.url)), ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
test('no browser, a missing file and bad options each exit 2 with a plain message', () => {
  const none = cli([fileURLToPath(import.meta.url)], { CHROME_PATH: '/nowhere/chrome' });
  assert.equal(none.status, 2);
  assert.match(none.stderr, /CHROME_PATH points to \/nowhere\/chrome/);
  assert.match(cli(['/nowhere/page.html']).stderr, /No such file/);
  assert.equal(cli(['--nope', 'x']).status, 2);
});

// ---- rendered pages (skipped without a browser) ----

const dir = mkdtempSync(join(tmpdir(), 'review-page-test-'));
let skip = false;
try { await reviewPage('data:text/html,<p>hi</p>', { sizes: [{ w: 400 }], out: join(dir, 'probe') }); } catch (e) { if (!(e instanceof NoBrowser)) throw e; skip = e.message; }
after(() => rmSync(dir, { recursive: true, force: true }));
const page = (name, css, body, head = '<meta name="viewport" content="width=device-width">') => {
  const f = join(dir, `${name}.html`);
  writeFileSync(f, `<!doctype html><html lang="en"><head><meta charset="utf-8">${head}<title>t</title><style>*{box-sizing:border-box}body{margin:0;padding:20px;font:16px/1.5 Arial,"Liberation Sans",sans-serif;color:#222;background:#fff}${css}</style></head><body>${body}</body></html>`);
  return f;
};
const review = (file, ...sizes) => reviewPage(file, { sizes, out: join(dir, 'shots') });
const has = (p, rule, level, sel) => p.findings.some((f) => f.rule === rule && f.level === level && (!sel || [f.selector, ...(f.more ?? [])].some((s) => s.includes(sel))));
const show = (p) => JSON.stringify(p.findings.map((f) => [f.level, f.rule, f.selector, f.text, f.detail]), null, 1);

test('measured faults are found, each with a selector', { skip }, async () => {
  const f = page('faults', `
    #art{position:relative;height:120px} #art svg{position:absolute;inset:0;width:100%;height:120px} #art p{position:relative;margin:0;padding:40px 20px;color:#fff}
    #gone{color:#fff} #cut{width:120px;white-space:nowrap;overflow:hidden}
    #a,#b{position:absolute;left:20px;font-size:40px;line-height:1;margin:0} #a{top:300px} #b{top:312px;color:#900}
    #gap{margin-top:200px} h2{width:210px;font-size:30px;line-height:1.1}
    .flat{outline:none;border:0;background:#eee;padding:14px 20px;font:inherit}
    #ticks button{display:block;width:16px;height:14px;padding:0;margin:0 0 2px;border:0;background:#246}
    #stack div{height:20px;background:#ddd} #stack div:nth-child(2){margin-top:24px} #stack div:nth-child(3){margin-top:26px} #stack div:nth-child(4){margin-top:24px}`,
  `<div id="art"><svg viewBox="0 0 10 1" preserveAspectRatio="none"><rect width="10" height="1" fill="#f3d9a0"/></svg><p id="pale">White words over a pale drawing</p></div>
   <svg id="chart" width="200" height="30" style="display:block"><text x="150" y="20" font-size="16">December</text></svg><p id="gone">This sentence has vanished</p><p id="cut">A name that is far too long for its box</p>
   <p id="a">Harbor Night</p><p id="b">Kitchen Table</p>
   <div id="gap"></div><h2 id="lone">Repairs that last a whole year</h2>
   <button class="flat" id="nofocus">Book a table</button><div id="ticks"><button aria-label="one"></button><button aria-label="two"></button><button aria-label="three"></button></div>
   <div id="stack"><div></div><div></div><div></div><div></div></div>`);
  const { pages: [p], fix } = await review(f, { w: 390 });
  assert.ok(has(p, 'contrast', 'fix', '#pale'), show(p));
  assert.ok(has(p, 'invisible-text', 'fix', '#gone'), show(p));
  assert.ok(has(p, 'clipped', 'fix', '#cut'), show(p));
  assert.ok(p.findings.some((x) => x.rule === 'clipped' && x.level === 'fix' && x.text === 'December'), show(p));
  assert.ok(has(p, 'overlap', 'fix', '#a'), show(p));
  assert.ok(has(p, 'lone-word', 'fix', '#lone'), show(p));
  assert.ok(has(p, 'tap-size', 'fix', '#ticks'), show(p));
  assert.ok(has(p, 'near-equal', 'look', '#stack'), show(p));
  assert.ok(p.findings.every((x) => x.selector) && fix >= 6);
  const { pages: [d] } = await review(f, { w: 1200 });
  assert.ok(has(d, 'focus', 'fix', '#nofocus'), show(d));
});

test('the harmless twins of those faults raise nothing', { skip }, async () => {
  const f = page('twins', `
    #art{position:relative;height:120px} #art svg{position:absolute;inset:0;width:100%;height:120px} #art p{position:relative;margin:0;padding:40px 20px;color:#fff}
    .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap} .skip{position:absolute;left:-9999px} .skip:focus{left:10px}
    h1{font-size:64px;line-height:.92;margin:20px 0;width:480px} #scroll{overflow-x:auto;width:300px} #scroll table{width:900px}
    .pick input{position:absolute;opacity:0} .pick{display:inline-block;padding:14px 20px;border:2px solid #777} .pick:has(:focus-visible){box-shadow:0 0 0 3px #06c}
    #reveal{opacity:0;transition:opacity .4s} #reveal.on{opacity:1}`,
  `<a class="skip" href="#x">Skip to content</a>
   <div id="art"><svg viewBox="0 0 10 1" preserveAspectRatio="none"><rect width="10" height="1" fill="#123a5c"/></svg><p>White words over a dark drawing</p></div>
   <h1 id="x">Slow mornings, long gray lakes</h1><table><tr><td><span class="sr">Included in this plan</span>Yes</td><td><span class="sr">Included in this plan</span>Yes</td></tr></table>
   <div id="scroll" tabindex="0"><table><tr><td>Item</td><td>Supplier</td><td>On hand</td><td>On order</td></tr></table></div>
   <details><summary style="padding:14px 0">Delivery</summary><p style="color:#eee">Closed text nobody sees yet</p></details>
   <label class="pick"><input type="radio" name="bill"> Monthly</label> <label class="pick"><input type="radio" name="bill"> Yearly</label>
   <p style="max-width:32em">Call us on <a href="tel:1" style="color:#0645ad">555 0100</a> before noon and we will hold a place for you until the evening.</p>
   <button disabled style="color:#bbb;background:#eee;border:0;padding:14px">Sold out</button>
   <p id="reveal">This line fades in when you scroll to it.</p><script>new IntersectionObserver((e)=>e[0].isIntersecting&&document.getElementById('reveal').classList.add('on')).observe(document.getElementById('reveal'))</script>`);
  const before = readFileSync(f, 'utf8');
  const { pages } = await review(f, { w: 1200 }, { w: 390 });
  for (const p of pages) assert.deepEqual(p.findings.filter((x) => x.level === 'fix' && !(p.size === '390' && ['overflow', 'outside'].includes(x.rule))), [], show(p));
  assert.ok(!pages[0].findings.some((x) => ['focus', 'overlap', 'clipped', 'contrast', 'outside'].includes(x.rule)), show(pages[0]));
  assert.ok(pages[0].images.every(existsSync));
  assert.equal(readFileSync(f, 'utf8'), before);
});

test('a page wider than the phone is one finding that names the element', { skip }, async () => {
  const f = page('wide', '#band{width:640px;background:#eee;padding:10px}', '<h1>Opening hours</h1><div id="band">Monday to Friday from nine in the morning until six in the evening, Saturday until noon</div>');
  const { pages: [p] } = await review(f, { w: 390 });
  assert.deepEqual(p.findings.filter((x) => x.level === 'fix').map((x) => [x.rule, x.selector]), [['overflow', '#band']], show(p));
});

test('slides are measured and saved one by one; text past a slide edge is found', { skip }, async () => {
  const f = page('deck', 'body{padding:0}section{position:relative;width:800px;height:450px;background:#0b3d2e;color:#fff;padding:40px}#late{position:absolute;left:700px;top:200px;white-space:nowrap;margin:0}', '<section><h1>First slide</h1></section><section><h1>Second slide</h1><p id="late">Runs off the side</p></section>');
  const { pages: [p] } = await review(f, { w: 800, h: 450 });
  assert.equal(p.images.length, 2);
  assert.deepEqual([p.summary.margins.length, p.summary.margins[0].left], [2, 40]);
  assert.deepEqual(p.findings.filter((x) => x.level === 'fix').map((x) => [x.rule, x.selector]), [['outside', '#late']], show(p));
});

test('a font file that is missing is a fix; gray and flat pages only raise questions', { skip }, async () => {
  const text = '<p>One quiet paragraph after another, all of them the same size and the same gray, so that nothing on this page is larger than anything else and nothing carries a color at all.</p>';
  const plain = await review(page('plain', '', text), { w: 1200 });
  assert.equal(plain.fix, 0);
  assert.ok(has(plain.pages[0], 'little-color', 'look') && has(plain.pages[0], 'flat-type', 'look'), show(plain.pages[0]));
  assert.ok(print(plain).endsWith(CLOSING) && !/passed|score/i.test(print(plain)));
  const font = await review(page('font', '@font-face{font-family:Brand;src:url(missing.woff2)}p{font-family:Brand,Arial,sans-serif}', text), { w: 1200 });
  assert.ok(has(font.pages[0], 'font', 'fix'), show(font.pages[0]));
  const far = await review(page('far', '@font-face{font-family:Brand;src:url(http://127.0.0.1:9/b.woff2)}p{font-family:Brand,Arial,sans-serif}', text), { w: 1200 });
  assert.ok(far.fix === 0 && has(far.pages[0], 'font', 'look'), 'a font this machine cannot reach is not a fault in the page');
});

test('a strict content policy, a redrawn page and a page without text are not reported clean by accident', { skip }, async () => {
  const strict = page('strict', '', '<p><font color="#dddddd">Pale words on white</font></p>', `<meta http-equiv="Content-Security-Policy" content="style-src 'none'">`);
  assert.ok(has((await review(strict, { w: 1200 })).pages[0], 'contrast', 'fix'));
  const redrawn = page('redrawn', '', '<p id="x"></p><script>const d=()=>{x.innerHTML="<span>Drawn again</span>"};d();setInterval(d,200)</script>');
  assert.equal((await review(redrawn, { w: 1200 })).pages[0].summary.textLines, 1);
  const empty = await review(page('none', '', '<canvas width="50" height="50"></canvas><iframe srcdoc="hi"></iframe>'), { w: 1200 });
  assert.match(empty.pages[0].summary.note, /no visible text.*1 embedded frame was not/);
  assert.ok(!print(empty).includes('Nothing measured'));
  const svg = join(dir, 'a.svg');
  writeFileSync(svg, '<svg xmlns="http://www.w3.org/2000/svg"/>');
  await assert.rejects(review(svg, { w: 400 }), /not an HTML page/);
});

test('legible text over a texture is a look; text half lost on a pale panel is a fix', { skip }, async () => {
  const over = (stripes) => `#t{color:#1c1648;font-size:18px;padding:12px;background:${stripes}}`;
  const seams = await review(page('seams', over('repeating-linear-gradient(90deg,#ff8a50 0 7px,#c9552c 7px 9px)'), '<p id="t">Done at ten past seven</p>'), { w: 390 });
  assert.equal(seams.fix, 0, show(seams.pages[0]));
  const half = await review(page('half', over('linear-gradient(90deg,#fff 100px,#443c78 100px)'), '<p id="t">Done at ten past seven</p>'), { w: 390 });
  assert.ok(has(half.pages[0], 'contrast', 'fix', '#t'), show(half.pages[0]));
});

test('the command prints image paths, exits 1 on a fix and 0 with --warn-only', { skip }, () => {
  const f = page('cli', '', '<h1>Hours</h1><p style="color:#ccc">Too pale to read on white</p>');
  const r = cli(['--size', '1200', '--out', join(dir, 'cli'), f]);
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stdout, /^FIX\s+contrast\s+\S/m);
  assert.ok(existsSync(join(dir, 'cli', '1200.png')));
  const j = cli(['--json', '--warn-only', '--size', '1200', f]);
  assert.equal(j.status, 0);
  assert.equal(JSON.parse(j.stdout).fix, 1);
});
