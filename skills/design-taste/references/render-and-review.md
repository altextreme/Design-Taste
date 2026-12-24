# Render and Review
> **Status:** The render loop, measurement pass, operational typography checks and truthful “Looked at” note are validated `L1` rules from R150. Tool examples, hunt-list details and format-specific checks not asked in R150 remain `default` guidance; they cannot override a validated rule.
> **Read when:** you are building any visual. It is in every build row of the reading table in SKILL.md.

## Assume you can verify
Probe what you have, then pick the mode below. A design you have not verified is a draft.
- **Mode A, render and see images:** the full loop below.
- **Mode B, render but cannot see images:** run the measurement script on the rendered page; its findings are the review. Fix and re-run until it reports none, and check chart geometry in code. Note `Looked at: not viewed; verified by measurement on N elements`.
- **Mode C, cannot render:** see "If you cannot render"; state `Mode: no-render` in the first line of the note.

Never write "looked at" unless you viewed an image. `default`

In Mode A, spacing, line breaks, collisions and wrong fonts are invisible in code and obvious in a picture, so the loop below is part of the work, not an extra. `L1` · R150

## The loop
1. **Build** the piece.
2. **Render** it to an image at its real pixel size.
3. **Measure**, then **look** (both below). "Look carefully" is not a procedure: eyes miss margin drift, near-touching lines and same-color text, and a script does not.
4. **Fix** what you found, starting with anything that breaks a non-negotiable. **Every typography item gets fixed**; typography is never a "quick win" to leave for later.
5. **Re-render, measure and look again.** At least two looks (the first fixes layout, the second checks labels against lines and the typography tests); stop when a full pass finds nothing. `L1` · R150

## How to render (any harness)
- Use headless Chrome or Chromium, Playwright, Puppeteer, or your harness's browser tool. Capture the **exact canvas at its real size**, not a scaled page. One image per slide; for an interface, one per state; for email, at about 600 and about 400 px wide.
- Wait for fonts before capturing, then check that the intended face actually loaded (look at the letterforms). A fallback font changes every metric, so do not judge type until you are sure.
- If `file:` URLs are blocked, serve the folder (`python3 -m http.server`) or load the markup with `page.setContent`.
- A minimal Playwright script:
```js
import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await p.goto('file:///absolute/path/to/file.html');
await p.evaluate(() => document.fonts.ready);
await (await p.$('.canvas')).screenshot({ path: 'out.png' });
await b.close();
```
Render at 2x so you can crop and zoom without blur.

## Scan the source (web output)
For HTML, CSS or JSX output, run `scripts/lint.mjs` before looking: `node scripts/lint.mjs --json <file-or-folder>`. It reports measurable dealbreakers and accessibility floors with file and line, and exits non-zero on a blocker or an accessibility-floor hit. Its 31 rules cover the mechanical dealbreakers: straight quotes and hyphens for dashes in visible text, faux bold and italic from web fonts loaded without the face, faked outline strokes, stretched type, all-caps body, cramped body leading, full-grid table borders, four or more typefaces, justified text, letterspaced lowercase, italic headings, pure black on white, glows, glassmorphism and gradient text; it warns on centered running text, instant color-only hovers, near-duplicate hues and overshoot easing. Spend your own looking on what it cannot read: composition, imagery, hierarchy and the brief. Record every hit in the delivery note as real or harmless; "no violations visible in the source" is only a claim if the scan was run. A clean scan means no measurable tell, not a good design: still render and look. `L1` · default (adopted from field review)

## Measure first (run this in the page before you look)
Run a measurement pass in the rendered page (for example with Playwright's `page.evaluate`). Check every `.canvas` or `.slide` (or the page body) for text outside the canvas, clipped text, text whose color is almost its background, a short last line, overlapping text, and distances to the edges. It ignores images and gradients, so still look. Recompute any figure used more than once. Fix typography findings. `L1` · R150

The following script is an implementation example; its exact code was not part of Anthony's R150 answer.
```js
() => {
  const check = (root) => {
  const rb = root.getBoundingClientRect(), found = [], num = (c) => c.match(/[\d.]+/g).map(Number);
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const bgOf = (e) => { for (let n = e; n; n = n.parentElement) { const c = num(getComputedStyle(n).backgroundColor); if (c.length < 4 || c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
  const own = [...root.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length);
  const boxes = [];
  own.forEach((e) => {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e), t = e.textContent.trim().slice(0, 28);
    boxes.push({ e, r, t });
    if (r.left < rb.left - 1 || r.right > rb.right + 1 || r.top < rb.top - 1 || r.bottom > rb.bottom + 1) found.push(`OUTSIDE canvas: "${t}"`);
    if (cs.overflow !== 'visible' && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)) found.push(`CLIPPED: "${t}"`);
    const L1 = lum(num(cs.color).slice(0, 3)), L2 = lum(bgOf(e)), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (ratio < ((parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 19 && +cs.fontWeight >= 700)) ? 3 : 4.5)) found.push(`TEXT COLOUR ~ BACKGROUND ${ratio.toFixed(1)}:1 (ignores images and gradients): "${t}"`);
    const tn = [...e.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    if (tn) { const rg = document.createRange(); rg.selectNodeContents(tn); const rs = [...rg.getClientRects()].filter((x) => x.width > 1);
      const lines = [...new Set(rs.map((x) => Math.round(x.top)))].length;
      if (lines > 1) { const last = rs[rs.length - 1].width, widest = Math.max(...rs.map((x) => x.width)); if (last < widest * 0.2) found.push(`SHORT LAST LINE (widow?): "${t}"`); } }
  });
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j]; if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 2 && h > 2) found.push(`OVERLAP: "${a.t}" and "${b.t}"`);
  }
  const m = boxes.length ? { left: Math.min(...boxes.map((x) => x.r.left)) - rb.left, right: rb.right - Math.max(...boxes.map((x) => x.r.right)), top: Math.min(...boxes.map((x) => x.r.top)) - rb.top, bottom: rb.bottom - Math.max(...boxes.map((x) => x.r.bottom)) } : {};
  return { margins: Object.fromEntries(Object.entries(m).map(([k, v]) => [k, Math.round(v)])), findings: found };
  };
  const roots = [...document.querySelectorAll('.canvas, .slide')];
  return (roots.length ? roots : [document.body]).map((r, i) => ({ piece: i + 1, ...check(r) }));
}
```
Then recompute any figure that appears in more than one place (totals, percentages, KPIs) and check they agree.

## How to look
1. **Squint first.** View the whole image small. What do you see first, second, third? Does that match the order you intended and the purpose of the piece? At half size, a web page's headings and explaining sentences still read (`default`).
   - **Test the decision** (`default`). Revisit the most consequential choice. If a label was moved to prevent a mix-up, identify what it belongs to at the narrowest width. If a pause carries the story, play it at speed. When unsure, vary just the suspected cause and compare again. Keep the version that serves the brief. State what you observed separately from what you expect a viewer to do.
2. **Then zoom.** Crop to 100% or 2x and view **crops** (top third, middle, bottom, and each corner), not only the whole image; view every text block, the headline, every number, every label that touches a line or an image, and each corner and edge. Do not skip this step: it is where the errors are.
3. **Compare** against the pre-flight checklist in SKILL.md, not against your memory of what you wrote.

## Typography check (the errors weaker models miss most)
- **Is it the right face?** The real glyphs, not a fallback.
- **Line breaks.** The headline breaks by phrase; lines are of similar length; no single word on the last line; no widow or orphan ("pm" or "of" alone).
- **Descender clearance.** Descenders hang about a quarter to a third of the font size below the baseline. A "g", "y" or "Q" must not touch a rule, a line below, or an image edge.
- **Leading.** Lines read as one thought and nothing collides.
- **Size relationships.** A dramatic jump from headline to the rest, moderate steps below. The smallest text is readable at the real viewing size (a thumbnail, a room, a phone).
- **Optical alignment.** Edges of different sizes line up by eye; a big figure and its label are centered on the figure's height, not its baseline.
- **Measure.** No line over about 75 characters.
- **Tracking.** Tracked caps for small metadata; display type close.
- **Numbers.** Tabular figures where they stack; a figure never overflows its column.
- **Color on the real surface.** Judge text color against the pixels directly behind it (split panels, image halves, gradients), not against the page background in your CSS.

## Operational typography tests (apply each; do not rely on a general impression)
The line-break and spacing tests in this section were confirmed in R150. `L1` · R150
- If a headline line ends on a preposition, article or conjunction, or splits a number from its unit or a time from "am/pm", re-break it by phrase.
- If any line is a single short word, rebreak it or widen the measure.
- If two gaps in a stack look almost equal, make them equal; if the gap between the image and the headline is smaller than the gaps inside the text, enlarge it.
- If a figure and its unit sit in different sizes, check they share an optical baseline or center.
- If you used a weight split or emphasis, say which one phrase carries the claim.

## Spatial check
- Margins match on all sides, and equal gaps are really equal (two nearly equal but different gaps read as an accident).
- Nothing sits within about a letter-height of another element unless it is meant to touch.
- Nothing is clipped at an edge, and no box overflows.
- No pooled voids: after looking at the whole frame, identify the largest empty region and the nearest message or practical detail. If the gap strands that detail, enlarge or reposition the meaningful content and re-render. Do not fill the space with ornament or unsupported copy. For a deck, check this on every slide at room scale, including the ask slide.
- In a chart, every annotation is checked against the data line at the x-positions it spans. Check category labels against mark centers, value labels against their marks, and tick labels against gridlines and the zero rule; use the same plot scales for all of them.
- Footers and page numbers do not overlap content, and are visible.
- The thing the brief calls primary is the largest or loudest thing.
- The screenshot is the size the brief asked for.
- **Interfaces:** no dead band above a footer or between regions; figures in a column align right at one precision; the field that identifies a row is never truncated. Then run the look test (`default`): a screen can pass every check in the Interface floor and still look like a wireframe.
  - *Small.* Blur or shrink the first screen. You should see, on a dashboard, the page ground apart from its panels (R174); on any screen, one block or chart that leads, section titles clearly larger or heavier than their rows, and one filled action (R090). If one is missing, fix size, weight or surface first and color last. If all is one weight, quiet the supporting parts before making the lead louder.
  - *Close.* Crop the control row, one full list row, the lead element and the last panel. Badges, buttons and chips share one size per kind; icons are where people expect them; marks, labels and edges do not collide; selected and pressed states are obvious; no panel has an empty stretch.
- **Interactive interfaces:** activate every visible control and capture each required state. Only the intended state shows, the recovery action works, and a refresh error leaves existing data visible. In a static mock, label controls and states as proposed.
- **Email:** the first screen (about 600 by 800) looks finished; at most one stand-in image, under about a third of it, listed in the delivery note as to be replaced; the primary action is inside the first screen.

## Motion review (defaults; adopted from field review, emilkowalski/skills)
Motion that is fine at full speed can hide its flaws there. Apply to interface motion you built, and to staged motion at its own scale.
- Play it slowed down (several times its duration, or the browser's animation inspector). Look for two states visibly overlapping where one should replace the other; an easing that stops or starts abruptly; a scale or rotation pivoting from the wrong point; coordinated properties (opacity, travel, color) drifting out of sync. `L1` · default
- Step through it frame by frame when two or more properties are supposed to move as one. Timing drift between them is invisible at speed. `L1` · default
- Anything touched (drag, swipe, sheet) is judged on a real device in the hand; emulation cannot show it. If you cannot, say it is unverified. `L1` · default
- If the schedule allows, look again after a break or the next day. Imperfections that were invisible while building are obvious to fresh eyes. If not, say the motion was reviewed in the same sitting it was made. `L1` · default
- The "motion claimed, motion shown" rule still applies: do not report timing or feel you did not observe. `L1` · default

**Finished films: two passes.** Watch once for the message (does the takeaway land by the end?) and once for the joins (the frames just before and after every cut). Mark each requirement pass, fail or not inspected, with its timestamp. `L1` · default (idea prompted by cth9191/motion-design, 2026-11 field review)

## Hunt list: failures seen in tests
A headline descender running into a rule · absolutely positioned labels landing on top of lines or numbers · a large figure colliding with a chart · text the same color as its panel (a figure that vanishes) · a page number nobody can see · a placeholder photo box taking half a slide · a lone word or "pm" on its own line · sans type where a display face was needed · invented customer names and statistics. · CSS rules that cancel each other (a type selector such as .section and a component selector such as .cta both setting padding or margin), so spacing between sections silently collapses or doubles: check the computed spacing, not the stylesheet (adapted from anthropics/skills frontend-design)

## In the delivery note
A note without a **Looked at** line is incomplete. Also name the mode (A, B or C) and any check you did not run. List what you looked at ("rendered at 1080 x 1350, three passes; found and fixed the descender collision and the widow") and anything you could not verify. Never claim a look you did not take.
`L1` · R150

## If you cannot render
Say so, and use no-render mode:
- Use flow and grid layout, not absolute coordinates.
- Compute chart label positions from the data in code, and check each against the line values at its x-range.
- Estimate a large numeral's width as its character count times about 0.6 of its size, and confirm it fits its column with a clear gap.
- Bind the last two words of every headline, and every time or date range, with a non-breaking space.
- Take every text color from the surface directly beneath it. Compute contrast from the CSS values and list the ratios.
- List each geometry check you could not verify.
The no-render fallback is validated in principle by R150; these specific tactics remain implementation guidance. `L1` · R150 / `default` details
