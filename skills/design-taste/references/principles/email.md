# Design Taste: Email

> Layer tags: `L1` foundation (always), `L2` tonal preset (only for that tone), `L3` brand-negotiable. `Rnnn` = the comparison round that produced the rule (see ../evidence.md). Non-negotiables in SKILL.md survive any brand override.

- **Give each email one primary objective.** A secondary call to action is acceptable; the email still needs one clear primary objective and a corresponding primary action. `L1` · R154 (clarified after the initial visual and rule votes)
- **Make the email first screen feel complete.** Show the primary action within it. If a photograph is missing, use one convincing stand-in image (built or generated, listed in the delivery note as to be replaced) that stays modest, under roughly a third of that first screen, so the content and action are visible. `L1` · R154, R171
- **Establish a clear action hierarchy in email; it is critical.** Three levels: primary, secondary, tertiary. Each level has its own treatment. `L2 (email)` · R100
- **One primary call to action per email, as a full-width filled button.** `L2 (email)` · R100
- **Secondary actions are compact buttons; with two or more of equal weight, use ghost (outlined) buttons.** Filled secondaries under a filled primary make it hard to see what matters most, add visual clutter and raise cognitive load. A single secondary can still be filled (R100). `L2 (email)` · R100, R131 (a filled secondary stays acceptable alone; the channel, not the button, was the separator from the product-UI tonal fill, R090)
- **Tertiary messages and information use a text link.** Colored and underlined, at the lowest level of the hierarchy. `L2 (email)` · R100
- **Establish the brand at the very top of the email.** A wordmark header comes first, every time. Brand salience depends on building memory structures, so introduce the brand early and often. `L2 (email)` · R115
- **Align the logo to the text's axis.** With left-aligned text, the logo sits left, so the eye moves straight down from brand into the headline and content with no jump. A centered logo above left-aligned text forces the eye to start in the center and travel back left. `L1` · R115
- **Minimize eye movement and cognitive load.** Keep the eye's path continuous, top to bottom and left to right, with no jumps between elements. Eye strain and cognitive load are the tests behind logo alignment (R115), email grids (R116) and single-column articles (R118). `L1` · R115, R116, R118
- **Arrange email content blocks in a clean grid.** A strong grid puts content in a logical order, keeps eye strain and eye movement to a minimum, and folds easily to one column on mobile. `L2 (email)` · R116
- **Design the email for its responsive collapse.** The desktop arrangement must shuffle down to a single column without breaking; judge a layout by how it behaves on a phone. `L1` · R116, R091
- **An acceptable alternative: a small image or icon on the left with text on the right.** Keep the image small so the text stays the lead. `L2 (email)` · R116 (partial: described, not shown)
- **Images must not dominate the text.** The text is arguably more important; an oversized or extreme-crop image distracts from it. `L1` · R116
- **Avoid alternating (zigzag) image/text blocks in email.** Pieces of content sit so close together that the eye has to jump left to right, and the pattern breaks down on mobile. `L2 (email)` · R116
- **Peer secondary actions share one treatment.** If two secondary actions have the same importance in the content strategy, style them identically and keep them compact. `L2 (email)` · R131
- **Don't stack a filled primary on a filled secondary of a different size.** Two filled buttons directly on top of each other at different sizes complicates the hierarchy; it isn't a real option. `L2 (email)` · R131

## Format defaults (`default`)

These fill gaps the rounds did not test. Any validated rule above wins.

- A promotional blast can be glance media: one idea, one primary CTA, readable in about ten seconds. Newsletters, transactional and reference email may be dense (R077) and keep one reading chain. `L1` · default
- About 600 to 680 px wide; content blocks on a grid that folds to one column (R116). The body is flush left, never centered paragraphs. It must still read at about 480 px, with type stepping down one size. `L1` · default
- Build for clients, not browsers: table layout, inline styles, system or safe-stack fallbacks, no dependence on web fonts, shadows, gradients or script. Every image has alt text and a solid fallback color behind it, because many clients block images by default. The CTA is a real link styled as a button with its own background color, not an image. `L1` · default
- Footer carries the sender address, unsubscribe and view-in-browser. Contrast is checked in both light and the client's forced dark mode; use opaque colors, not alpha. Add a real `prefers-color-scheme: dark` block with your own dark palette (and `[data-ogsc]` for Outlook); `color-scheme: light` alone does nothing. If you cannot test, say so. `L1` · default
- Behind the first-screen image, set a solid fallback color at the image's size, with descriptive alt text, for clients that block images; set item lists in type only. A date or time already in the headline or preheader is not repeated as a separate promoted line; bind the last two words of headlines and time ranges with a non-breaking space. Repeated item titles in a list may use the text-optimized companion of the display face (R023). `L1` · default
- Give the email one strong picture and few sections. In eval run 6 he chose the shorter email with an illustrated opening over one built from text alone: more interesting, clearly structured, and it "doesn't overwhelm the user with too much content". `L2 (email)` · default (eval run 6, one comparison)

**Avoid**
- Skewed or faux-italic accent words, pill CTAs, stylized gradient heroes (all dealbreakers). Two competing CTAs. · default

**Check:** one primary objective and action? Are any secondary actions clearly subordinate? Survives images off and dark mode? Reads at the narrow width? Footer complete?
