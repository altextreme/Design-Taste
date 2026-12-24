# Design Taste: Mobile App

> Layer tags: `L1` foundation (always), `L2` tonal preset (only for that tone), `L3` brand-negotiable. `Rnnn` = the comparison round that produced the rule (see ../evidence.md). Non-negotiables in SKILL.md survive any brand override.

- **Use the hamburger menu for websites on small screens, always.** The top bar keeps the logo and collapses to a menu button. Stated as a standing rule. `L2 (web/mobile)` · R101, R091
- **A bottom tab bar (icon plus label) only for a super simple native mobile app.** When the app is genuinely that small, the tab bar is acceptable; label the destinations (R144). Otherwise go with the menu button. `L2 (native mobile)` · R101, R144
- **Never use tabs across the top as the primary navigation on mobile.** It is off the table. `L1` · R101
- **Open a small secondary task as a bottom sheet.** It sits where the thumb already is, so it is physically accessible: the bottom of the phone is easier to reach and the user doesn't have to shift their grip. `L2 (native mobile)` · R119
- **A centered dialog is acceptable, a bottom sheet is preferred.** `L2 (native mobile)` · R119
- **Don't send a small task to a full screen.** Putting its input at the top of a new screen forces a reach or a grip shift for something minor. Reserve full screens for large tasks. `L2 (native mobile)` · R119
- **Design mobile interactions for how the phone is held.** Put inputs and primary actions in the easy-reach zone at the bottom of the screen; treat reachability as a design criterion. `L1` · R119
- **Size touch targets to the platform guidelines, not by feel.** He follows Apple's Human Interface Guidelines for minimum hit area and consults Google's Material Design guidelines too; those numbers are the authority. `L1` · R120
- **A modest visual control is fine in a dense list when the hit area still meets the platform minimum.** The compact option (about 28 px drawn) suits a list with many rows; extend the tappable area with padding so the target meets the guideline. In the round shown, the hit area equaled the drawn size and was below the 44-point guideline, so the real build must pad it. `L2 (native mobile)` · R120 (his gut pick; the numbers come from HIG/Material, so no further round is needed)
- **Oversized controls are a mistake.** A large control eats screen space and looks clownish; being easy to hit is not a reason to enlarge the drawn control past need. `L2 (native mobile)` · R120
- Goal gradient: show real progress so it motivates: position in a flow ("2 of 5"), and in habit or fitness products a visible tracker such as a streak count or a small bar chart of recent days (R173: he called a bar-graph tracker "brilliant" and praised gamified streaks in eval run 1). Never fake progress and never shame a missed day. `L1` · R173

## Format defaults (`default`)

These fill gaps the rounds did not test. Any validated rule above wins.

- Pick the platform mode first (iOS, Material, or a deliberately neutral cross-platform) and stay in it. Never one platform's chrome in the other's frame. `L1` · default
- Platform fidelity versus brand: platform owns navigation structure, system chrome, gestures, sheets and control behavior; brand owns color, type, imagery and tone. Where they collide, behavior follows the platform and appearance follows the brand. `L1` · default
- Honor safe areas: status bar, home indicator, notch, gesture edges. Critical controls stay out of them. Touch target floors: about 44 pt on iOS, 48 dp on Material. `L1` · default
- One screen, one job. Drill-downs stack, secondary tasks use sheets, local switching uses segmented controls. Do not overload the navigation bar. `L1` · default
- First screen: one focal point, short copy, one next action. The focal point is the answer to the person's question ("Find the answer first" in `product-ui-and-dashboards.md`): large type with a small picture of the actual thing it is about, recognizable at once (the bus on its line), in one solid or tinted block at the top, ordinary rows and controls below. The figure leads; the picture never replaces a control or needs a key. A bar tracker suits repeated effort over days; other questions need another form. A counted thing gets a stepper, a yes-or-no thing a check (stepper: eval run 3). A website hero inside a phone frame fails. Onboarding screens differ in composition, not three identical slides. `L1` · default
- When text feels small, cut or split to another screen rather than shrink. Prefer fewer containers over box-in-box. Hover effects only where hover exists. `L1` · default
- A phone-sized mockup uses one persistent, correct device frame that supports the screen. Controls work; no designer panels or demo badges inside the product. `L1` · default

**Check:** lead answers the question? Platform coherent? Safe areas clear? Targets above floor? One job per screen?
