#!/usr/bin/env node
// What does the skill repeat when nobody asked it to? Blind picks compare pieces inside one brief,
// so a color, face or opening that turns up on every brief never shows there. This looks across briefs.
//   node evals/habits.mjs [--json] <run-dir or .html file> ...
// A run dir holds <brief>-<n>/out/index.html, as setup-run.mjs builds it. Needs Playwright.
// It reports; it does not pass or fail. Read a habit against the briefs before calling it one.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// A color earns a name once it is clearly a color; pale tints and near-blacks count as neutral.
export function family(r, g, b) {
  const max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255, d = max - min;
  if (!max || d / max < 0.22 || max < 0.15) return 'neutral';
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const h = ((max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4) * 60 + 360) % 360;
  if (h < 14 || h >= 345) return 'red';
  if (h < 38) return 'orange';
  if (h < 65) return 'yellow';
  if (h < 165) return 'green';
  if (h < 200) return 'teal';
  if (h < 250) return 'blue';
  if (h < 300) return 'purple';
  return 'pink';
}

// The first screen's color: the largest family that covers a quarter of it, or neutral.
export function field(shares) {
  const [name, share] = Object.entries(shares).filter(([k]) => k !== 'neutral').sort((a, b) => b[1] - a[1])[0] ?? [];
  return share >= 0.25 ? name : 'neutral';
}

// A habit is one value on at least three different briefs and 40% of them. Two pieces for one
// brief count once: the same brief may rightly lead to the same answer. The absence of a color or a
// picture is not a habit.
const ABSENT = new Set(['neutral', 'no picture']);
export function habits(pieces, traits = ['field', 'face', 'opening']) {
  const briefs = new Set(pieces.map((p) => p.brief)).size;
  return traits.flatMap((trait) => {
    const seen = new Map();
    for (const p of pieces) if (p[trait] && !ABSENT.has(p[trait])) seen.set(p[trait], (seen.get(p[trait]) ?? new Set()).add(p.brief));
    return [...seen].filter(([, b]) => b.size >= 3 && b.size / briefs >= 0.4)
      .map(([value, b]) => ({ trait, value, briefs: [...b].sort(), of: briefs, pieces: pieces.filter((p) => p[trait] === value).length }));
  }).sort((a, b) => b.briefs.length - a.briefs.length);
}

function find(path) {
  if (statSync(path).isFile()) return [{ id: basename(dirname(path)) === 'out' ? basename(dirname(dirname(path))) : basename(path, '.html'), file: path }];
  return readdirSync(path).map((d) => ({ id: d, file: join(path, d, 'out/index.html') })).filter((p) => existsSync(p.file));
}

function readScreen() {
  const W = innerWidth, H = innerHeight;
  const box = (e) => { const r = e.getBoundingClientRect(); const l = Math.max(0, r.left), t = Math.max(0, r.top), x = Math.min(W, r.right), y = Math.min(H, r.bottom); return x > l && y > t ? { l, t, x, y, area: (x - l) * (y - t) / (W * H), cx: (l + x) / 2, cy: (t + y) / 2 } : null; };
  const shown = (e) => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  let head = null;
  for (const e of document.querySelectorAll('body *')) {
    if (e.closest('svg,script,style,noscript') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim().length > 1) || !shown(e) || !box(e)) continue;
    // A headline is words: a large price or count is not one.
    if (!/\p{L}{2,}/u.test(e.textContent)) continue;
    const size = parseFloat(getComputedStyle(e).fontSize) + (e.closest('h1') ? 12 : 0);
    if (!head || size > head.size) head = { e, size };
  }
  if (!head) return {};
  const text = head.e.closest('h1,h2') ?? head.e, range = document.createRange();
  range.selectNodeContents(text);
  const h = box(range);
  let pic = null;
  for (const e of document.querySelectorAll('svg,img,canvas,video,picture')) {
    if (e.parentElement?.closest('svg') || !shown(e)) continue;
    const b = box(e);
    if (b && b.area >= 0.06 && (!pic || b.area > pic.area)) pic = b;
  }
  let opening = 'no picture';
  if (pic && h) {
    if (pic.l < h.cx && pic.x > h.cx && pic.t < h.cy && pic.y > h.cy) opening = 'headline over picture';
    else if (pic.l >= h.cx) opening = 'headline left, picture right';
    else if (pic.x <= h.cx) opening = 'picture left, headline right';
    else opening = pic.cy > h.cy ? 'headline above picture' : 'picture above headline';
  }
  return { face: getComputedStyle(head.e).fontFamily.split(',')[0].replace(/["']/g, ''), opening };
}

async function shares(page, png) {
  const pixels = await page.evaluate(async (src) => {
    const i = new Image(); i.src = src; await i.decode();
    const c = document.createElement('canvas'); c.width = 144; c.height = 90;
    const x = c.getContext('2d'); x.drawImage(i, 0, 0, 144, 90);
    return [...x.getImageData(0, 0, 144, 90).data];
  }, `data:image/png;base64,${png.toString('base64')}`);
  const out = {};
  for (let i = 0; i < pixels.length; i += 4) { const f = family(pixels[i], pixels[i + 1], pixels[i + 2]); out[f] = (out[f] ?? 0) + 4 / pixels.length; }
  return out;
}

async function main(args) {
  const json = args.includes('--json');
  const list = args.filter((a) => !a.startsWith('--')).flatMap((p) => find(resolve(p)));
  if (!list.length) { console.error('usage: node evals/habits.mjs [--json] <run-dir or .html file> ...'); process.exit(2); }
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
  const blank = await browser.newPage(), pieces = [], queue = [...list];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let p = queue.shift(); p; p = queue.shift()) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      try {
        await page.goto(pathToFileURL(p.file).href, { waitUntil: 'load', timeout: 30000 });
        await page.waitForTimeout(300);
        const s = await shares(blank, await page.screenshot());
        pieces.push({ id: p.id, brief: p.id.replace(/-[a-z0-9]$/, ''), field: field(s), share: Math.round((s[field(s)] ?? 0) * 100), ...(await page.evaluate(readScreen)) });
      } catch (e) { console.error(`${p.id}: not measured (${e.message.split('\n')[0]})`); }
      await page.close();
    }
  }));
  await browser.close();
  pieces.sort((a, b) => a.id.localeCompare(b.id));
  const found = habits(pieces);
  if (json) { console.log(JSON.stringify({ pieces, habits: found }, null, 2)); return; }
  for (const p of pieces) console.log(`${p.id.padEnd(28)} ${`${p.field} ${p.share}%`.padEnd(13)} ${(p.face ?? '-').padEnd(24)} ${p.opening ?? '-'}`);
  console.log(found.length ? '\nREPEATED ACROSS BRIEFS' : '\nNo field color, headline face or opening repeats across three or more briefs.');
  for (const h of found) console.log(`${h.trait.padEnd(8)} ${h.value.padEnd(30)} ${h.briefs.length} of ${h.of} briefs, ${h.pieces} pieces: ${h.briefs.join(', ')}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
