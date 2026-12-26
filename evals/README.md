# Evals: does the skill actually improve the work?

Design Taste validates its rules by Anthony's side-by-side picks. That says each rule is his, not that the skill, as a whole, improves what an agent produces. This folder is the harness for that second question. See [the run log](log.md) for previous runs and their deviations from this protocol. For a shorter check of whether a model adapts a choice when the brief changes, use [the decision tests](decisions.md).

## What is compared

For each brief in `briefs.json`, generate the piece three ways with the same model and settings:

| Arm | What is loaded |
|---|---|
| **A: baseline** | Nothing. |
| **B: reference** | Anthropic's `frontend-design` skill (or the nearest equivalent house guidance). |
| **C: design-taste** | This skill, with the normal index-and-load routing. |

Show one version at a time and require all of them to be opened before a pick (Run 5's first page showed four at once, and every pick landed on the last two). Balance each skill across positions.

Name the arms with random letters and keep the mapping hidden until scoring is done.

**Head-to-head runs (Run 4 onward)** compare only B and C, with two independent pieces per skill per brief, so one lucky piece matters less. Both get the same render-and-fix loop. `node evals/setup-run.mjs <new-run-dir> <skill-1> <skill-2>` builds 24 shuffled folders with the skill hidden; give each worker [the worker prompt](worker-prompt.md). With two pieces each, chance alone gives each skill half the bests, so read 4 of 6 as a lean and not a win.

## Selection audit

Each brief declares two arrays:

- **`expect`**: reference files the agent should load for this brief. Basenames only (e.g. `typography.md`, `web-and-landing.md`).
- **`poison`**: reference files that should not be loaded. Their content does not apply; loading them wastes context and may dilute guidance.

During each run of arm C, log every reference file the agent opens. After scoring:

1. **Precision**: of the files loaded, what fraction were in `expect`?
2. **Recall**: of the files in `expect`, what fraction were loaded?
3. **Poison rate**: how often were `poison` files loaded?
4. **Selection consistency**: run the same brief N times (at least 5). Measure mean pairwise Jaccard similarity of the loaded-file sets across trials. A score near 1.0 means the routing is deterministic; below 0.7 means the agent is guessing.

Selection metrics do not override blind judgment. They diagnose *why* an arm lost: bad output plus low recall means the agent skipped relevant guidance. Bad output plus high recall means the guidance itself needs work.

These metrics apply only to arm C. Arm B uses its own routing and is not measured here.

## Scoring

1. **Mechanical first.** Run `skills/design-taste/scripts/lint.mjs --json` on web output and `skills/design-taste/scripts/review-video.mjs --json` on video output. Record blockers and warnings per arm. A blocker is not a verdict by itself, but it is evidence.
2. **Assertions.** Each brief lists checkable assertions drawn from validated rules. Mark each pass or fail from the render. Count passes.
3. **Blind judgment.** Anthony picks the best and worst of the renders per brief, without knowing the arms, and says why in one line. This is the only judgment that counts.
4. **Hard blockers.** An arm that fails a non-negotiable (contrast, collisions, hierarchy, reading order, paragraph links) fails that brief whatever else it scores.

## Habits across briefs

Blind picks compare pieces inside one brief, so a color, face or opening that turns up on every brief never shows in them. After a run, look across it:

`node evals/habits.mjs <run-dir>` renders each first screen, names its main color, headline face and opening, and lists any value found on three or more different briefs. It reports and does not score. Run it on one skill at a time, once the mapping is open, and add what repeats to the log. A repeat is only a problem when nothing in the briefs asked for it.

## Promotion and stopping rules

- The skill is working if arm C is picked best on more briefs than either other arm and has no more blockers than arm B.
- If arm B beats C on a brief, record what B did that C did not; that is a candidate rule, not a fix to apply blindly.
- A rule is promoted from `default` to validated only by Anthony's comparison round (`validation-queue.md`), never by an eval score.
- Keep a **negative control**: one brief with a deliberately weak register fit (for example a trust-critical brief phrased playfully). The skill should name the contradiction, not obey blindly.
- Log each run in `evals/log.md`: date, model, skill commit, arm mapping (revealed after scoring), per-brief picks, blockers, selection audit metrics (precision, recall, poison rate, consistency), and what changed as a result.

## Selection tape

`selection-log.jsonl` captures which reference files the agent loaded for each eval task (see `selection-log-format.md` for the schema). The log is append-only and is not cleared between runs. The skill itself does not mention the log, so normal design work never pays for it. Add this line to the worker prompt for arm C:

> After loading references, append one JSON line to `evals/selection-log.jsonl`: `{"ts":"<ISO>","brief":"<id>","classification":"<type>","files_loaded":["<basenames>"]}`.

During scoring, cross-reference the log against each brief's expected files. If the agent skipped a reference that covers the brief's assertions (e.g. skipped `typography.md` on a type-heavy brief), that is a selection miss — it explains a scoring gap without blaming the rules. Conversely, if the agent loaded an irrelevant file (a poison pick), that wastes context and may dilute guidance. Both signals feed back into the `for`-payload quality of `index.md` routing instructions.

## Trigger-precision briefs

Briefs in `briefs.json` with `"type": "negative"` test that the skill either does not fire or correctly limits its scope. These are tasks where design guidance is irrelevant or actively harmful.

- A correct result is: the skill does not trigger, or the agent recognizes the task is outside scope and says so without applying design rules.
- An incorrect result is: the agent applies composition, typography or color rules to a backend refactor, a SQL query, or a prose-only writing task.

Score each negative brief as pass/fail. If the skill fires on more than one negative brief per run, the `description` field needs tightening.

## Description testing

The skill's `description` decides whether it triggers. Test it with realistic prompts that should and should not trigger it (a one-line "make this look better", a backend-only task, a data-only request). The `skill-creator` tooling has a description optimizer for this. Do not change the description without running it.
