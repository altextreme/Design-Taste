#!/usr/bin/env node
// design-taste review-page: measures a rendered page and saves the screenshots to look at.
// The rendered counterpart of lint.mjs (source) and review-video.mjs (film).
//
// "Fix" is a measured failure. "Look" is a question for you to answer; it never fails the run.
// It does not judge composition, imagery or character, so a clean report says nothing about those.
// Needs an installed Chrome, Chromium or Edge, or the Chromium that Playwright downloaded.
// Zero npm dependencies. Exit codes: 0 nothing to fix, 1 something to fix, 2 could not run.
//
// Usage: node review-page.mjs [options] <file.html|url>
//   --size W | WxH   a page width (1440), or an exact canvas (1080x1350, 1920x1080). Repeatable
//                    or comma-separated. Default: 1440 and 390. An element of exactly WxH
//                    (a slide, a card) is treated as its own canvas.
//   --out DIR        where to write the screenshots (default: a new temporary folder)
//   --browser PATH   the browser to use (or set CHROME_PATH)
//   --no-sandbox     if this system blocks the browser sandbox; only for a page you trust
//   --json           machine-readable output
//   --warn-only      exit 0 even with something to fix
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, platform, tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inflateSync } from 'node:zlib';

const RULES = {
  'contrast': { source: 'WCAG 2.x AA 1.4.3 (4.5:1, or 3:1 for large text)', message: 'Text is too close to the pixels behind it.' },
  'invisible-text': { source: 'WCAG 2.x AA 1.4.3; render-and-review.md hunt list', message: 'Text is the same color as what is behind it.' },
  'overlap': { source: 'render-and-review.md spatial check', message: 'The letters of two texts touch or cross.' },
  'clipped': { source: 'render-and-review.md spatial check', message: 'Text is cut off by the box that holds it.' },
  'outside': { source: 'render-and-review.md spatial check', message: 'Text runs past the edge of the page or canvas.' },
  'overflow': { source: 'render-and-review.md spatial check', message: 'The content is larger than the screen or canvas.' },
  'viewport': { source: 'default', message: 'A phone will not use this width.' },
  'lone-word': { source: 'render-and-review.md typography tests (R150)', message: 'One word is alone on the last line.' },
  'line-length': { source: 'render-and-review.md typography check', message: 'Lines run well past about 75 characters.' },
  'tap-size': { source: 'WCAG 2.2 AA 2.5.8 (24 px, or enough space around it)', message: 'Controls are small to hit.' },
  'focus': { source: 'WCAG 2.x AA 2.4.7', message: 'Nothing changes on screen when the control takes keyboard focus.' },
  'font': { source: 'render-and-review.md typography check', message: 'A font did not load, so this page is showing a fallback.' },
  'near-equal': { source: 'render-and-review.md typography tests (R150)', message: 'Gaps in one group are almost equal, but not quite.' },
  'little-color': { source: 'default', message: 'Almost no color on the page.' },
  'flat-type': { source: 'default', message: 'The largest text is close to body size.' },
};
export const CLOSING = 'Now look at the screenshots. This measures; it does not judge composition, imagery or character.';
const MAX_HEIGHT = 16000; // CSS px measured per page
const PART = 1200; // CSS px per saved crop

// ---- browser ----

export class NoBrowser extends Error {}

export function findBrowser(given) {
  const bad = (from, p) => { throw new NoBrowser(`${from} points to ${p}, which does not exist.`); };
  if (given) return existsSync(given) ? given : bad('--browser', given);
  if (process.env.CHROME_PATH) return existsSync(process.env.CHROME_PATH) ? process.env.CHROME_PATH : bad('CHROME_PATH', process.env.CHROME_PATH);
  const home = homedir();
  const os = platform();
  const found = [];
  // Playwright's own downloads, newest first. The full browser is tried before the headless shell.
  const caches = [process.env.PLAYWRIGHT_BROWSERS_PATH, join(home, '.cache/ms-playwright'), join(home, 'Library/Caches/ms-playwright'), process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'ms-playwright')];
  const inside = ['chrome-linux64/chrome', 'chrome-linux/chrome', 'chrome-win64/chrome.exe', 'chrome-win/chrome.exe',
    ...['chrome-mac-arm64', 'chrome-mac-x64', 'chrome-mac'].flatMap((d) => [`${d}/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`, `${d}/Chromium.app/Contents/MacOS/Chromium`]),
    ...['linux64', 'mac-arm64', 'mac-x64', 'win64'].map((d) => `chrome-headless-shell-${d}/chrome-headless-shell${d === 'win64' ? '.exe' : ''}`), 'chrome-linux/headless_shell'];
  for (const kind of ['chromium-', 'chromium_headless_shell-']) for (const c of caches) {
    if (!c || !existsSync(c)) continue;
    const dirs = readdirSync(c).filter((d) => d.startsWith(kind)).sort((a, b) => parseInt(b.split('-')[1], 10) - parseInt(a.split('-')[1], 10));
    for (const d of dirs) for (const p of inside) found.push(join(c, d, p));
  }
  const apps = ['Google Chrome', 'Chromium', 'Microsoft Edge'];
  if (os === 'darwin') for (const r of ['/Applications', join(home, 'Applications')]) for (const a of apps) found.push(`${r}/${a}.app/Contents/MacOS/${a}`);
  else if (os === 'win32') {
    for (const r of [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA]) if (r) found.push(join(r, 'Google/Chrome/Application/chrome.exe'), join(r, 'Chromium/Application/chrome.exe'), join(r, 'Microsoft/Edge/Application/msedge.exe'));
  } else for (const d of (process.env.PATH ?? '').split(delimiter)) for (const n of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) if (d) found.push(join(d, n));
  const hit = found.find((p) => existsSync(p));
  if (hit) return hit;
  throw new NoBrowser('No browser found. Install Chrome or Chromium, or run "npx playwright install chromium", or give one with --browser PATH.');
}

// DevTools protocol over a pipe: no port, no WebSocket, no dependency.
async function launch(path, noSandbox) {
  const profile = mkdtempSync(join(tmpdir(), 'review-page-profile-'));
  const args = ['--headless=new', '--remote-debugging-pipe', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--disable-lcd-text', '--force-color-profile=srgb', '--disable-extensions', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-pings'];
  if (noSandbox || process.getuid?.() === 0) args.push('--no-sandbox'); // Chrome does not start as root without it
  if (process.env.HTTPS_PROXY && platform() === 'linux') args.push(`--proxy-server=${process.env.HTTPS_PROXY}`);
  const proc = spawn(path, [...args, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });
  let stderr = '', chunks = [], id = 0, dead = null;
  const waiting = new Map(), listeners = new Set();
  const fail = (why) => { dead ??= new NoBrowser(`The browser at ${path} did not start or stopped early (${why}). ${/sandbox/i.test(stderr) ? 'This system blocks the browser sandbox. For a page you wrote or trust, add --no-sandbox.' : stderr.trim().split('\n').slice(-2).join(' ')}`.trim()); for (const w of waiting.values()) w.reject(dead); waiting.clear(); };
  proc.stderr.on('data', (d) => { stderr = (stderr + d).slice(-4000); });
  proc.on('error', (e) => fail(e.message));
  proc.on('exit', (c) => fail(`exit ${c}`));
  proc.stdio[3].on('error', () => {});
  proc.stdio[4].on('data', (d) => {
    let from = 0, at;
    while ((at = d.indexOf(0, from)) >= 0) {
      const m = JSON.parse(Buffer.concat([...chunks, d.subarray(from, at)]).toString('utf8'));
      chunks = []; from = at + 1;
      const w = waiting.get(m.id);
      if (w) { waiting.delete(m.id); m.error ? w.reject(new Error(`${w.method}: ${m.error.message}`)) : w.resolve(m.result); } else for (const l of listeners) l(m);
    }
    if (from < d.length) chunks.push(d.subarray(from));
  });
  const send = (method, params = {}, sessionId) => new Promise((res, reject) => {
    if (dead) return reject(dead);
    const n = ++id, t = setTimeout(() => { waiting.delete(n); reject(new Error(`The page did not answer in 60 s (${method}). A script on it may be stuck.`)); }, 60000);
    waiting.set(n, { resolve: (v) => { clearTimeout(t); res(v); }, reject: (e) => { clearTimeout(t); reject(e); }, method });
    proc.stdio[3].write(`${JSON.stringify({ id, method, params, sessionId })}\0`);
  });
  const close = async () => {
    const gone = new Promise((r) => (proc.exitCode !== null || proc.signalCode ? r() : proc.once('exit', r)));
    if (!dead) send('Browser.close').catch(() => {});
    await within(gone, 3000);
    if (proc.exitCode === null) proc.kill('SIGKILL');
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* the system clears its own temp folder */ }
  };
  const starting = setTimeout(() => fail('no answer in 30 s'), 30000);
  try { await send('Browser.getVersion'); } catch (e) { await close(); throw e; } finally { clearTimeout(starting); }
  return { send, close, listen: (f) => { listeners.add(f); return () => listeners.delete(f); } };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const within = (promise, ms) => { let t; return Promise.race([promise, new Promise((r) => { t = setTimeout(r, ms); })]).finally(() => clearTimeout(t)); };

// ---- pixels ----

// Decode an 8-bit RGB or RGBA PNG (what Chrome writes) to { width, height, ch, data }.
export function decodePng(buf) {
  let pos = 8, width, height, ch;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString('latin1', pos + 4, pos + 8), body = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') { width = body.readUInt32BE(0); height = body.readUInt32BE(4); ch = { 2: 3, 6: 4 }[body[9]]; if (body[8] !== 8 || !ch || body[12]) throw new Error('Unsupported PNG'); }
    if (type === 'IDAT') idat.push(body);
    pos += len + 12;
  }
  const raw = inflateSync(Buffer.concat(idat)), stride = width * ch, data = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= ch ? data[dst + i - ch] : 0, b = y ? data[dst + i - stride] : 0, c = i >= ch && y ? data[dst + i - stride - ch] : 0;
      let p = 0;
      if (f === 1) p = a; else if (f === 2) p = b; else if (f === 3) p = (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      data[dst + i] = raw[src + i] + p;
    }
  }
  return { width, height, ch, data };
}

// sRGB channel (0-255) -> linear; relative luminance; WCAG contrast.
const LIN = Float64Array.from({ length: 256 }, (_, c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
const lum = (r, g, b) => 0.2126 * LIN[r] + 0.7152 * LIN[g] + 0.0722 * LIN[b];
export const contrast = (a, b) => { const x = lum(...a), y = lum(...b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const quantile = (arr, q) => arr.sort((a, b) => a - b)[Math.min(arr.length - 1, Math.floor(arr.length * q))];

// Contrast from three shots of the same area: text shown, text hidden, text shown again.
// Only pixels the letters changed count, and only if the change is the one this text color would
// make; anything that moved between the first and third shot is ignored. The ground is read from
// the hidden shot under those pixels. Returns null when the letters painted nothing there.
export function judgeText(shown, hidden, again, box, color, alpha = 1) {
  const x0 = Math.max(0, Math.floor(box.x)), x1 = Math.min(hidden.width, Math.ceil(box.x + box.w));
  const y0 = Math.max(0, Math.floor(box.y)), y1 = Math.min(hidden.height, Math.ceil(box.y + box.h));
  const ratios = [], flat = [];
  let good = 0, odd = 0, changed = 0, total = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const h = (y * hidden.width + x) * hidden.ch, s = (y * shown.width + x) * shown.ch, g = (y * again.width + x) * again.ch;
    const bg = [hidden.data[h], hidden.data[h + 1], hidden.data[h + 2]];
    let diff = 0, moved = 0, dot = 0, len = 0;
    const full = [0, 0, 0], d = [0, 0, 0];
    for (let c = 0; c < 3; c++) {
      full[c] = Math.round(color[c] * alpha + bg[c] * (1 - alpha));
      d[c] = shown.data[s + c] - bg[c];
      diff += Math.abs(d[c]);
      moved += Math.abs(shown.data[s + c] - again.data[g + c]);
      dot += d[c] * (full[c] - bg[c]);
      len += (full[c] - bg[c]) ** 2;
    }
    total++;
    if (moved > 24) continue;
    if (len < 300) flat.push(contrast(full, bg));
    if (diff <= 18) continue;
    changed++;
    const t = len ? dot / len : 0;
    let off = 0;
    for (let c = 0; c < 3; c++) off += (d[c] - t * (full[c] - bg[c])) ** 2;
    if (t < 0.5 && off < 0.05 * len + 150) continue; // the soft edge of a letter
    if (t <= 1.2 && t >= 0.5 && off < 0.05 * len + 150) { good++; ratios.push(contrast(full, bg)); } else odd++;
  }
  return { changed, odd, good, total, flat: total ? flat.length / total : 0, flatRatio: flat.length ? quantile(flat, 0.5) : null, ratios };
}

// Share of the page that is saturated, and its main hues (OKLCH chroma and hue).
const HUES = [[20, 'pink-red'], [45, 'red'], [75, 'orange'], [115, 'yellow'], [165, 'green'], [215, 'teal'], [275, 'blue'], [320, 'purple'], [360, 'pink-red']];
export function colorOf(shots) {
  let n = 0, sat = 0;
  const by = {};
  for (const { data, ch } of shots) for (let i = 0; i < data.length; i += ch * 7) {
    const [r, g, b] = [LIN[data[i]], LIN[data[i + 1]], LIN[data[i + 2]]];
    const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0815 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
    const A = 1.978 * l - 2.4286 * m + 0.4506 * s, B = 0.0259 * l + 0.7828 * m - 0.8087 * s;
    n++;
    if (Math.hypot(A, B) < 0.06) continue;
    sat++;
    const deg = (Math.atan2(B, A) * 180 / Math.PI + 360) % 360, name = HUES.find(([to]) => deg <= to)[1];
    by[name] = (by[name] ?? 0) + 1;
  }
  const hues = Object.entries(by).sort((a, b) => b[1] - a[1]).filter(([, c]) => c > sat * 0.08).slice(0, 4).map(([name, c]) => ({ name, share: +(c / n).toFixed(3) }));
  return { saturated: n ? +(sat / n).toFixed(3) : 0, hues };
}

// ---- in the page (these run in the browser, so they use nothing from this file) ----

const HIDE = `*,*::before,*::after,::placeholder,::file-selector-button{-webkit-text-fill-color:transparent!important;text-decoration-color:transparent!important;caret-color:transparent!important}
svg text,svg tspan,svg textPath{fill:transparent!important}[data-rp-stroke]{-webkit-text-stroke-color:transparent!important;stroke:transparent!important}`;
const REVEAL = '::highlight(rp){color:#000!important;-webkit-text-fill-color:#000!important}';
const STILL = '*,*::before,*::after{transition:none!important;caret-color:transparent!important}html{scroll-behavior:auto!important}';

function install(canvas) {
  const $ = (window.__rp = { runs: [], blocks: [] });
  const css = (e, p) => getComputedStyle(e, p);
  $.roots = () => { const out = [document]; for (let i = 0; i < out.length; i++) for (const e of out[i].querySelectorAll('*')) if (e.shadowRoot) out.push(e.shadowRoot); return out; };
  $.style = (id, text) => { for (const r of $.roots()) { let s = r.querySelector(`#${id}`); if (!text) { s?.remove(); continue; } if (!s) { s = document.createElement('style'); s.id = id; (r.head ?? r).append(s); } s.textContent = text; } };
  $.settle = () => { for (const a of document.getAnimations()) try { if (a.effect?.getComputedTiming().endTime === Infinity) a.pause(); else a.finish(); } catch { /* cannot be finished */ } };
  const up = (e) => e.assignedSlot ?? e.parentElement ?? e.getRootNode().host ?? null;
  const part = (e) => {
    let s = e.localName;
    const c = [...e.classList].find((k) => /^[a-z_][\w-]*$/i.test(k));
    if (c) s += `.${c}`;
    const same = e.parentElement ? [...e.parentElement.children].filter((k) => k.matches(s)) : [];
    return same.length > 1 ? `${s}:nth-child(${[...e.parentElement.children].indexOf(e) + 1})` : s;
  };
  $.sel = (e) => {
    const root = e.getRootNode();
    const one = (s) => { try { return root.querySelectorAll(s).length === 1; } catch { return false; } };
    let s = '';
    for (let n = e; n && n.localName; n = n.parentElement) {
      if (n.id && /^[a-z_][\w-]*$/i.test(n.id) && one(`#${n.id}`)) return `#${n.id}${s ? ` ${s}` : ''}`;
      s = s ? `${part(n)} > ${s}` : part(n);
      if (one(s) && (/[.#]/.test(s) || !s.includes(':nth'))) return s; // a bare "p:nth-child(3)" is unique but hard to find
    }
    return s;
  };
  $.sig = (e) => { const c = [...e.classList].slice(0, 2).join('.'); return c ? `${e.localName}.${c}` : `${up(e)?.classList[0] ? `.${up(e).classList[0]}>` : ''}${e.localName}`; };
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const colors = new Map();
  const rgba = (c) => { if (!colors.has(c)) { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; colors.set(c, [d[0], d[1], d[2], d[3] / 255]); } return colors.get(c); };
  const seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: false });
  $.seen = seen;

  // What an element's ancestors do to it: where they cut it, and how they change its color.
  const surroundings = new Map();
  const around = (el) => {
    if (surroundings.has(el)) return surroundings.get(el);
    const o = { cuts: [], opacity: 1, blend: false, turned: false, hidden: false, pinned: false, moving: false, aria: false, shaped: false };
    let pos = 'static';
    for (let a = el; a; a = up(a)) {
      const c = css(a), moved = c.transform !== 'none';
      if (a !== document.documentElement && a !== document.body) {
        const holds = pos === 'static' || pos === 'relative' || pos === 'sticky' || moved || c.filter !== 'none' || c.contain.includes('paint') || (pos === 'absolute' && c.position !== 'static');
        if (holds) {
          const kind = (v) => (v === 'visible' ? null : v === 'auto' || v === 'scroll' ? 'scroll' : 'cut');
          const kx = kind(c.overflowX), ky = kind(c.overflowY), r = a.getBoundingClientRect();
          if ((kx || ky) && (c.display !== 'inline' || a.localName === 'svg')) {
            o.cuts.push({ kx, ky, el: a, l: r.left + a.clientLeft, r: r.right - a.clientLeft, t: r.top + a.clientTop, b: r.bottom - a.clientTop });
            if (r.width <= 2 || r.height <= 2) o.hidden = true;
          }
          if (c.clipPath !== 'none') { o.shaped = true; if (/^(inset\((5\d|[6-9]\d|100)%|circle\(0)/.test(c.clipPath)) o.hidden = true; }
          if (/^rect\((0|1)px,? (0|1)px,? (0|1)px,? (0|1)px\)$/.test(c.clip) && c.position === 'absolute') o.hidden = true;
          pos = moved && pos === 'fixed' ? c.position : c.position === 'static' && pos !== 'fixed' ? 'static' : c.position;
        }
      }
      o.opacity *= +c.opacity;
      if (c.mixBlendMode !== 'normal' || (c.filter !== 'none' && !/^(drop-shadow\(.*\)|blur\(0px\))$/.test(c.filter)) || c.maskImage !== 'none') o.blend = true;
      if (moved) { const m = c.transform.match(/matrix\(([^)]+)\)/)?.[1].split(',').map(Number); if (!m || Math.abs(m[1]) > 0.002 || Math.abs(m[2]) > 0.002) o.turned = true; }
      if (c.rotate !== 'none' || c.writingMode !== 'horizontal-tb') o.turned = true;
      if (a.namespaceURI.endsWith('svg') && a.getAttribute('transform')?.includes('rotate')) o.turned = true;
      if (a.localName === 'textPath') o.turned = true;
      if (c.position === 'fixed' || c.position === 'sticky') o.pinned = true;
      if (c.animationIterationCount.includes('infinite') && c.animationName !== 'none') o.moving = true;
      if (a.getAttribute('aria-hidden') === 'true') o.aria = true;
    }
    surroundings.set(el, o);
    return o;
  };

  const metrics = new Map();
  const ink = (el, c, text) => { // how far this text really rises and drops inside its line box
    const t = c.textTransform === 'uppercase' ? text.toUpperCase() : text;
    const key = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}|${t}`;
    if (!metrics.has(key)) { ctx.font = key.split('|')[0]; const m = ctx.measureText(t); metrics.set(key, { a: m.fontBoundingBoxAscent, d: m.fontBoundingBoxDescent, up: m.actualBoundingBoxAscent, down: m.actualBoundingBoxDescent }); }
    return metrics.get(key);
  };

  const frames = [];
  if (canvas) for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (Math.abs(r.width - canvas.w) < 2 && Math.abs(r.height - canvas.h) < 2 && seen(e) && !frames.some((f) => f.contains(e))) frames.push(e); }

  $.collect = () => {
    const sx = scrollX, sy = scrollY, blocks = new Map();
    const add = (el, words, extra = {}) => {
      const c = css(el), svg = el.namespaceURI.endsWith('svg'), o = around(el);
      const l = Math.min(...words.map((w) => w.x)), t = Math.min(...words.map((w) => w.y)), r = Math.max(...words.map((w) => w.x + w.w)), b = Math.max(...words.map((w) => w.y + w.h));
      if (o.hidden || r - l < 2 || b - t < 4) return;
      const text = words.map((w) => w.t).join(' '), size = parseFloat(c.fontSize);
      let scale = 1, inkT = t, inkB = b;
      if (!o.turned) {
        const m = ink(el, c, text), k = extra.input ? 1 : (b - t) / (m.a + m.d);
        if (k > 0.05 && Number.isFinite(k)) { scale = Math.abs(k - 1) < 0.08 ? 1 : k; if (!extra.input) { inkT = t + (m.a - m.up) * k; inkB = t + (m.a + m.down) * k; } }
      }
      const vis = { l: -1e6, t: -1e6, r: 1e6, b: 1e6 };
      let cut = null;
      const past = (q) => Math.max(q.kx ? Math.max(q.l - l, r - q.r) : 0, q.ky ? Math.max(q.t - inkT, inkB - q.b) : 0);
      for (const q of o.cuts) {
        const over = past(q);
        if (over > 1.5 && !cut) { const x = q.kx && Math.max(q.l - l, r - q.r) >= over; cut = { by: q.el === el ? 'its own box' : $.sel(q.el), own: q.el === el || q.el === up(el), over, kind: x ? q.kx : q.ky, axis: x ? 'x' : 'y', ellipsis: css(q.el).textOverflow === 'ellipsis' || css(q.el).webkitLineClamp !== 'none', gone: q.kx && (l >= q.r || r <= q.l) || q.ky && (inkT >= q.b || inkB <= q.t) }; }
        if (q.kx) { vis.l = Math.max(vis.l, q.l); vis.r = Math.min(vis.r, q.r); }
        if (q.ky) { vis.t = Math.max(vis.t, q.t); vis.b = Math.min(vis.b, q.b); }
      }
      const paint = svg ? c.fill : c.webkitTextFillColor;
      const color = extra.color ?? (/^url/.test(paint) || paint === 'none' ? [0, 0, 0, 0] : rgba(paint));
      const stroke = svg ? c.stroke : parseFloat(c.webkitTextStrokeWidth) ? c.webkitTextStrokeColor : 'none';
      if (stroke !== 'none' && rgba(stroke).join() === color.join()) el.setAttribute('data-rp-stroke', '');
      const frame = frames.find((f) => f.contains(el));
      const heading = el.closest('h1,h2,h3,h4,h5,h6,[role=heading]');
      $.runs.push({
        i: $.runs.length, sel: $.sel(el), sig: $.sig(el), text, words: words.map((w) => ({ ...w, x: w.x + sx, y: w.y + sy })),
        x: l + sx, y: t + sy, w: r - l, h: b - t, inkT: inkT + sy, inkB: inkB + sy,
        vis: { l: Math.max(l, vis.l) + sx, t: Math.max(t, vis.t) + sy, r: Math.min(r, vis.r) + sx, b: Math.min(b, vis.b) + sy }, cut,
        color: color.slice(0, 3), alpha: color[3] * o.opacity * (extra.opacity ?? 1), size: size * scale, weight: +c.fontWeight, family: c.fontFamily,
        blend: o.blend, gradient: c.backgroundClip === 'text', turned: o.turned, pinned: o.pinned, moving: o.moving, aria: o.aria, shaped: o.shaped,
        off: !!el.closest(':disabled,[aria-disabled=true]'), heading: !!heading, frame: frame ? (({ left, top, right, bottom }) => ({ l: left + sx, t: top + sy, r: right + sx, b: bottom + sy }))(frame.getBoundingClientRect()) : null, input: !!extra.input,
      });
      $.runs.at(-1).el = undefined;
      ($.els ??= []).push(el); ($.ranges ??= []).push(extra.range ?? null);
      return $.runs.length - 1;
    };
    for (const root of $.roots()) {
      const walker = document.createTreeWalker(root === document ? document.body : root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode, el = node.parentElement ?? node.getRootNode().host;
        if (!el || !node.data.trim() || el.closest('script,style,noscript,template,title,desc,option,textarea,defs,symbol,metadata') || !seen(el)) continue;
        let block = el;
        while (up(block) && ['inline', 'contents'].includes(css(block).display) && !block.namespaceURI.endsWith('svg')) block = up(block);
        if (!blocks.has(block)) blocks.set(block, { words: [], open: false });
        const B = blocks.get(block);
        const lines = [];
        for (const m of node.data.matchAll(/\S+/g)) {
          const g = document.createRange(); g.setStart(node, m.index); g.setEnd(node, m.index + m[0].length);
          const rects = [...g.getClientRects()].filter((q) => q.width > 0.5);
          if (!rects.length) continue;
          const q = rects.length === 1 ? rects[0] : rects.at(-1);
          const w = { t: m[0], x: q.x, y: q.y, w: q.width, h: q.height, split: rects.length > 1, from: m.index, to: m.index + m[0].length };
          const p = B.words.at(-1);
          if (m.index === 0 && B.open && p && Math.abs(p.x + p.w - w.x) < 2 && Math.abs(p.y + p.h / 2 - (w.y + w.h / 2)) < p.h) B.words.at(-1).t += m[0], B.words.at(-1).w += w.w; else B.words.push({ ...w });
          const L = lines.at(-1);
          if (L && Math.abs(L[0].y + L[0].h / 2 - (w.y + w.h / 2)) < Math.min(L[0].h, w.h) / 2) L.push(w); else lines.push([w]);
        }
        B.open = /\S$/.test(node.data);
        for (const L of lines) { const g = document.createRange(); g.setStart(node, L[0].from); g.setEnd(node, L.at(-1).to); (B.runs ??= []).push(add(el, L, { range: g })); }
      }
      for (const el of root.querySelectorAll('input,textarea,select')) {
        if (!seen(el) || /^(hidden|checkbox|radio|range|color|file|image)$/.test(el.type)) continue;
        const ph = !el.value && el.placeholder, text = (el.localName === 'select' ? el.selectedOptions[0]?.text : el.value || el.placeholder)?.trim();
        if (!text) continue;
        const c = css(el), p = ph ? css(el, '::placeholder') : null, r = el.getBoundingClientRect(), n = (k) => parseFloat(c[k]) || 0;
        const q = { t: text, x: r.x + n('paddingLeft'), y: r.y + n('paddingTop'), w: r.width - n('paddingLeft') - n('paddingRight'), h: r.height - n('paddingTop') - n('paddingBottom') };
        if (q.w > 4 && q.h > 4) add(el, [q], { input: true, color: p ? rgba(p.color) : undefined, opacity: p ? +p.opacity : 1 });
      }
    }
    // Lines of each block, by position, across bold, links and other inline parts.
    for (const [el, B] of blocks) {
      if (!B.words.length || !B.runs?.some((i) => i !== undefined)) continue;
      const lines = [];
      for (const w of B.words) { const L = lines.find((k) => Math.abs(k.y + k.h / 2 - (w.y + w.h / 2)) < Math.min(k.h, w.h) / 2); if (L) { L.words.push(w); L.l = Math.min(L.l, w.x); L.r = Math.max(L.r, w.x + w.w); } else lines.push({ y: w.y, h: w.h, words: [w], l: w.x, r: w.x + w.w }); }
      const last = lines.at(-1), before = lines.at(-2), first = $.runs[B.runs.find((i) => i !== undefined)];
      let forced = false; // the last line starts after a <br>: the writer chose that break
      if (before) for (const br of el.querySelectorAll('br')) { const q = br.getBoundingClientRect(); if (Math.abs(q.y + q.height / 2 - (before.y + before.h / 2)) < before.h / 2) forced = true; }
      $.blocks.push({ sel: $.sel(el), sig: $.sig(el), text: B.words.map((w) => w.t).join(' '), count: B.words.length, lines: lines.map((L) => ({ words: L.words.length, chars: L.words.map((w) => w.t).join(' ').length, w: L.r - L.l })), last: last.words.map((w) => w.t).join(' '), split: last.words.some((w) => w.split), forced,
        run: first.i, size: first.size, heading: first.heading, cell: !!el.closest('td,th,button,label,nav,svg,pre,code,[role=button]') || el.localName === 'a', mixed: [...el.children].some((k) => /inline-|^(img|svg)$/.test(css(k).display) || /^(img|svg)$/.test(k.localName)), turned: first.turned });
    }
    const de = document.documentElement, wide = { over: Math.max(de.scrollWidth, document.scrollingElement.scrollWidth) - de.clientWidth, sel: null };
    const rootHides = [css(de).overflowX, css(document.body).overflowX].some((v) => v === 'hidden' || v === 'clip');
    if (wide.over > 1 && !rootHides) {
      let worst = null;
      for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.width < 1 || r.right + sx <= de.clientWidth + 1 || around(e).cuts.some((q) => q.el !== e && q.kx)) continue; if (!worst || r.right >= worst.right - 0.5) worst = { e, right: r.right, w: r.width }; }
      if (worst) { wide.sel = $.sel(worst.e); wide.w = Math.round(worst.w); }
    } else wide.over = 0;
    return { runs: $.runs, blocks: $.blocks, wide, page: { w: de.clientWidth, h: Math.max(de.scrollHeight, document.body.scrollHeight), view: innerHeight }, frames: frames.map((f) => { const r = f.getBoundingClientRect(); return { x: r.x + sx, y: r.y + sy, w: r.width, h: r.height, sel: $.sel(f) }; }), meta: !!document.querySelector('meta[name=viewport]'), inner: [...document.querySelectorAll('iframe')].filter((f) => seen(f) && f.offsetWidth > 2 && f.offsetHeight > 2).length };
  };

  // Is the text really on top where it sits? Separates vanished text from text behind something.
  $.onTop = (i) => { const el = $.els[i], w = $.runs[i].words[0]; el.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = $.ranges[i]?.getClientRects()[0] ?? el.getBoundingClientRect(); const hit = el.getRootNode().elementFromPoint(r.x + Math.min(w.w, r.width) / 2, r.y + r.height / 2); scrollTo(0, 0); return !!hit && (hit === el || el.contains(hit)); };
  $.show = (i) => { CSS.highlights.set('rp', new Highlight($.ranges[i])); };

  const CONTROLS = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=checkbox],[role=radio],[role=switch],[role=tab],[role=menuitem],[role=option]';
  $.controls = () => $.roots().flatMap((r) => [...r.querySelectorAll(CONTROLS)]).filter((e) => !e.matches(':disabled,[aria-disabled=true]') && !e.closest('[inert]') && e.getClientRects().length && seen(e.labels?.[0] ?? e));
  $.taps = () => {
    const out = [];
    for (const e of $.controls()) {
      const own = [...(e.labels ?? [])], mine = (h) => h && (e === h || e.contains(h) || own.some((l) => l.contains(h)));
      const r = e.getBoundingClientRect(), size = seen(e) ? { w: r.width, h: r.height } : { w: 0, h: 0 };
      // A link in running text is exempt: its height is the line's.
      let block = e;
      while (up(block) && css(block).display === 'inline') block = up(block);
      if (block !== e && (block.textContent.replace(e.textContent, '').match(/\p{L}/gu)?.length ?? 0) > 12 && css(e).display === 'inline') {
        const others = [...block.querySelectorAll('a,button')].reduce((s, a) => s.replace(a.textContent, ''), block.textContent);
        if ((others.match(/\p{L}/gu)?.length ?? 0) > 6) continue;
      }
      (own.length && (r.width < 3 || !seen(e)) ? own[0] : e).scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      const q = (own.length && (r.width < 3 || !seen(e)) ? own[0] : e).getClientRects()[0];
      if (!q || q.width < 3 || q.height < 3) continue;
      // Walk out from the middle to find the area that really takes the tap (label, padding, ::after).
      const cx = q.x + q.width / 2, cy = q.y + q.height / 2, root = e.getRootNode();
      if (!mine(root.elementFromPoint(cx, cy))) continue;
      const reach = (dx, dy) => { let n = 0; while (n < 24 && mine(root.elementFromPoint(cx + dx * (n + 1), cy + dy * (n + 1)))) n++; return n; };
      const L = reach(-1, 0), R = reach(1, 0), T = reach(0, -1), B = reach(0, 1);
      out.push({ sel: $.sel(e), sig: $.sig(e) + (e.type && e.localName === 'input' ? `[type=${e.type}]` : ''), text: (e.getAttribute('aria-label') || e.textContent || e.value || '').trim().slice(0, 40), w: Math.max(size.w, L + R + 1), h: Math.max(size.h, T + B + 1), cx: cx + scrollX, cy: cy + scrollY, home: e.localName === 'a' && /^(#(top)?|\.?\/|(\.\/)?index\.html)$/.test(e.getAttribute('href')), pinned: around(e).pinned });
    }
    scrollTo(0, 0);
    return out;
  };
  $.focusList = () => {
    const groups = new Map();
    for (const e of $.controls()) { if (e.tabIndex < 0) continue; const k = `${$.sig(e)}|${e.type ?? ''}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); }
    $.focusables = [...groups.values()].slice(0, 40);
    return $.focusables.map((g) => g.length);
  };
  $.focusBox = (i) => {
    document.activeElement?.blur?.();
    const e = $.focusables[i].find((k) => k.isConnected); // focusing an earlier one can redraw the page
    if (!e || !up(e)) return null;
    $.focusing = e;
    const r = (e.labels?.[0] && e.getBoundingClientRect().width < 30 ? e.labels[0] : e).getBoundingClientRect(), own = e.getBoundingClientRect(), p = up(e).getBoundingClientRect();
    if (own.right <= 0 || own.bottom + scrollY <= 0 || around(e).hidden && !e.labels?.length) return null; // a parked skip link
    const near = p.width < 700 && p.height < 400 ? [r, own, p] : [r, own];
    const x = Math.min(...near.map((q) => q.left)) - 12 + scrollX, y = Math.min(...near.map((q) => q.top)) - 12 + scrollY;
    return { x: Math.max(0, x), y: Math.max(0, y), w: Math.max(...near.map((q) => q.right)) + 12 + scrollX - Math.max(0, x), h: Math.max(...near.map((q) => q.bottom)) + 12 + scrollY - Math.max(0, y), sel: $.sel(e), sig: $.sig(e), text: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40) };
  };
  $.focus = () => { const e = $.focusing; e.focus({ preventScroll: true }); if (!(e.getRootNode().activeElement === e && e.matches(':focus-visible'))) return 'unsure'; const c = css(e); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0 && rgba(c.outlineColor)[3] > 0.1 ? 'outline' : 'compare'; };

  // Gaps between neighbours in one row or stack that differ by a couple of pixels.
  $.gaps = () => {
    const out = [];
    for (const p of document.querySelectorAll('body, body *')) {
      const c = css(p);
      if (p.namespaceURI.endsWith('svg') || p.children.length < 4 || !/flex|grid|block/.test(c.display) || !seen(p)) continue;
      const kids = [...p.children].filter((k) => seen(k) && !['absolute', 'fixed'].includes(css(k).position)).map((k) => ({ k: $.sig(k), r: k.getBoundingClientRect() })).filter((k) => k.r.width > 4 && k.r.height > 4);
      if (kids.length < 4 || new Set(kids.map((k) => k.k)).size > 1) continue;
      for (const [a, b, s] of [['top', 'bottom', 'left'], ['left', 'right', 'top']]) {
        if (kids.some((k, i) => i && k.r[a] < kids[i - 1].r[b] - 0.5) || kids.some((k) => Math.abs(k.r[s] - kids[0].r[s]) > 1)) continue;
        const g = kids.slice(1).map((k, i) => k.r[a] - kids[i].r[b]), lo = Math.min(...g), hi = Math.max(...g);
        if (hi - lo > 1.5 && hi - lo <= 4 && lo > 3 && hi / lo < 1.35) out.push({ sel: $.sel(p), gaps: g.map((v) => +v.toFixed(1)) });
      }
    }
    return out;
  };
  $.fonts = () => ({ bad: [...document.fonts].filter((f) => f.status === 'error').map((f) => f.family.replace(/["']/g, '')), web: [...new Set([...document.fonts].map((f) => f.family.replace(/["']/g, '')))] });
}

// ---- the review of one size ----

const clip = (s, n = 44) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const px = (n) => String(Math.round(n * 10) / 10);

async function reviewSize(browser, url, size, out) {
  const findings = [];
  const name = size.h ? `${size.w}x${size.h}` : String(size.w);
  const phone = !size.h && size.w < 700;
  const view = { w: size.w, h: size.h ?? (phone ? 844 : 900) };
  const add = (rule, level, sel, detail, extra = {}) => findings.push({ rule, level, size: name, selector: sel, detail, count: 1, ...extra, message: RULES[rule].message, source: RULES[rule].source });

  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (m, p) => browser.send(m, p, sessionId);
  const failed = [], requests = new Map();
  let loaded, busy = 0, quietSince = Date.now();
  const onLoad = new Promise((r) => { loaded = r; });
  const stop = browser.listen((m) => {
    if (m.sessionId !== sessionId) return;
    const p = m.params;
    if (m.method === 'Page.loadEventFired') loaded();
    if (m.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
    if (m.method === 'Network.requestWillBeSent') { if (!requests.has(p.requestId)) busy++; requests.set(p.requestId, p.request.url); quietSince = Date.now(); }
    if (m.method === 'Network.loadingFinished' || m.method === 'Network.loadingFailed') { busy = Math.max(0, busy - 1); quietSince = Date.now(); }
    if (m.method === 'Network.loadingFailed' && !p.canceled) failed.push({ type: p.type, url: requests.get(p.requestId) ?? '', why: p.errorText, reached: false });
    if (m.method === 'Network.responseReceived' && p.response.status >= 400) failed.push({ type: p.type, url: p.response.url, why: `HTTP ${p.response.status}`, id: p.requestId, reached: ![403, 407, 502, 503].includes(p.response.status) });
  });
  const run = async (fn, ...args) => {
    const r = await send('Runtime.evaluate', { expression: `(${fn})(${args.map((a) => JSON.stringify(a ?? null)).join(',')})`, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(`In the page: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
    return r.result.value;
  };
  let dpr = 2;
  const metrics = () => send('Emulation.setDeviceMetricsOverride', { width: view.w, height: view.h, deviceScaleFactor: dpr, mobile: false });
  const shoot = async (r, scale = 1) => Buffer.from((await send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, captureBeyondViewport: true, clip: { x: r.x, y: r.y, width: r.w, height: r.h, scale } })).data, 'base64');

  try {
    await Promise.all(['Page', 'Network', 'Runtime', 'DOM', 'CSS'].map((d) => send(`${d}.enable`)));
    await send('Page.setBypassCSP', { enabled: true }); // a strict policy would block the hidden-text pass
    await metrics();
    if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    const nav = await send('Page.navigate', { url });
    if (nav.errorText) throw new Error(`Could not open ${url}: ${nav.errorText}`);
    await within(onLoad, 20000);
    for (const end = Date.now() + 5000; Date.now() < end && (busy > 0 || Date.now() - quietSince < 300);) await sleep(50);
    const missed = failed.find((f) => f.id && f.id === nav.loaderId);
    if (missed) throw new Error(`Could not open ${url}: ${missed.why}`);
    if (!(await run('() => document.body?.localName === "body" && document.contentType.includes("html")'))) throw new Error(`${url} is not an HTML page`);
    // Scroll once so on-scroll reveals fire and lazy images load, then let motion finish.
    await run(`async () => { const step = innerHeight * 0.7; for (let y = 0; y < Math.min(document.documentElement.scrollHeight, ${MAX_HEIGHT}); y += step) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 70)); } scrollTo({ top: 0, left: 0, behavior: 'instant' }); await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 4000))]); }`);
    await sleep(700);
    await run(install, size.h ? size : null);
    await run('(s) => { __rp.style("rp-still", s); __rp.settle(); }', STILL);
    await sleep(150);
    const data = await run('() => __rp.collect()');
    const { runs, blocks, page, frames } = data;
    const boxed = !!size.h;
    const height = boxed && !frames.length ? view.h : Math.min(page.h, MAX_HEIGHT);
    const width = frames.length ? Math.max(page.w, ...frames.map((f) => f.x + f.w)) : page.w;
    if (width * height * 4 > 70e6) { dpr = 1; await metrics(); await sleep(150); }

    // Three passes over the same areas: text shown, hidden, shown again.
    const areas = frames.length ? frames.map((f) => ({ x: Math.max(0, f.x), y: Math.max(0, f.y), w: f.w, h: f.h })) : [];
    if (!areas.length) for (let y = 0; y < height; y += PART) areas.push({ x: 0, y, w: width, h: height - y < PART * 1.25 ? height - y : PART }), areas.at(-1).h > PART && (y = height);
    const shots = [], images = [];
    const pass = async () => { const o = []; for (const a of areas) o.push(await shoot(a)); return o; };
    const shown = await pass();
    if (areas.length > 1 && !frames.length) { const f = join(out, `${name}.png`); writeFileSync(f, await shoot({ x: 0, y: 0, w: width, h: height }, 1 / dpr)); images.push(f); }
    shown.forEach((b, i) => { const f = join(out, areas.length > 1 ? `${name}-${String(i + 1).padStart(2, '0')}.png` : `${name}.png`); writeFileSync(f, b); images.push(f); });
    await run('(s) => __rp.style("rp-hide", s)', HIDE);
    const hidden = await pass();
    await run('() => __rp.style("rp-hide", "")');
    const again = await pass();
    for (let i = 0; i < areas.length; i++) shots.push({ ...areas[i], shown: decodePng(shown[i]), hidden: decodePng(hidden[i]), again: decodePng(again[i]) });

    // Contrast, on the letters' own pixels.
    const low = new Map(), gone = [];
    let judged = 0;
    for (const r of runs) {
      r.painted = false;
      const look = (b) => {
        const sum = { good: 0, odd: 0, changed: 0, ratios: [], flat: 0, flatRatio: null };
        for (const s of shots) {
          const x = Math.max(b.l, s.x), y = Math.max(b.t, s.y), w = Math.min(b.r, s.x + s.w) - x, h = Math.min(b.b, s.y + s.h) - y;
          if (w <= 0 || h <= 0) continue;
          const j = judgeText(s.shown, s.hidden, s.again, { x: (x - s.x) * dpr, y: (y - s.y) * dpr, w: w * dpr, h: h * dpr }, r.color, r.alpha);
          for (const k of ['good', 'odd', 'changed']) sum[k] += j[k];
          for (const v of j.ratios) sum.ratios.push(v);
          if (j.flat >= sum.flat) { sum.flat = j.flat; sum.flatRatio = j.flatRatio; }
        }
        return sum;
      };
      if (r.vis.r - r.vis.l < 2 || r.vis.b - r.vis.t < 2) continue;
      const j = look(r.vis);
      r.painted = j.changed > 6 || r.gradient; // gradient text has no single color to judge
      if (r.off || r.blend || r.gradient || r.alpha < 0.05) continue;
      const large = r.size >= 24 || (r.size >= 18.66 && r.weight >= 700), need = large ? 3 : 4.5;
      if (j.changed <= 6) { if (j.flat > 0.9 && r.alpha > 0.4 && !r.cut) gone.push({ r, ratio: j.flatRatio }); continue; }
      // Letters that fade into the ground change no pixels, so check each word of the line for them.
      const lost = r.words.length > 1 && !r.cut ? r.words.filter((w) => { const k = look({ l: w.x, t: w.y, r: w.x + w.w, b: w.y + w.h }); return k.changed <= 4 && k.flat > 0.9; }) : [];
      if (lost.length && r.alpha > 0.4) gone.push({ r, ratio: j.flatRatio, words: lost.map((w) => w.t).join(' ') });
      if (j.good < 14 || j.odd > j.good * 0.5) continue; // too little to be sure
      judged++;
      const mid = quantile(j.ratios, 0.5), weak = quantile(j.ratios, 0.1);
      // The median decides on a flat ground. Over a texture, a weak tenth that misses a little is a
      // look (thin dark seams behind legible letters), and one that misses by a quarter is a fix.
      if (mid >= need - 0.05 && weak >= need * 0.92) continue;
      const key = `${r.sig}|${r.color}|${mid < need}|${r.aria}`;
      const g = low.get(key) ?? low.set(key, { n: 0, r, mid, weak, need, texts: [] }).get(key);
      g.n++;
      if (weak < g.weak) Object.assign(g, { r, mid, weak, need });
    }
    for (const g of [...low.values()].sort((a, b) => a.weak / a.need - b.weak / b.need)) add('contrast', g.r.aria || (g.mid >= g.need - 0.05 && g.weak >= g.need * 0.75) ? 'look' : 'fix', g.r.sel, `${g.mid < g.need ? `median ${g.mid.toFixed(1)}:1` : `weakest tenth ${g.weak.toFixed(1)}:1, median ${g.mid.toFixed(1)}:1`}, needs ${g.need}:1`, { text: g.r.text, count: g.n, at: [Math.round(g.r.x), Math.round(g.r.y)] });
    for (const g of gone.slice(0, 40)) if (await run('(i) => __rp.onTop(i)', g.r.i)) add('invisible-text', g.r.aria ? 'look' : 'fix', g.r.sel, `about ${g.ratio.toFixed(1)}:1${g.words ? `, words "${clip(g.words, 30)}"` : ''}`, { text: g.r.text, sig: g.r.sel, at: [Math.round(g.r.x), Math.round(g.r.y)] });

    // Clipping and edges, from where the letters really reach.
    for (const r of runs) {
      if (r.input || r.turned || r.moving || r.shaped) continue;
      const c = r.cut;
      if (c && !c.gone && c.kind === 'cut') {
        const least = c.axis === 'y' ? Math.max(2, r.size * 0.08) : 2.5;
        if (c.over < least) continue;
        const intended = r.aria || c.ellipsis || !c.own;
        add('clipped', intended ? 'look' : 'fix', r.sel, `${px(c.over)} px cut off ${c.axis === 'x' ? 'at the side' : 'at the top or bottom'} by ${c.by}${c.ellipsis ? ' (shortened on purpose?)' : ''}`, { text: r.text, sig: r.sig, at: [Math.round(r.x), Math.round(r.y)] });
        continue;
      }
      if (c || !r.painted) continue;
      const edge = r.frame ?? { l: 0, r: page.w, t: 0, b: boxed ? view.h : Infinity };
      const past = Math.max(edge.l - r.x, r.x + r.w - edge.r, r.frame || boxed ? Math.max(edge.t - r.inkT, r.inkB - edge.b) : 0);
      const inside = r.x + r.w > edge.l && r.x < edge.r && r.inkB > edge.t && r.inkT < edge.b;
      if (past > 2 && (inside || boxed) && !(data.wide.over > 1 && !r.frame && r.x >= edge.l)) // a page that is too wide is one finding, below
        add('outside', r.aria ? 'look' : 'fix', r.sel, `${px(past)} px past the edge`, { text: r.text, sig: r.sig, at: [Math.round(r.x), Math.round(r.y)] });
    }
    const hint = boxed ? '' : ' If this is a fixed canvas, run again with --size WxH.';
    if (data.wide.over > 1 && !frames.length) add('overflow', 'fix', data.wide.sel ?? 'html', `${px(data.wide.over)} px wider than ${page.w}${data.wide.w ? `; this element is ${data.wide.w} px wide` : ''}.${data.wide.w > page.w && data.wide.w >= 600 ? hint : ''}`);
    if (boxed && !frames.length && page.h > view.h + 1) add('overflow', 'fix', 'body', `the content is ${Math.round(page.h)} px tall in a ${view.h} px canvas`);

    // Overlap: only when the letters themselves meet, checked by drawing each text alone.
    const live = runs.filter((r) => r.painted && !r.input), pairs = [];
    const meet = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.inkB, b.inkB) - Math.max(a.inkT, b.inkT) > 1;
    for (let i = 0; i < live.length; i++) for (let k = i + 1; k < live.length; k++) { const a = live[i], b = live[k]; if (a.pinned === b.pinned && meet(a, b)) pairs.push([a, b]); }
    if (pairs.length) {
      await run('(s) => __rp.style("rp-hide", s)', HIDE + REVEAL);
      for (const [a, b] of pairs.slice(0, 60)) {
        const x = Math.max(0, Math.max(a.x, b.x) - 2), y = Math.max(0, Math.max(a.inkT, b.inkT) - 2);
        const box = { x, y, w: Math.min(a.x + a.w, b.x + b.w) + 2 - x, h: Math.min(a.inkB, b.inkB) + 2 - y };
        if (box.w < 2 || box.h < 2) continue;
        await run('() => CSS.highlights.clear()');
        const none = decodePng(await shoot(box)), masks = [];
        for (const r of [a, b]) { await run('(i) => __rp.show(i)', r.i); masks.push(decodePng(await shoot(box))); }
        let both = 0;
        for (let i = 0; i < none.data.length; i += none.ch) { const on = masks.map((m) => Math.abs(m.data[i] - none.data[i]) + Math.abs(m.data[i + 1] - none.data[i + 1]) + Math.abs(m.data[i + 2] - none.data[i + 2]) > 90); if (on[0] && on[1]) both++; }
        const area = both / dpr ** 2;
        if (area < 3) continue;
        const same = a.sel === b.sel;
        add('overlap', same || a.aria || b.aria ? 'look' : 'fix', a.sel, `${Math.round(area)} square px shared with ${same ? 'its own next line' : `${b.sel} "${clip(b.text, 24)}"`}`, { text: a.text, at: [Math.round(box.x), Math.round(box.y)] });
      }
      await run('() => { CSS.highlights.clear(); __rp.style("rp-hide", ""); }');
    }

    // Type: sizes in use, lone words, long lines.
    const sizes = new Map();
    for (const r of runs) if (r.painted) sizes.set(+r.size.toFixed(1), (sizes.get(+r.size.toFixed(1)) ?? 0) + r.text.length);
    const chars = [...sizes.values()].reduce((a, b) => a + b, 0), order = [...sizes].sort((a, b) => a[0] - b[0]);
    const tiers = [];
    for (const [s, n] of order) { const t = tiers.at(-1); if (t && s / t.from < 1.12) { t.n += n; if (n > t.most) Object.assign(t, { size: s, most: n }); } else tiers.push({ from: s, size: s, n, most: n }); }
    // Body is the size carrying the most characters among readable ones.
    const body = tiers.length ? tiers.reduce((a, b) => (b.n > a.n ? b : a)).size : 0, largest = order.length ? order.at(-1)[0] : 0;
    const ratio = body ? largest / body : 0;
    const spot = (b) => [Math.round(runs[b.run].x), Math.round(runs[b.run].y)];
    for (const b of blocks) {
      if (!runs[b.run].painted || b.turned) continue;
      const lens = b.lines.map((l) => l.chars), lead = b.size >= Math.max(20, body * 1.2);
      if (b.lines.length > 1 && b.lines.at(-1).words === 1 && !b.split) {
        const widest = Math.max(...b.lines.map((l) => l.w));
        if (b.lines.at(-1).w < widest * 0.62 && !/^(https?:|www\.|\S+@\S+)/.test(b.last)) {
          const strong = (b.heading || lead) && b.count > 2 && !b.forced && !b.cell && !b.mixed;
          add('lone-word', strong ? 'fix' : 'look', b.sel, `"${clip(b.last, 24)}" ends ${b.heading || lead ? 'a heading or lead' : 'a text'} of ${b.lines.length} lines${b.forced ? ' (after a line break in the source)' : ''}`, { text: b.text, sig: strong ? b.sel : 'lone', at: spot(b) });
        }
      }
      if (b.lines.length > 2 && !b.cell) { const typical = quantile(lens.slice(0, -1), 0.5); if (typical > 80) add('line-length', 'look', b.sel, `about ${typical} characters a line`, { text: b.text, sig: 'long', at: spot(b) }); }
    }

    for (const g of await run('() => __rp.gaps()')) add('near-equal', 'look', g.sel, `gaps of ${[...new Set(g.gaps.map(px))].join(', ')} px`);

    // Color and size, as a summary. The two prompts are questions, not faults.
    const color = colorOf(shots.map((s) => s.shown));
    const used = new Map();
    const there = await run('() => (__rp.els ?? []).map((e) => e.isConnected)'); // a page may redraw itself
    for (const r of runs) if (r.painted && there[r.i] && !used.has(r.family)) used.set(r.family, r);
    const faces = new Map(), missing = [];
    const fonts = await run('() => __rp.fonts()');
    await send('DOM.getDocument', { depth: 0 });
    for (const [family, r] of used) {
      const { result } = await send('Runtime.evaluate', { expression: `__rp.els[${r.i}]` });
      const { nodeId } = await send('DOM.requestNode', { objectId: result.objectId });
      const got = nodeId ? (await send('CSS.getPlatformFontsForNode', { nodeId })).fonts.sort((a, b) => b.glyphCount - a.glyphCount) : [];
      if (!got.length) continue;
      const first = family.split(',')[0].trim().replace(/["']/g, '');
      faces.set(got[0].isCustomFont ? first : got[0].familyName, got[0].isCustomFont);
      if (fonts.web.includes(first) && !got.some((f) => f.isCustomFont) && got[0].familyName !== first) missing.push({ first, r, now: got[0].familyName });
      else if (!fonts.web.includes(first) && !got.some((f) => f.isCustomFont || f.familyName.toLowerCase() === first.toLowerCase()) && !/^(-|system-ui|ui-|sans-serif|serif|monospace|cursive|fantasy|inherit|BlinkMac|Segoe|Helvetica|Arial|Roboto|SF |San Francisco|Georgia|Times|Courier|Verdana|Tahoma|Trebuchet|Menlo|Monaco|Consolas|Iowan|Palatino|Avenir|Charter|Cambria|Calibri|Aptos|Didot|Futura|Gill Sans|Optima|Baskerville|Hoefler|New York|Impact)/i.test(first)) missing.push({ first, r, now: got[0].familyName, local: true });
    }
    const fontFails = failed.filter((f) => f.type === 'Font' || (f.type === 'Stylesheet' && /font/i.test(f.url)));
    const offline = fontFails.length > 0 && fontFails.every((f) => !f.reached && /^https?:/.test(f.url));
    for (const m of missing) {
      const failure = fontFails.length || fonts.bad.includes(m.first);
      if (m.local && !failure) add('font', 'look', m.r.sel, `"${m.first}" is named first but is not loaded or installed here; showing ${m.now}`, { text: m.r.text });
      else if (offline) add('font', 'look', m.r.sel, `"${m.first}" could not be fetched from this machine (${fontFails[0].why}); showing ${m.now}. Judge type and line breaks again once it loads`, { text: m.r.text });
      else if (failure) add('font', 'fix', m.r.sel, `"${m.first}" failed to load${fontFails[0] ? ` (${fontFails[0].why})` : ''}; showing ${m.now}`, { text: m.r.text });
    }
    const words = blocks.reduce((n, b) => n + b.count, 0);
    if (color.saturated < 0.004) add('little-color', 'look', 'body', `${(color.saturated * 100).toFixed(1)}% of the area is saturated. Is that intended for this job?`);
    if (words > 25 && ratio < 1.5) add('flat-type', 'look', 'body', `largest text is ${px(largest)} px, body is ${px(body)} px. Is that intended for this job?`);

    // Tap targets.
    const taps = await run('() => __rp.taps()');
    const small = taps.filter((t) => Math.min(t.w, t.h) < 23.5);
    const near = (t) => taps.some((o) => {
      if (o === t || o.pinned !== t.pinned || (Math.abs(o.cx - t.cx) < 2 && Math.abs(o.cy - t.cy) < 2)) return false;
      if (Math.min(o.w, o.h) < 23.5) return Math.hypot(o.cx - t.cx, o.cy - t.cy) < 21.5;
      return Math.hypot(Math.max(0, Math.abs(o.cx - t.cx) - o.w / 2), Math.max(0, Math.abs(o.cy - t.cy) - o.h / 2)) < 10.5;
    });
    const tap = (list, level, what) => { if (!list.length) return; const e = list.reduce((a, b) => (Math.min(b.w, b.h) < Math.min(a.w, a.h) ? b : a)); add('tap-size', level, e.sel, `${what}, for example ${Math.round(e.w)} x ${Math.round(e.h)} px`, { text: e.text, count: list.length, at: [Math.round(e.cx - e.w / 2), Math.round(e.cy - e.h / 2)], more: [...new Set(list.map((t) => t.sig))].filter((s) => s !== e.sig).slice(0, 3) }); };
    // A tall strip (a chart column, a slider step) is easy to hit along its length, so it is only a look.
    const tight = small.filter((t) => near(t) && !(t.w >= 16 && t.h >= 60));
    tap(tight, phone ? 'fix' : 'look', 'under 24 px with a neighbour too close');
    tap(small.filter((t) => !tight.includes(t)), 'look', 'under 24 px');
    if (phone) tap(taps.filter((t) => !t.home && Math.min(t.w, t.h) >= 23.5 && Math.min(t.w, t.h) < 40), 'look', '24 to 40 px (about 44 is comfortable for a thumb)');

    // Focus: one control of each kind, pixels before and after keyboard focus.
    if (!phone) {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      const groups = await run('() => __rp.focusList()');
      for (let i = 0; i < groups.length; i++) {
        const box = await run('(i) => __rp.focusBox(i)', i);
        if (!box || box.w > 2000 || box.h > 1200) continue;
        const before = await shoot(box), how = await run('() => __rp.focus()');
        if (how !== 'compare') continue;
        const a = decodePng(before), b = decodePng(await shoot(box));
        let diff = 0;
        for (let k = 0; k < Math.min(a.data.length, b.data.length); k += a.ch) if (Math.abs(a.data[k] - b.data[k]) + Math.abs(a.data[k + 1] - b.data[k + 1]) + Math.abs(a.data[k + 2] - b.data[k + 2]) > 24) diff++;
        if (diff < 12 * dpr) add('focus', 'fix', box.sel, 'no visible change on keyboard focus', { text: box.text, count: groups[i], sig: 'focus' });
      }
    }
    if (phone && !data.meta && /^(file|https?):/.test(url)) add('viewport', 'look', 'head', 'no viewport meta tag, so a real phone will show the desktop layout shrunk');

    const summary = { textLines: runs.filter((r) => r.painted).length, contrastJudged: judged, controls: taps.length, faces: [...faces].map(([f, web]) => ({ name: f, web })), tiers: tiers.map((t) => t.size), body, largest, ratio: +ratio.toFixed(1), saturated: color.saturated, hues: color.hues };
    if (boxed) summary.margins = (frames.length ? frames : [{ x: 0, y: 0, w: view.w, h: view.h }]).map((f) => {
      const on = runs.filter((r) => r.painted && !r.turned && r.x + r.w > f.x && r.x < f.x + f.w && r.inkB > f.y && r.inkT < f.y + f.h);
      return on.length ? { left: Math.round(Math.min(...on.map((r) => r.x)) - f.x), top: Math.round(Math.min(...on.map((r) => r.inkT)) - f.y), right: Math.round(f.x + f.w - Math.max(...on.map((r) => r.x + r.w))), bottom: Math.round(f.y + f.h - Math.max(...on.map((r) => r.inkB))) } : null;
    });
    const note = [];
    if (page.h > MAX_HEIGHT && !frames.length) note.push(`only the first ${MAX_HEIGHT} px of ${Math.round(page.h)} were measured`);
    if (!summary.textLines) note.push('no visible text was found, so the text checks did not run (text drawn in an image or a canvas is not read)');
    if (data.inner) note.push(`${data.inner} embedded frame${data.inner > 1 ? 's were' : ' was'} not measured`);
    if (note.length) summary.note = note.join('; ');
    return { size: name, images, findings: group(findings), summary };
  } finally {
    stop();
    await browser.send('Target.closeTarget', { targetId }).catch(() => {});
  }
}

// One line per cause: same rule, level and kind of element become one finding with a count.
export function group(list) {
  const by = new Map();
  for (const { sig, ...f } of list) {
    const key = sig ? `${f.rule}|${f.level}|${sig}` : Symbol('one');
    const g = by.get(key);
    if (!g) { by.set(key, { ...f }); continue; }
    g.count += f.count;
    if ((g.more ??= []).length < 3 && f.selector !== g.selector && !g.more.includes(f.selector)) g.more.push(f.selector);
  }
  return [...by.values()].sort((a, b) => (a.level === b.level ? 0 : a.level === 'fix' ? -1 : 1));
}

export function parseSizes(list) {
  return list.flatMap((s) => s.split(',')).map((s) => {
    const m = s.trim().toLowerCase().match(/^(\d{2,5})(?:x(\d{2,5}))?$/);
    if (!m) throw new Error(`Bad --size "${s}". Use a width (390) or a canvas (1080x1350).`);
    return m[2] ? { w: +m[1], h: +m[2] } : { w: +m[1] };
  });
}

export async function reviewPage(target, { sizes = [{ w: 1440 }, { w: 390 }], out, browser, noSandbox } = {}) {
  let url = target;
  if (!/^(https?|file|data):/i.test(target)) {
    const [, path, tail] = existsSync(target) ? [0, target, ''] : target.match(/^([^?#]*)(.*)$/s);
    if (!existsSync(path)) throw new Error(`No such file: ${path}`);
    url = pathToFileURL(realpathSync(path)).href + tail;
  }
  const bin = findBrowser(browser);
  if (out) mkdirSync(out, { recursive: true });
  const dir = out ? resolve(out) : mkdtempSync(join(tmpdir(), 'review-page-'));
  const b = await launch(bin, noSandbox);
  try {
    const pages = [];
    for (const s of sizes) pages.push(await reviewSize(b, url, s, dir));
    const all = pages.flatMap((p) => p.findings);
    return { target: url, out: dir, fix: all.filter((f) => f.level === 'fix').length, look: all.filter((f) => f.level === 'look').length, pages, next: CLOSING };
  } finally { await b.close(); }
}

export function print(r) {
  const lines = [];
  for (const p of r.pages) {
    lines.push(`${p.size}${/x/.test(p.size) ? '' : ' px'}  ${p.images[0]}${p.images.length > 1 ? `  (${p.images.length} images; crops end in -01 to -${String(p.images.length - (/-01\.png$/.test(p.images[0]) ? 0 : 1)).padStart(2, '0')})` : ''}`);
    for (const f of p.findings) {
      const quote = f.text ? `  "${clip(f.text)}"` : '';
      lines.push(`${f.level.toUpperCase().padEnd(5)} ${f.rule.padEnd(14)} ${f.count > 1 ? `${f.count} x  ` : ''}${f.selector}${quote}  ${f.detail}${f.more?.length ? `  [also ${f.more.map((m) => clip(m, 60)).join(', ')}]` : ''}`);
    }
    if (!p.findings.length && p.summary.textLines) lines.push('Nothing measured is out of range.');
    const s = p.summary;
    lines.push(`SUMMARY  ${s.textLines} text lines, ${s.contrastJudged} judged for contrast, ${s.controls} controls. Faces: ${s.faces.map((f) => f.name).join(', ') || 'none'}. Sizes: ${s.tiers.map(px).join(' / ')} px, body ${px(s.body)}, largest is ${s.ratio} x body. Saturated area: ${Math.round(s.saturated * 100)}%${s.hues.length ? ` (${s.hues.map((h) => h.name).join(', ')})` : ''}${s.margins ? `. Text to edge, left/top/right/bottom: ${s.margins.map((m) => (m ? `${m.left}/${m.top}/${m.right}/${m.bottom}` : 'no text')).join('; ')} px` : ''}.${s.note ? ` Note: ${s.note}.` : ''}`, '');
  }
  lines.push(`${r.fix} to fix, ${r.look} to look at. ${r.next}`);
  return lines.join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(resolve(process.argv[1]))) {
  const args = process.argv.slice(2), opts = {}, sizes = [], targets = [];
  let json = false, warnOnly = false;
  try {
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      const val = () => { if (i + 1 >= args.length) throw new Error(`${a} needs a value`); return args[++i]; };
      if (a === '--json') json = true;
      else if (a === '--warn-only') warnOnly = true;
      else if (a === '--no-sandbox') opts.noSandbox = true;
      else if (a === '--size') sizes.push(val());
      else if (a === '--out') opts.out = val();
      else if (a === '--browser') opts.browser = val();
      else if (a.startsWith('--')) throw new Error(`Unknown option ${a}`);
      else targets.push(a);
    }
    if (targets.length !== 1) throw new Error('Give exactly one HTML file or URL');
    if (sizes.length) opts.sizes = parseSizes(sizes);
  } catch (e) {
    console.error(`${e.message}\nusage: node review-page.mjs [--size W|WxH]... [--out DIR] [--browser PATH] [--no-sandbox] [--json] [--warn-only] <file.html|url>`);
    process.exit(2);
  }
  try {
    const r = await reviewPage(targets[0], opts);
    console.log(json ? JSON.stringify(r, null, 2) : print(r));
    process.exitCode = r.fix && !warnOnly ? 1 : 0;
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
