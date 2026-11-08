# design-taste

An AI agent skill that makes your agent design and critique the way Anthony Tackett does. It covers composition, typography, color, hierarchy, motion, tone, imagery, interface, data and his dealbreakers, plus channel rules for product UI, web, email, decks, documents, mobile, social, video, brand identity and print. It is written as relationships and reasoning (not fixed pixel or hex values) so it holds at any size, format or brand.

Install it once and your agent applies it whenever it builds or reviews something visual: web pages, app UI, slide decks, posters, social posts and carousels, dashboards, email, resumes and documents, packaging and business cards, brand marks, motion graphics, and prompts for image or video models. It also does scored design critique.

It follows the open [Agent Skills](https://agentskills.io) layout: a folder with `SKILL.md` plus `references/`.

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

It puts one copy in `~/.agents/skills/design-taste` (read natively by Codex, Gemini CLI, OpenCode, Cursor, VS Code / Copilot, Roo Code and Junie), links it for Claude Code, and installs into Kiro, Windsurf and Hermes if you use them. Existing copies are backed up, never overwritten.

| Flag | Effect |
|---|---|
| `--project [DIR]` | Install into a project instead of your home folder |
| `--agents-md` | Also add the short always-on core (about 4 KB) to your global instructions, or with `--project` to `AGENTS.md` (plus `CONVENTIONS.md` for Aider and `.rules` for Zed if the project has them) |
| `--copy` | Copy instead of symlink |
| `--only LIST` | Limit to `claude,codex,gemini,opencode,hermes,kiro,windsurf` |
| `--uninstall` | Remove everything the installer placed |

**Windows:** `powershell -ExecutionPolicy Bypass -File install.ps1`. It copies the skill to `.agents\skills` and `.claude\skills` (and Hermes if present). It is untested and does not cover Kiro, Windsurf or the always-on files; for those, copy the folder by hand using [INSTALL.md](INSTALL.md).

Per-tool folder paths, always-on options, Paperclip import and troubleshooting are in [INSTALL.md](INSTALL.md).

## Check that it works

Restart your agent, then ask: "what design skills do you have?" or give it a design task such as "design a landing page hero". It should read `SKILL.md` and the matching reference file before it starts. Skills load when a task matches their description; if your tool triggers them weakly, add the always-on core with `--agents-md`.

## What's tested

The Claude Code plugin install and the macOS/Linux installer (install, rerun, uninstall) were run end to end. Folder paths for the other tools were checked against their published docs on 2026-10-07 but not run inside each tool. If one fails for you, check that tool's skills page and open an issue.

## What's inside

```
skills/design-taste/
├── SKILL.md                       tenets, non-negotiables, workflow, defaults, presets, dealbreakers, checklist
├── agents/openai.yaml             Codex display metadata (ignored elsewhere)
├── scripts/lint.mjs               no-model source scan for measurable dealbreakers (zero dependencies; tests alongside)
└── references/
    ├── index.md                   what to read when
    ├── principles/<category>.md   validated rules, one file per category (183 rounds, 241 dimensions)
    ├── evidence.md                coverage tracker and round log
    ├── decision-rationale.md      the reasoning behind key decisions, as cause and condition
    ├── render-and-review.md       render, measure and review loop before showing work
    ├── process-and-critique.md    ask-vs-decide, direction-first, scored critique, self-review loop
    ├── ui-craft.md                states, accessibility, forms, interface motion, content integrity
    ├── formats.md                 decks, dashboards, landing pages, docs, email, mobile, social, print, diagrams
    ├── media-prompts.md           image and video prompts, motion-graphic builds, MP4 checks
    ├── scripts-and-direction.md   RTL, CJK, Arabic/Persian/Urdu, mixed scripts, localization
    ├── brand-and-registers.md     brand-file (DESIGN.md) ingestion, extra tonal registers, explicit-request styles
    └── validation-queue.md        unvalidated defaults awaiting comparison rounds
adapters/                          always-on core block, paste-in prompt, single-file edition
evals/                             protocol, fixed briefs and a log of four runs testing the skill against baselines
```

## What changed in v2.13

Ten new comparison rounds (R141, R175 to R183), each run on realistic, working screens. New validated rules:

- **Charts and dashboards:** each series on a chart gets its own hue (not shades of one); shares of a whole use a donut with a named legend, held up to seven parts; stat cards carry the figure, its change and a small trend line.
- **Loading and lists:** a list loads behind skeleton rows; a refresh the person asks for swaps to the skeleton, while an automatic one updates rows in place with a brief tint on what changed; long work lists use numbered pages.
- **Shape and spacing:** corner radius follows tone (slight for serious products, medium for playful ones, never fully rounded controls); groups sit about three times further apart than the items inside them; no decorative left stripe on cards.
- **Forms:** check a field when the person leaves it; mark the optional fields in words, with one line above the form saying the rest are required; a medium desktop task opens in a centered dialog.
- **Interface type and focus:** product screens use Title Case for their own words (sentences stay sentences); controls take medium weight; keyboard focus is a solid outline in the brand's primary color, drawn outside the control.
- **Imagery:** a documentary photo of the real business over stock; a studio photograph for physical products, not 3D; illustration follows the brand's guidelines, otherwise hand-drawn line.
- **Video:** short vertical video builds quickly, then holds the one detail to remember.

v2.13.1 is a fix: the R141 round-log row had landed inside a tracker table in `evidence.md`; it now sits in the round log.

Earlier in v2: v2.12 (playful allowed on trust-critical briefs, real progress trackers), v2.11 (five ideas adapted from frontend-design as defaults), v2.10 (one brand hue with tints; pricing pages earn extra sections only by helping the decision), v2.9 (content looks real), v2.8 (phone interface motion and controls; 45 internal contradictions resolved).

## Two tiers of rules

**Validated** rules come from Anthony's side-by-side comparison rounds (the log is in `references/evidence.md`) and always win. **Default** rules (tagged `default`) fill surfaces the rounds never reached, filtered so nothing violates his dealbreakers. Each is queued for a validation round in `validation-queue.md`.

## License

MIT. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
