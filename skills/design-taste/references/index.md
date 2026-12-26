# Design Taste: Reference Index

A lookup, not a reading list. Start from the table under "What to read" in SKILL.md; it names the files for your deliverable. Come here only to find a file whose trigger is in the brief. If no trigger matches, open nothing more.

## Provenance: two tiers of rules

| Tier | Where | Authority |
|---|---|---|
| **Validated** | `principles/*.md`, SKILL.md, R150 workflow in `render-and-review.md` | Distilled from 191 side-by-side rounds of Anthony's own picks. Read each finding within its tested scope. Later, narrower findings qualify broad summaries. Explicit defaults in these files remain defaults, including everything under a "Format defaults" heading that carries no round. |
| **Default (`default`)** | Those headings, and the workflow and default references below | Unvalidated defaults for surfaces the rounds never covered, filtered through the validated rules. Tag: `default`. Never overrides a validated rule, dealbreaker or non-negotiable, and cannot by itself justify a BLOCK in a critique. |

## Validated principles

"Table" means the file is in the SKILL.md reading table for that deliverable. "Carried" means SKILL.md already states its rules, so there is nothing to gain by opening it on a build.

<!-- principles:start -->
| File | Category | Open when |
|---|---|---|
| `principles/core-tenets.md` | Core Tenets | Carried. Open to trace a tenet to its rounds |
| `principles/composition-and-structure.md` | Composition & Structure | Table: poster, cover, print, social card |
| `principles/typography.md` | Typography | Table: every build except dashboards and phone apps |
| `principles/color.md` | Color | Table: every build |
| `principles/contrast-and-hierarchy.md` | Contrast & Hierarchy | Carried (tenet 2). Open to trace it to its rounds |
| `principles/motion.md` | Motion | Table: motion, video. Also a page or screen whose brief asks for animation |
| `principles/tone-and-emotional-register.md` | Tone & Emotional Register | The brief asks for two tones that pull apart |
| `principles/material-texture-surface.md` | Material / Texture / Surface | The brief asks for texture, grain, depth or a material |
| `principles/imagery-and-photography.md` | Imagery & Photography | Table: photo-led email, poster or cover; image prompts. Also when you must choose or retouch supplied photographs |
| `principles/iconography-and-supporting-graphics.md` | Iconography & Supporting Graphics | You are drawing or choosing an icon set |
| `principles/grid-and-systemization.md` | Grid & Systemization | One design ships in several aspect ratios |
| `principles/brand-flexibility.md` | Brand Flexibility | A supplied brand rule conflicts with a rule here |
| `principles/text-image-relationship.md` | Text / Image Relationship | Carried (Imagery section). Open when more than a headline or a small label must sit on a photograph |
| `principles/data-information-design.md` | Data / Information Design | Table: dashboard, chart, and a deck or document with charts |
| `principles/interaction-and-affordance.md` | Interaction & Affordance | Table: dashboard, tool, phone app, and a web page with a form, calculator or other control |
| `principles/sound-motion-sync.md` | Sound / Motion Sync | Carried (Motion defaults). Open when a film has music or a voiceover to cut to |
| `principles/density-and-information-load.md` | Density & Information Load | The copy supplied is too long for the format |
| `principles/consistency-across-a-series.md` | Consistency Across a Series | The deliverable is a series, not one piece |
| `principles/cultural-reference-sensibility.md` | Cultural / Reference Sensibility | The brief names an era, movement or culture |
| `principles/imperfection-and-authenticity.md` | Imperfection & Authenticity | The brief asks for a hand-made or glitch look |
| `principles/negative-constraints.md` | Negative Constraints | Carried (Dealbreakers). Open when the user asks for something on that list |
| `principles/product-ui-and-dashboards.md` | Product UI & Dashboards | Table: dashboard, internal tool, desktop app, phone app |
| `principles/web-and-landing.md` | Web & Landing | Table: any web page |
| `principles/social-and-glance-media.md` | Social & Glance Media | Table: social card |
| `principles/decks-and-presentations.md` | Decks & Presentations | Table: deck |
| `principles/email.md` | Email | Table: email |
| `principles/mobile-app.md` | Mobile App | Table: phone app screen |
| `principles/documents-and-long-reading.md` | Documents & Long Reading | Table: document, report, resume |
| `principles/imagery-and-media-production.md` | Imagery & Media Production | Table: video, image prompts. For a web page, `web-and-landing.md` carries the rules it needs |
| `principles/identity-and-marks.md` | Identity & Marks | Table: logo, identity |
| `principles/print-and-physical.md` | Print & Physical | Table: a poster, label or card that will be printed; an identity shown on printed or packaged items |
| `principles/reasoning-and-psychology.md` | Reasoning and Psychology | No rule you read covers the case |
<!-- principles:end -->

## Workflow and default references

| File | Open when |
|---|---|
| `render-and-review.md` | Table: every build. The R150-validated render loop, measurement and typography checks |
| `process-and-critique.md` | Table: critique. Also when the user asks for variants or for places to add motion |
| `formats.md` | Table: flowcharts and diagrams, design-system docs, TV, watch, car and kiosk screens. Other format rules now sit at the foot of each deliverable's own file |
| `media-prompts.md` | Table: a prompt for an image or video model |
| `ui-craft.md` | You are writing working interface code with drag, gestures, custom controls or live data, or the screen shows AI answers or a chat ("AI surfaces" section). Search its headings and read those sections only |
| `scripts-and-direction.md` | The copy is not Latin left to right, or will be translated |
| `brand-and-registers.md` | A brand guide, `DESIGN.md` or named style was supplied |
| `decision-rationale.md` | The user asks why, or two rules you read disagree. Search it by the decision |
| `evidence.md` | Never open it (about 130 KB). When the user asks for his words or a round, search it as SKILL.md shows |
| `validation-queue.md` | You are planning the next quiz round, or want to promote a `default` rule |
| `../scripts/draw.mjs` | Run once while planning, do not read (SKILL.md, step 3) |
| `../scripts/lint.mjs`, `../scripts/review-page.mjs`, `../scripts/review-video.mjs` | Run, do not read. Web source and rendered pages: `render-and-review.md`. Exported video: `principles/motion.md` |
| `../../../evals/` | Never during design work. It tests whether the skill improves output |

## Precedence in one line
Protect the non-negotiables. Honor the brief and brand locks, flagging the smallest necessary departure. Apply the foundation within scope. Tone shapes what remains open. Use defaults only for gaps. See the specific conflicts in SKILL.md.
