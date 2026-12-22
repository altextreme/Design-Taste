// End-to-end tests for install.sh against a throwaway HOME.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const START = '<!-- design-taste:start -->';
const END = '<!-- design-taste:end -->';

function sandbox(t) {
  const dir = mkdtempSync(join(tmpdir(), 'design-taste-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const home = join(dir, 'home');
  for (const d of ['.claude', '.codex']) mkdirSync(join(home, d), { recursive: true });
  const { AGENTS_SKILLS_DIR, ...env } = process.env;
  const install = (args = [], root = ROOT) => spawnSync('bash', [join(root, 'install.sh'), ...args], { encoding: 'utf8', env: { ...env, HOME: home } });
  const ok = (...a) => { const r = install(...a); assert.equal(r.status, 0, r.stderr + r.stdout); return r.stdout; };
  return { dir, home, agents: join(home, '.codex/AGENTS.md'), skills: join(home, '.agents/skills'), install, ok };
}

test('installs, reruns without change, and uninstalls', (t) => {
  const s = sandbox(t);
  s.ok();
  assert.ok(existsSync(join(s.skills, 'design-taste/SKILL.md')));
  assert.ok(lstatSync(join(s.home, '.claude/skills/design-taste')).isSymbolicLink());
  assert.match(s.ok(), /up-to-date/);
  s.ok(['--uninstall']);
  assert.deepEqual(readdirSync(s.skills), []);
});

test('a dry run changes nothing', (t) => {
  const s = sandbox(t);
  s.ok(['--dry-run', '--agents-md']);
  assert.ok(!existsSync(join(s.home, '.agents')));
  assert.ok(!existsSync(s.agents));
});

test('an upgrade leaves exactly one skill in the skills folder and keeps the backup elsewhere', (t) => {
  const s = sandbox(t);
  s.ok();
  cpSync(join(s.skills, 'design-taste'), join(s.skills, 'design-taste.bak-20260101000000'), { recursive: true }); // left by 2.17.2
  const next = join(s.dir, 'next');
  for (const f of ['install.sh', 'adapters', 'skills']) cpSync(join(ROOT, f), join(next, f), { recursive: true });
  appendFileSync(join(next, 'skills/design-taste/SKILL.md'), '\nnew\n');
  s.ok([], next);
  assert.deepEqual(readdirSync(s.skills), ['design-taste']);
  assert.equal(readdirSync(join(s.home, '.agents/design-taste-backups')).length, 2);
});

test('the always-on block is idempotent and uninstall restores the file', (t) => {
  const s = sandbox(t);
  writeFileSync(s.agents, 'my rules\n\nmore rules\n');
  s.ok(['--agents-md']);
  const once = readFileSync(s.agents, 'utf8');
  assert.ok(once.startsWith('my rules\n\nmore rules\n') && once.includes(START));
  s.ok(['--agents-md']);
  assert.equal(readFileSync(s.agents, 'utf8'), once);
  s.ok(['--uninstall']);
  assert.equal(readFileSync(s.agents, 'utf8'), 'my rules\n\nmore rules\n');
});

test('a broken marker pair never costs the user their own text', (t) => {
  const s = sandbox(t);
  s.ok(['--agents-md']);
  const broken = readFileSync(s.agents, 'utf8').replace(`${END}\n`, 'MY OWN RULES\n');
  writeFileSync(s.agents, broken);
  assert.match(s.ok(['--agents-md']), /SKIPPED/);
  assert.match(s.ok(['--uninstall']), /SKIPPED/);
  assert.equal(readFileSync(s.agents, 'utf8'), broken);
});

test('a symlinked instruction file stays a symlink', (t) => {
  const s = sandbox(t);
  const real = join(s.dir, 'dotfiles-AGENTS.md');
  writeFileSync(real, 'mine\n');
  symlinkSync(real, s.agents);
  s.ok(['--agents-md']);
  assert.ok(lstatSync(s.agents).isSymbolicLink());
  assert.ok(readFileSync(real, 'utf8').includes(START));
});

test('a project uninstall leaves the global install alone', (t) => {
  const s = sandbox(t);
  const project = join(s.dir, 'project');
  mkdirSync(project);
  s.ok(['--agents-md']);
  s.ok(['--project', project, '--agents-md']);
  s.ok(['--project', project, '--uninstall']);
  assert.ok(readFileSync(s.agents, 'utf8').includes(START));
  assert.ok(existsSync(join(s.skills, 'design-taste/SKILL.md')));
  assert.ok(!existsSync(join(project, '.agents/skills/design-taste')));
});

test('--only without a list is a usage error', (t) => {
  const r = sandbox(t).install(['--only']);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /needs a list/);
});
