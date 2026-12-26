#!/usr/bin/env node
// design-taste draw: fills out a comparison so it does not start from the same few ideas every time.
// Nothing here remembers the last job, so a first idea feels fresh and is often the last job's answer.
// Your subject supplies one candidate; this deals the others. It never picks the winner.
// Zero dependencies. Usage: node draw.mjs [--avoid yellow,"slab serif",Gabarito] [--seed <text>] [--json]
import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HUES = ['red', 'orange', 'yellow', 'olive', 'green', 'teal', 'blue', 'indigo', 'violet', 'pink'];
export const PLANS = ['a light tinted field', 'a deep field', 'a quiet field with one large solid block'];
export const FACES = ['old-style serif', 'sturdy text serif', 'slab serif', 'flared serif', 'grotesque', 'humanist sans', 'geometric sans', 'wide sans', 'narrow sans', 'rounded sans'];
export const OPENINGS = ['full-bleed picture with the text on it', 'picture first, text beside it', 'text first, picture beside it', 'type leads, with a small inset picture', 'wide picture band, text below it'];
const LETTERS = [...'ABCDEFGHIJKLMNOPRSTUVWY'];

function random(seed) {
  let a = 2166136261;
  for (const c of seed) a = Math.imul(a ^ c.codePointAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function draw(seed, avoid = []) {
  const next = random(seed);
  const skip = avoid.map((s) => s.trim().toLowerCase()).filter(Boolean);
  const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // "full-bleed" or "slab" is enough to skip an entry. Skipping a whole list means no preference.
  const open = (list) => { const left = list.filter((v) => !skip.some((s) => v.startsWith(s))); return shuffle(left.length ? left : list); };
  // The two hues sit at least three steps apart, so they are different ideas and not neighbors.
  const hues = open(HUES), first = hues[0];
  const gap = (a, b) => { const d = Math.abs(HUES.indexOf(a) - HUES.indexOf(b)); return Math.min(d, HUES.length - d); };
  const second = hues.find((h) => gap(h, first) >= 3) ?? hues[1];
  const plans = shuffle(PLANS), letters = shuffle(LETTERS);
  return {
    seed,
    colors: [first, second].filter(Boolean).map((hue, i) => ({ hue, plan: plans[i] })),
    ownPlan: plans[2],
    faces: open(FACES).slice(0, 2).map((kind, i) => ({ kind, letters: letters.slice(i * 3, i * 3 + 3) })),
    opening: open(OPENINGS)[0],
    avoid: skip,
  };
}

function main(args) {
  const value = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
  for (const name of ['--avoid', '--seed']) if (args.includes(name) && !value(name)) { console.error(`${name} needs a value`); process.exit(2); }
  const d = draw(value('--seed') ?? randomBytes(3).toString('hex'), (value('--avoid') ?? '').split(','));
  if (args.includes('--json')) { console.log(JSON.stringify(d, null, 2)); return; }
  const either = (l) => `${l[0]}, ${l[1]} or ${l[2]}`;
  console.log(`DRAW ${d.seed}
Color    yours: the subject's own color, as ${d.ownPlan}
         against: ${d.colors.map((c) => `${c.hue}, as ${c.plan}`).join('\n         against: ')}
Face     yours: the voice you described
         against: ${d.faces.map((f) => `${/^[aeiou]/.test(f.kind) ? 'an' : 'a'} ${f.kind} whose name starts with ${either(f.letters)}`).join('\n         against: ')}
Opening  yours, against: ${d.opening}${d.avoid.length ? `\nSkip     ${d.avoid.join(', ')}` : ''}

Try each one properly before you choose, and find the version of it this subject could own.
Brand colors, a leading photograph, and any rule with a round behind it beat the draw.
If the register fixes the kind of face, keep the kind and use the letters.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
