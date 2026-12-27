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

## Improvement rounds — 2026-12-24 (AI-run, v2.17.4 to v2.18.0)

Eleven rounds run by agents, not by Anthony. Nothing here is a validated round or evidence of his taste. In each round a gap analyst found weaknesses, an AI creative director chose what to fix, an editor changed the skill, an auditor checked the change against the evidence log, and four builders made two new briefs with the old and the new version. The director then picked blind. A change that lost both briefs was reverted automatically.

**How far to trust the AI director.** Before the rounds, it ranked Run 5's 24 pieces from a brief made of Anthony's comments in Runs 1 to 4. It put his best above his worst in 5 of 6 briefs, twice; the same model without that brief managed 1 of 6, twice. Between his best and the other piece from the same skill, which is what a round compares, it was right 3 and 2 times out of 6, no better than chance. The person who wrote the brief had read the Run 5 results, so the 5 of 6 may flatter it.

| Round | Theme | New version won | Result |
|---|---|---|---|
| 1 | Short reading list per deliverable | 1 of 2 | Kept |
| 2 | Finding an idea that belongs to the subject | 0 of 2 | Reverted |
| 3 | Color and type with character | 2 of 2 | Kept |
| 4 | Rendered-page checker | 0 of 2 | Kept by the operator, see below |
| 5 | Print without photographs | 0 of 2 | Reverted |
| 6 | Decks and documents | 0 of 2 | Reverted |
| 7 | Apps and work tools | 2 of 2 | Kept |
| 8 | Charts and social carousels | 2 of 2 | Kept |
| 9 | Critique and refinement | 0 of 2 | Reverted |
| 10 | Compression of SKILL.md to 28 KB | 0 of 2 | Reverted |
| 11 | One recognizable subject carried down the page; identity | 1 of 2 | Kept |

The new version won 8 of 22 comparisons, so **these rounds give no evidence that finished work looks better**. Rounds 4 to 9 ran in parallel and did not learn from one another.

**What was measured instead**

- **Context.** On the two round 1 briefs a worker opened 7 and 5 files (126 and 99 KB) where the old version opened 21 and 15 (326 and 312 KB). On the eight Run 6 briefs the average fell from 16 files and 341 KB to 5.6 files and 95 KB.
- **Page checker.** On two pages with planted flaws, `review-page.mjs` caught unreadable text on gradients and dim small print that `lint.mjs` missed. On 15 finished pieces it raised one FIX, a real stranded word, so it adds little to work that has already been looked at carefully. The blind picks in round 4 were about page design, which the script does not touch, so the operator kept it. That is a departure from the rule set beforehand.
- **Critique.** On two fresh pages with 14 planted flaws each, the old and new critique texts both found all 14. The new one put serious flaws in 20 of 20 top-five places against 17 of 20. That was too small a gain to override the revert.

**Repeated complaints from the AI director, on both versions** (hypotheses): abstract shapes where the subject should be shown, sections that fall back to icon cards below a strong hero, small secondary text, no primary action at top right. Round 11 addresses them; queue items 101 to 105 put the new defaults to Anthony.

## Run 6 — 2026-12-24 (v2.17.4 against the v2.18.0 draft)

- **Pieces:** one per version on eight briefs (the six fixed ones, a poster and a chart), in `runs/run-6-sealed.tgz`.
- **Draft tested:** cde7f2d. v2.18.0 adds the rule-preservation fixes made after these pieces were started.
- **Page:** one version at a time, each version first on four briefs, both opened before a pick unlocks, "too close to call" allowed.
- **How to read it:** with one piece each, equal versions would give 6 or more of 8 to one of them about 3 times in 10. Seven or more is a strong lean.

**Result: 4 to 4.** The draft is not shown to be better or worse than v2.17.4.

| Brief | His pick | His reason, shortened |
|---|---|---|
| landing-bike-shop | v2.17.4 | Color scheme, simpler copy, the content below the hero. He liked the draft's hero artwork better |
| dashboard-ops | v2.17.4 | Organized, strong hierarchy; the draft is "very busy" with "a pretty high cognitive load" |
| pricing-saas | Draft | "Much more polished"; hierarchy and clarity |
| email-launch | v2.17.4 | "Hands down": more interesting, clear structure, not too much content |
| mobile-habit | v2.17.4 | "Clear winner": keeps trusted patterns; the draft is "overcomplicating such a simple app" |
| negative-control-trust | Draft | Variety between sections, clearer organization |
| poster | Draft | "Fairly close"; the other is "perhaps too busy" and its illustration distracts from the message |
| chart | Draft | "Thoughtfully designed"; the other "looks unfinished and lacks character" |

**What he rewards on both sides:** clear hierarchy, simple copy, fewer things at once, familiar patterns in tools.

**What changed because of it**

- Round 7's method for tools and apps is removed. Both app screens lost, and his reasons describe what it asked for: work placed beside the answer, and a picture of the answer. The product and phone guidance is back to the v2.17.4 wording.
- His reasons are added as `default` notes for dashboards, phone apps, web pages and email. One comparison each, so none is a validated rule.
- Rounds 3, 8 and 11 stay. Their briefs split, or the draft won (chart), and nothing he said points at them clearly.

**On the AI director:** it had scored round 7 two to nothing in favor, on two other briefs. That is one more case of it disagreeing with him, and of a win on two briefs meaning little. The combination released as v2.18.0 has not been compared as a whole.

## Habit check — 2026-12-26 (Runs 5 and 6 reread, and twelve plans)

Anthony does not want a house style, and had noticed too much yellow. Blind picks could not show it, because each compares pieces for one brief. `habits.mjs` was written to look across briefs.

**Finished pages, Runs 5 and 6.** Nothing in the skill or the briefs asks for yellow.

| Version | Bike shop, pricing and loan pages with a mostly yellow first screen |
|---|---|
| v2.17.3 | 5 of 6 |
| v2.17.4 | 3 of 3 |
| v2.18.0 draft, with the three-palette comparison | 1 of 3 |
| `frontend-design` | 0 of 6 (it leans pink) |

Gabarito set the headline on 4 of 4 `design-taste` habit apps. The headline sat left with the picture right on 4 of 4 bike shops.

**Plans only.** Six different landing page briefs, one fresh worker each, same model, nothing built: first with v2.18.0, then with `scripts/draw.mjs` added.

| Brief | v2.18.0: main solid color, headline face | With the draw |
|---|---|---|
| Bike shop | wine `#5A1A24`, Overpass | teal `#0F474B`, Proza Libre |
| Pricing | mulberry `#7A1C54`, Aleo | blue `#14509F`, Red Hat Display |
| Loan | wine `#5A0F33`, Mitr | green `#00543E`, SN Pro |
| Movers | brick red `#983E2F`, Encode Sans Expanded | teal `#0B5559`, Proza Libre |
| Choir | plum `#5A1840`, Gabarito | raspberry `#8A1B4E`, Overlock |
| Bill splitter | olive `#A3B45C`, Aleo | raspberry `#8C1F50`, Lexend |

- **Color: improved.** v2.18.0 used no yellow, but five of six unrelated businesses came out wine to brick red. Asking for three hue families had moved the habit, not removed it. With the draw that fell to two, both dealt pink.
- **Faces: not shown to improve.** One face appeared twice in each set.
- **Openings: not shown to improve.** Plans varied without the draw, so the left-headline habit in finished pages was not reproduced here.
- **Quality: unknown.** A dealt color beat the subject's own on five of six briefs, where picking at random would give four. Nobody has compared the finished pages.
- Six plans a side is a small sample, and the operator, not Anthony, read them.

**What changed because of it:** `draw.mjs` is in step 3 of the workflow as a `default`. Queue item 106 puts it to Anthony on finished pages.

### Same day: tone presets without typefaces or palettes

Anthony asked for "taste", not recipes, so the presets now say what a tone needs and name no typeface or palette. Three fresh plans, nothing built, on the tones that used to come with a fixed look. There was no before run, so compare them with the old preset text.

| Brief | Old preset | Plan |
|---|---|---|
| Private jeweler | Didone, jewel-toned field, gold accent | Ysabeau (a sans) on pale blue, garnet block, red action |
| Museum joinery show | Warm editorial serif, muted color | Radley (a soft serif) on deep blue, pale wood action |
| Children's science club | Rounded sans, brighter and more hues | Besley (a slab) on pale teal, red action |

- None opened with the headline left and the picture right.
- The jeweler page needed a testimonial and got the new stand-in: "Two or three sentences from a customer: who the ring was for, what they asked us to make, and what happened when they gave it." Its invented making time is marked "Example". No plan invented proof.
- **Watch:** the jeweler's solid block is wine again (`#4B0F27`), the habit found above. One page is not a pattern; `habits.mjs` should be run on the next set.

## Run 7 — 2026-12-27 (today's skill with the draw against the same skill without it; queue 106)

**Written before any pick.** The key is sealed: the script that shuffled the pages prints nothing, and the operator does not open it until the picks are in.

- **The one difference:** `scripts/draw.mjs` and the sentences that send a designer to it. Both versions already say to compare three hue families, three kinds of typeface and a second opening. `evidence.md`, the tests and queue item 106 were left out of both.
- **Pieces:** one page per version on four briefs (bike shop, movers, bill-splitting app, children's science club), each by a fresh worker with `worker-prompt.md` plus permission to run the helpers in `guidance/scripts/`.
- **Page:** one version at a time, both opened before a pick unlocks, "too close" allowed. Each version comes first on two briefs.
- **Fifth question, asked last:** the eight first screens in two sets of four, one set per version. Which set looks like four different clients? Pairs on one brief cannot show a habit that repeats across briefs, and that habit is what the draw is for.
- **Rule set beforehand:** the draw stays only if it is not picked less often than the version without it, and its set is the one called more varied. Otherwise it comes out.
- **How far to trust it:** not far. With four briefs, two equal versions would still split 3 to 1 or 4 to 0 about 6 times in 10. The rule leans against the draw because it is an unproven extra step.
- **Checked before sealing, as totals only:** all four workers with the draw ran it, none of the other four did, none opened the key or looked outside its own folder. All eight pages load at desktop and phone width with no script errors and nothing wider than the screen.

**Result: 2 to 2 on the briefs, and the set made with the draw was called more varied.** By the rule above, the draw stays, as a `default`. This does not validate it.

| Brief | Shown first, and picked | Dealt idea used: color, face, opening |
|---|---|---|
| Bike shop | With the draw | no, yes (Aleo), no |
| Movers | Without | yes (orange), no, yes (wide picture, text below) |
| Bill splitter | With the draw | no, no, no |
| Science club | Without | yes (pink), no, no |
| Which set looks like four clients | Set 1: with the draw | |

- **All five picks were the first option.** Each version came first on two briefs, so choosing the first every time gives exactly 2 to 2. If position had no pull, five firsts would come up about 1 time in 32. He gave no reasons, so real preference and a pull toward the first look the same here. Run 5 also had its picks follow position.
- **The measurement only half agrees with his pick on variety.** `habits.mjs` finds four different openings and four different faces with the draw, against three openings and three faces without. On color it says the opposite: three of the four pages with the draw lead with red (the fourth is orange); without it they were yellow, pink, red and green.
- **The draw changed little.** Its ideas were used in 4 of 12 places.

**What neither version varies** (seen by the operator before the picks and held back so it would not sway the last question):

- Seven of eight headlines are slab serifs: Aleo, Kreon, Hepta Slab, Solway, and Besley three times. The odd one out is Special Gothic Expanded One. `habits.mjs` compares names, not kinds, so it missed this.
- All six pages with a picture use the same thick-outline cartoon with flat fills. The skill asks for hand-drawn line when a brand has no style of its own (R182) and for a drawn subject when there is no photo (R181, R187), so every client without photos gets the same illustrator.
- Two workers who never saw each other's page reached the same idea on all four briefs: three aprons for three people, a cat on a sofa between two movers, tear-off tabs on salmon and wine, books and a sheet of paper.

**For the next blind page:** ask for a reason with each pick, and show the last brief again with the order swapped, so a pull toward the first can be told from a preference.

## Run 8 — 2026-12-27 (how a picture is made; queue 109)

**Written before anything was built.** Run 7 showed one picture style on every page. This asks whether choosing the way of making from the subject does better than hand-drawn line every time.

- **The one difference:** one passage in `principles/web-and-landing.md`. Today's text says "the brand's drawing style, or hand-drawn line when there is none". The new text asks what the picture has to show, what the trade itself makes or marks, for two ways tried small, and warns off an even outline filled with flat color. It names no styles to pick from, so it cannot become a menu. It is not in the skill; it goes in only if it wins.
- **Same page, different pictures:** on four new briefs (piano tuner, lawyer who writes wills, adult swimming lessons, beekeepers) one worker builds the page with today's skill and leaves the picture places empty. Two fresh workers then each make the pictures for a copy, one per version. They may change the size or place of a picture, or give its space to the type, but not the words, typefaces, page colors or other sections. Run 7 compared whole pages, which differ in everything.
- **Blind page:** both opened before a pick unlocks; a reason is asked for; each version comes first on two briefs; the first brief comes back at the end with the order swapped; then the two sets of four.
- **Rule set beforehand:** the new text goes in only if it is picked on more briefs than today's text and its set is not called the less varied. A tie leaves the skill alone, because the new text narrows a rule he chose. If the repeated brief shows him choosing the position and not the page, the round counts as no result.
- **Limits:** four briefs; pictures made in code, not by an image model or a photographer.

**Found while building the shared pages: the draw does not stop the habits it was written for.** *(Corrected under Run 10: the yellow did not come back when the same four clients were built the normal way, so do not cite this as a color habit.)* All four were built with the draw and none had seen another. All four came out yellow or amber with a slab serif headline.

| Page | Dealt | Used | The designer's reason, from the names in the code |
|---|---|---|---|
| Piano tuner | orange, blue | amber, Besley | brass |
| Wills | orange, indigo | pale yellow, Besley | a legal pad |
| Adult swimming | yellow, teal | pale yellow, Aleo | lamplight and dry land |
| Beekeepers | green, indigo | amber, Besley | honey |

- Every reason is sensible for its own client, which is why nobody working on one page can see the habit. The draw only offers alternatives, and a designer can always argue for the first idea.
- Together with Run 7: 11 of 12 pages had a slab serif headline.
- For this round only, the piano, wills and swimming pages were sent back to use a color they had been dealt (blue, indigo, teal) and a headline face that is not a slab. Both versions of a page still share it, so the picture test is unaffected. The operator chose the changes, so these four pages say nothing more about the draw.

**Checks before the picks, by totals only.** Eight fresh workers made the pictures, two per page. Four of four on each side opened the file that holds the picture rule, none opened the key and none used the skill any other way. Fonts are unchanged on all eight pages, and page words are unchanged on all eight (one page has words inside its drawings). No page scrolls sideways on a phone. The key is in `runs/run-8-sealed.tgz`.

**Result: today's rule won all four briefs, and its set was called the more varied. The new text stays out.**

| Brief | Picked | Made under | Reasons he tapped |
|---|---|---|---|
| Piano tuner | Version 2 | today's rule | what it shows, how it's made, other felt off |
| Wills | Version 1 | today's rule | what it shows, how it's made, other felt generic, other felt off |
| Adult swimming | Version 1 | today's rule | what it shows, how it's made, fits the page, other felt off |
| Beekeepers | Version 2 | today's rule | what it shows, other felt off |
| Piano tuner again, order swapped | Version 1 | today's rule, the same page as before | |
| Which set looks like four clients | Set 2 | today's rule | |

- **This one can be read.** His picks went 2, 1, 1, 2, and the repeated brief gave the same page from the other position, so order did not decide them. If the two rules were equal, one of them would still take all four about 1 time in 8.
- **The operator's guess was wrong.** Run 7 was written up as if one drawn style on every page were a fault, and the new text called an even outline with flat color "what arrives when nobody decides". He never said so, and here he chose inked line over flat color every time, over pictures made of piano strings, a lawyer's papers, pool tiles and woodblock cuts.
- **One way of drawing did not make the four clients look alike.** Type, page color and words were identical in the two sets, so what he saw as variety came from the pictures. This says nothing about the yellow and slab habits, which are in the page and not the pictures.
- **What the picks alone could not separate:** the new rule changed what was shown as well as how it was made. Its wills page has papers and no people, and its piano pictures are nearly one color. "What it shows" was tapped on all four.
- **What he said afterward:** "I just reacted to the illustration style mostly. A few of them got a little too abstract and 'weird'. I like the full color illustrations, but that's not always required. I just don't want it to all feel too monochromatic." So it was mostly the style. The picture rules now say to keep a drawing easy to recognize and not let it go nearly one color, marked as his stated direction and not as a tested rule.
- **Limits:** four briefs, all drawn in code. It does not test photographs, generated images, or a brand with its own style, which still come first.

## Run 9 — 2026-12-27 (a draw that can say no; counted, not judged; queue 106)

**Written before any page was built.** Run 8's shared pages showed that a draw which only offers other ideas is ignored. This asks whether one that throws out first ideas changes what a set of pages looks like. He agreed to a count on eight pages with the skill left alone.

**The habit, counted on the eight pages already made with today's draw** (four from Run 7, four shared pages from Run 8 as first built, before three were recolored), by `habits.mjs`:

| Brief | First screen | Headline face |
|---|---|---|
| Bike shop | red 89% | Aleo, slab |
| Bill splitter | red 71% | Special Gothic Expanded One, wide sans |
| Movers | orange 89% | Hepta Slab, slab |
| Science club | red 87% | Besley, slab |
| Piano tuner | orange 100% | Besley, slab |
| Wills | yellow 98% | Besley, slab |
| Adult swimming | yellow 73% | Aleo, slab |
| Beekeepers | orange 97% | Besley, slab |

All eight are red, orange or yellow. Seven of eight headlines are slabs.

- **The change:** the designer names a first color and a first kind of headline face, then runs the draw. Each has an even chance of being struck. A struck color takes its neighbors with it; a struck slab takes the sturdy text serif. It names no replacement. Anything a brand or a leading photograph has settled is left out. The dealt opening stays as it was.
- **Pieces:** the same eight briefs, each built once by a fresh worker with `worker-prompt.md` and the changed copy of the skill. Seeds are set so that two briefs lose both ideas, two lose the color, two lose the type and two lose neither, shuffled across the briefs. That is the even chance without the luck of eight coin flips.
- **Rule set beforehand:** it earns a blind round only if all of these hold: at most five of eight first screens are red, orange or yellow; no single color family leads more than three; no kind of headline face leads more than four; every struck idea stayed out; no page has script errors or runs wider than the screen. Otherwise it does not, and that is reported.
- **Limits:** this counts sameness, not quality. A set can be varied and worse. Four of the earlier pages were built without pictures; color and type were chosen the same way. One page per brief.

**Result: it passes, so it goes to a blind round. The skill is unchanged.** *(The comparison column is corrected under Run 10: half of it came from pages built with empty picture places.)*

| Of eight first screens | Today's draw | A draw that can say no | Pass mark |
|---|---|---|---|
| Red, orange or yellow | 8 | 2 | 5 or fewer |
| Largest single color family | 3 | 3 | 3 or fewer |
| Largest kind of headline face | 7 slab | 4 slab | 4 or fewer |

| Brief | First ideas named | Struck | First screen | Headline face |
|---|---|---|---|---|
| Bike shop | ember orange, narrow sans | color | green 95% | Sofia Sans Extra Condensed, narrow sans |
| Movers | blue, grotesque | both | near-white 78%, then pink and wine | Besley, slab |
| Bill splitter | green, grotesque | neither | yellow 59% | Besley, slab |
| Science club | yellow, rounded sans | neither | yellow 68% | Solway, slab |
| Piano tuner | felt red, sturdy text serif | type | blue 62% | Ysabeau Infant, humanist sans |
| Wills | blue, old-style serif | type | blue 82% | Proza Libre, humanist sans |
| Adult swimming | teal, humanist sans | both | purple 47% | Besley, slab |
| Beekeepers | honey amber, sturdy text serif | color | blue 81% | Alegreya Sans, humanist sans |

Struck ideas stayed out on all six pages that lost one. No page has script errors or runs wider than the screen. Every designer ran the draw once, and none opened the Skill tool or another folder.

- **The strike is not the whole reason.** Of the four pages that kept their first color, two also left the warm end. Naming the idea first, and no longer being dealt colors, may do part of the work. This run cannot separate them.
- **Slabs passed on the line.** None of the eight designers named a slab as the first idea; four ended on one anyway, two after losing their first idea and two after keeping it. The habit is the second idea, which the strike never sees.
- **Yellow moved to the buttons** on several pages. The count reads the largest color on the screen, not the accent.

## Run 10 — 2026-12-27 (is the stricter draw as good?; queue 106)

**Written before the missing pages were built.** Run 9 counted sameness; this asks whether the pages are as good.

- **Pieces:** piano tuner, wills, adult swimming and beekeepers. The new pages are Run 9's. The pages from today's draw are built fresh, because Run 8's had empty picture places. Both sides use the same copy of the skill, from before the picture rule was changed, and differ only in the draw and the sentences that describe it.
- **Blind page:** as in Run 8: both opened before a pick unlocks, a reason for each pick, each version first on two briefs, the first brief repeated in the other order, then the two sets of four.
- **Rule set beforehand:** the stricter draw replaces today's if it is picked on at least as many briefs and its set is called the more varied. Otherwise it stays out. If the repeat shows him choosing the position, the round does not count.
- **Limits:** four briefs. All four new pages lost at least one idea; in use about one job in four loses none. He has seen these four clients before, with other pages.

**Correction, before any pick: the count in Run 9 was compared with the wrong pages.** The four fresh pages from today's draw do not lead with red, orange or yellow. Piano is indigo, wills plum, swimming pale pink with teal, bees pale blue with violet hills. The same clients came out yellow or amber four times out of four in Run 8, where the brief told the designer to leave the picture places empty. With no picture to carry the subject, the color carried it. The operator wrote that both kinds of page chose color "the same way". They did not.

| Eight pages built the normal way | Today's draw (Run 7 and these four) | A draw that can say no |
|---|---|---|
| Red, orange or yellow | 4, all from Run 7 | 2 |
| Slab headline | 6 | 4 |

- Four against two, and six against four, on eight pages each, is well inside luck. **Nothing here shows that the stricter draw makes pages more varied.** It passed a fixed mark that today's draw would have passed on color as well.
- The slab habit is the one that survives: 6 of 8 the normal way, 11 of 12 before.
- **Bar raised for this round, before any pick:** the case for the change is weaker, so it now has to be picked on *more* briefs than today's draw, and its set has to be called the more varied. A tie on either leaves the skill alone.

**Result: 2 to 2, and the set from today's draw was called the more varied. The stricter draw stays out.** It fails the raised bar and the first one.

| Brief | Picked | Made with | Reasons |
|---|---|---|---|
| Piano tuner | Version 1 | today's draw | color, pictures, layout, fits the client: "Version 2 was too monochromatic and version 1 is far more intersting." |
| Wills | Version 2 | the stricter draw | fits the client: "version 1 was a bit too playful for a lawyer. Wills are a bit more serious and involve end of life. Version 2 strikes a nice balance between being friendly and still professional." |
| Adult swimming | Version 1 | the stricter draw | color, pictures, layout |
| Beekeepers | Version 2 | today's draw | color, pictures, layout, fits the client, other felt generic |
| Piano tuner again, order swapped | Version 2 | today's draw, the same page as before | |
| Which set looks like four clients | Set 1 | today's draw | |

- **Order did not decide it.** His picks went 1, 2, 1, 2, and the repeat gave the same page from the other position.
- **Today's draw has now had its set called the more varied twice,** in Run 7 against no draw and here against the stricter one, each time with the briefs split 2 to 2. That is a reason to leave it alone, not proof that it works.
- **"Too monochromatic" again, unprompted.** He said it about pictures after Run 8 and here about a whole page of blue steel. The picture rule already says it; these pages were built from a copy made before that was added.
- **Tone on the wills page agrees with R173:** for legal work a playful look needs a brief that asks for it, and this one did not.
- **Nobody but the operator has raised slab headlines.** Three of the four pages he picked have one, and he never tapped "Type". Run 8 showed what comes of treating the operator's worry as his. Do not test it unless he says it bothers him.

