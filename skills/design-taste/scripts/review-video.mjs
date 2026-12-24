#!/usr/bin/env node
// design-taste review-video: a no-model check of a rendered video file, the motion
// counterpart of lint.mjs. It measures what a person would otherwise eyeball: file spec,
// full decode, black flashes and dips at cuts, flash rate, audio peak, and text contrast
// against the brightest and darkest frame behind a title. It also exports the frames the
// export checks in principles/motion.md ask you to inspect (the first frame, middle and last
// frame of every hold) and a contact sheet for you to look at.
// It finds measurable defects; it does not judge pacing, story or taste.
// Requires ffmpeg and ffprobe on PATH. Zero npm dependencies.
//
// Usage: node review-video.mjs [options] <video>
//   --json                    machine-readable output
//   --warn-only               exit 0 even with blockers
//   --fps N                   expected frame rate
//   --size WxH                expected dimensions, e.g. 1080x1920
//   --duration S              expected duration in seconds (one-frame tolerance)
//   --audio required|none     whether an audio track should exist
//   --text x,y,w,h:#hex[:large][@start-end]
//                             a text region as fractions of the frame, the text color,
//                             optional :large (WCAG AA large text, 3:1 instead of 4.5:1: about
//                             24 px regular or 19 px bold at the size people see it) and the
//                             seconds the text is on screen. Repeat for each text element.
//   --frames DIR              write review frames, index.json and contact-sheet.jpg to a new DIR
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RULES = {
  'decode-error': { severity: 'blocker', source: 'principles/motion.md export checks', message: 'The file does not decode cleanly. Re-export before reviewing anything else.' },
  'frame-rate-mismatch': { severity: 'blocker', source: 'principles/motion.md export checks (frame rate matching the timeline)', message: 'Frame rate differs from the timeline. Motion will judder or drift.' },
  'size-mismatch': { severity: 'blocker', source: 'principles/motion.md export checks (aspect, resolution)', message: 'Dimensions differ from the requested format. Reflow and re-render; never scale to fit.' },
  'duration-mismatch': { severity: 'blocker', source: 'principles/motion.md export checks (duration)', message: 'Duration differs from the timeline by more than one frame.' },
  'audio-missing': { severity: 'blocker', source: 'principles/motion.md export checks (audio present or intentionally absent)', message: 'Audio was required but the file has no audio track.' },
  'dip-to-black': { severity: 'blocker', source: 'SKILL.md dealbreakers (dipping to black between every transition)', message: 'The cut dips to black at most transitions. Hand off with motion instead.' },
  'flash-rate': { severity: 'a11y-floor', source: 'WCAG 2.x 2.3.1, Level A (no more than three flashes in any second)', message: 'More than three flashes in one second (full-frame luminance; an approximation of WCAG 2.3.1). Slow or soften the changes.' },
  'text-contrast': { severity: 'a11y-floor', source: 'WCAG 2.x AA 1.4.3 (4.5:1, or 3:1 for large text); SKILL.md non-negotiables', message: 'Text contrast stays below the WCAG AA floor for at least 0.2 s of its hold. Add a scrim, move the text, or change the frame.' },
  'black-frames': { severity: 'warn', source: 'principles/motion.md export checks (black flashes)', message: 'Black frames inside the film. Confirm each one is intended.' },
  'audio-near-clipping': { severity: 'warn', source: 'principles/motion.md export checks', message: 'Audio sample peak above -1 dBFS. Leave headroom (true peak not measured).' },
  'audio-unexpected': { severity: 'warn', source: 'principles/motion.md export checks (audio intentionally absent)', message: 'The film was meant to be silent but carries an audio track.' },
  'variable-frame-rate': { severity: 'warn', source: 'principles/motion.md export checks (frame rate)', message: 'Average and nominal frame rates differ. Variable frame rate can stutter on some players.' },
  'playability': { severity: 'warn', source: 'principles/motion.md export checks (widely playable codec and pixel format)', message: 'Codec, pixel format or odd dimensions may not play everywhere. H.264 or HEVC in yuv420p with even dimensions is safest.' },
};

function run(cmd, args, binary = false) {
  const r = spawnSync(cmd, args, { maxBuffer: 1 << 30, ...(binary ? {} : { encoding: 'utf8' }) });
  if (r.error) throw r.error.code === 'ENOENT' ? new Error(`${cmd} not found on PATH`) : r.error;
  return r;
}

const ratio = (s) => { const [a, b] = String(s).split('/').map(Number); return b ? a / b : a; };

function probe(file) {
  const r = run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]);
  if (r.status) throw new Error(`ffprobe failed: ${r.stderr.trim()}`);
  const j = JSON.parse(r.stdout);
  const v = j.streams.find((s) => s.codec_type === 'video');
  if (!v) throw new Error('No video stream');
  return {
    width: v.width, height: v.height, codec: v.codec_name, pixFmt: v.pix_fmt,
    fps: ratio(v.r_frame_rate), avgFps: ratio(v.avg_frame_rate),
    duration: Number(j.format.duration ?? v.duration),
    audio: j.streams.some((s) => s.codec_type === 'audio'),
  };
}

// sRGB channel (0-255) -> linear; relative luminance; WCAG contrast.
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

// One decode pass: per-frame mean luma, black intervals and scene cuts.
function analyse(file) {
  const vf = "signalstats,blackdetect=d=0.03:pix_th=0.10,metadata=mode=print:key=lavfi.signalstats.YAVG:file=-,select='gt(scene,0.35)',showinfo";
  const r = run('ffmpeg', ['-hide_banner', '-nostdin', '-i', file, '-map', '0:v:0', '-vf', vf, '-an', '-f', 'null', '-']);
  const frames = [];
  for (const m of r.stdout.matchAll(/pts_time:([\d.e+-]+)\s*\n\s*lavfi\.signalstats\.YAVG=([\d.]+)/g)) {
    const v = Math.min(1, Math.max(0, (Number(m[2]) - 16) / 219)); // limited-range luma to 0..1
    frames.push({ t: Number(m[1]), L: v ** 2.2 }); // approximate relative luminance
  }
  const black = [...r.stderr.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => ({ start: +m[1], end: +m[2] }));
  const cuts = [...r.stderr.matchAll(/\[Parsed_showinfo[^\]]*\][^\n]*pts_time:([\d.]+)/g)].map((m) => +m[1]);
  return { frames, black, cuts };
}

// WCAG-style general flash count on full-frame luminance: a transition is a swing of at
// least 0.1 relative luminance with the darker state below 0.8; a flash is two opposing transitions.
export function flashWindows(frames) {
  const transitions = [];
  let extreme = frames[0]?.L;
  let dir = 0;
  for (const f of frames.slice(1)) {
    const d = f.L - extreme;
    const swing = Math.abs(d) >= 0.1 && Math.min(f.L, extreme) < 0.8;
    if (swing && Math.sign(d) !== dir) { transitions.push(f.t); dir = Math.sign(d); extreme = f.L; }
    else if ((dir >= 0 && f.L > extreme) || (dir <= 0 && f.L < extreme)) extreme = f.L;
  }
  let worst = { count: 0, at: null };
  for (let i = 0; i < transitions.length; i++) {
    let j = i;
    while (j < transitions.length && transitions[j] - transitions[i] < 1) j++;
    const flashes = (j - i) / 2;
    if (flashes > worst.count) worst = { count: flashes, at: transitions[i] };
  }
  return worst;
}

export function parseText(spec) {
  const m = spec.match(/^([\d.]+),([\d.]+),([\d.]+),([\d.]+):(#[0-9a-f]{3}(?:[0-9a-f]{3})?)(:large)?(?:@([\d.]+)-([\d.]+))?$/i);
  if (!m) throw new Error(`Bad --text "${spec}". Use x,y,w,h:#hex[:large][@start-end] with fractions of the frame.`);
  let hex = m[5].slice(1);
  if (hex.length === 3) hex = [...hex].map((c) => c + c).join('');
  const [x, y, w, h] = m.slice(1, 5).map(Number);
  if (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > 1.0001 || y + h > 1.0001) throw new Error(`--text region "${spec}" must lie inside the frame`);
  return { spec, x, y, w, h, color: [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)), large: !!m[6], start: m[7] ? +m[7] : null, end: m[8] ? +m[8] : null };
}

// Per frame: mark pixels close to the text color (contrast under 2:1) as glyph. Skip the
// antialiased edge (the first couple of pixels out from each stroke) and read the band just
// beyond it: the background the letters actually touch. Report the 5th percentile of that band,
// so a bright shape passing behind a few letters counts even when most of the box is dark.
const dilate = (mask, w, h, r) => {
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!mask[y * w + x]) continue;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const yy = y + dy, xx = x + dx;
      if (yy >= 0 && yy < h && xx >= 0 && xx < w) out[yy * w + xx] = 1;
    }
  }
  return out;
};

export function regionContrast(buf, w, h, textRgb, edge = 2, band = 6) {
  const tl = lum(...textRgb);
  const size = w * h * 3;
  const out = [];
  for (let off = 0; off + size <= buf.length; off += size) {
    const cs = new Float64Array(w * h);
    const glyph = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const p = off + i * 3;
      cs[i] = contrast(lum(buf[p], buf[p + 1], buf[p + 2]), tl);
      glyph[i] = cs[i] < 2 ? 1 : 0;
    }
    const near = dilate(glyph, w, h, edge);
    const zone = dilate(glyph, w, h, band);
    const ring = [];
    const rest = [];
    for (let i = 0; i < w * h; i++) {
      if (near[i]) continue;
      (zone[i] ? ring : rest).push(cs[i]);
    }
    const pick = (arr, q) => arr.sort((a, b) => a - b)[Math.floor(arr.length * q)];
    if (ring.length >= w * h * 0.02) out.push(pick(ring, 0.05));
    else if (rest.length >= w * h * 0.05) out.push(pick(rest, 0.1)); // no glyphs found: read the box
    else out.push(pick([...cs], 0.5)); // the text sits on its own color
  }
  return out;
}

function textCheck(file, info, t) {
  const FPS = 10;
  // Sample the region at 320 px wide (keeping its shape) so glyph edges stay a pixel or two wide.
  const W = 320;
  const H = Math.max(8, Math.round(W * (info.height * t.h) / (info.width * t.w)));
  const start = t.start ?? 0;
  const len = (t.end ?? info.duration) - start;
  const crop = `crop=trunc(iw*${t.w}):trunc(ih*${t.h}):trunc(iw*${t.x}):trunc(ih*${t.y})`;
  const r = run('ffmpeg', ['-v', 'error', '-nostdin', '-ss', String(start), '-t', String(len), '-i', file, '-map', '0:v:0',
    '-vf', `fps=${FPS},${crop},scale=${W}:${H}:flags=area,format=rgb24`, '-f', 'rawvideo', '-'], true);
  const scores = regionContrast(r.stdout, W, H, t.color);
  if (!scores.length) return null;
  let i = 0;
  scores.forEach((s, k) => { if (s < scores[i]) i = k; });
  let j = 0;
  scores.forEach((s, k) => { if (s > scores[j]) j = k; });
  const floor = t.large ? 3 : 4.5;
  const below = scores.filter((s) => s < floor).length;
  // Fail only when the text stays under the floor for two samples running (0.2 s): a single
  // sampled frame is usually a compression artifact or a shape passing faster than anyone reads.
  const sustained = scores.some((s, k) => s < floor && k + 1 < scores.length && scores[k + 1] < floor);
  return { worst: +scores[i].toFixed(2), worstAt: +(start + i / FPS).toFixed(2), best: +scores[j].toFixed(2), floor,
    belowFloorSeconds: +(below / FPS).toFixed(1), sampledSeconds: +(scores.length / FPS).toFixed(1), sustained };
}

// Holds are the spans between cuts. For each, take its first frame, middle and last frame
// (principles/motion.md: inspect the first frame of each hold, mid-hold and the frame before each exit).
// Hold numbers count cut-bounded spans first, then text windows.
// Long holds get an extra frame every 2 seconds so slow builds are not missed.
// Films that hand off with motion have no hard cuts, so each --text window also counts as a hold.
export function holdFrames(duration, fps, cuts, windows = []) {
  const step = 1 / fps;
  const bounds = [0, ...cuts.filter((c) => c > step && c < duration - step), duration];
  const spans = bounds.slice(0, -1).map((a, k) => [a, bounds[k + 1]]);
  for (const [a, b] of windows) if (b - a > step) spans.push([Math.max(0, a), Math.min(duration, b)]);
  const out = [];
  for (let k = 0; k < spans.length; k++) {
    const [a, b] = spans[k];
    const last = Math.max(a, b - step * 1.5);
    out.push({ seconds: a, hold: k, role: 'first' });
    for (let t = a + 2; t < last - 1; t += 2) out.push({ seconds: t, hold: k, role: 'during' });
    if (b - a > step * 3) out.push({ seconds: (a + b) / 2, hold: k, role: 'middle' });
    if (last > a) out.push({ seconds: last, hold: k, role: 'last' });
  }
  const sorted = out.map((f) => ({ ...f, seconds: +f.seconds.toFixed(3) })).sort((x, y) => x.seconds - y.seconds);
  return sorted.filter((f, i) => i === 0 || f.seconds - sorted[i - 1].seconds >= step * 0.9).slice(0, 72);
}

function exportFrames(file, info, cuts, dir, windows = []) {
  if (existsSync(dir)) throw new Error(`--frames directory must be new: ${dir}`);
  mkdirSync(dir, { recursive: true });
  const list = holdFrames(info.duration, info.fps, cuts, windows);
  const index = [];
  for (const f of list) {
    const name = `frame-${String(index.length).padStart(3, '0')}.jpg`;
    run('ffmpeg', ['-v', 'error', '-nostdin', '-ss', String(f.seconds), '-i', file, '-map', '0:v:0', '-frames:v', '1', '-vf', 'scale=640:-2', '-q:v', '3', join(dir, name)]);
    if (existsSync(join(dir, name))) index.push({ ...f, file: name });
  }
  writeFileSync(join(dir, 'index.json'), JSON.stringify(index, null, 2));
  if (index.length) {
    const cols = 6, rows = Math.ceil(index.length / cols);
    const tile = `scale=320:-2,tile=${cols}x${rows}:padding=4:color=0x808080`;
    const label = `drawtext=text='%{eif\\:n\\:d}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6,${tile}`;
    const args = (vf) => ['-v', 'error', '-nostdin', '-y', '-i', join(dir, 'frame-%03d.jpg'), '-vf', vf, '-frames:v', '1', join(dir, 'contact-sheet.jpg')];
    if (run('ffmpeg', args(label)).status) run('ffmpeg', args(tile)); // drawtext needs a font; fall back to an unlabelled sheet
  }
  return index;
}

export function reviewVideo(file, opts = {}) {
  file = resolve(file);
  const info = probe(file);
  const findings = [];
  const add = (rule, detail, at = null) => findings.push({ rule, ...RULES[rule], at, detail });

  const dec = run('ffmpeg', ['-v', 'error', '-nostdin', '-xerror', '-i', file, '-f', 'null', '-']);
  if (dec.status || dec.stderr.trim()) add('decode-error', dec.stderr.trim().split('\n')[0] || `exit ${dec.status}`);

  if (opts.fps && Math.abs(info.fps - opts.fps) > 0.01) add('frame-rate-mismatch', `${info.fps.toFixed(3)} fps, expected ${opts.fps}`);
  if (opts.size && (info.width !== opts.size[0] || info.height !== opts.size[1])) add('size-mismatch', `${info.width}x${info.height}, expected ${opts.size.join('x')}`);
  if (opts.duration && Math.abs(info.duration - opts.duration) > Math.max(1 / info.fps, 0.05)) add('duration-mismatch', `${info.duration.toFixed(3)} s, expected ${opts.duration}`);
  if (opts.audio === 'required' && !info.audio) add('audio-missing', 'no audio stream');
  if (opts.audio === 'none' && info.audio) add('audio-unexpected', 'audio stream present');
  if (info.avgFps && Math.abs(info.fps - info.avgFps) / info.fps > 0.01) add('variable-frame-rate', `nominal ${info.fps.toFixed(3)}, average ${info.avgFps.toFixed(3)}`);
  if (!['h264', 'hevc', 'vp9', 'av1'].includes(info.codec) || info.pixFmt !== 'yuv420p' || info.width % 2 || info.height % 2) add('playability', `${info.codec} ${info.pixFmt} ${info.width}x${info.height}`);

  const { frames, black, cuts } = analyse(file);
  const interior = black.filter((b) => b.start > 0.05 && b.end < info.duration - 0.05);
  for (const b of interior) add('black-frames', `${b.start.toFixed(2)}-${b.end.toFixed(2)} s`, b.start);
  // A cut into or out of a dip belongs to that dip; the rest are direct shot-to-shot cuts.
  const nearDip = (c) => interior.some((b) => Math.abs(c - b.start) < 0.06 || Math.abs(c - b.end) < 0.06);
  const direct = cuts.filter((c) => !nearDip(c)).length;
  if (interior.length >= 2 && interior.length >= (direct + interior.length) / 2) add('dip-to-black', `${interior.length} of ${direct + interior.length} transitions go through black`, interior[0].start);

  const flash = flashWindows(frames);
  if (flash.count > 3) add('flash-rate', `${flash.count} flashes in the second from ${flash.at.toFixed(2)} s`, flash.at);

  let audio = null;
  if (info.audio) {
    const a = run('ffmpeg', ['-hide_banner', '-nostdin', '-i', file, '-map', '0:a:0', '-af', 'volumedetect', '-f', 'null', '-']);
    const peak = a.stderr.match(/max_volume:\s*(-?[\d.]+) dB/);
    audio = { peakDb: peak ? +peak[1] : null };
    if (audio.peakDb !== null && audio.peakDb > -1) add('audio-near-clipping', `peak ${audio.peakDb} dBFS`);
  }

  const text = [];
  for (const t of opts.text ?? []) {
    const c = textCheck(file, info, t);
    if (!c) continue;
    text.push({ region: t.spec, ...c });
    if (c.sustained) add('text-contrast', `${t.spec}: worst ${c.worst}:1 at ${c.worstAt} s, below ${c.floor}:1 for ${c.belowFloorSeconds} of ${c.sampledSeconds} s (best ${c.best}:1)`, c.worstAt);
  }

  const windows = (opts.text ?? []).map((t) => [t.start ?? 0, t.end ?? info.duration]);
  const review = opts.frames ? exportFrames(file, info, cuts, resolve(opts.frames), windows) : null;
  return { file, info, cuts, black, flashes: flash, audio, text, frames: review, findings,
    limits: 'Measures only. Watch at playback speed and step through each cut: pacing, story, collisions, near-tangents and whether a hold is long enough to read stay judgment calls.' };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const opts = { text: [] };
  const files = [];
  let json = false, warnOnly = false;
  try {
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      const val = () => { if (i + 1 >= args.length) throw new Error(`${a} needs a value`); return args[++i]; };
      if (a === '--json') json = true;
      else if (a === '--warn-only') warnOnly = true;
      else if (a === '--fps') opts.fps = Number(val());
      else if (a === '--size') opts.size = val().toLowerCase().split('x').map(Number);
      else if (a === '--duration') opts.duration = Number(val());
      else if (a === '--audio') { opts.audio = val(); if (!['required', 'none'].includes(opts.audio)) throw new Error('--audio takes required or none'); }
      else if (a === '--text') opts.text.push(parseText(val()));
      else if (a === '--frames') opts.frames = val();
      else if (a.startsWith('--')) throw new Error(`Unknown option ${a}`);
      else files.push(a);
    }
    if (files.length !== 1) throw new Error('Give exactly one video file');
  } catch (e) {
    console.error(`${e.message}\nusage: node review-video.mjs [--json] [--warn-only] [--fps N] [--size WxH] [--duration S] [--audio required|none] [--text x,y,w,h:#hex[:large][@start-end]] [--frames NEW_DIR] <video>`);
    process.exit(2);
  }
  const r = reviewVideo(files[0], opts);
  const blockers = r.findings.filter((f) => f.severity === 'blocker');
  const floors = r.findings.filter((f) => f.severity === 'a11y-floor');
  const warnings = r.findings.length - blockers.length - floors.length;
  if (json) console.log(JSON.stringify({ blockers: blockers.length, a11yFloor: floors.length, warnings, ...r }, null, 2));
  else {
    const i = r.info;
    console.log(`${i.width}x${i.height} ${i.fps.toFixed(3)} fps ${i.duration.toFixed(2)} s ${i.codec}/${i.pixFmt} audio:${i.audio ? `yes (peak ${r.audio?.peakDb} dBFS)` : 'no'} cuts:${r.cuts.length}`);
    for (const t of r.text) console.log(`text ${t.region}: worst ${t.worst}:1 at ${t.worstAt} s, best ${t.best}:1 (floor ${t.floor}:1)`);
    for (const f of r.findings) console.log(`${f.severity.toUpperCase().padEnd(10)} ${f.at !== null ? `${f.at.toFixed(2)}s`.padEnd(8) : ''.padEnd(8)}${f.rule}  ${f.message}  [${f.detail}]`);
    if (r.frames) console.log(`${r.frames.length} review frames and contact-sheet.jpg written to ${opts.frames}`);
    console.log(`\n${blockers.length} blocker(s), ${floors.length} a11y-floor hit(s), ${warnings} warning(s). ${r.limits}`);
  }
  process.exit((blockers.length || floors.length) && !warnOnly ? 1 : 0);
}
