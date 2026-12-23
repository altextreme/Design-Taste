# Design Taste: Reference Index

Load only what the task needs. For non-trivial work, start with `principles/reasoning-and-psychology.md`. When the answer depends on context, use the worked comparisons in `decision-rationale.md`. For mixed work, select by the job of each part.

## Provenance: two tiers of rules

| Tier | Where | Authority |
|---|---|---|
| **Validated** | `principles/*.md`, SKILL.md, R150 workflow in `render-and-review.md` | Distilled from 191 side-by-side rounds of Anthony's own picks. Read each finding within its tested scope. Later, narrower findings qualify broad summaries. Explicit defaults in these files remain defaults. |
| **Default (`default`)** | the other details in "Workflow and default references" below | Unvalidated defaults for surfaces the rounds never covered, filtered through the validated rules. Tag: `default`. Never overrides a validated rule, dealbreaker or non-negotiable, and cannot by itself justify a BLOCK in a critique. |

## Validated principles (read the categories the task touches)

<!-- principles:start -->
| File | Category |
|---|---|
| `principles/core-tenets.md` | Core Tenets |
| `principles/composition-and-structure.md` | Composition & Structure |
| `principles/typography.md` | Typography |
| `principles/color.md` | Color |
| `principles/contrast-and-hierarchy.md` | Contrast & Hierarchy |
| `principles/motion.md` | Motion |
| `principles/tone-and-emotional-register.md` | Tone & Emotional Register |
| `principles/material-texture-surface.md` | Material / Texture / Surface |
| `principles/imagery-and-photography.md` | Imagery & Photography |
| `principles/iconography-and-supporting-graphics.md` | Iconography & Supporting Graphics |
| `principles/grid-and-systemization.md` | Grid & Systemization |
| `principles/brand-flexibility.md` | Brand Flexibility |
| `principles/text-image-relationship.md` | Text / Image Relationship |
| `principles/data-information-design.md` | Data / Information Design |
| `principles/interaction-and-affordance.md` | Interaction & Affordance |
| `principles/sound-motion-sync.md` | Sound / Motion Sync |
| `principles/density-and-information-load.md` | Density & Information Load |
| `principles/consistency-across-a-series.md` | Consistency Across a Series |
| `principles/cultural-reference-sensibility.md` | Cultural / Reference Sensibility |
| `principles/imperfection-and-authenticity.md` | Imperfection & Authenticity |
| `principles/negative-constraints.md` | Negative Constraints |
| `principles/product-ui-and-dashboards.md` | Product UI & Dashboards |
| `principles/web-and-landing.md` | Web & Landing |
| `principles/social-and-glance-media.md` | Social & Glance Media |
| `principles/decks-and-presentations.md` | Decks & Presentations |
| `principles/email.md` | Email |
| `principles/mobile-app.md` | Mobile App |
| `principles/documents-and-long-reading.md` | Documents & Long Reading |
| `principles/imagery-and-media-production.md` | Imagery & Media Production |
| `principles/identity-and-marks.md` | Identity & Marks |
| `principles/print-and-physical.md` | Print & Physical |
| `principles/reasoning-and-psychology.md` | Reasoning and Psychology |
<!-- principles:end -->

`evidence.md` holds the coverage tracker and round log (his picks and reasoning), about 130 KB. Never load it whole: search it for the round ids a rule cites (each round is one line), and only to resolve ambiguity or quote him.

## Workflow and default references (read when the trigger matches)

| File | Read when |
|---|---|
| `../scripts/lint.mjs`, `../scripts/review-video.mjs`, `../../../evals/` | Web output: run the no-model source scan before looking (`render-and-review.md`). Exported video: run the file check and look at its hold frames (`media-prompts.md`). Evals: a protocol and fixed briefs for testing whether the skill improves output; not loaded during design work |
| `render-and-review.md` | Before every final pass on any visual: the R150-validated render loop, measurement, typography checks and “Looked at” note; its tool example and unasked format details remain defaults; the motion review (slow it down, step it, test touch on a device) |
| `process-and-critique.md` | Starting any non-trivial task (ask vs decide, state the direction); the user asks for a critique, review or audit; before handing off finished work (scored review, self-review loop, review passes, system derivation); asked to add motion or to produce variants (sections 12 and 13) |
| `ui-craft.md` | Any interactive UI: states (loading, empty, error, edge), worst-case content stress tests, focus and keyboard, targets, forms, control and card geometry, hover and touch behavior, drag and gesture feel, web on phones, accent and dark surfaces, multi-page consistency, UI motion and dropped frames, sample content and copy, laws of UX |
| `formats.md` | Slide decks, dashboards, charts and data graphics, landing pages, docs, email, mobile and native screens, social cards, resumes and print, diagrams, design-system docs |
| `media-prompts.md` | Writing prompts for image or video models; building timeline-based motion graphics; exporting MP4; negative-prompt lists; QA of generated media |
| `scripts-and-direction.md` | Any non-Latin script, right-to-left layout, CJK, mixed-language or translated content, locale formats; before writing "left" or "right" in a spec |
| `brand-and-registers.md` | A brand guide, `DESIGN.md` or "in the style of X" is supplied; no brand exists but the work is for a business; the brief is product UI, news, document, showcase or console (extra tonal registers) |
| `decision-rationale.md` | A stated preference does not obviously fit the case, two rules seem to pull apart, or you must explain a decision: his reasons for each stated preference, its exceptions and links |
| `validation-queue.md` | You are planning the next quiz round, or want to promote a `default` rule to validated |

## Precedence in one line
Protect the non-negotiables. Honor the brief and brand locks, flagging the smallest necessary departure. Apply the foundation within scope. Tone shapes what remains open. Use defaults only for gaps. See the specific conflicts in SKILL.md.
