#!/usr/bin/env node
// design-taste lint: a no-model scan of HTML, CSS and JSX-style files for the
// measurable subset of the dealbreakers and accessibility floors.
// It finds evidence of a default nobody chose; it does not judge taste.
// Zero dependencies. Usage: node lint.mjs [--json] [--warn-only] <file|dir> ...
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const EXT = new Set(['.html', '.htm', '.css', '.jsx', '.tsx', '.vue', '.svelte']);
const SKIP = new Set(['node_modules', '.git', 'dist', 'build']);

// severity: blocker = a dealbreaker; a11y-floor = a WCAG 2.x Level A or AA failure (both
//           fail the scan; neither is a critique BLOCK by itself); warn = a default
// source:   where the rule lives in the skill
const RULES = {
  'pure-black-on-white': { severity: 'blocker', source: 'principles/color.md (R083)', message: 'Pure black text on a pure white ground vibrates. Use a warm off-black ink on an off-white ground.' },
  'justified-text': { severity: 'blocker', source: 'SKILL.md dealbreakers', message: 'Justified text creates rivers. Set flush left, ragged right.' },
  'italic-heading': { severity: 'blocker', source: 'SKILL.md dealbreakers', message: 'Italic emphasis in headings (especially display serifs) is a dealbreaker. Emphasize with weight.' },
  'tracked-lowercase': { severity: 'blocker', source: 'SKILL.md dealbreakers', message: 'Letterspaced lowercase. Tracking belongs to small all-caps metadata only.' },
  'focus-outline-removed': { severity: 'a11y-floor', source: 'SKILL.md interface floor and non-negotiable 1 (focus-ring contrast)', message: 'Focus outline removed with no replacement. Keyboard focus must stay visible.' },
  'img-missing-alt': { severity: 'a11y-floor', source: 'SKILL.md interface floor; ui-craft.md accessibility baseline', message: 'Image has no alt attribute. Use descriptive alt, or alt="" if decorative.' },
  'positive-tabindex': { severity: 'warn', source: 'SKILL.md interface floor (reading order equals DOM order); WCAG 2.4.3 fails only if the order stops making sense', message: 'Positive tabindex reorders keyboard focus. Check the tab order still follows the reading order.' },
  'placeholder-content': { severity: 'blocker', source: 'SKILL.md content looks real (R171)', message: 'Generic filler (lorem ipsum, a stock person name, Acme). Use specific, realistic content and list invented claims in the delivery note.' },
  'transition-all': { severity: 'warn', source: 'process-and-critique.md review passes', message: '`transition: all` animates properties nobody chose. Name the properties.' },
  'no-reduced-motion': { severity: 'warn', source: 'ui-craft.md accessibility baseline (WCAG 2.3.3 is AAA, beyond AA)', message: 'Animation or transition with no prefers-reduced-motion variant. Not required for WCAG AA; a house default.' },
  'glass-blur': { severity: 'warn', source: 'SKILL.md explicit-request list', message: 'backdrop-filter (glassmorphism) is explicit-request only. If requested, ship an opaque fallback and check contrast.' },
  'gradient-text': { severity: 'warn', source: 'SKILL.md explicit-request list', message: 'Gradient headline text is explicit-request only.' },
  'glow-shadow': { severity: 'warn', source: 'principles/material-texture-surface.md', message: 'Zero-offset glow. Shadows should establish depth: subtle, neutral, offset.' },
  'pills-everywhere': { severity: 'warn', source: 'principles/negative-constraints.md (R085)', message: 'Pill radius on many rules. When everything is a pill, shape stops carrying meaning.' },
  'emoji-as-icon': { severity: 'warn', source: 'SKILL.md dealbreakers', message: 'Emoji inside a control or heading where an icon belongs.' },
  'placeholder-as-label': { severity: 'warn', source: 'ui-craft.md forms', message: 'Input with a placeholder and no label element. A placeholder is an example, not a label.' },
  'missing-lang': { severity: 'warn', source: 'ui-craft.md accessibility baseline', message: '<html> has no lang attribute.' },
  // Mechanical dealbreakers moved from prose to code (v2.16.0). Thresholds marked `default` are the scanner's, not a validated round.
  'straight-quotes': { severity: 'blocker', source: 'SKILL.md dealbreakers (straight quotes)', message: 'Straight quote or apostrophe in visible text. Use curly quotes (\u201c \u201d \u2018 \u2019).' },
  'hyphen-as-dash': { severity: 'blocker', source: 'SKILL.md dealbreakers (hyphens for dashes)', message: 'Hyphen standing in for a dash. Use an em dash (\u2014) or en dash (\u2013).' },
  'faux-bold': { severity: 'blocker', source: 'SKILL.md dealbreakers (faux bold)', message: 'Bold weight requested from a web font loaded with no heavy face, so the browser fakes it. Load the real weight or set font-synthesis: none.' },
  'faux-italic': { severity: 'blocker', source: 'SKILL.md dealbreakers (faux italic)', message: 'Italic requested from a web font loaded with no italic face, so the browser slants the roman. Load the real italic, or emphasize with weight.' },
  'faked-outline': { severity: 'blocker', source: 'SKILL.md dealbreakers (faked outline strokes)', message: 'text-stroke fakes an outline. Outline styles come only from a real outline font.' },
  'stretched-type': { severity: 'blocker', source: 'SKILL.md dealbreakers (stretched type)', message: 'Non-uniform scale on text distorts the letterforms. Use a real width (condensed or extended face, font-stretch) instead.' },
  'all-caps-body': { severity: 'blocker', source: 'SKILL.md dealbreakers (all-caps body)', message: 'Uppercase on running text. Caps belong to short labels and the smallest tracked metadata tier.' },
  'cramped-leading': { severity: 'blocker', source: 'SKILL.md dealbreakers (cramped body leading); principles/typography.md (R029)', message: 'Body line-height below 1.25. Running text needs moderate, even leading (threshold is `default`).' },
  'full-grid-table': { severity: 'blocker', source: 'SKILL.md dealbreakers (full-grid table borders)', message: 'Borders on every side of every cell. Separate rows with hairlines and let alignment make the columns.' },
  'too-many-typefaces': { severity: 'blocker', source: 'SKILL.md dealbreakers (too many typefaces); validation queue 8', message: 'Four or more typefaces in use. Keep to two, three at most (the three-face cap is still open in the queue).' },
  'centered-paragraph': { severity: 'warn', source: 'SKILL.md dealbreakers (long centered paragraphs) and explicit-request list (fully centered layouts)', message: 'Running text centered. Fine for a line or two; longer paragraphs read flush left. Render and check the length.' },
  'instant-hover': { severity: 'warn', source: 'SKILL.md dealbreakers (instant color-only hover states)', message: 'Hover changes color with no transition. Ease the change so the state reads as a response.' },
  'near-duplicate-colors': { severity: 'warn', source: 'principles/color.md (R057)', message: 'Two chromatic colors almost the same. Match exactly or contrast clearly (state colors such as :hover are ignored).' },
  'overshoot-easing': { severity: 'warn', source: 'SKILL.md motion defaults (direct motion, no overshoot); Playful register allows spring', message: 'cubic-bezier overshoots (a y value outside 0 to 1). Overshoot is for the Playful register only.' },
};

// Opaque color -> #rrggbb, or null (translucent colors depend on what is behind them).
const HEX = (v) => {
  v = v.trim().toLowerCase();
  if (v === 'white') return '#ffffff';
  if (v === 'black') return '#000000';
  const rgb = v.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[,/]\s*(?:1|1\.0+|100%)\s*)?\)$/);
  if (rgb) return '#' + rgb.slice(1, 4).map((n) => Math.min(255, +n).toString(16).padStart(2, '0')).join('');
  const m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})(f{1,2})?$/);
  if (!m || (m[2] && m[1].length / 3 !== m[2].length)) return null;
  return m[1].length === 3 ? '#' + m[1].split('').map((c) => c + c).join('') : '#' + m[1];
};

function lineOf(text, index) {
  let n = 1;
  for (let i = 0; i < index && i < text.length; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}

// Pull CSS out of a file: whole .css files, <style> blocks, and style="" attributes.
function cssChunks(file, text) {
  const chunks = [];
  if (extname(file).toLowerCase() === '.css') chunks.push({ css: text, offset: 0 });
  for (const m of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) chunks.push({ css: m[1], offset: m.index + m[0].indexOf(m[1]) });
  for (const m of text.matchAll(/style=("([^"]*)"|'([^']*)')/gi)) {
    const body = m[2] ?? m[3] ?? '';
    chunks.push({ css: `x{${body}}`, offset: m.index, inline: true });
  }
  return chunks;
}

// Parse CSS into flat rules. Handles strings, url(...), at-rules and native nesting ("&:hover" inside ".card").
function blocks(chunk) {
  const out = [];
  const css = chunk.css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
  const stack = [];
  let start = 0;
  let paren = 0;
  const declare = (text) => {
    const rule = stack.at(-1)?.rule;
    const i = text.indexOf(':');
    if (!rule || i < 1) return;
    const name = text.slice(0, i).trim().toLowerCase();
    const value = text.slice(i + 1).replace(/\s*!\s*important\s*$/i, '').trim().toLowerCase();
    rule.decls[name] = value;
    rule.raw += `${name}:${value};`;
  };
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '"' || c === "'") {
      for (i++; i < css.length && css[i] !== c && css[i] !== '\n'; i++) if (css[i] === '\\') i++;
    } else if (c === '(') paren++;
    else if (c === ')') paren = Math.max(0, paren - 1);
    else if (c === ';' && !paren) {
      declare(css.slice(start, i));
      start = i + 1;
    } else if (c === '{') {
      const text = css.slice(start, i);
      const own = text.trim().toLowerCase();
      const parent = stack.at(-1)?.selector ?? '';
      let selector = own;
      if (own.startsWith('@') && !own.startsWith('@font-face')) selector = parent; // @media, @layer, @supports, @keyframes
      else if (parent && !own.startsWith('@')) {
        selector = splitList(parent).flatMap((p) => splitList(own).map((o) => (o.includes('&') ? o.replaceAll('&', p) : `${p} ${o}`))).join(', ');
      }
      const rule = { selector, decls: {}, raw: '', index: chunk.inline ? chunk.offset : chunk.offset + start + (text.length - text.trimStart().length) };
      stack.push({ selector, rule });
      if (selector) out.push(rule);
      start = i + 1;
      paren = 0;
    } else if (c === '}') {
      declare(css.slice(start, i));
      stack.pop();
      start = i + 1;
      paren = 0;
    }
  }
  return out;
}

// Split a selector list on top-level commas, so ":is(a, b)" stays whole.
function splitList(selector) {
  return selector.split(/,(?![^(]*\))/).map((x) => x.trim()).filter(Boolean);
}

const isKeyframe = (selector) => splitList(selector).every((x) => /^(from|to|[\d.]+%)$/.test(x));

// ---- helpers for the v2.16.0 rules ----

const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+|-apple-system|blinkmacsystemfont|emoji|math|fangsong|inherit|initial|unset|revert|segoe ui|apple color emoji|segoe ui emoji|noto color emoji)$/;
const BODY_TEXT = /^(body|p|li|blockquote|dd|td|article|main)(?![\w-])|\.(body|copy|prose|lede|lead|paragraph|text)(?![\w-])/;

const items = splitList;
// The last compound of a selector item: "main .card > p.copy" -> "p.copy".
const lastCompound = (item) => item.split(/[\s>+~]+/).filter(Boolean).pop() ?? '';

function resolveVars(value, vars, depth = 0) {
  if (!value || depth > 5) return value;
  return value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]*))?\)/g, (_, name, fb) => resolveVars(vars[name] ?? fb ?? '', vars, depth + 1));
}

const firstFamily = (value) => (value ?? '').split(',')[0].trim().replace(/^["']|["']$/g, '').toLowerCase();

function weightOf(v) {
  if (!v) return null;
  if (v === 'normal') return 400;
  if (v === 'bold') return 700;
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
}

// Faces a page actually loads: @font-face blocks plus Google Fonts URLs.
// Returns Map(family -> [{ min, max, italic }]); a family absent from the map is unknown (system or unloaded) and never flagged.
function loadedFaces(text, all) {
  const faces = new Map();
  const put = (family, min, max, italic) => {
    if (!family) return;
    if (!faces.has(family)) faces.set(family, []);
    faces.get(family).push({ min, max, italic });
  };
  for (const b of all) {
    if (!b.selector.startsWith('@font-face')) continue;
    const fam = firstFamily(b.decls['font-family']);
    const w = (b.decls['font-weight'] ?? '400').split(/\s+/).map(weightOf).filter((x) => x !== null);
    const italic = /italic|oblique/.test(b.decls['font-style'] ?? '');
    put(fam, w[0] ?? 400, w[1] ?? w[0] ?? 400, italic);
  }
  for (const m of text.matchAll(/fonts\.googleapis\.com\/css2?\?[^"')\s>]+/gi)) {
    for (const spec of m[0].split(/[?&](?:amp;)?family=/i).slice(1)) {
      let raw = spec.split('&')[0];
      try { raw = decodeURIComponent(raw); } catch { /* keep the raw spec */ }
      const [rawName, axes] = raw.split(':');
      const fam = rawName.replace(/\+/g, ' ').trim().toLowerCase();
      if (!axes) { put(fam, 400, 400, false); continue; }
      if (axes.includes('@')) {
        const [names, tuples] = axes.split('@');
        const keys = names.split(',');
        for (const t of tuples.split(';')) {
          const vals = t.split(',');
          const ital = keys.includes('ital') ? vals[keys.indexOf('ital')] === '1' : false;
          const wv = keys.includes('wght') ? vals[keys.indexOf('wght')] : '400';
          const [lo, hi] = (wv ?? '400').split('..').map(Number);
          put(fam, lo, hi ?? lo, ital);
        }
      } else {
        for (const v of axes.split(',')) {
          const w = parseInt(v, 10) || (/bold/.test(v) ? 700 : 400);
          put(fam, w, w, /i(talic)?$/.test(v));
        }
      }
    }
  }
  return faces;
}

// sRGB hex -> CIELAB, for the near-duplicate check.
function lab(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const xyz = [
    (c[0] * 0.4124 + c[1] * 0.3576 + c[2] * 0.1805) / 0.95047,
    c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722,
    (c[0] * 0.0193 + c[1] * 0.1192 + c[2] * 0.9505) / 1.08883,
  ].map((v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116));
  return [116 * xyz[1] - 16, 500 * (xyz[0] - xyz[1]), 200 * (xyz[1] - xyz[2])];
}

// Visible text of an HTML file with code, scripts, styles and comments blanked out (offsets preserved).
// The <title> is kept for the quote check but dropped for the dash check: a separator hyphen in a tab title is convention.
function visibleText(text, dashes = false) {
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  return text
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/<(script|style|code|pre|kbd|samp|textarea)\b[\s\S]*?<\/\1>/gi, blank)
    .replace(/<title\b[\s\S]*?<\/title>/gi, (m) => (dashes ? blank(m) : m))
    .replace(/<[a-z!\/](?:[^>"']|"[^"]*"|'[^']*')*>/gi, blank);
}

// Markup with comments and script bodies blanked out (offsets preserved), for the tag checks.
function markupOnly(file, text) {
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  const out = text.replace(/<!--[\s\S]*?-->/g, blank);
  if (/\.[jt]sx$/i.test(file)) return out.replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, blank);
  return out.replace(/<script\b[\s\S]*?<\/script>/gi, blank);
}

// A whole opening tag, including attributes that contain ">" (quoted, or a JSX expression such as {() => go()}).
const openTag = (names) => new RegExp(`<(?:${names})\\b(?:[^>"'{]|"[^"]*"|'[^']*'|\\{(?:[^{}]|\\{(?:[^{}]|\\{[^{}]*\\})*\\})*\\})*>`, 'gi');
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("[^"]*"|'[^']*'|\\{[^}]*\\}|[^\\s>]+)`, 'i'));
  return m ? m[1].replace(/^["']|["']$/g, '') : null;
};

// Rules that remove the focus outline without a visible replacement in the same file.
const FOCUS = /:focus(-visible|-within)?(?![\w-])/;
const FOCUSABLE = /^(\*|a|button|input|select|textarea|summary)(?![\w-])/;
function removedOutlines(rules) {
  const shown = (v) => v !== undefined && !/^(none|0(px)?|transparent)(\s|$)/.test(v);
  const cue = (d) => (d['box-shadow'] && d['box-shadow'] !== 'none') || [d['outline'], d['border'], d['border-color'], d['border-bottom'], d['border-bottom-color']].some(shown);
  const base = (item) => item.replace(/::[\w-]+/g, '').replace(/:focus(-visible|-within)?(?![\w-])/g, '').replace(/^\*(?=.)/, '').trim() || '*';
  const cues = rules.filter((b) => FOCUS.test(b.selector) && cue(b.decls))
    .flatMap((b) => items(b.selector).filter((i) => FOCUS.test(i)).map((i) => ({ base: base(i), within: i.includes(':focus-within') })));
  const out = [];
  for (const b of rules) {
    const d = b.decls;
    if (!/^(none|0(px)?)(\s|$)/.test(d['outline'] ?? d['outline-style'] ?? d['outline-width'] ?? '') || cue(d)) continue;
    const bad = items(b.selector).some((i) => {
      if (/:focus:not\(\s*:focus-visible\s*\)/.test(i)) return false; // mouse focus only; keyboard focus keeps its ring
      const own = base(i);
      if (cues.some((c) => c.base === own || c.within)) return false;
      if (FOCUS.test(i)) return true;
      // On a resting rule any page-wide focus style still wins, and a reset on * is judged by whether a focus style exists at all.
      return FOCUSABLE.test(lastCompound(i)) && !cues.some((c) => c.base === '*' || own === '*' || c.base.startsWith(own));
    });
    if (bad) out.push(b);
  }
  return out;
}

export function lintText(file, text) {
  const findings = [];
  const add = (rule, index, detail) => findings.push({ rule, ...RULES[rule], file, line: lineOf(text, index), detail });
  let pills = 0;
  let pillAt = 0;
  let hasMotion = false;
  let motionAt = 0;

  const all = cssChunks(file, text.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '))).flatMap(blocks);
  // First definition wins, so a dark theme that redefines a variable does not hide the default theme.
  const vars = {};
  for (const b of all) for (const [k, v] of Object.entries(b.decls)) if (k.startsWith('--')) vars[k] ??= v;
  for (const b of removedOutlines(all)) add('focus-outline-removed', b.index, b.selector);
  for (const b of all) {
    const d = b.decls;
    const color = HEX(resolveVars(d['color'] ?? '', vars));
    const bg = HEX(resolveVars(d['background-color'] ?? d['background'] ?? '', vars));
    if (color === '#000000' && bg === '#ffffff') add('pure-black-on-white', b.index, b.selector);
    if (d['text-align'] === 'justify') add('justified-text', b.index, b.selector);
    if (/(^|[\s,>])h[1-4]\b/.test(b.selector) && d['font-style'] === 'italic') add('italic-heading', b.index, b.selector);
    const ls = d['letter-spacing']?.match(/^(-?[\d.]+)(em|px|rem)$/);
    if (ls && parseFloat(ls[1]) >= (ls[2] === 'px' ? 1 : 0.05) && !/uppercase|small-caps/.test(`${d['text-transform'] ?? ''} ${d['font-variant'] ?? ''} ${d['font-variant-caps'] ?? ''}`)) {
      add('tracked-lowercase', b.index, `${b.selector} letter-spacing:${d['letter-spacing']}`);
    }
    if (/transition(-property)?\s*:\s*all\b/.test(b.raw)) add('transition-all', b.index, b.selector);
    if (/(^|[;\s])(animation(-name)?|transition)\s*:/.test(' ' + b.raw) && !hasMotion) { hasMotion = true; motionAt = b.index; }
    if (d['backdrop-filter'] || d['-webkit-backdrop-filter']) add('glass-blur', b.index, b.selector);
    if (d['background-clip'] === 'text' || d['-webkit-background-clip'] === 'text') add('gradient-text', b.index, b.selector);
    if (/box-shadow\s*:\s*0(?:px)?\s+0(?:px)?\s+(?:0?\.\d*[1-9]|[1-9])/.test(b.raw)) add('glow-shadow', b.index, b.selector);
    if (/border-radius\s*:\s*(9999|999|50)\w*/.test(b.raw) && !/%/.test(d['border-radius'] ?? '')) { pills++; pillAt ||= b.index; }
  }

  // ---- v2.16.0: mechanical dealbreakers ----
  const famOf = (d) => {
    let v = d['font-family'];
    if (!v && d['font']) v = d['font'].match(/[\d.]+(?:px|rem|em|%|pt)(?:\s*\/\s*[\d.]+\w*)?\s+(.+)$/)?.[1];
    return firstFamily(resolveVars(v, vars));
  };
  const isState = (sel) => /:(hover|active|focus|focus-visible|focus-within|visited)\b/.test(sel);
  const rules = all.filter((b) => !b.selector.startsWith('@font-face') && !isKeyframe(b.selector));
  let pageFamily = '';
  const used = new Map();
  for (const b of rules) {
    const fam = famOf(b.decls);
    if (!fam) continue;
    if (!GENERIC.test(fam) && !used.has(fam)) used.set(fam, b.index);
    if (items(b.selector).some((i) => /^(html|body|:root)$/.test(i))) pageFamily = fam;
  }
  if (used.size >= 4) add('too-many-typefaces', [...used.values()][3], [...used.keys()].join(', '));

  const isSmall = (d) => {
    const fs = d['font-size'] ?? '';
    const m = fs.match(/^([\d.]+)(px|rem|em)$/);
    return /small/.test(fs) || (m && parseFloat(m[1]) <= (m[2] === 'px' ? 14 : 0.875));
  };
  const leading = (d) => {
    const v = d['line-height'] ?? d['font']?.match(/\/\s*([\d.]+\w*%?)/)?.[1];
    const m = v?.match(/^([\d.]+)(px|em|rem|%)?$/);
    if (!m) return null;
    const n = parseFloat(m[1]);
    if (!m[2] || m[2] === 'em') return n;
    if (m[2] === '%') return n / 100;
    // An absolute line-height only means something against the font size (1rem = 16px).
    const fs = (d['font-size'] ?? d['font']?.match(/([\d.]+(?:px|rem))\s*\//)?.[1] ?? '').match(/^([\d.]+)(px|rem)$/);
    if (!fs) return null;
    return (n * (m[2] === 'rem' ? 16 : 1)) / (parseFloat(fs[1]) * (fs[2] === 'rem' ? 16 : 1));
  };
  const transitions = (d, prop) => {
    const t = `${d['transition'] ?? ''},${d['transition-property'] ?? ''}`;
    if (/^\s*none\s*,\s*$/.test(t)) return false;
    return t.split(',').some((seg) => {
      const first = seg.trim().split(/\s+/)[0];
      if (!first) return false;
      if (first === 'all' || /^[\d.]+m?s$|^(ease|linear|cubic-bezier|steps)/.test(first)) return true;
      return first === prop || (prop.startsWith('background') && first.startsWith('background')) || (prop.startsWith('border') && first.startsWith('border'));
    });
  };
  const TEXTISH = /^(h[1-6]|p|span|a|label|li|blockquote|em|strong|button)(?![\w-])|\.(title|headline|heading|display|word|letters?|text)(?![\w-])/;

  for (const b of rules) {
    const d = b.decls;
    const its = items(b.selector);
    const textItems = its.filter((i) => BODY_TEXT.test(lastCompound(i)));
    if (d['text-transform'] === 'uppercase' && textItems.length && !isSmall(d) && !d['letter-spacing']) add('all-caps-body', b.index, b.selector);
    const lh = leading(d);
    if (lh !== null && lh < 1.25 && textItems.length) add('cramped-leading', b.index, `${b.selector} line-height:${d['line-height'] ?? d['font']}`);
    if (d['text-align'] === 'center' && textItems.length) add('centered-paragraph', b.index, b.selector);
    if (its.some((i) => /^(td|th)(?![\w-])/.test(lastCompound(i)))) {
      const on = (v) => v && !/^(none|0)(\s|$)/.test(v);
      if (on(d['border']) || (on(d['border-left']) && on(d['border-right']))) add('full-grid-table', b.index, b.selector);
    }
    const stroke = d['-webkit-text-stroke'] ?? d['text-stroke'] ?? d['-webkit-text-stroke-width'];
    if (stroke && !/^(0|none)(\w*)(\s|$)/.test(stroke)) add('faked-outline', b.index, b.selector);
    const tf = d['transform'] ?? '';
    const sc = tf.match(/scale\(\s*([\d.]+)\s*,\s*([\d.]+)\s*\)/);
    if ((/scale[xy]\(/.test(tf) || (sc && sc[1] !== sc[2])) && its.some((i) => TEXTISH.test(lastCompound(i)))) add('stretched-type', b.index, `${b.selector} ${tf}`);
    for (const m of b.raw.matchAll(/cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/g)) {
      const y1 = +m[2], y2 = +m[4];
      if (y1 < 0 || y1 > 1 || y2 < 0 || y2 > 1) { add('overshoot-easing', b.index, m[0]); break; }
    }
    for (const it of its.filter((i) => /:hover\b/.test(i))) {
      const changed = ['color', 'background', 'background-color', 'border-color', 'fill'].filter((p) => d[p]);
      if (!changed.length) continue;
      const base = it.replace(/:hover\b/g, '').trim();
      const eased = (p) => transitions(d, p) || rules.some((o) => items(o.selector).some((i) => i === base || i === '*') && transitions(o.decls, p));
      if (!changed.every(eased)) add('instant-hover', b.index, it);
    }
  }

  // Near-duplicate chromatic colors (state rules ignored: a hover shade is meant to be close).
  const colors = new Map();
  for (const b of rules) {
    if (isState(b.selector)) continue;
    for (const m of b.raw.matchAll(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/g)) {
      const hex = HEX(m[0]);
      if (!hex || colors.has(hex)) continue;
      const L = lab(hex);
      if (Math.hypot(L[1], L[2]) > 15) colors.set(hex, { L, index: b.index });
    }
  }
  const cs = [...colors.entries()];
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
    const de = Math.hypot(...cs[i][1].L.map((v, k) => v - cs[j][1].L[k]));
    if (de < 6) add('near-duplicate-colors', cs[j][1].index, `${cs[i][0]} vs ${cs[j][0]} (ΔE ${de.toFixed(1)})`);
  }

  // Faux bold and faux italic: only for web fonts whose loaded faces are known.
  const faces = loadedFaces(text, all);
  if (faces.size) {
    const noSynthW = /font-synthesis(-weight)?\s*:\s*(none|style)\b/.test(text);
    const noSynthS = /font-synthesis(-style)?\s*:\s*(none|weight)\b/.test(text);
    const seen = new Set();
    const check = (family, weight, italic, index, where) => {
      const fs = faces.get(family);
      if (!fs) return;
      if (weight >= 600 && !noSynthW) {
        const same = fs.filter((f) => f.italic === italic);
        const max = Math.max(...(same.length ? same : fs).map((f) => f.max));
        if (max < 600 && !seen.has(`b:${family}`)) { seen.add(`b:${family}`); add('faux-bold', index, `${where}: ${family} ${weight}, heaviest loaded ${max}`); }
      }
      if (italic && !noSynthS && !fs.some((f) => f.italic) && !seen.has(`i:${family}`)) { seen.add(`i:${family}`); add('faux-italic', index, `${where}: ${family} has no italic loaded`); }
    };
    const styleOf = (d) => /italic|oblique/.test(`${d['font-style'] ?? ''} ${d['font'] ?? ''}`);
    const weightIn = (d) => weightOf(d['font-weight']) ?? weightOf(d['font']?.match(/\b(bold|[1-9]00)\b/)?.[1]);
    for (const b of rules) {
      const w = weightIn(b.decls);
      const it = styleOf(b.decls);
      if (w === null && !it) continue;
      check(famOf(b.decls) || pageFamily, w ?? 400, it, b.index, b.selector);
    }
    // Elements bold or italic by default, when no rule restyles them.
    const DEFAULTS = { h1: [700, false], h2: [700, false], h3: [700, false], h4: [700, false], h5: [700, false], h6: [700, false], strong: [700, false], b: [700, false], em: [400, true], i: [400, true] };
    for (const [tag, [w, it]] of Object.entries(DEFAULTS)) {
      const at = text.search(new RegExp(`<${tag}[\\s>]`, 'i'));
      if (at < 0) continue;
      const own = rules.filter((b) => items(b.selector).some((i) => new RegExp(`^${tag}(?![\\w-])`).test(lastCompound(i))));
      if (own.some((b) => weightIn(b.decls) !== null || b.decls['font-style'])) continue;
      const fam = own.map((b) => famOf(b.decls)).filter(Boolean).pop() || pageFamily;
      check(fam, w, it, at, `<${tag}>`);
    }
  }

  if (/@keyframes/i.test(text) && !hasMotion) { hasMotion = true; motionAt = text.search(/@keyframes/i); }
  if (hasMotion && !/prefers-reduced-motion/i.test(text)) add('no-reduced-motion', motionAt, 'animation or transition present');
  if (pills >= 3) add('pills-everywhere', pillAt, `${pills} rules with pill radius`);

  if (/\.(html?|jsx|tsx|vue|svelte)$/i.test(file)) {
    const markup = markupOnly(file, text);
    for (const m of markup.matchAll(openTag('img'))) if (!/\balt\b/i.test(m[0]) && !/\{\s*\.\.\./.test(m[0])) add('img-missing-alt', m.index, m[0].slice(0, 60));
    for (const m of markup.matchAll(/tabindex\s*=\s*["'{]?\s*([1-9]\d*)/gi)) add('positive-tabindex', m.index, `tabindex=${m[1]}`);
    for (const m of markup.matchAll(/lorem ipsum|\b(jane|john) doe\b|\bacme (corp|inc)\b/gi)) add('placeholder-content', m.index, m[0]);
    for (const m of markup.matchAll(/<(button|h[1-4]|li)\b[^>]*>\s*(\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)/gu)) add('emoji-as-icon', m.index, m[0].slice(0, 40));
    const labelled = new Set([...markup.matchAll(openTag('label'))].map((m) => attr(m[0], '(?:for|htmlFor)')).filter(Boolean));
    for (const m of markup.matchAll(openTag('input|textarea'))) {
      if (attr(m[0], ':?placeholder') === null || /\baria-label(ledby)?\s*=|\{\s*\.\.\./i.test(m[0]) || labelled.has(attr(m[0], ':?id'))) continue;
      const before = markup.slice(0, m.index).toLowerCase();
      if (before.lastIndexOf('<label') > before.lastIndexOf('</label')) continue; // wrapped in its label
      add('placeholder-as-label', m.index, m[0].slice(0, 60));
    }
    if (/<html\b(?![^>]*\blang=)/i.test(markup)) add('missing-lang', markup.search(/<html\b/i), '<html>');
    for (const m of markup.matchAll(/<table\b[^>]*\bborder\s*=\s*["']?[1-9]/gi)) add('full-grid-table', m.index, '<table border>');
  }
  if (/\.html?$/i.test(file)) {
    const once = (rule, re, vt) => {
      const lines = new Set();
      for (const m of vt.matchAll(re)) {
        const line = lineOf(text, m.index);
        if (lines.has(line)) continue;
        lines.add(line);
        if (lines.size > 10) break;
        add(rule, m.index, vt.slice(Math.max(0, m.index - 20), m.index + 20).replace(/\s+/g, ' ').trim());
      }
    };
    once('straight-quotes', /["']|&(?:quot|apos|#34|#39);/g, visibleText(text));
    once('hyphen-as-dash', /\S\s+-{1,2}\s+(?=\S)|[A-Za-z]--(?=[A-Za-z])/g, visibleText(text, true));
  }
  return findings;
}

function walk(p, out = []) {
  const s = statSync(p);
  if (s.isDirectory()) {
    for (const f of readdirSync(p)) if (!SKIP.has(f)) walk(join(p, f), out);
  } else if (EXT.has(extname(p).toLowerCase())) out.push(p);
  return out;
}

export function lintPaths(paths) {
  return paths.flatMap((p) => walk(p)).flatMap((f) => lintText(f, readFileSync(f, 'utf8')));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const warnOnly = args.includes('--warn-only');
  const paths = args.filter((a) => !a.startsWith('--'));
  if (!paths.length) {
    console.error('usage: node lint.mjs [--json] [--warn-only] <file|dir> ...');
    process.exit(2);
  }
  const missing = paths.filter((p) => !existsSync(p));
  const files = missing.length ? [] : paths.flatMap((p) => walk(p));
  if (!files.length) { // "0 blockers" here would read as a pass
    console.error(missing.length ? `Not found: ${missing.join(', ')}` : `Nothing to scan in ${paths.join(', ')}. Reads ${[...EXT].join(' ')}`);
    process.exit(2);
  }
  const findings = lintPaths(files);
  const blockers = findings.filter((f) => f.severity === 'blocker');
  const floors = findings.filter((f) => f.severity === 'a11y-floor');
  const warnings = findings.length - blockers.length - floors.length;
  if (json) console.log(JSON.stringify({ blockers: blockers.length, a11yFloor: floors.length, warnings, findings }, null, 2));
  else {
    for (const f of findings) console.log(`${f.severity.toUpperCase().padEnd(10)} ${f.file}:${f.line}  ${f.rule}  ${f.message}${f.detail ? `  [${f.detail}]` : ''}`);
    console.log(`\n${blockers.length} blocker(s), ${floors.length} a11y-floor hit(s), ${warnings} warning(s). A clean scan means no measurable tell, not a good design: still render and look.`);
  }
  process.exit((blockers.length || floors.length) && !warnOnly ? 1 : 0);
}
