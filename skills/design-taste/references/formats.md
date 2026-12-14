# Deliverable Formats
> **Status: mixed.** R152 and R154 validated the rules cited below; other format guidance remains `default`. Follow defaults where validated rules do not cover the task. Wherever a default conflicts with a validated rule, dealbreaker, or non-negotiable, the validated rule wins.
> **Read when:** the deliverable is a slide deck, dashboard, landing or marketing page, docs or long-form page, email, mobile or native screen, social card or poster set, resume, one-pager or print document, flowchart or diagram, or component documentation, **or a chart or data graphic**. Also read the closing checklist before showing any of them.

Shared ground: the composition, type, color and motion rules in SKILL.md apply to every format. This file adds only what the format changes. For states, focus, forms, UI motion and accessibility, see `ui-craft.md`. For process, critique and verdicts, see `process-and-critique.md`. Do not restate them per format.

## Slide decks
**Must have**
- Choose the narrative skeleton from the purpose (decision, pitch, training, retrospective, case study), then cut to the content. Length follows talk time, not the amount of source material. `L1` · default
- Slide copy follows the slide's job: one large statement for dividers; for content slides use short columns with sub-headings each topped by a conceptually connected line icon (plain columns without icons are boring), or a bullet list beside an image that helps communicate the message; templates always include image-left and image-right content layouts. See `principles/decks-and-presentations.md` (R099).
- Title slides are immersive: a full-bleed image with the title over it (away from the focal point, scrim-secured), or a half-photo split; type-only on a deep brand color is a divider; a photo band over type only for a branding reason. See `principles/decks-and-presentations.md` (R123).
- State the rhythm (one row per slide: layout and role) before building, and show it if you can ask the user. Otherwise state it as an assumption. `L1` · default
- One idea per slide; a data slide may carry one to three key numbers beside its chart (R107). Unrelated numbers become separate slides. Titles are assertions, so the titles read in sequence tell the whole story. `L1` · default
- When content overflows, split the slide. Never shrink the type to fit. Projection legibility is the floor: body text must read from the back of the room, so size type as a fraction of canvas height. `L1` · default
- Choose each layout by the relationship in the content: one dominant figure = a giant number with one sentence; parallel items = short columns, each with one thin line icon tied to its meaning (validated R099, R132); never icons in circles, never icons on bullets; two-way comparison = split; sequence = a short timeline; section break = whitespace or a full-bleed image with the section name only. `L1` · default
- Keep one frame across the deck: same margins, same title position, same footer band, same grid. Variety comes from layout, never from moving the frame. Fits his series rule (`principles/consistency-across-a-series.md`). `L1` · default
- Deck density is a dial, not a constant: place a deliberate low-density beat (full-bleed image, single number, empty field) near each third so the run does not flatten. `L1` · default
- One pull-quote per deck, with a real attribution. The closing slide is decisive: the ask, the takeaway sentence, or a date. Not "thank you". `L1` · default
- Present two audiences deliberately. Room view: large, sparse, one point, image-first. Speaker view or leave-behind: the same slide may carry notes or a denser companion, but the slide itself never becomes the document. If both are needed, make two artifacts rather than one compromised slide. `L1` · default
- Screenshots in slides: crop the bottom only, never the top or sides, so the interface's start stays in frame. `L1` · default

**Avoid**
- Centering every slide; gradient-wash title slides; an icon beside every bullet; corner blobs; abstract 3D filler. Each is already a dealbreaker or explicit-request-only. `L1` · default
- Missing deck data: ask the user for the figure or source when they can answer; otherwise use a realistic value in the slide's data position and list it under "Invented, confirm before shipping". Never replace the content with a sentence about the gap. Every real number has an understated source line. `L1` · R171
- Unverified proposal details (features, partners, policies) are labelled "proposed, to confirm" in the delivery note. `L1` · default
- With no photograph supplied, do not reserve half a title slide for an empty photo box: use type on a deep field or a meaningful tonal stand-in. Choose by the brief. `L1` · R154

**Ground per slide (validated, R105):** build every slide layout in both a light and a dark version. Use dark for divider slides and light for content slides, or the reverse, to break up the deck visually; a 100% light or 100% dark theme is equally fine. Template work always ships both versions of every layout. Do not default to one dark: the brand dictates deck colors, so draw dark grounds from darker brand colors (R106); with no brand, derive the dark from the primary hue (R038).

**Check:** read only the titles; does the story survive? Any slide with two ideas or shrunken type? Frame identical across slides? A real closing ask?

## Dashboards and data-dense UI
**Must have**
- Treat it as reference media: dense by design, organized by the same hierarchy. Region order: KPI row, one primary chart, one secondary chart or table. Each region answers one question. `L1` structure; `L2 (utility)` density · default
- A KPI tile is a label, one figure, its change against the prior period (arrow and sign, never color alone), and a small trend line over recent periods. Lead with the figure, support with the label (optical-centering rule from `principles/data-information-design.md` applies). `L1` · R175 (one round)
- Figures that stack in columns or sit in rows use tabular numerals so values do not jitter. A single number inside a sentence stays proportional. If the face lacks tabular figures, change the face for the numeric tier. `L1` · default
- Reuse his data rules by reference: conventional axis, light grid, labeled categories, decorate one storytelling point only (`principles/data-information-design.md`). Chart titles state the finding, with a source line beneath. `L1` · default
- Data slide default: chart beside one to three key numbers that call out the point (storytelling first); a chart alone only when the slide just showcases data with no single point. See `principles/decks-and-presentations.md` (R107).
- Compute every mark from the data against one shared baseline. Every datum is readable somewhere (axis plus grid satisfies it; do not add per-bar value labels by default). Prefer filled encoding over outline-only marks. In nested shapes, only one short KPI shares the center; other labels go to a legend. `L1` · default
- Chart selection follows the message: trend = line over time; comparison = bars from a zero baseline; part-to-whole = a donut with a legend naming each part and its percentage, held up to seven parts (R175, R183); one headline metric = big number. Avoid dense pictograms. `L1` · default
- Changing a filter or date range swaps figures, cards and charts for the skeleton until the latest request lands; the control shows the new choice at once (R184, one round). An automatic refresh updates in place instead (R183).
- Filtering: filters show their current state, the result count updates, and view state (filters, tab) lives in the address so a view can be shared. Last good values stay on screen when a fetch fails; sample data is labeled as sample; freshness is shown. `L1` · default
- Internal tools and dashboards sit outside the funnel: state the job, the decision it supports and how often it is checked, then find the one comparison the user checks the screen for (pace against target, against last period) and build the primary region around it. Chart titles state that finding. `L1` · default
- Do not fix region heights or scroll inside a card; let content set the height, or show "View all n" so no row is silently cut. A partial current period is never plotted as a full one. `L1` · default
- Structure: each key metric is its own card and each section sits in a container on a lightly tinted page; rows inside a section are separated by hairlines, never boxed one by one (R173, R174, R088). Accent on named events only: primary action, selected item, progress, the one key number, active section label, links (R158). Names and values are specific and plausible, never "Metric A". `L1` · default

- A change is colored by what it means, not by its direction. Where lower is better (cost, churn, errors), a rise is the warning color; a volume with no good direction stays neutral. When the comparison base is tiny, show the earlier value in words ("was 1") rather than a dramatic percentage. `L1` · default (adapted from abdiraimov-otabek/dashboard-design-skill, 2026-11 field review)
- A period that has not finished is compared neutrally (no good or bad color) and drawn dashed in the chart until it closes. `L1` · default (adapted from abdiraimov-otabek/dashboard-design-skill, 2026-11 field review)
- A stat card's trend line covers the same window as the main chart, so the cards and the chart tell one story. `L1` · default (adapted from abdiraimov-otabek/dashboard-design-skill, 2026-11 field review)
- Missing data is never shown as zero. Use a dash for an unknown value, an outlined empty cell in a grid, and a setup step (not an all-clear) for an account with no data yet. `L1` · default (adapted from abdiraimov-otabek/dashboard-design-skill, 2026-11 field review)
- The previous period, when shown, is a quiet gray or dashed line behind the current one; every headline figure states its one baseline. `L1` · default (adapted from abdiraimov-otabek/dashboard-design-skill, 2026-11 field review)
- Date range: one control shows the active range in words, with steps to the previous and next period; presets come first and a calendar sits behind "Custom"; the calendar keeps a fixed height and its Apply button states the span chosen. `L1` · default (adapted from abdiraimov-otabek/dashboard-design-skill, 2026-11 field review)
- A ranked breakdown (top products, top cafés) is a hairline list of rank, name, a share bar in its own column, the value and the share; a row can filter the dashboard; "View all" opens the full list with search. Not a tint behind the row (it reads as selected). At phone width the bar runs thin along the bottom of each row so the names keep their room (R190). `L1` · R184, R190 (list form adapted from abdiraimov-otabek/dashboard-design-skill)

**Avoid**
- Hero images, oversized headlines or marketing copy inside a data tool; row striping; per-chart decoration; color as the only status signal (pair with text or shape; see `ui-craft.md`). Status chips are fine; pill buttons are not. · default

**Check:** can the one question per region be answered in seconds? Numbers aligned? Do x-axis labels sit under their bars (R154)? Every chart has axes, units and a finding title? Accent count within budget?

## Landing and marketing pages
**Must have**
- Hero fits the first view with the primary action visible. Stack is capped: optional label, headline, one supporting sentence, one primary action plus at most one secondary. Proof (logos, stats, avatars) moves to the next section. A headline that wraps past two lines is a size problem, not a copy problem. `L1` · default
- Hero composition follows the application, not a house layout: photo-led (start with the full-bleed photo and scrim text for landing and home pages; a laid-over paper panel for secondary pages or busy photos; a half split as the third), band-over-text for editorial, or type-led with an inset photo. See `principles/web-and-landing.md` (R096).
- Whatever hero type is chosen (line above), text stays flush left and the reading chain holds. `L1` · default
- Open with the most characteristic thing in the subject's world: a headline, a photograph, or a live demo or interactive moment (an estimator, a configurator) when that answers the visitor's question faster (R172 direction). A big number with a small label and supporting stats is a default treatment; use it only when it is truly the strongest opening. `L1` · default (adapted from anthropics/skills frontend-design)
- Section rhythm: hero, proof, how it works, depth, decision, close. Vary section layout so the same split never repeats more than twice in a row, and alternate image and type-led sections. Do not vary by inventing bento or card mosaics. `L1` · default
- Ground rhythm down a web page: alternate sections between the base ground and a slightly darker tint; use a dark band only for the one section carrying the most important message; never one flat ground with hairlines. See `principles/web-and-landing.md` (R104).
- Proof is concrete: a real figure with its source, a named quote, a product screenshot. Never fabricated logos or numbers. `L1` · default
- One CTA label per intent across nav, hero and footer. Labels are specific and fit one line. Closing section repeats the primary action once. `L1` · default
- One theme per page. A dark band in a light page reads as a paste accident unless it is a single deliberate switch. One accent used consistently; one radius logic. `L1` · default
- Responsive means reorganizing the layout for the width, not scaling it. No horizontal scroll at the narrow end. `L1` · default
- The main image earns its size (R157: when the work is the evidence, a dominant photo beats a small inset; reasons: a small picture cannot do the job of proof, and a photo the first screen does not need is not earning its space). The test applies to image-led heroes only (full-bleed or half split); a type-led hero with an inset photo (R096) is exempt. Test: delete the hero image; if the first screen still looks complete, the image was too small or too weak to matter. Each section's lead image should clearly dominate its section. This is about the lead image of a section. A set of equal items (a gallery, a feature list, a row of logos) is shown as an even grid with every item visible at once, so nothing is hidden and items compare easily; do not hide items in a sequence or reel to avoid a grid. Pricing plans are not equal items: R110 still applies, with one recommended plan emphasized. Validated in R157 for the evidence-photo hero and for six equal items (an even grid beat one-large and a reel; reasons: equal items must be compared, one large implies a false ranking, a reel hides most items and costs effort). The type-led exemption and the pricing boundary were not re-tested. `L1` · R157
- One focal point per screen: the lead element is plainly dominant over the runner-up, and the first view holds a handful of meaning units (headline, support line, action, one visual), not a collage. Keep motion to a minimum so independent movements do not compete. No numeric thresholds: judge dominance by eye and the render (his stated answer, not yet a comparison round). `L1` · default
- Whitespace is spent in chunks. Keep at least one generous pause between sections (a large block with nothing in it) and a small set of section gaps rather than many near-identical ones; if every gap is the same step, the page has no rhythm, and if there are a dozen different gaps, no logic. Where a reading pause follows a pinned or scrolling moment, put something to read in it. `L1` · default
- Wide screens: on content pages (marketing, reading, landing), center a capped content column by default (his stated answer, not yet a comparison round). Dashboards and app screens are exempt: they may fill the width or add columns, and still cap line length for text. The column container is centered; the text inside stays flush left, so this is not the "centered layout" on the explicit-request list. On content pages, left-anchored columns are a departure to state and justify. Never stretch text or controls edge to edge, and keep buttons from growing to full grid width. Full-bleed is for backgrounds; controls and body stay in the content well. `L1` · default
- Before building a page that leans on scroll choreography, write a one-line note per section: what shows with no input, what remains on touch, how the keyboard reaches it, and what is read in the first five seconds. If any section needs hover or dragging to reveal content, rework it. `L1` · default

**Avoid**
- Section numbers or "Step 01" labels where the content is not a sequence (R130), scroll cues, decorative status dots, tag overlays on photos, keyword strips under the hero. Navigational eyebrows only where wayfinding needs them (R097, R130). · default
- Left headline with a floating right paragraph and nothing visual beside it. · default

**Check:** value and action clear in the first view? Layout families varied? Every proof item real? Same CTA wording everywhere?

## Charts and data graphics
**Must have**
- Allocate the page to the plot: a header (headline and one-line deck, at most about a third of the height), the plot taking the rest, the source and sample line at the foot. The poster rules (image first, golden section, image cap) do not apply. `L1` · default
- Hue belongs to the data. Each series owns a distinct hue, not shades of one, when the chart is read across many points (R175); a short chart that names every series at both ends and makes one point grays the rest and highlights one (R184); the headline, labels and chrome are ink. Never set the headline in a series color, which claims the headline is about that series. `L1` · default
- Two or more series are told apart by hue and a second cue (direct end labels preferred; line style or markers when lines cross or the piece may print in grayscale). `L1` · default
- Conventional axes and a light grid. True minus signs, not hyphens. Extend the value axis one gridline past the data so no mark or label sits on the frame. Bars and filled areas start at zero; ticks use round steps. A zero line is visible when values cross zero. `L1` · default
- When one finding drives the decision, state it in the headline and update it with the data. For several equally important findings, name the subject and state each result beside its evidence (R185). Decorate at most one storytelling point. `L1` · default
- Honesty: label sample data as sample; never describe a source or method you were not given ("source not given"); a partial period is never plotted as a full one; a figure that appears in two places matches in both. `L1` · default
- Offer a text summary of the finding and a way to view the numbers as a table, in addition to direct labels. `L1` · default
- Compute label and annotation positions from the data in code, and check each against the series at the x-positions it spans, so no label lands on a line. `L1` · default

**Look at least twice:** the first look fixes layout; the second checks every label against the lines it sits near. **Check:** headline states a finding? Plot dominates the page? No label on a line? Series distinguishable in grayscale? Axis, units, source and sample label present?

## Docs and long-form reading pages
**Must have**
- Tables in documents: alternating row shading for five or more rows, hairlines only for three or four, never a full grid of borders; numbers right-aligned in tabular figures with a total row set off by a rule. See `principles/documents-and-long-reading.md` (R117).
- Articles and long reading: one narrow column set from the left margin, always; no side rail, no multi-column text except occasionally in print. Minimize eye travel and cognitive load. See `principles/documents-and-long-reading.md` (R118).
- Reading comes first: flush left, ragged right, measure within his range, body leading moderate. Make the article column the widest thing; navigation and contents are quiet. `L1` · default
- Layout for reference docs (not articles): quiet navigation rails are allowed, with sticky navigation at one side and an "on this page" list at the other that marks the current section; article and essay pages keep one column with no rail (R118). On narrow widths the contents list drops and navigation moves to a drawer. Every H2 and H3 has an anchor. Use logical (start/end) properties so the layout flips for right-to-left. `L1` · default
- Declare the page type (tutorial, how-to, reference, concept, troubleshooting) and match tone to it. Title is the reader's question. One job per page. Sentence-case headings. `L1` · default
- Short paragraphs; three or more parallel items become a list; code blocks are language-tagged, short, explained in prose, with a copy control. Callouts distinguish note from warning by label and rule, not by tinted boxes with icons. `L1` · default
- Accent is spent on links, the active navigation item and at most one callout rule. Ordinary paragraph links keep color and underline at rest (R155); navigation marks only the active item. `L1` · default

**Avoid**
- Pressure words (easy, simple, just), recap openers, personified artifacts; vague quantifiers where a figure exists. · default

**Check:** page type declared? Title a question? Contents list tracks scroll? Links underlined at rest?

## Email
**Must have**
- A promotional blast can be glance media: one idea, one primary CTA, readable in about ten seconds. Newsletters, transactional and reference email may be dense (R077) and keep one reading chain. `L1` · default
- Email action hierarchy has three levels: one full-width filled primary button; compact secondary buttons (ghost or filled; ghost when there is more than one); tertiary items as colored, underlined text links. See `principles/email.md` (R100).
- Give the email one primary objective and one clear primary action. Secondary calls to action are acceptable; keep their treatment subordinate to the primary. `L1` · R154 (clarified after the visual and rule votes)
- Email opens with the brand: a wordmark header aligned to the text axis (left logo over left text). Never an email without a brand header. See `principles/email.md` (R115).
- Email content blocks sit on a clean grid (two columns that fold to one on mobile); no zigzag alternation; images stay modest so text leads and never extreme banner crops; a small image or icon left with text right is the alternative. See `principles/email.md` (R116).
- About 600 to 680 px wide; content blocks on a grid that folds to one column (R116). The body is flush left, never centered paragraphs. It must still read at about 480 px, with type stepping down one size. `L1` · default
- Build for clients, not browsers: table layout, inline styles, system or safe-stack fallbacks, no dependence on web fonts, shadows, gradients or script. Every image has alt text and a solid fallback color behind it, because many clients block images by default. The CTA is a real link styled as a button with its own background color, not an image. `L1` · default
- Footer carries the sender address, unsubscribe and view-in-browser. Contrast is checked in both light and the client's forced dark mode; use opaque colors, not alpha. Add a real `prefers-color-scheme: dark` block with your own dark palette (and `[data-ogsc]` for Outlook); `color-scheme: light` alone does nothing. If you cannot test, say so. `L1` · default
- The first screen must look finished and hold the primary action. With no supplied photo, use one convincing stand-in image (listed as to be replaced) under about a third of the first screen, leaving the content and action visible. `L1` · R154, R171
- For that image slot, use a solid fallback block sized to the intended image with descriptive alt text; set item lists in type only. A date or time already in the headline or preheader is not repeated as a separate promoted line; bind the last two words of headlines and time ranges with a non-breaking space. Repeated item titles in a list may use the text-optimized companion of the display face (R023). `L1` · default

**Avoid**
- Skewed or faux-italic accent words, pill CTAs, stylized gradient heroes (all dealbreakers). Two competing CTAs. · default

**Check:** one primary objective and action? Are any secondary actions clearly subordinate? Survives images off and dark mode? Reads at the narrow width? Footer complete?

## Mobile and native screens
**Must have**
- Pick the platform mode first (iOS, Material, or a deliberately neutral cross-platform) and stay in it. Never one platform's chrome in the other's frame. `L1` · default
- Platform fidelity versus brand: platform owns navigation structure, system chrome, gestures, sheets and control behavior; brand owns color, type, imagery and tone. Where they collide, behavior follows the platform and appearance follows the brand. `L1` · default
- Honor safe areas: status bar, home indicator, notch, gesture edges. Critical controls stay out of them. Reference floors: about 44 pt touch targets on iOS, about 48 dp on Material. `L1` · default
- One screen, one job. Top-level navigation is the menu button (hamburger) for websites on small screens and for any non-trivial app; a bottom tab bar (icon plus label) only for a super simple native app (R101, R144); never tabs across the top; drill-downs stack, secondary tasks use sheets, local switching uses segmented controls. Do not overload the bar. `L1` · default
- Small secondary tasks open as a bottom sheet (centered dialog acceptable), never a full screen: design for how the phone is held and keep inputs and primary actions in the thumb zone. See `principles/mobile-app.md` (R119).
- First screen: one focal point, short copy, one next action. A website hero inside a phone frame fails. Onboarding screens differ in composition, not three identical slides. `L1` · default
- When text feels small, cut or split to another screen rather than shrink. Prefer fewer containers over box-in-box. Hover effects only where hover exists. `L1` · default
- A phone-sized mockup uses one persistent, correct device frame that supports the screen. Controls work; no designer panels or demo badges inside the product. `L1` · default

**Check:** platform coherent? Safe areas clear? Targets above floor? One job per screen?

## Other device classes: TV, watch, car, kiosk, spatial (default)
- Decide whether a device class is first-class by whether a core task happens there, not by whether the app merely runs there. If the input changes (touch, remote pad, crown, voice), build a new component; if only the size changes, make a mode of the existing one. `L1` · default
- Size targets by input, not by device: the less stable the hand or the farther the eye, the larger the target. Size type by viewing distance: keep the role and roughly the visual angle when moving to a farther screen, not the pixel number. A large TV is a far-away phone. `L1` · default
- Keep the destinations the same on every device and swap only the container. Count steps on the most constrained device you support, and fit the structure to that. Focus must stay visible from the farthest distance the device is used at. `L1` · default
- Glance surfaces (watch faces, widgets, live activities, notifications) carry one number or one status. Design the glance first, then the app. `L1` · default
- The motion budget shrinks as attention narrows: animate less when the user is driving, walking, or wearing the screen. The environment sets the default theme: the darker and closer the environment, the darker the default. `L1` · default
- Keep anything to read or select out of a TV's outer margin (about 5%). In a vehicle context, a design that needs a second glance fails, and the limits are hard rules, not warnings. `L1` · default
- Each first-class device class gets its own accessibility pass (one screen reader, one motor alternative, the largest text size). `L1` · default

## Social cards and posters (per channel)
**Must have**
- Judge at thumbnail size and at half scale: the main message must survive both. The cover carries the whole click decision. `L1` · default
- Re-compose for each channel and size: reset hierarchy, line breaks and crop, never scale. Keep essentials inside the central safe area and clear of the channel's own interface overlays. Variants differ in composition or message, not color alone. `L1` · default
- Keep his image-first chain and golden proportions (SKILL.md); only the safe-area and thumbnail tests are added. One verb-led action at most, and text share stays modest on paid placements. `L1` · default
- Print: build at physical size with bleed, keep essentials a safe distance inside the trim, and size type for viewing distance. Reference floor: bleed about 3 to 5 mm; key content about 5 mm inside trim. `L1` · default

**Check:** message legible as a thumbnail? Each size re-laid out? Nothing under platform overlays?

## Resumes, one-pagers and print documents
**Must have**
- This is a composed page, not a dashboard. Warm off-white ground, one scarce accent, one warm undertone across all neutrals, hierarchy from size and weight within one family. `L2 (quiet/premium)` · default
- Margins track formality: denser documents take tighter margins, formal ones more. One strict grid, flush left, a clear reading chain from name or title to the first fact. `L1` · default
- Use opaque colors, not alpha, anything exported to PDF; embed or outline fonts; build at the physical page size. `L1` · default
- One page means one page: cut, do not shrink. Dates and figures in tabular numerals. Every claim is a real one. `L1` · default

**Avoid**
- Simulated paper texture, italic emphasis, side-rail ornament (the R108 content rail is required), centered titles by default. · default

**Check:** fits at legible size? Exports with colors intact? Accent under budget?

## Flowcharts and diagrams
**Must have**
- One main path, read in his reading order (top to bottom or left to right), with branches kept to two levels. A diagram that needs more becomes two diagrams. `L1` · default
- Align boxes to a grid, equalize spacing, route lines orthogonally with no crossings where avoidable, and never let a line run along an edge or end in a near-tangent. Label connectors, not just nodes. `L1` · default
- Flat, hairline strokes, one accent for the path that matters, text contrast checked against each node fill. Theme any generated diagram to its slide or page background; never recolor a single label to patch contrast. `L1` · default
- Nested or concentric diagrams: one short label at the center, everything else in a legend or callout. `L1` · default
- Keep a diagram within roughly nine boxes and a dozen arrows; past that, split it into an overview and a detail. Before delivering, try removing each box, arrow and label; keep only what the reader would miss. `L1` · default (adapted from cathrynlavery/diagram-design, 2026-11 field review)
- Connectors turn in rounded right angles, each gets its own attach point on a shared edge, labels sit beside the line on a cleared patch (never on top of it), and no line passes behind a box it does not connect. `L1` · default (adapted from cathrynlavery/diagram-design, 2026-11 field review)
- Annotations are few (one or two) and sit on the point they describe, beside the marked point and clear of the line; no leader lines to a margin note (R186, one round; the margin-callout idea from cathrynlavery/diagram-design was not chosen). `L1` · R186
- Data honesty in charts and diagrams: never shift points to make room for crowded labels; if a series lacks a value, leave it out and say so rather than fill it in. `L1` · default (adapted from cathrynlavery/diagram-design, 2026-11 field review)

**Check:** one main path? No crossings or tangents? Labels readable on every fill?

## Design-system and component documentation
**Must have**
- Show each component in all its states, with its variants beside it and usage notes beneath: when to use, when not to, accessibility behavior. States follow `ui-craft.md`. `L1` · default
- Document tokens by role (surface, text, accent, status), not by value, and list what is locked versus negotiable. Name the one accent and the one radius logic. `L1` · default
- Present specimens on the real background they ship on, in both light and dark if the system has both, with contrast stated per pair. `L1` · default
- A state matrix gives a one-line reason for a state that does not apply when the omission is unusual or could look like an oversight ("disabled: not applicable, a sold-out item still opens its page"). Obvious omissions (a static badge has no disabled state) can be left out. R159 confirmed (option C beat blank and reason-in-every-cell): an unusual omission needs a reason so a developer does not have to guess. `L1` · R159
- Every token and component rule carries a one-line reason, and the reason traces to a stated principle. A principle that names no sacrifice, or changes no token, is decoration; cut it or make it do work. `L1` · default
- Note the anatomy (named parts and their spacing steps), the hit area versus the visual size, and the optical alignment of icon and label; these are the details a developer cannot guess. `L1` · default

**Check:** every state shown, with reasons for unusual omissions? Tokens named by role and traced to a reason? Both themes covered?

## Deliverable-format checklist
- [ ] Format identified; its section above read; the shared SKILL.md pre-flight also run.
- [ ] Deck: titles alone tell the story; one idea per slide; split, never shrink; one frame; every layout has light and dark versions.
- [ ] Dashboard: KPI, primary chart, secondary region in order; tabular numerals; chart integrity; freshness and sample labels.
- [ ] Landing: first view shows value and action; layout families varied; proof is real; one CTA label per intent.
- [ ] Docs: page type declared; measure and anchors; ordinary paragraph links colored and underlined (R155).
- [ ] Email: one primary objective and action, with any secondary actions subordinate; single column; survives images off and dark mode; footer complete.
- [ ] Mobile: platform mode consistent; safe areas; targets above floors; one job per screen.
- [ ] Social or print: tested at thumbnail and half scale; each size re-composed; bleed and trim margins.
- [ ] Resume or print: opaque colors; fits without shrinking; accent under budget.
- [ ] Diagram: one main path; no crossings or tangents; contrast per node.
- [ ] Component docs: all states, tokens by role, both themes.
- [ ] Nothing from the dealbreaker or explicit-request-only lists; composed pieces only: image-first and left-aligned kept (R151).

