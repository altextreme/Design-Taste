# design-taste

An AI agent skill that makes your agent design and critique the way Anthony Tackett does. It covers composition, typography, color, hierarchy, motion, tone, imagery, interface, data and his dealbreakers, plus channel rules for product UI, web, email, decks, documents, mobile, social, video, brand identity and print. It is written as relationships and reasoning (not fixed pixel or hex values) so it holds at any size, format or brand.

Install it once and your agent applies it whenever it builds or reviews something visual: web pages, app UI, slide decks, posters, social posts and carousels, dashboards, email, resumes and documents, packaging and business cards, brand marks, motion graphics, and prompts for image or video models. It also does scored design critique.

It follows the open [Agent Skills](https://agentskills.io) layout: a folder with `SKILL.md` plus `references/`.

## How a decision changes

A studio has six photographs. On an exhibition page, one photograph may need half the screen to show light coming through a translucent glaze. On a buyer’s sheet, enlarging that cup would imply a recommendation. An even grid lets buyers compare silhouettes. The brand can stay constant while the hierarchy changes.

The skill asks what the audience needs to see, what a competing treatment would cost and how to check the choice at delivery size. Its worked examples are applications of the recorded comparisons. Only Anthony’s own choices count as evidence of his preferences.

## Install

Pick the route for your tool.

| You use | Do this |
|---|---|
| **Claude Code** | `claude plugin marketplace add altextreme/Design-Taste` then `claude plugin install design-taste@design-taste` |
| **Claude apps** (claude.ai, desktop) | Download `design-taste-skill.zip` from [Releases](https://github.com/altextreme/Design-Taste/releases/latest), then Settings → Capabilities → Skills → upload |
| **Codex, Gemini CLI, OpenCode, Cursor, VS Code / Copilot, Windsurf, Roo Code, Junie, Kiro, Hermes** | Run the installer (below) |
| **Cline, Zed, Aider** | Run the installer with `--project --agents-md` for always-on instructions (below) |
| **Anything else** | Paste `adapters/paste-in-prompt.md` into the system prompt, or point the agent at `skills/design-taste/SKILL.md` |

**Installer (macOS, Linux, WSL):**

```bash
git clone https://github.com/altextreme/Design-Taste.git
cd Design-Taste
./install.sh --dry-run    # preview what it will do
./install.sh              # install for your user, for every tool it detects
```

It puts one copy in `~/.agents/skills/design-taste` (read natively by Codex, Gemini CLI, OpenCode, Cursor, VS Code / Copilot, Roo Code and Junie), links it for Claude Code, and installs into Kiro, Windsurf and Hermes if you use them. Existing copies are moved to a `design-taste-backups` folder beside the skills folder, never overwritten.

| Flag | Effect |
|---|---|
| `--project [DIR]` | Install into a project instead of your home folder |
| `--agents-md` | Also add the short always-on core (about 6 KB) to your global instructions, or with `--project` to `AGENTS.md` (plus `CONVENTIONS.md` for Aider and `.rules` for Zed if the project has them) |
| `--copy` | Copy instead of symlink |
| `--only LIST` | Limit to `claude,codex,gemini,opencode,hermes,kiro,windsurf` |
| `--uninstall` | Remove everything the installer placed |

**Windows:** `powershell -ExecutionPolicy Bypass -File install.ps1`. It copies the skill to `.agents\skills` and `.claude\skills` (and Hermes if present). It does not cover Kiro, Windsurf or the always-on files; for those, copy the folder by hand using [INSTALL.md](INSTALL.md).

Per-tool folder paths, always-on options, Paperclip import and troubleshooting are in [INSTALL.md](INSTALL.md).

## Check that it works

Restart your agent, then ask: "what design skills do you have?" or give it a design task such as "design a landing page hero". It should read `SKILL.md` and the matching reference file before it starts. Skills load when a task matches their description; if your tool triggers them weakly, add the always-on core with `--agents-md`.

## What's tested

Every push runs the script tests, the macOS/Linux installer (install, upgrade, rerun, uninstall) and a Windows install in [CI](.github/workflows/ci.yml). The Claude Code plugin install was run end to end by hand. Folder paths for the other tools were checked against their published docs on 2026-10-07 but not run inside each tool. If one fails for you, check that tool's skills page and open an issue.

## What's inside

```
skills/design-taste/
├── SKILL.md                       tenets, non-negotiables, workflow, defaults, presets, dealbreakers, checklist
├── agents/openai.yaml             Codex display metadata (ignored elsewhere)
├── scripts/draw.mjs               deals the colors, faces and opening a first idea must beat, so projects stop converging (zero dependencies)
├── scripts/lint.mjs               no-model source scan for measurable dealbreakers (zero dependencies; tests alongside)
├── scripts/review-page.mjs       no-model check of a rendered page: contrast on real pixels, overlap, clipping, tap targets, focus, fonts (needs Chrome, Edge or Chromium)
├── scripts/review-video.mjs       no-model check of an exported video: spec, flashes, dips to black, audio peak, text contrast, hold frames (needs ffmpeg)
└── references/
    ├── index.md                   lookup: every file and its trigger (the reading table is in SKILL.md)
    ├── principles/<category>.md   validated rules, one file per category, with format defaults at the foot (191 rounds, 262 dimensions)
    ├── evidence.md                coverage tracker and round log
    ├── decision-rationale.md      the reasoning behind key decisions, as cause and condition
    ├── render-and-review.md       render, measure and review loop before showing work
    ├── process-and-critique.md    scored critique, review passes, variants, motion opportunities
    ├── ui-craft.md                states, accessibility, forms, interface motion, content integrity
    ├── formats.md                 rare formats: diagrams, design-system docs, TV, watch, car and kiosk screens
    ├── media-prompts.md           image and video prompts
    ├── scripts-and-direction.md   RTL, CJK, Arabic/Persian/Urdu, mixed scripts, localization
    ├── brand-and-registers.md     brand-file (DESIGN.md) ingestion, extra tonal registers, explicit-request styles
    └── validation-queue.md        unvalidated defaults awaiting comparison rounds
adapters/                          always-on core block, paste-in prompt, single-file edition (built from the skill)
scripts/                           adapter builder and repository checks
evals/                             fixed briefs, decision tests and a log of five runs against baselines
```

## Changing the skill

Edit `skills/design-taste/`, never `adapters/`. Then:

```bash
node scripts/build-adapters.mjs                                        # rebuild adapters/
node --test skills/design-taste/scripts/*.test.mjs scripts/*.test.mjs  # needs ffmpeg for the video tests
```

CI fails if the adapters are stale, the version numbers disagree, or a file cites a round or reference that does not exist.

## What changed in v2.18

- `SKILL.md` names a short, exact reading list for each kind of deliverable, so an agent reads far less before it starts.
- `scripts/review-page.mjs` measures a rendered page: contrast against the real pixels, overlaps, clipping, overflow, tap targets, focus and fonts. It needs Node and an installed Chrome, Edge or Chromium.
- New `default` methods for palette and typeface choice, charts and carousels, web pages without photographs, and brand identity. No validated rule changed.

Anthony compared a draft with v2.17.4 blind on eight briefs and split 4 to 4, so expect similar quality for less reading, not better-looking work. See the [eval log](evals/log.md).

## What changed in v2.17.4

Agents are told to look up single rounds in the 130 KB evidence log and never load it whole. No design rule changed.

## What changed in v2.17.3

Fixes only; no design rule changed. Uninstalling no longer risks your own text in `AGENTS.md`, a project uninstall leaves your global setup alone, and an upgrade no longer leaves a second copy of the skill where agents load it. The source scanner stops failing the standard `:focus-visible` pattern, reads nested CSS, `rgb()` and variables, and reports the right line. Details are in the [release notes](.github/release-notes/v2.17.3.md).

## What changed in v2.17

`scripts/review-video.mjs` checks an exported film the way `lint.mjs` checks web source. It confirms the frame rate, size, duration and audio, decodes the whole file, and flags black frames, dips to black at most cuts, more than three flashes a second and a hot audio peak. For each title you mark, it measures contrast against the background the letters touch on every frame, so a light shot, or a bright shape passing behind a few letters, is caught. It also exports the first, middle and last frame of every hold as a contact sheet to look at. It needs ffmpeg; its thresholds are defaults, not validated rounds.

## What changed in v2.16

The source scanner (`scripts/lint.mjs`) now checks 14 more dealbreakers in code: straight quotes, hyphens used as dashes, faux bold and italic, faked outlines, stretched type, all-caps body text, cramped leading, full-grid tables and four or more typefaces block the scan; centered running text, instant hovers, near-duplicate hues and overshoot easing raise warnings. A check in code catches every case, so the model can spend its review on judgment. The written rules stay in place because the scanner only reads web source.

## What changed in v2.15

The skill now compares plausible treatments and explains what would change the decision. Worked examples cover photography, type, grouping, chart color and live updates. The single-file edition includes the decision rationale and render review. [Four short tests](evals/decisions.md) check how models apply the reasoning to new briefs.

## What changed in v2.14

Eight comparison rounds (R184 to R191) and a review of six newer open design skills. Every foundation category is now settled by at least two rounds or by a stated condition (134 of 134).

- **Rules that now carry a condition:**
  - **Chart color follows how the chart is read.** Each series gets its own hue when you follow lines across many points. A short chart that names every line at both ends grays the rest and highlights one.
  - **Case follows length.** Title Case for short interface words. Sentence case for help pages, long labels, and anything that reads as a sentence.
  - **A desktop task's container follows its length.** A short form opens in a dialog; a long one gets its own page.
  - **Long lists follow their purpose.** Work lists use numbered pages; lists people browse on a phone use "Show more".
  - **Business photos follow availability.** Use a real, documentary photo when one exists. Until then, a stock stand-in, flagged for replacement.
  - **Ranked-list share bars follow width.** Their own column on a desktop, a thin bar along each row on a phone.
- **Confirmed in a second setting:** row cascades, plain crossfades, color-only press feedback, exits that speed up and match the entrance, a flick that commits with a soft edge, re-triggered motion that turns around, one brand hue with tints, stat-card trend lines, wrapped long names, about three times more space between groups than within them, checking a field on leaving it, placeholder rows on first load, and always marking optional fields.
- **Words:** no jokes when something is at stake, though warmth is fine. A headline states the finding when a page has one. A soft ask names what you'll see. An AI answer's hedge names its basis.
- **Dashboards and diagrams:** a filter change shows the placeholder rows until the new data arrives, chart events are labelled on the point, and new defaults cover changes colored by meaning, partial periods, missing data and date ranges. These come from the field review; see NOTICE.md.

Earlier in v2: v2.13 (charts, loading and lists, shape and spacing, forms, imagery, video pacing), v2.12 (playful allowed on trust-critical briefs, real progress trackers), v2.11 (five ideas adapted from frontend-design), v2.10 (one brand hue with tints; pricing pages earn extra sections only by helping the decision), v2.9 (content looks real), v2.8 (phone interface motion and controls; 45 internal contradictions resolved).

## Two tiers of rules

**Validated** rules come from Anthony's side-by-side comparison rounds (the log is in `references/evidence.md`) and always win. **Default** rules (tagged `default`) fill surfaces the rounds never reached, filtered so nothing violates his dealbreakers. Each is queued for a validation round in `validation-queue.md`.

## License

MIT. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
