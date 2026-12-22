#!/usr/bin/env node
// Build a blind head-to-head run: two pieces per skill per brief, in shuffled neutral folders.
//   node evals/setup-run.mjs <new-run-dir> <skill-dir-1> <skill-dir-2>
// Writes <run>/<brief>-<1..4>/{brief.txt,guidance/,out/}, <run>/shot.mjs and <run>/mapping.json.
// Do not open mapping.json until every pick is in.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { join, resolve } from 'node:path';

const [run, ...skills] = process.argv.slice(2).map((p) => resolve(p));
if (skills.length !== 2) { console.error('usage: node evals/setup-run.mjs <new-run-dir> <skill-dir-1> <skill-dir-2>'); process.exit(2); }
if (existsSync(join(run, 'mapping.json'))) { console.error(`${run} already holds a run`); process.exit(2); }
for (const s of skills) if (!existsSync(join(s, 'SKILL.md'))) { console.error(`No SKILL.md in ${s}`); process.exit(2); }

const { briefs } = JSON.parse(readFileSync(new URL('./briefs.json', import.meta.url), 'utf8'));
const mapping = {};
for (const b of briefs.filter((x) => x.type === 'positive')) {
  const order = [0, 0, 1, 1];
  for (let i = 3; i > 0; i--) { const j = randomInt(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  order.forEach((s, k) => {
    const dir = join(run, `${b.id}-${k + 1}`);
    mkdirSync(join(dir, 'out'), { recursive: true });
    writeFileSync(join(dir, 'brief.txt'), `${b.prompt}\n`);
    cpSync(skills[s], join(dir, 'guidance'), { recursive: true });
    mapping[`${b.id}-${k + 1}`] = skills[s];
  });
}
writeFileSync(join(run, 'mapping.json'), JSON.stringify(mapping, null, 2));
cpSync(new URL('./shot.mjs', import.meta.url), join(run, 'shot.mjs'));
console.log(`${Object.keys(mapping).length} pieces in ${run}`);
