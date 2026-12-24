# Rare Formats
> **Status: mixed.** Rules with a round are validated for that round's scope; the rest is `default`. Wherever a default conflicts with a validated rule, dealbreaker, or non-negotiable, the validated rule wins.
> **Read when:** the deliverable is a flowchart or diagram, documentation for a design system or component, or a screen for a TV, watch, car, kiosk or headset. The common deliverables keep their format rules at the foot of their own file (see the reading table in SKILL.md).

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
- Show each component in all its states, with its variants beside it and usage notes beneath: when to use, when not to, accessibility behavior. `L1` · default
- Document tokens by role (surface, text, accent, status), not by value, and list what is locked versus negotiable. Name the one accent and the one radius logic. `L1` · default
- Present specimens on the real background they ship on, in both light and dark if the system has both, with contrast stated per pair. `L1` · default
- A state matrix gives a one-line reason for a state that does not apply when the omission is unusual or could look like an oversight ("disabled: not applicable, a sold-out item still opens its page"). Obvious omissions (a static badge has no disabled state) can be left out. R159 confirmed (option C beat blank and reason-in-every-cell): an unusual omission needs a reason so a developer does not have to guess. `L1` · R159
- Every token and component rule carries a one-line reason, and the reason traces to a stated principle. A principle that names no sacrifice, or changes no token, is decoration; cut it or make it do work. `L1` · default
- Note the anatomy (named parts and their spacing steps), the hit area versus the visual size, and the optical alignment of icon and label; these are the details a developer cannot guess. `L1` · default

**Check:** every state shown, with reasons for unusual omissions? Tokens named by role and traced to a reason? Both themes covered?

## Other device classes: TV, watch, car, kiosk, spatial (default)
- Decide whether a device class is first-class by whether a core task happens there, not by whether the app merely runs there. If the input changes (touch, remote pad, crown, voice), build a new component; if only the size changes, make a mode of the existing one. `L1` · default
- Size targets by input, not by device: the less stable the hand or the farther the eye, the larger the target. Size type by viewing distance: keep the role and roughly the visual angle when moving to a farther screen, not the pixel number. A large TV is a far-away phone. `L1` · default
- Keep the destinations the same on every device and swap only the container. Count steps on the most constrained device you support, and fit the structure to that. Focus must stay visible from the farthest distance the device is used at. `L1` · default
- Glance surfaces (watch faces, widgets, live activities, notifications) carry one number or one status. Design the glance first, then the app. `L1` · default
- The motion budget shrinks as attention narrows: animate less when the user is driving, walking, or wearing the screen. The environment sets the default theme: the darker and closer the environment, the darker the default. `L1` · default
- Keep anything to read or select out of a TV's outer margin (about 5%). In a vehicle context, a design that needs a second glance fails, and the limits are hard rules, not warnings. `L1` · default
- Each first-class device class gets its own accessibility pass (one screen reader, one motor alternative, the largest text size). `L1` · default
