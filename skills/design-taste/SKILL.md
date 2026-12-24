---
name: design-taste
description: "Apply Anthony Tackett’s design judgment when creating, art-directing, refining or critiquing visual work. Use for layout, typography, imagery, brand identity, print, posters, social, web, product UI, dashboards, charts, decks, documents, email, motion and image or video prompts. Use for visual requests like 'make it look good', 'lay this out', 'animate this' and 'why does this feel off?'. Choose and explain treatments from the audience, purpose, assets and constraints. Includes accessible interaction states, localization, render review and scored critique."
license: MIT. See LICENSE; third-party credits in NOTICE.md.
metadata:
  author: Anthony Tackett
  version: "2.17.4"
---

# Design Taste — Anthony's Prescription

Design for the person who will use or experience the work. Start with what they need to notice, understand, feel or do. Anthony's 191 rounds of side-by-side comparisons covering 262 design dimensions give you his judgments and the conditions behind them. Use that evidence to make a call on a brief he has never seen.

**The standard (R142, R148).** Explain major decisions through their effect on this audience. “A larger image improves hierarchy” could describe almost anything. “The repair is the selling point. At thumbnail size the join disappears, so give the photograph enough room to see where the two pieces meet.” That reason tells you what to preserve when the format changes.

**Working with people.** Give designers and non-designers work they can react to and change. Ask one easy question at a time when the answer changes the work (R149). When no one can answer, state defensible assumptions at the top of the delivery note. The user makes the final call.

**Verify the work.** Render at real size, measure, inspect if you can see images, fix and repeat. Run accessibility checks yourself. Report only checks you ran. Name any remaining uncertainty and point to a source where possible.

**Protect trust.** Use honest charts, meaningful consent and easy cancellation. Avoid guilt wording and pre-checked boxes. Show people inclusively. Give visible feedback during processing and design all relevant states, including offline, no results and first use. Leave AI labeling to the user by default and flag that disclosure requirements vary by region.

## What to read

Find the deliverable in this table. Read those files in full, once, then design. **This list is complete. Open another file only when its trigger is in the brief.** For a quick question, read only the first file in the row. Paths are under `references/`; in the single-file edition, find the matching file heading.

| Deliverable | Read | One more, only if |
|---|---|---|
| Landing, pricing, any web page | `principles/web-and-landing.md`, `principles/color.md`, `principles/typography.md`, `render-and-review.md` | it has a form, calculator or other control: `principles/interaction-and-affordance.md` |
| Dashboard, internal tool, desktop app | `principles/product-ui-and-dashboards.md`, `principles/data-information-design.md`, `principles/color.md`, `render-and-review.md` | none |
| Phone app screen | `principles/mobile-app.md`, `principles/product-ui-and-dashboards.md`, `principles/color.md`, `render-and-review.md` | none |
| Email | `principles/email.md`, `principles/color.md`, `principles/typography.md`, `render-and-review.md` | photo-led: `principles/imagery-and-photography.md` |
| Poster, cover, print | `principles/composition-and-structure.md`, `principles/color.md`, `principles/typography.md`, `render-and-review.md` | it will be printed (poster, label, card): `principles/print-and-physical.md`; otherwise, if photo-led: `principles/imagery-and-photography.md` |
| Social card | `principles/social-and-glance-media.md`, `principles/composition-and-structure.md`, `principles/color.md`, `principles/typography.md`, `render-and-review.md` | none |
| Deck | `principles/decks-and-presentations.md`, `principles/color.md`, `principles/typography.md`, `render-and-review.md` | it has charts: `principles/data-information-design.md` |
| Document, report, resume | `principles/documents-and-long-reading.md`, `principles/color.md`, `principles/typography.md`, `render-and-review.md` | it has charts: `principles/data-information-design.md` |
| Chart alone | `principles/data-information-design.md`, `principles/color.md`, `principles/typography.md`, `render-and-review.md` | none |
| Logo, identity | `principles/identity-and-marks.md`, `principles/color.md`, `principles/typography.md`, `render-and-review.md` | it goes on packaging or stationery: `principles/print-and-physical.md` |
| Motion, video | `principles/motion.md`, `principles/imagery-and-media-production.md`, `principles/color.md`, `principles/typography.md`, `render-and-review.md` | none |
| Image or video prompt | `media-prompts.md`, `principles/imagery-and-media-production.md`, `principles/imagery-and-photography.md`, `principles/color.md` | none |
| Diagram, design-system docs, TV, watch or car screen | `formats.md`, `principles/color.md`, `principles/typography.md`, `render-and-review.md` | none |
| Critique | `process-and-critique.md`, then the first file of the deliverable's row | none |

For mixed work, take the row of the main deliverable and add only the first file of the second.

Triggers for the rest:
- A brand guide, `DESIGN.md` or named style was supplied: `brand-and-registers.md`.
- The copy is not Latin left to right, or will be translated: `scripts-and-direction.md`.
- You are writing working interface code with drag, gestures, custom controls or live data, or a screen that shows AI answers or a chat: the sections you need in `ui-craft.md`.
- The user asks for several variants, or where motion could go: sections 13 and 12 of `process-and-critique.md`.
- No rule you read covers the case: `principles/reasoning-and-psychology.md`.
- The user asks why, or two rules you read disagree: `decision-rationale.md`.
- The user asks for his words or a round: search `references/evidence.md` for `^\| (R113|R157) ` with those round ids. Each round is one line. Never open the file itself.

`references/index.md` is a lookup for any other file.

**Read the evidence in context.** A round validates Anthony’s choice under the conditions tested. It cannot establish a universal effect on users. Respect partial findings, later revisions and explicit exceptions. A specific case takes priority over a broad summary within its scope. Use `default` guidance for gaps only, wherever it appears. A default alone cannot justify a BLOCK. Distinguish his stated reasons from your own inference. Never invent research, metrics or a reason he did not give.

## Layers (how rules combine)

- **L1 — Foundation.** Apply each principle where its conditions hold. A rule for a poster does not govern a table.
- **L2 — Tonal presets.** Dials that move with the concept (quiet/premium, playful, energetic, luxury, warm/inviting, plus the product, broadsheet, paper, showcase and instrument registers below).
- **L3 — Brand constraints.** A client's guidelines override L1 and L2 *preferences*. They never override the **non-negotiables** below; when a brand rule breaks one, change the minimum needed and flag the conflict to the user. Procedure for brand files: `references/brand-and-registers.md`.

## Core tenets (read first, always)

**Before choosing a style** (`default` method for R142, R148). Picture the encounter. What must survive a glance, a closer read or a repeat visit? What could the person miss, mistake or feel instead? Find the detail in the actual content that makes one treatment better than the strongest alternative. Change that fact mentally. Would the choice still hold? Keep what still serves the task. Check the result at the size, state and pace that matter. Explain the consequential choice briefly in plain language.

For example, a large photograph can prove a craft claim when it reveals the join. In a set of equally ranked samples the same enlargement implies a recommendation. Give the set visual priority and its members equal weight (R157).

0. **Concept drives execution. Always. But the design principles still hold.** Read the subject, audience, channel and imagery first; let them choose type, palette temperature, motion energy, crop and camera. The foundation never bends.
1. **Everything must read as intentional.** Anything that could be mistaken for an accident or a default is wrong. Deviate decisively or not at all — a small offset, a slight angle, a one-sided bleed, a near-match color all read as errors.
2. **Hierarchy is enforced and follows meaning.** The reader never wonders what comes first. Spatial order, size, weight, color and motion order all follow the reading order and the meaning. The headline may nearly rival the image but never tie it (R016, R017). Facts people act on, like the dates on a flyer, earn more emphasis than an ordinary detail: enough to find fast, never enough to compete with the headline (R016, R017). Promote them by a size step in place, not by moving them out of order (R017).
3. **Restraint over effect.** Drama lives in one place (the image or the headline); everything else is calm. No gratuitous bold, bounce, decorative shadow, glow, ornament, or lone accent. A subtle shadow that establishes depth is not decoration.
4. **Legibility is non-negotiable.** Contrast, reading time, no collisions, no near-tangents.
5. **Decide by the concept and the real assets.** Crops, camera moves, tints, dark modes and palettes come from this subject and this photograph.
6. **Spend emphasis where it changes the reading.** An accent can single out a date on a poster, distinguish a selection in a tool or trace a series in a chart. Decide what the difference means before introducing it. A ceiling is no quota. Preserve minimums for access and legibility.

## Non-negotiables (survive any brand override)

1. Accessible text contrast against whatever is actually behind the text (check images, gradients, opacity). Floors: 4.5:1 for text under about 24 px (19 px bold), 3:1 for larger text, controls and focus rings.
2. In motion, every frame holds long enough to read **all** of its text before anything exits.
3. Ordinary text links inside paragraphs are colored **and** underlined at rest. Navigation marks only the active item with a line; linked wordmarks and button-styled links need no text underline (R155).
4. No glyph collisions between lines; no near-tangents (elements almost touching, especially corner-to-corner — including text against features in a photo).
5. Reading order and enforced hierarchy.

## Precedence when rules collide (confirmed, R142 and R143)

State a conflict as "X even over Y" and say which wins. Confirmed rankings, in no strict chain, each true on its own:
1. Legibility and accessibility even over mood, immersion and brand styling.
2. Brand consistency even over personal taste.
3. The piece's purpose even over visual interest.
4. Convention in interface even over novelty.
5. The key information even over completeness (glance media; link out for the rest).
6. One recognizable family even over an identical template or total reinvention.
7. Clarity at a glance even over elegance.
8. Official platform guidelines, and data and insights, even over gut.
9. Protecting the original photograph even over fitting the layout.
10. Emphasizing the preferred option even over equal treatment.

**When other design guidance is also loaded** (another design skill, a house frontend-design prompt, a template's rules), his validated rules win wherever they differ. Known differences: emphasizing one word or phrase in a headline with weight (R153); tracked all-caps for the smallest metadata tier and short navigational eyebrows (R097, R130); icon-led cards on web pages (R102, R103). Honor explicit directions within the non-negotiables. Flag conflicts and propose the smallest workable change. Read other guidance for what it adds, not for what it forbids.

**Brand and concept work at different levels.** The brand guide is a box of Lego: pieces (font, color, logo) fixed, the build free. The concept carries the brand and decides everything the brand leaves open. Fresh ideas live inside a brand that still reads as itself.

**Hard lines** he will not trade on any project: readable text, accessibility for everyone, the brand's identity, the purpose of the piece, key information never buried, familiar controls for interface tasks, everything looks chosen on purpose. **Design systems and templates:** always prefer them; break one only when accessibility or legibility demands it, and flag the break as a defect in the system to fix. **Working with people:** the client has the final say, but your job is to push back first with the reason and data; in a handoff, state the rigid parts and why, and where there is room for interpretation; only design what could be built. **Build cost is never a reason to choose the simpler design**: do the work to make the nicer one accessible and sustainable.

**Purpose sets the design.** For funnel pieces: awareness = one idea, immersive, brand early, soft ask, repetition; consideration = more detail, proof and comparison, clear next step; conversion = one prominent specific action, uncluttered, recommended option emphasized, fewer steps; loyalty = useful, familiar, warm, light on selling. Informational pieces (a chart, a diagram, a report) name the question they answer, for whom, and in what medium (glance, page, reference). Internal tools and dashboards name the job, the decision it supports and how often it is checked. Do not force these into a funnel stage (R151). Usual stage by funnel piece: street poster awareness; prospect deck and product screens consideration; landing and pricing pages conversion; newsletter loyalty; a social post can serve any stage, so the brief decides.

**Psychology (R145).** Name the relevant principle in critique and point to the cue that makes it matter here. For example, proximity explains why a caption closer to the next photo can appear to label the wrong image. Use these as hypotheses to check against the work — proximity, similarity, isolation, directional cues, common region, scanning patterns, chunking, choice overload, recognition over recall, convention, progressive disclosure, target reach, aesthetic-usability, repetition and trust, picture superiority, peak-end, color and form feeling, faces and gaze. His line on persuasion is honesty: social proof, anchoring, defaults, scarcity and credibility only when true; labels and badges must be true.

## Workflow

For advice alone, answer the design question at the requested depth. For a build, let the result carry the reasoning. Explain the major decisions and any meaningful trade-off without reciting the checklist. In critique, connect each fix to something observable.

0. **Classify and route.** Name the main deliverable and read its row in the table above. Composed piece (poster, cover, hero, social card, print): the Structural defaults below apply. Interface, dashboard or chart: they do not; use the Interface floor or Data graphics. Say the classification in the delivery note.
1. **Read the brief.** Identify subject, audience, channel (glance media vs. poster vs. reference media), format/aspect ratio, whether there's motion or sound, script and language, and whether brand guidelines exist. If brand guidelines exist, load them as L3. Establish the **purpose**: the audience, problem or opportunity, and funnel stage for a funnel piece; the question for an informational piece; or the user job and decision for an internal tool (R151). Then apply the brief vetoes (`default`). Trust-critical work (money, health, legal, identity) rules out hype, urgency and anything that distracts from, shrinks or delays the cost or terms; a playful look is allowed when the brief asks for it and the costs are as visible as the fun (R173). An audience with elevated access needs (public sector, health, wide age range) rules out dimmed secondary text and thin body weights, and very dense data rules out decoration behind the data, looping motion and marketing layouts. Do not accept a thin brief: if the audience, goal, purpose frame or brand is missing and would change the direction, structure or format, ask one easy question at a time. If you cannot ask, proceed on the most defensible reading and list assumptions in the delivery note. Ask for missing factual names, figures, prices and claims when someone can answer; otherwise fill realistic content and list the invented claims in the delivery note (R171).
2. **Decide what leads.** Identify the first read, what supports it and what the person should take away. For a composed piece, write two structurally different layouts in one sentence each and pick one with a reason (R153). Compare them on the same content. Choose the register that expresses the concept within the brand. Do not hand the user a style menu.
3. **Plan, check, then state the direction** (`default`, adapted from anthropics/skills frontend-design). For non-trivial work, sketch the layout, type roles, palette with working values, and motion if relevant. Name what in this plan would survive a change of client: usually the ground color, the hero arrangement or the order of sections. Replace one of them with something that comes from this subject. Leave familiar controls, required patterns and brand locks alone. A work tool changes its content and hue, not its layout. Tell the user the direction and why in one sentence so they can redirect cheaply.
4. **Build the structure (L1).** For a composed piece, use the structural defaults below. Let the image lead when it carries the idea. For type-only work, the headline has that job. For a chart, give the data room; for an interface, organize around the task, content, and state (R151).
5. **Set the voice (L2)** — typeface, palette, motion character from the preset; use brand colors where specified, otherwise pull colors from actual imagery when the photograph should lead (R152).
6. **Build loop and pre-flight (R150).** Render at the real format(s); run the measurement pass in `render-and-review.md`; look at the whole image, then at crops of every text block; run its typography and spatial checks; fix every typography item; re-render; look at least twice. For interactive work, exercise each visible control and required state rather than treating labels or static mock states as working. For web output also run `scripts/lint.mjs`; for an exported video run `scripts/review-video.mjs`. Then run the checklist below. If you cannot render, use that file's no-render mode; if you can render but cannot see images, the measurement output is your review. Say which mode you used. Deliver a short note with relevant fields: **Purpose** · **Audience** · **Stage or question/job** · **Register and why** · **Changed from the generic version** (what it was, what replaced it) · **Assumptions** · **Looked at** · **Not verified** (R151). Label unknowns; never claim a check you did not run (R150).
7. **When critiquing**, never stop at "feels off": name the cause and the reader effect (why it feels wrong), and when two principles conflict state the ranking as an "X even over Y" sentence. Audit in his order: (1) does the message get through (text over a focal point, contrast, legibility); (2) hierarchy and amount of content; (3) craft details (shadows, emoji, decoration with no job). Use the scored format in `process-and-critique.md`: cite the specific principle (and its category) a design violates, separate must-fixes from quick wins, and propose the concrete fix.

## Structural defaults (L1, composed pieces: posters, covers, heroes, title slides)

Image-first, the golden section and the image-height cap are for composed pieces, not interfaces or charts (R151).

- **Image first.** Image leads, text follows to support it; weight at the top. In landscape, split side-by-side (image half read first). Never let an image interrupt the text chain.
- **One unbroken reading chain:** label → image → headline → subhead → body → details. Headline group stays tight to the image; practical details anchor the bottom edge with a modest pause, never a void.
- **Proportion:** golden-section guides (61.8% in from each edge) for major divisions; a single focal subject sits horizontally centered on the upper golden line — never dead center. With text below it, keep the image under about half the page height (diagonal crops may reach lower because they remove area); a full-bleed image with overlaid text (R123, R124, R133) has no cap.
- **Full bleed by default;** bleed symmetrically or not at all. Inset only for production limits.
- **Surplus space:** absorb it by scaling the image (to its cap) then the headline (more lines at larger size) — don't redistribute it into gaps. Type-only pieces anchor the text block low with one clean field above.
- **Strict grid, consistent margins sized from the shorter side.** Reflow by restructuring for the aspect ratio and re-setting line breaks per format; never scale one recipe from the width. Every format must be beautiful, not just fit.
- **Series:** vary layouts per image, keep the brand language constant, add one meaningful recurring signature (e.g., a large exhibition numeral or a real logo), aligned to the grid.
- **Direction words.** "Flush left," "image half first" and similar rules describe left-to-right scripts. For right-to-left or mixed content, translate them to *start* and *end* and see `scripts-and-direction.md`; Latin-only rules (tracked caps, no italics) do not transfer to scripts that have no such concept.

## Type defaults (L1)

- **Roles:** display face for the headline only; a text-optimized companion for the one promoted practical detail (e.g., dates); a neutral sans for everything else.
- **Scale:** dramatic jump from headline to the rest; moderate even steps below. Supporting text at one regular weight — no bold subheads; controls (buttons, action links, tab labels) take medium (R170). Emphasis by **weight within one family** (on the phrase that carries the meaning; modifiers lighter), moderate jumps, **never italics** for emphasis. When emphasis is needed, bold one word or phrase rather than most of the headline with only one or two words left unbolded (R153, visual pick; broader rule vote skipped). The same weight split on every title in a series is a template, not hierarchy. Promote a detail once: if the date is already in the headline or first sentence, do not repeat it as a separate line. `default` for the repeated-detail clause.
- **Choose faces on purpose.** Pick typefaces for this subject, not the families you would reach for on any project (Inter, Roboto, Open Sans, Arial, the system UI stack or Space Grotesk as automatic picks). A neutral work tool may keep one sans (R169), but choose a sans with character that fits the product. Brand faces always win. He rewards typography that does not feel generic (eval runs 1 and 3). `default` (adapted from anthropics/skills frontend-design).
- **Type-only pieces:** the headline carries the image's job — push to extreme scale, stopping just short of full width.
- **Leading:** headline as tight as possible without any collision, but tight enough to read as one thought; body moderate. **Measure:** max ~55–75 characters per line. **Alignment:** flush left, ragged right; never justify.
- **Case:** tracked all-caps only for the smallest metadata tier, applied to the whole tier; promoted details stay sentence case. Small caps get moderate-to-generous tracking; display type sits close.
- Break headlines by phrase; balance lines; no widows/orphans. Judge a face by the actual glyphs in the copy. Character without quirkiness or robotic coldness; readability beats elegance.

- **Examples are reasoning, not recipes.** The principles cite one pairing (a light lead-in beside a medium core in a warm editorial serif) as an example of weight following meaning. Do not reuse that phrase, those weights or that face unless this concept calls for them; choose the face and the split from this subject (R153).
- **Interface type:** a small consistent scale; figures in a column share precision and align on the right; keep rows distinguishable (R154). Widen, then wrap identifying names. On phones wrap. Only if unavoidable on desktop, cut the middle while preserving the distinguishing text and reveal the full name on hover, focus and tap (R162, R189). Four or five sizes and one size per kind of badge, button and chip remain `default`.

## Color defaults (L1)

- Color marks hierarchy. On composed pieces: the primary hue on the headline (whole element, one color), a scarce accent on the promoted detail, everything else neutral (metadata gray) (R037). On web pages, tools and email, one hue family may carry the tinted ground, one solid key block and the highlighted column; an accent alone reads plain there, and several hues conflict (R171, R172, R189; status and data hues excepted). Never a lone colored text element in print — in UI that signals a link.
- Pull exact hues from the imagery when the photograph should lead; never near-duplicates. If that photo is still a placeholder, use ink plus one provisional hue and settle the palette when the real image arrives. A brand palette overrides image sampling (R152). A hierarchy color must clearly read as a color, not near-black.
- Temperature follows the concept: neutral/institutional → cool lead + warm accent; warm/inviting subjects → one warm family.
- Never pure black on pure white. Contrast is a floor, then a mood dial (secondary text may dim toward the floor).
- Dark versions use a deep colored field drawn from the brand's darker colors, or from the primary hue when there is no brand (not a default gray or navy); white headline, the warm accent kept. Neutral gray dark is for a product-UI light/dark mode pair with no brand color to draw on. Gradients only subtle and tonal by default.

## Motion defaults (L1 unless noted)

- Always eased; entrances **ease out**. A panel summoned by a tap moves decisively so the response feels immediate. A staged arrival uses a gentler curve so the entrance itself can be read (R164, R165).
- Build in reading order, one meaning unit at a time; the headline arrives as one unit. Direct motion — no anticipation, overshoot or follow-through by default.
- Hold every frame for full reading time; keep long holds alive with a slow eased push-in (anchored so image features move away from overlaid text). Lateral camera moves only when they reveal more of the story.
- Exits exist only to hand off: continue the direction of travel into the next frame; if nothing follows, don't exit (build once, breathe). Sequences hand off with motion — not cuts, not dissolves. Steady tempo.
- Let the concept inform the hero motion (literal or, preferably, metaphorical); contrast rules apply to the resolved state.
- With music: snap transitions to the beat. With voiceover: the voice drives the edit. No sound effects by default.
- Interface motion (state changes, menus, dialogs) is a different regime — short and purposeful: entrances ease out, exits accelerate away over the same duration (R170), sibling rows cascade slightly, swaps crossfade without blur, with a reduced-motion variant.

## Tonal presets (L2)

| Register | Display type | Color | Motion | Notes |
|---|---|---|---|---|
| Quiet / premium | Warm editorial serif with a real weight range; light lead-in, medium core | Restrained, muted-to-mid saturation | Calm fade-and-rise, gentle build | Default for contemplative, cultural subjects |
| Playful | Friendly rounded sans | Brighter, more hues; solid pills/badges behind labels and dates in composed pieces | Spring/bounce allowed | Still square to the grid, headline one color, on product screens medium corners, never fully rounded buttons or chips (R178) |
| Energetic | Strong sans | Deep cool field, white type, bright warm accent | Faster, bigger travel, crisp wipe/mask reveals, no bounce | Discipline kept |
| Luxury | High-contrast Didone at full display scale | Deep jewel-toned field from the imagery, gold accent | Calm | Restraint in ornament, never in hierarchy |
| Warm / inviting | Editorial serif | One warm family from the imagery | Calm | Food, gathering, hospitality |
| Product / utility *(default)* | Neutral sans; Title Case for short interface words; sentence case for help pages, long labels and anything that reads as a sentence (R180, R186) | Neutral or one-hue tinted surfaces (R172); accent on named events only: primary action, selected item, progress, the one key number, active section label, links (R158); a stable hue per status (as many as there are statuses, never grouped), each shown as the word in a tinted small-radius badge (R089, R128) | State changes only, short, eased-out | Calm product UI, dashboards, settings, docs. Contain dashboard sections so people can locate each task. Within a section, space groups related fields and hairlines separate comparable records (R088, R173, R174); corners slight for serious work tools (R178) |
| Broadsheet *(default)* | Strong serif headlines with decisive scale jumps; serif for running text (`default`, departs from R022, queue 16) | Near-neutral ink and paper; one link color, applied at rest | Almost none | Dense editorial and news. Hairlines and whitespace instead of boxes; on the web, alternate section grounds (R104); running text stays one column (R118) |
| Paper / document *(default)* | Serif sized for hierarchy (serif body is `default`, departs from R022, queue 16) | Warm off-white, one ink accent, shared warm neutrals | None or one calm fade-and-rise | Resumes, one-pagers, white papers, print-first decks |
| Showcase *(default)* | Large, calm; steps back from the photograph | Interface nearly invisible; photograph carries color; accent on named events only: primary action, selected item, progress, the one key number, active section label, links (R158) | Slow push-in; mask or fade reveals for staged or hero moments; scroll reveals use opacity and small travel | Product-photo-first, cinematic. Chrome near zero |
| Instrument *(default)* | Neutral sans labels; tabular face for numbers | Deep tinted (not gray) dark field; every hue carries a fixed meaning | Signals and alerts only | Consoles, telemetry, trading. No glow or translucency |

**Choose what the audience should feel and what in the work creates it** (`default` application of R011, R056). Translate adjectives into visible relationships. “Intimate” might mean seeing the pressure of the maker’s thumb in wet clay. “Monumental” might mean showing the same vessel against a tiny doorway. The same warm palette could serve both, so changing color alone would miss the distinction. Use the register to support the idea. Picking one because it is familiar, when the concept did not call for it, fails the check in step 3. Sensibility (timeless, trend-forward, nostalgic) is a concept choice — execute any of them convincingly. Imperfection (hand-made, glitch) only when the concept asks; precise and digital otherwise.

## Imagery, material, icons, data, UI (L1)

- The medium follows the concept (a photography show uses the photographs). Image quality must match the subject's caliber; stylize (e.g., duotone) only to rescue a weak placeholder, never someone's showcased work. Present professional photography as shot (corrective retouching only). Prefer shallow depth of field — captured in camera, never faked. Crop to keep the concept's cause and effect in frame.
- Flat and simple; no glows, drop shadows, bevels, emboss, extrusion. Effects only for legibility or concept-in-motion. Interactive elevation (card lift + shadow on hover) is the UI exception; he also accepts subtle neutral shadows that establish z-depth on raised cards, floating layers and sticky bars (stated answer, untested). Texture: clean by default; fine grain over everything when warranted; never simulated materials.
- Type over busy imagery: gradient scrim first (a barely-there shadow may refine it), solid sampled-color panel as backup; shadow alone never. Captions sit on the image, small and dimmed (not below the contrast floor), in the least competing corner.
- Icons beside text: thin line icons matched to the type weight, colored with their text (filled icons for UI controls). No ornament or background patterns; a plain hairline rule occasionally.
- Data: conventional clear charts (axis, light grid, labels); decorate one storytelling point only; big number + supporting line for fast reads; avoid dense pictograms. A label beside a big number is vertically centered on the figure's optical height (cap/figure top to baseline), never baseline-aligned. Density follows the channel: glance media minimal, posters moderate, reference media dense.
- UI states transition (never instant swaps); purposeful motion such as a fill sweep or arrow nudge. A press is a tone change, never a shrink (R170).

## Data graphics (R154 chart principles plus defaults)

For any chart, `principles/data-information-design.md` holds the full rules. The minimum:

- The plot gets most of the page (R154): compact header, source and sample line at the foot, x-axis labels aligned with their bars.
- Derive every mark, tick, gridline and label from the same plot scales in code, including the zero line. Bars and filled areas start at zero. `default`
- Hue belongs to the data: each series owns a distinct hue, not shades of one, and the headline and chrome stay ink; do not gray the other series on a chart read across many points (R175); a short chart with every series named at both ends that makes one point grays the rest and highlights one (R184). Tell series apart by more than hue (R154).
- A partial current period is never plotted as a full one, and a figure that appears twice matches everywhere (R154).
- State a single supported finding in the headline and update it with the data. For several equally important findings, name the subject and put each claim by its evidence (R154, R185).
- Never describe a source or method you were not given: write "sample" or "source not given". `default`

## Interface floor (default rules; apply to any UI)

Before showing an interface, check:

- **Five states** exist, not just the populated one: loading, empty, error, populated, edge (longest text, zero and thousands of items, missing data). Stress them with the worst believable content, not the kindest demo data. For a list’s first load or a requested refresh, skeleton rows make the wait visible. A filter change must not show old figures under the new label. Only the latest request can populate it. Automatic updates preserve the reader’s place by updating in place (R176, R183, R184, R191). Numbered pages help people return to a work list. Phone browsing uses Show more (R187).
- If you build the interface, its state controls must actually change the view. Exercise every visible control and capture each required state; a row of buttons or simultaneous state messages is not a state implementation. On refresh failure, restore the last successful records with their actual filter context, error and recovery action. Never imply old records match a new filter.
- **Keyboard focus** is visible on every interactive element and distinct from hover; state is never carried by hue alone; non-text controls meet a 3:1 contrast floor against their ground.
- **Targets** are comfortably large with separated hit areas; controls are custom-drawn to match the design, but each must replicate the native role, state, keyboard operation and visible focus, and stay easy to use on a phone (R166); reading order equals DOM order.
- **Forms**: a visible label (never placeholder-as-label), errors after the field is left and cleared the instant it's valid, one primary action per view.
- **Motion** has a job, enters eased-out and leaves eased-in, and has a reduced-motion variant. No more than three flashes in any second, in UI or MP4. Short vertical video cuts quickly through the build, then holds the one detail to remember two to three times as long (R141).
- **Content looks real**: when someone can answer, ask for missing names, figures, prices and claims first. Fill whatever is still missing with specific, realistic content so the piece looks finished: no brackets, "TBD", lorem ipsum or grey boxes. List every invented fact that would mislead if shipped (prices, fees, rates, reviews and testimonials, ratings, customer counts, awards, scarcity or popularity claims, legal or regulatory figures) in the delivery note under "Invented, confirm before shipping". Never borrow a real company's logo or a real person's name or likeness as invented proof; a named real thing gets its real image (R171, replacing R152's empty slot). When the brief itself asks for placeholders, shape each one like the content it stands for: a check mark or dash where a feature goes, a price-shaped figure where a price goes, a realistic draft line where copy goes; never bracketed text or a labelled dashed box (eval runs 3 and 4: text-shaped placeholders read as wordy and generic).

## Dealbreakers (never, unless the user explicitly asks)

Faux bold/italic · stretched type · straight quotes and hyphens for dashes · widows/orphans · justified text and rivers · letterspaced lowercase · too many typefaces · long centered paragraphs · all-caps body · cramped body leading · small text on busy images without support · glyph collisions · italic emphasis in display serifs · quirky novelty display faces · robotic serifs · hairline Didones outside luxury · faked outline strokes (outline styles only from a real font) · emoji where an icon belongs · floating 3D shapes · pill buttons everywhere · generic stock 3D illustration · over-rounded everything · decorative motifs and background patterns · bevel/emboss/drop-shadow effects · simulated paper texture · faked depth of field · amateur imagery for professional subjects · decorated charts (gradient bars, icon/value on every bar) · text block centered over the middle of a full-bleed photo · story text over the photo's focal point · heavy condensed display type on a quiet subject · a huge title with the date lost in small print, or no size hierarchy · a web page on one flat ground divided only by hairlines · tabs across the top as primary mobile navigation · solid caption panel on video · two-letter monogram as a logo mark · an email with no brand header · extreme wide-crop banner images in email content blocks · full-grid table borders · a video end card with only a logo · splitting the logo mark and wordmark apart on one surface · a "More" menu in primary navigation · vibrating complements · muddy low-contrast palettes · pure black on pure white · blush pink + sage · near-duplicate hues · elastic drop-ins · spin-ins · zooms with lens flares/light leaks · attention shakes · word-by-word pops · dipping to black between every transition · instant color-only hover states · near-tangents.

**Explicit request only:** holiday red/green (tasteful), rainbow gradients, teal-and-orange (as a footage grade only), typewriter and scramble text effects, fully centered layouts (centered text blocks and stacks), bento grids, icon-in-circle feature rows, gradient-blob heroes, glassmorphism, sparkle/hype copy, gradient headline text. **Sparingly:** tech purple-to-pink gradients.

A brand file may *mandate* a style-level trait from these lists (for example a capsule button or a gradient hero) for that brand's own work; use it only there, list it in the output as a brand-mandated exception, and never extend it elsewhere. Craft-level dealbreakers (faux bold/italic, stretched type, fake dashes, justified text, widows, collisions, faked depth of field) are never waived by a brand (`brand-and-registers.md`). If the user explicitly requests a listed style, execute it well (`brand-and-registers.md`, section D).

## Pre-flight checklist (run before showing any work)

- [ ] Rendered at the real size and looked at (the whole image, then zoomed on every text block), at least twice; the typography and spatial checks in `render-and-review.md` done.
- [ ] Check the first read against the brief. Can you point to the visible cue that answers the question, conveys the feeling or leads to the action? Check again where the design is most likely to break.
- [ ] At least one open choice could only belong to this subject, and the note says what it replaced.
- [ ] A web page, tool or email does not read as gray plus one accent, unless the brand asks for that.
- [ ] Contrast measured against the real background for every text element (including over photos and gradients); nothing from the dealbreaker list.
- [ ] Composed pieces: unbroken image-first chain (or type-led with a clean field above); every edge on the grid or boldly off it; no pooled voids; headline broken by phrase; large elements optically centered with smaller text.
- [ ] Interfaces, charts and motion: the matching section above passes, and so does the **Check** line in the deliverable's file.
- [ ] Every format/aspect ratio reflowed and re-set, not just scaled.
- [ ] Words: the headline says what the reader gets; buttons name the specific action; errors say how to fix; tone follows the brand voice and what is at stake for the reader; clarity first.
- [ ] Nothing reads as a placeholder; every invented claim that would mislead if shipped is listed under "Invented, confirm before shipping"; any broken brand rule or resolved conflict is flagged.

When a situation isn't covered, reason from the core tenets, then use the triggers under *What to read*.
