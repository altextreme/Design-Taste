#!/usr/bin/env node
// Full-page renders of <piece>/out/index.html at desktop (1440) and phone (390) width. Needs Playwright.
// At most four browsers run at once, so parallel workers do not starve each other.
import { mkdirSync, rmdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const piece = resolve(process.argv[2]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let slot;
while (!slot) {
  for (let i = 0; i < 4 && !slot; i++) {
    const s = join(import.meta.dirname, `.slot${i}`);
    try { mkdirSync(s); slot = s; } catch {
      try { if (Date.now() - statSync(s).mtimeMs > 120000) rmdirSync(s); } catch { /* freed meanwhile */ }
    }
  }
  if (!slot) await sleep(300);
}
try {
  const browser = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
  for (const [name, width, height] of [['desktop', 1440, 900], ['phone', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', (e) => console.log(`${name} script error: ${e.message}`));
    page.on('requestfailed', (r) => console.log(`${name} failed to load ${r.url().slice(0, 120)}`));
    await page.goto(pathToFileURL(join(piece, 'out/index.html')).href, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    // Scroll through so on-scroll reveals have fired before the full-page capture.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
      scrollTo(0, 0);
    });
    await page.waitForTimeout(900);
    await page.screenshot({ path: join(piece, `out/${name}.png`), fullPage: true });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(`${name}.png written${over > 0 ? `; page is ${over}px wider than the screen` : ''}`);
  }
  await browser.close();
} finally { rmdirSync(slot); }
