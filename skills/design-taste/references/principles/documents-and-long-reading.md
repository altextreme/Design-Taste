# Design Taste: Documents & Long Reading

> Layer tags: `L1` foundation (always), `L2` tonal preset (only for that tone), `L3` brand-negotiable. `Rnnn` = the comparison round that produced the rule (see ../evidence.md). Non-negotiables in SKILL.md survive any brand override.

- **A resume pulls its quick-hitting items into a side rail, set on the right.** Contact, skills and education sit in a narrow right-hand column; they stay quickly accessible without leading. The most important information goes on the left: the name, the role and the experience. `L2 (document)` · R108, R135
- **Information hierarchy is what makes a document communicate.** Separate the scan-first facts from the narrative so each has its own place and weight. `L1` · R108
- **A table with many rows uses alternating row shading and no lines.** The tint lets the eye follow along a row without drifting to the row above or below. With about five or more rows plus a total, this is the strongest. `L2 (document)` · R117 (documents and comparison tables; records in a product use hairlines, R125)
- **Hairline rows suit a table with only a few items.** Up to three or four rows is fine; beyond that, legibility and readability suffer. `L2 (document)` · R117
- **Never draw a table as a full grid of cell borders.** It is the default out-of-the-box look: dated, like a spreadsheet, not a beautifully formatted document table. `L1` · R117
- **Pick the table treatment by row count.** Few rows: hairlines. Many rows: shaded alternating rows. Numbers right-aligned in tabular figures, a total row set off by a rule. `L2 (document)` · R117 (partial: row-count thresholds are his stated rule of thumb; UI tables were hairline in R088 and shading was not tested there)
- **A long-form article is one narrow column set from the left margin: always his default.** The eye doesn't have to move around, the information stays organized, and the hierarchy is strong. `L2 (document)` · R118
- **Avoid side rails and multi-column text for reading.** A headline rail beside the text is visually interesting but raises cognitive load. `L2 (document)` · R118
- **Two columns of text are acceptable only occasionally, in a print layout.** Even there he avoids them at all costs. `L2 (document, print)` · R118
- **Put the most important content in the left, primary position; secondary information goes in the right rail.** The reader meets the person's name, role and experience first. `L1` · R135, R118
- **A single column is fine for a very long resume where experience matters most.** Skills and education matter less there, so the rail can be dropped. `L2 (document)` · R135

## Format defaults (`default`)

These fill gaps the rounds did not test. Any validated rule above wins.

### Docs and long-form reading pages
- Reading comes first: flush left, ragged right, measure within his range, body leading moderate. Make the article column the widest thing; navigation and contents are quiet. `L1` · default
- Layout for reference docs (not articles): quiet navigation rails are allowed, with sticky navigation at one side and an "on this page" list at the other that marks the current section; articles keep one column (R118). On narrow widths the contents list drops and navigation moves to a drawer. Every H2 and H3 has an anchor. Use logical (start/end) properties so the layout flips for right-to-left. `L1` · default
- Declare the page type (tutorial, how-to, reference, concept, troubleshooting) and match tone to it. Title is the reader's question. One job per page. Sentence-case headings. `L1` · default
- Short paragraphs; three or more parallel items become a list; code blocks are language-tagged, short, explained in prose, with a copy control. Callouts distinguish note from warning by label and rule, not by tinted boxes with icons. `L1` · default
- Accent is spent on links, the active navigation item and at most one callout rule. Ordinary paragraph links keep color and underline at rest (R155); navigation marks only the active item. `L1` · default

**Avoid**
- Pressure words (easy, simple, just), recap openers, personified artifacts; vague quantifiers where a figure exists. · default

**Check:** page type declared? Title a question? Contents list tracks scroll? Links underlined at rest?

### Resumes, one-pagers and print documents
- This is a composed page, not a dashboard. A light ground that prints well, one scarce accent, one undertone across all neutrals, hierarchy from size and weight within one family. `L2 (quiet/premium)` · default
- Margins track formality: denser documents take tighter margins, formal ones more. One strict grid, flush left, a clear reading chain from name or title to the first fact. `L1` · default
- Use opaque colors, not alpha, anything exported to PDF; embed or outline fonts; build at the physical page size. `L1` · default
- One page means one page: cut, do not shrink. Dates and figures in tabular numerals. Every claim is a real one. `L1` · default

**Avoid**
- Simulated paper texture, italic emphasis, side-rail ornament (the R108 content rail is required), centered titles by default. · default

**Check:** fits at legible size? Exports with colors intact? Accent under budget?
