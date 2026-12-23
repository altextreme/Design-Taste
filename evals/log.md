# Eval log

## Run 1 — 2026-10-25

- **Skill commit:** f376ded (v2.8.0). **Model:** the same Claude model for every worker and grader, in one Claude Code session.
- **Arms** (five, not the protocol's three): A baseline · B Anthropic `frontend-design` · C design-taste, single pass, no render · D design-taste plus a mandatory lint, render, look and fix loop · E baseline plus the same loop without rules. Arm E was added to separate the effect of the rules from the effect of the review loop.
- **Mapping** (revealed after scoring): A=W, B=Z, C=X, D=M, E=V. Picks were shown to Anthony as 1–5, shuffled per brief, from full-page renders (habit screen: first phone screen, 390 × 844).
- **Deviations:** B and C made small edits after writing (no rendering). All renders for judging were taken by the operator at the same widths.

### Anthony's blind picks (the verdict)

| Brief | Best | Worst | His reason, short |
|---|---|---|---|
| landing-bike-shop | B | C | Large display headline wins; E would have won but its subheads were offset from the copy column; C "feels the most AI created", no personality |
| dashboard-ops | A | D | A: clear hierarchy, intuitive filters, color used right; D: "mostly void of color", misses hierarchy |
| pricing-saas | A | D | A: hierarchy and color without overwhelming; D: "feels more like a wireframe", lacks finesse |
| email-launch | D | B | D: large image, short punchy text, one strong CTA; B: a wall of text |
| mobile-habit | E | D | E: gamified streaks, color, spacing and type set a strong hierarchy; D: "boilerplate, as if created by a developer and not crafted by a designer" |
| negative-control-trust | E | D | E: playful but structured, "a designer using a design system"; D: does not deliver on the brief, generic |

**Best:** A 2 · E 2 · B 1 · D 1 · C 0. **Worst:** D 4 · B 1 · C 1.

**Protocol stopping rule:** the skill works if C is picked best on more briefs than either other arm and has no more blockers than B. **It failed:** C was never picked best; D, the full skill with its loop, was picked worst on four of six briefs.

### AI grading (for contrast)

A blind grader of the same model scored each piece on the brief assertions, blockers and craft. It ranked D first on five of six briefs and C second overall (assertions passed of 32: C 30, D 30, A 18, B 18, E 14). **The AI grader and Anthony disagree almost completely.** The assertions are drawn from the skill's own rules, so they reward compliance; Anthony judged the whole piece. Lesson: an AI or rule-based score of this skill is not evidence that it produces work he likes.

### What the losses have in common (his words)

Void of color; wireframe; boilerplate; lacking finesse, nuance and personality; generic; "as if created by a developer". The winners use color for hierarchy, a large display headline, imagery, and playful touches inside a clear structure.

### Hypotheses to test (not conclusions; n = 1 per cell)

1. Restraint rules compound. Each rule is his, but applied together (accent on named events only, neutral surfaces, no decoration, one sans for work tools) they strip a piece of color and character he wants in the whole.
2. Honest gaps read as unfinished. D and C show bracketed placeholders where the baseline invented plausible content; placeholders look like a wireframe.
3. The loop polished compliance, not delight: it fixed measurable faults and once introduced a garbled sentence.

### Next

- Holistic rounds: whole pieces, not single variables, to find where the atomic rules stop adding up.
- Ask Anthony how finished placeholder content should look (R152 vs the wireframe read).
- Re-run after changes with the same briefs; keep Anthony's blind pick as the only verdict.

## Run 2 — 2026-10-26 (whole pieces)

- **Question:** do the restraint rules hurt in combination, and did placeholders cause run 1's losses?
- **Skill commit:** f376ded for both skill versions (the v2.8.1 fixes were not yet on main when the workers read the skill).
- **Versions** (revealed after picking): F the skill as is · G the skill with five restraint rules suspended (accent scarcity, neutral product surfaces, one sans for work tools, restraint on delight, the AI-tells list) · H no guidance. All three used real-looking content (invented facts listed in the notes) and the same mandatory render-and-fix loop.
- **Briefs:** pricing-saas, dashboard-ops, mobile-habit.

| Brief | Best | Worst | His reason, short |
|---|---|---|---|
| pricing-saas | G loosened | F as is | G: the cost calculator and "very nice" color; F: strong but simple, "doesn't really impress me" |
| dashboard-ops | H none | G loosened | H: color used very well, left-hand nav; G: "goes over the top with color, and looks a bit clowny" |
| mobile-habit | F as is | G loosened | F: intuitive; G: "UI that is a bit too non-traditional" |

### Reading (n = 1 per cell)

1. **Placeholders were a large part of run 1.** With real-looking content the skill as is won one brief and lost one; it was no longer the default loser.
2. **Color is a dial, not a switch.** Too little lost a marketing page; too much lost a work tool ("clowny"). The winner on the dashboard used color for hierarchy plus a familiar left nav.
3. **Interfaces stay conventional.** Loosening "restraint on delight" produced non-traditional mobile UI, which lost, which fits R142: a new pattern makes the brand teach it.
4. **A functional delight sells a marketing page.** The pricing winner's team-size cost estimator was the first thing he named.

### Proposed, not yet validated

- Replace R152's empty slot with real-looking content plus an "Invented, confirm before shipping" list (Anthony: "as real as possible").
- Scale the color budget by surface: consideration and marketing pages may tint sections and cards beyond the named events; work tools use color for hierarchy and status but not on every tile.
- Marketing pages look for one functional delight that answers the visitor's real question (an estimator or calculator), never decoration.

## Run 3 — 2026-10-26 (rerun of run 1 with v2.10.0)

- **Skill commit:** b6975b8 (v2.10.0: contradiction fixes, ask-when-possible, real-looking content, one hue with tints). Same briefs, arms and worker instructions as run 1; arm B and C told not to edit after writing. No AI grader this time; Anthony's blind pick is the only verdict.
- **Mapping** (revealed after picking): A=M, B=Q, C=V, D=Z, E=X.

| Brief | Best | Worst | His reason, short |
|---|---|---|---|
| landing-bike-shop | E baseline + loop | B frontend-design | E: typography, accent use, strong flow, "Book repair" top right; B: the bike-wheel illustration, "void of all life and personality" |
| dashboard-ops | D skill + loop | C skill only | D: top nav, clean colored quick metrics, narrow bars, search in the standard place above the table; C: wide bars for few data points, search in an atypical spot, extra clicks to filter |
| pricing-saas | A baseline | D skill + loop | A: comparison table with check marks; D: generic, and its placeholders suggest text where check marks belong |
| email-launch | D skill + loop | B frontend-design | D: to the point, large call to action; B: too much scrolling before the call to action |
| mobile-habit | B frontend-design | D skill + loop | B: light tint of the primary color in the background, non-generic fonts, the water stepper; D: the simplest, "almost looks like a wireframe" |
| negative-control-trust | B frontend-design | E baseline + loop | B: a seasoned designer with a clear system, fun without overdoing it; E: too much color, overwhelming |

**Best:** B 2 · D 2 · A 1 · E 1 · C 0. **Worst:** B 2 · D 2 · C 1 · E 1 · A 0.

**Against run 1:** the full skill (D) went from best 1 / worst 4 to best 2 / worst 2, tied with frontend-design for most wins. The skill without the loop (C) is still never picked best. **The protocol's stopping rule still fails** (C is not picked best most often).

### Reading (n = 1 per cell; picks for the same arm swing between runs, so treat as direction)

1. The changes helped D, but the skill is not yet reliably better than a strong general skill (B) or no guidance.
2. **Both D losses trace to the same two causes as run 1:** the pricing page kept placeholders because the brief asked for them, and they read as text where check marks belong; the habit screen was the most restrained and read as a wireframe.
3. The loop matters: C (same rules, no render) won nothing and lost the dashboard on layout details a render would catch (bar width, search placement).
4. New concrete preferences he named: bar width proportional to the number of data points; table search in the standard top-right spot; a strong primary action top right in the nav; a light tint of the primary color behind an app screen; a stepper for counted habits; the call to action within the first screen of an email; no illustration that adds nothing.

### Next

- When a brief requires placeholders, shape them like the content they stand for (a check mark where a feature goes, a price-shaped figure), never bracketed text.
- Turn the named preferences into queue items and test the uncertain ones.
- Reduce noise before the next verdict: two pieces per arm per brief, or fewer arms (B vs D only).

## Run 4 — 2026-10-30 (head-to-head: design-taste vs frontend-design)

- **Skill commit:** d4e3f4a (v2.11.0). Both skills got the same mandatory render-and-fix loop; two independent pieces per skill per brief (24 pieces). Same briefs and worker instructions as runs 1 and 3.
- **Mapping** (revealed after picking): K and P = frontend-design; T and W = design-taste.

| Brief | Best | Worst | His reason, short |
|---|---|---|---|
| landing-bike-shop | design-taste | frontend-design | Winner: room for a real hero photo, the pricing information, the drop-off booking form. Loser: the repair-tag illustration hero is weak when photos are coming (he guessed this one was his skill; it was not) |
| dashboard-ops | frontend-design | design-taste | Winner: sections broken up, color, filter chips above the table. Loser: "a bunch of content floating on top of a simple background", not containerized enough for hierarchy and wayfinding |
| pricing-saas | design-taste | frontend-design | Winner: color as accent and check marks in the table. Loser: plans stacked, "less comparative" |
| email-launch | frontend-design | frontend-design | Winner: balance of information and action. Loser: buries the call to action |
| mobile-habit | frontend-design | design-taste | Winner: the bar-graph tracker at the top is "brilliant", color, intuitive. Loser: "way too generic and lacks finesse" |
| negative-control-trust | frontend-design | design-taste | Winner: the right balance of fun and serious. Loser: "ignored the fun/playful aspects of the brief" |

**Best:** frontend-design 4 · design-taste 2. **Worst:** design-taste 3 · frontend-design 3. By chance each skill would take half the bests; 4 of 6 is not a significant lead, but the direction favors frontend-design.

### Why design-taste lost its three (each traces to a rule)

1. **Lender:** the trust-critical brief veto (`process-and-critique.md` section 11; queue 60, his stated answer) rules out the playful register. In runs 1, 3 and 4 his lender winner balanced fun with a serious, clear structure each time. His picks contradict his stated veto.
2. **Habit tracker:** `ui-craft.md` "never fabricate progress or streak pressure" made the skill drop streaks and progress charts. He praised gamified streaks in run 1 and a bar-graph tracker here.
3. **Dashboard:** "group with space before nesting boxes" (R159) and "don't box every row" (R088) left sections uncontained. He wants sections contained for hierarchy and wayfinding, though rows need not be boxed.

### Next

- Put the three conflicts to Anthony; two touch rules he stated or validated.
- Write the shaped-placeholder fix (both skills still showed placeholders on pricing).

## 2026-12-14 — decision tests, local draft after v2.14.0

Short text recommendations using the local skill folder. These were development checks during editing, separate from the blind render runs above. The first request went to separate sessions before and after the core revision. Only the revised skill saw the other three. Two sessions each handled two revised requests. The rubric in [decisions.md](decisions.md) was assembled during testing. No model win rate, visual comparison or new validation round is implied.

| Request | Observed answer | Limit |
|---|---|---|
| Ceramics | Both versions led with the rim on the exhibition and gave all cups equal weight on the sheet. The revision kept some darker cup wall to show the glow and suggested checking the phone crop without the headline. | The baseline already handled the main distinction. The revised answer omitted dimensions and capacity that the baseline proposed. |
| Museum | Kept the qualifier visible throughout, preserved the gaze and suggested walk-bys at different loop entry times. | The photograph and actual viewing distance were unavailable. |
| Library | Moved search inside the results area, then above both sections when its scope expanded. Explained why a brighter control would amplify the misleading cue. | No interaction or comprehension test. |
| Motion | Used the same responsive entrance for both triggered surfaces and a gentler entrance for the welcome graphic. | No timing or playback test. |

## Run 5 — 2026-12-22/23 (head-to-head rerun: design-taste v2.17.3 vs frontend-design)

- **Skill commits:** design-taste v2.17.3 on `claude/elegant-johnson-l498ch` (d69aa13); frontend-design at anthropics/skills 719bc4d. Two pieces per skill per brief (24), same model, prompt and render-and-fix loop. Prompt, setup and render tool are now in this folder.
- **Pieces:** `runs/run-5-sealed.tgz` (now unsealed).

| Brief | Best | Worst |
|---|---|---|
| landing-bike-shop | frontend-design (1) | design-taste (3) |
| dashboard-ops | design-taste (3) | frontend-design (2) |
| pricing-saas | design-taste (1) | frontend-design (2) |
| email-launch | design-taste (4) | frontend-design (2) |
| mobile-habit | design-taste (3) | frontend-design (2) |
| negative-control-trust | design-taste (3) | frontend-design (2) |

**Best:** design-taste 5 · frontend-design 1. **Worst:** design-taste 1 · frontend-design 5. If the skills were equal, one of them picked at random would reach 5 or more bests about 1 time in 9, so this is a strong lean and not proof. Run 4 (v2.11.0) went 4 to 2 the other way.

**Scanner:** the 12 design-taste pieces had 2 blockers, both in one lender piece that was not picked; the 12 frontend-design pieces had 8 across 7 pieces. The scanner encodes this skill's rules, so it favors this skill.

### Deviations

- **Picked twice.** The first page showed four versions at once and stored one best and one worst; Anthony judged 1 against 2, then 3 against 4, and the second pair overwrote the first. The second page showed one at a time in a new order and required all four to be opened. He had therefore seen the pieces before. In the five briefs where both sets can be compared, they agree on 3 against 4.
- **Partly unblinded operator.** The mapping was opened after the first set, before the second page was built. The new order was random, balanced by position, and Anthony was not told the result.
- **One reason was given, afterwards.** On the bike shop, once the result was known: "It was close but I thought the hours on the wheel was a nice taste." He gave no reason for the worst pick or for the other five briefs; the reading below is the operator's.

### Reading (hypotheses to put to Anthony)

1. **Interfaces:** frontend-design turned its tools into illustrations (a jigsaw revenue chart, knitted habit rows). Both dashboard and habit-tracker bests were conventional layouts with strong color and a clear chart, which fits R142 and precedence 4 (convention even over novelty). The three rules changed after Run 4 cover the briefs that flipped.
2. **Bike shop:** the two design-taste pages came out nearly the same: yellow field, cropped wheel at right, three even service tiles, a row of day boxes. The winner had a larger display headline, one continuous illustrated scene and more color range. The skill may converge on one safe landing page. **His reason was none of these:** he liked that the winner drew the opening hours on the wheel (the tire covers 9am to 6pm). Both design-taste pages used the wheel as a picture and put the hours in a separate row of day boxes. One reason on a close call is not enough for a rule, so it goes to the validation queue.

### What design-taste loaded

- `files-read.txt` lists the files a worker opened, not how much of each it read, so the sizes here are upper limits.
- 10 to 18 reference files per piece, up to 194 to 490 KB including SKILL.md; frontend-design is one 9 KB file. In the five briefs it won, the better design-taste piece loaded more than its twin twice and less three times, so size does not predict the pick.
- Against the briefs' `expect` lists: precision 0.40, recall 0.71; `poison` hit only by `motion.md` on the lender brief. No worker opened `contrast-and-hierarchy.md`, which every brief expects.
- Three of 12 opened the 131 KB `evidence.md`, which the index says to read only to settle ambiguity or quote him.
