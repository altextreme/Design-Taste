# Render and Review
> **Status:** The render loop, measurement pass, operational typography checks and truthful “Looked at” note are validated `L1` rules from R150. Tool examples, hunt-list details and format-specific checks not asked in R150 remain `default` guidance; they cannot override a validated rule.
> **Read when:** you are building any visual. It is in every build row of the reading table in SKILL.md.

## Assume you can verify
Probe what you have, then pick the mode below. A design you have not verified is a draft.
- **Mode A, render and see images:** the full loop below.
- **Mode B, render but cannot see images:** run `scripts/review-page.mjs` on the rendered page; its findings are the review. Fix every FIX, answer each LOOK in the note as real or harmless, and check chart geometry in code. Note `Looked at: not viewed; verified by measurement on N elements` (N is the text lines and controls in its summary).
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
- For anything made in HTML, `scripts/review-page.mjs` (below) renders, measures and saves the images in one command. Otherwise use headless Chrome, Playwright or your harness's browser tool.
- Capture the **exact canvas at its real size**, not a scaled page, at 2x so crops stay sharp. A web page: desktop and phone width, with equal care for both. Slides: one image each. An interface: one per state. Email: about 600 and about 400 px wide.
- Wait for fonts before capturing, then check that the intended face actually loaded (look at the letterforms). A fallback font changes every metric, so do not judge type until you are sure.
- If `file:` URLs are blocked, serve the folder (`python3 -m http.server`).

## Scan the source (web output)
For HTML, CSS or JSX output, run `scripts/lint.mjs` before looking: `node scripts/lint.mjs --json <file-or-folder>`. It reports measurable dealbreakers and accessibility floors with file and line, and exits non-zero on a blocker or an accessibility-floor hit. Its 31 rules cover the mechanical dealbreakers: straight quotes and hyphens for dashes in visible text, faux bold and italic from web fonts loaded without the face, faked outline strokes, stretched type, all-caps body, cramped body leading, full-grid table borders, four or more typefaces, justified text, letterspaced lowercase, italic headings, pure black on white, glows, glassmorphism and gradient text; it warns on centered running text, instant color-only hovers, near-duplicate hues and overshoot easing. Spend your own looking on what it cannot read: composition, imagery, hierarchy and the brief. Record every hit in the delivery note as real or harmless; "no violations visible in the source" is only a claim if the scan was run. A clean scan means no measurable tell, not a good design: still render and look. `L1` · default (adopted from field review)

## Measure first (before you look)
Run a measurement pass on the rendered page: text outside the canvas, clipped text, text whose color is almost its background, a short last line, overlapping text, and distances to the edges. Fix typography findings. Recompute any figure used more than once (totals, percentages, KPIs) and check that they agree. `L1` · R150

The script does this and prints the paths of its screenshots (`default`; its thresholds are not part of R150):
```
node scripts/review-page.mjs page.html                    # a web page at 1440 and 390 wide
node scripts/review-page.mjs --size 1080x1350 card.html   # a fixed canvas; use the same for a stack of slides that size
node scripts/review-page.mjs --size 600,400 email.html     # other widths
```
- **FIX** is a measured failure, such as contrast against the pixels really behind the letters. Correct it and run again. The one exception is a crop or overlap you planned: check that the words still read, and say so in the note.
- **LOOK** is a question, such as small tap targets or almost no color. Find it in the screenshot, then record it in the note as real or harmless. Never loosen a tight headline, delete a hidden label or recolor a good picture to quiet a LOOK.
- Then open the screenshots at every width. A clean report says nothing about composition, imagery or character. It sees only the state on screen, so run it again for an open menu, an error or a later step.

It needs an installed Chrome, Edge or Chromium and exits 2 if it finds none. Without Node, run this in your browser tool at each width. It cannot judge contrast: look at each text on its real ground instead.
```js
() => {
  const w = document.documentElement.clientWidth, bad = [];
  if (document.documentElement.scrollWidth > w + 1) bad.push('page is wider than the screen');
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect();
    if (e.innerText?.trim() && !e.children.length && r.width > 2 && r.right > 0 && (r.left < -1 || r.right > w + 1)) bad.push(`outside: ${e.innerText.slice(0, 30)}`); // harmless inside a scroller
  }
  for (const f of document.fonts) if (f.status === 'error') bad.push(`font failed: ${f.family}`);
  return bad;
}
```

## How to look
1. **Squint first.** View the whole image small. What do you see first, second, third? Does that match the order you intended and the purpose of the piece?
   - **Test the decision** (`default`). Revisit the most consequential choice. If a label was moved to prevent a mix-up, identify what it belongs to at the narrowest width. If a pause carries the story, play it at speed. When unsure, vary just the suspected cause and compare again. Keep the version that serves the brief. State what you observed separately from what you expect a viewer to do.
2. **Then zoom.** Crop to 100% or 2x and view **crops** (top third, middle, bottom, and each corner), not only the whole image; view every text block, the headline, every number, every label that touches a line or an image, and each corner and edge. Do not skip this step: it is where the errors are.
   - **Crop every drawing on its own** (`default`). Look at hands, faces, joints, overlaps, cut-offs and anything pressing on text or a button. If a part still looks wrong after a second pass, simplify it, crop past it or choose another view. A plain shape drawn well beats a detailed one drawn badly.
3. **Compare** against the pre-flight checklist in SKILL.md, not against your memory of what you wrote.

## Typography check (the errors weaker models miss most)
- **Is it the right face?** The real glyphs, not a fallback.
- **Line breaks.** The headline breaks by phrase; lines are of similar length; no single word on the last line; no widow or orphan ("pm" or "of" alone).
- **Descender clearance.** Descenders hang about a quarter to a third of the font size below the baseline. A "g", "y" or "Q" must not touch a rule, a line below, or an image edge.
- **Leading.** Lines read as one thought and nothing collides.
- **Size relationships.** A dramatic jump from headline to the rest, moderate steps below. The smallest text is readable at the real viewing size (a thumbnail, a room, a phone).
- **Explaining text at half size** (`default`). View the piece at half size. If a sentence that explains the offer, or a card's description, fades, enlarge it or cut words. Never make such text both small and dim.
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
