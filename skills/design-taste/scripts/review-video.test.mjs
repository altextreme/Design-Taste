import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { flashWindows, holdFrames, parseText, regionContrast, reviewVideo } from './review-video.mjs';

// ---- pure functions (no ffmpeg needed) ----

test('holds give first, middle and last frames; long holds add a frame every 2 s', () => {
  const f = holdFrames(5, 30, [1.5, 3]);
  assert.deepEqual(f.filter((x) => x.hold === 1).map((x) => x.role), ['first', 'middle', 'last']);
  assert.equal(f[0].seconds, 0);
  const withText = holdFrames(14, 30, [], [[5, 8]]);
  assert.ok(withText.some((x) => x.seconds === 5) && withText.some((x) => x.seconds === 6.5), 'text window adds its own first and middle frames');
  const long = holdFrames(9, 30, []);
  assert.ok(long.some((x) => x.role === 'during'));
});

test('flash count: alternating swings count, a single fade does not', () => {
  const alt = Array.from({ length: 30 }, (_, i) => ({ t: i / 30, L: Math.floor(i / 3) % 2 ? 0.7 : 0.01 }));
  assert.ok(flashWindows(alt).count > 3);
  const fade = Array.from({ length: 30 }, (_, i) => ({ t: i / 30, L: i / 30 }));
  assert.ok(flashWindows(fade).count <= 1);
});

test('text spec parsing', () => {
  const t = parseText('0.1,0.7,0.8,0.2:#fff:large@1-3.5');
  assert.deepEqual(t.color, [255, 255, 255]);
  assert.equal(t.large, true);
  assert.equal(t.start, 1);
  assert.equal(t.end, 3.5);
  assert.throws(() => parseText('0.5,0.5,0.8,0.2:#fff'));
  assert.throws(() => parseText('0.1,0.1,0.2,0.2'));
});

test('region contrast ignores glyph pixels and reads the background', () => {
  const w = 10, h = 10;
  const frame = (bg) => {
    const b = Buffer.alloc(w * h * 3, bg);
    for (let p = 0; p < 20 * 3; p++) b[p] = 255; // 20 white "glyph" pixels
    return b;
  };
  const [dark] = regionContrast(frame(20), w, h, [255, 255, 255]);
  const [light] = regionContrast(frame(220), w, h, [255, 255, 255]);
  assert.ok(dark > 15);
  assert.ok(light < 1.5);
});

// ---- whole-file checks on generated videos (skipped without ffmpeg) ----

const hasFfmpeg = !spawnSync('ffmpeg', ['-version']).error && !spawnSync('ffprobe', ['-version']).error;
const dir = hasFfmpeg ? mkdtempSync(join(tmpdir(), 'review-video-')) : null;
const make = (name, args) => {
  const out = join(dir, name);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args, out]);
  assert.equal(r.status, 0, String(r.stderr));
  return out;
};
const rules = (r) => r.findings.map((f) => f.rule);
const opts = { skip: !hasFfmpeg && 'ffmpeg and ffprobe not on PATH' };

test('clean film passes spec, flash and audio checks', opts, () => {
  const f = make('clean.mp4', ['-f', 'lavfi', '-i', 'color=c=0x1d1b18:s=640x360:d=2:r=30', '-f', 'lavfi', '-i', 'sine=f=440:d=2',
    '-af', 'volume=-12dB', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest']);
  const r = reviewVideo(f, { fps: 30, size: [640, 360], duration: 2, audio: 'required' });
  assert.deepEqual(rules(r), []);
});

test('spec mismatches and a hot audio peak are reported', opts, () => {
  const f = make('hot.mp4', ['-f', 'lavfi', '-i', 'color=c=0x1d1b18:s=640x360:d=2:r=30', '-f', 'lavfi', '-i', 'sine=f=440:d=2',
    '-af', 'volume=24dB', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest']);
  const r = reviewVideo(f, { fps: 25, size: [1080, 1920], duration: 3, audio: 'none' });
  for (const k of ['frame-rate-mismatch', 'size-mismatch', 'duration-mismatch', 'audio-unexpected', 'audio-near-clipping']) assert.ok(rules(r).includes(k), k);
});

test('rapid luminance toggling trips the flash floor', opts, () => {
  const f = make('flash.mp4', ['-f', 'lavfi', '-i', "nullsrc=s=320x180:r=30:d=2,format=gray,geq=lum='if(lt(mod(N\\,6)\\,3)\\,20\\,230)',format=yuv420p", '-c:v', 'libx264']);
  assert.ok(rules(reviewVideo(f)).includes('flash-rate'));
});

test('dipping to black between every shot is a blocker', opts, () => {
  const c = (color, d) => ['-f', 'lavfi', '-i', `color=c=${color}:s=320x180:d=${d}:r=30`];
  const f = make('dips.mp4', [...c('0x7a4b2a', 0.6), ...c('black', 0.2), ...c('0x2a4b7a', 0.6), ...c('black', 0.2), ...c('0x2a7a4b', 0.6),
    '-filter_complex', '[0][1][2][3][4]concat=n=5', '-c:v', 'libx264', '-pix_fmt', 'yuv420p']);
  assert.ok(rules(reviewVideo(f)).includes('dip-to-black'));
});

test('text contrast fails on the frame where the background turns light, and frames are exported', opts, () => {
  const f = make('contrast.mp4', ['-f', 'lavfi', '-i', 'color=c=0x202020:s=640x360:d=1:r=30', '-f', 'lavfi', '-i', 'color=c=0xe4e4e4:s=640x360:d=1:r=30',
    '-filter_complex', '[0][1]concat=n=2,drawbox=x=40:y=270:w=300:h=40:color=white:t=fill', '-c:v', 'libx264', '-pix_fmt', 'yuv420p']);
  const out = join(dir, 'frames');
  const r = reviewVideo(f, { text: [parseText('0.04,0.7,0.6,0.2:#ffffff')], frames: out });
  const hit = r.findings.find((x) => x.rule === 'text-contrast');
  assert.ok(hit && hit.at >= 0.9, 'worst frame is in the light half');
  assert.ok(r.text[0].best > 10);
  assert.ok(existsSync(join(out, 'contact-sheet.jpg')));
  assert.ok(JSON.parse(readFileSync(join(out, 'index.json'), 'utf8')).length >= 3);
  // A dark-half-only window passes.
  const early = reviewVideo(f, { text: [parseText('0.04,0.7,0.6,0.2:#ffffff@0-0.9')] });
  assert.ok(!rules(early).includes('text-contrast'));
});

test('a bright shape behind a few letters fails even when most of the box is dark', opts, () => {
  // Four light "strokes" on navy; a vermilion block sits behind part of one stroke for the second half.
  const strokes = [0, 1, 2, 3].map((k) => `drawbox=x=${60 + k * 70}:y=240:w=24:h=80:color=0xEDEAE3:t=fill`).join(',');
  const f = make('behind.mp4', ['-f', 'lavfi', '-i', 'color=c=0x101A33:s=640x360:d=2:r=30',
    '-vf', `drawbox=x=262:y=220:w=56:h=120:color=0xFF5B2E:t=fill:enable='gte(t,1)',${strokes}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p']);
  const r = reviewVideo(f, { text: [parseText('0.05,0.55,0.75,0.4:#EDEAE3')] });
  const hit = r.findings.find((x) => x.rule === 'text-contrast');
  assert.ok(hit && hit.at >= 0.9, 'fails once the block arrives');
  assert.ok(r.text[0].best > 10, 'navy alone passes');
  assert.ok(r.text[0].belowFloorSeconds >= 0.8 && r.text[0].belowFloorSeconds <= 1.2);
});

test('a one-frame blip behind the letters does not fail (WCAG AA, sustained 0.2 s)', opts, () => {
  const strokes = [0, 1, 2, 3].map((k) => `drawbox=x=${60 + k * 70}:y=240:w=24:h=80:color=0xEDEAE3:t=fill`).join(',');
  const f = make('blip.mp4', ['-f', 'lavfi', '-i', 'color=c=0x101A33:s=640x360:d=2:r=30',
    '-vf', `drawbox=x=262:y=220:w=56:h=120:color=0xFF5B2E:t=fill:enable='between(n,30,31)',${strokes}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p']);
  const r = reviewVideo(f, { text: [parseText('0.05,0.55,0.75,0.4:#EDEAE3')] });
  assert.ok(!rules(r).includes('text-contrast'));
});

test.after(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });
