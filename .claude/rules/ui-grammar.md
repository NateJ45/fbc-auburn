---
paths:
  - 'src/components/**'
  - 'src/layouts/**'
  - 'src/pages/**/*.astro'
  - 'src/styles/**'
---

# Rule 17: one grammar per page

Loads when you edit components, layouts, pages or styles. Moved verbatim from CLAUDE.md. The visual verification loop for UI changes is docs/claude/visual-verification.md.

17. **One grammar per page.** Every heading and every object shares one left edge, text-and-picture bands share one split, and buttons come from one family. Stone Steps shipped with three heading systems running at once, a leftover button style from this starter, and three bands each drawing their own eyebrow on top of the shared one, because `SectionHeading` and the band components each carried a default that nothing had to opt into. The site read as unfinished for a reason no single section was responsible for, which is why this is worth stating as a rule: the defect is only visible when you scroll the whole page, and nobody reviews a whole page while writing one band. The lever here is `align` on `SectionHeading.astro`, which is per-call and defaults to `left`: pick the page's grammar once and do not vary it band by band. The split is now a token, not a habit (PORTS.md card 91): text-and-picture bands use `.split` / `.split--media-first` from `globals.css`, driven by `--split-text`, `--split-media` and `--split-gutter`, never a grid of their own, and the picture takes the narrow track on whichever side it is. No test enforces the grammar. `npm run parity compare` will tell you a render changed, not that a render is inconsistent; `node scripts/measure-columns.mjs <baseUrl> --paths <routes>` will, and exits 1 on a heading off the column edge or a seam that is not where the other bands put it (measure at 1024 or wider; below `lg` the bands stack).

**The restraint pass (2026-10-25).** The grammar now also counts: one red (auburn) button per page, handed by `SectionRenderer` to the first block that asks for it, every other button solid navy (`variant="navy"`) or the outline; the brick marker only beside a worded eyebrow (`SectionLabel`), never as a bare section break (`BoardRule` is whitespace); one H2 colour (navy); one step connector (`--step-dash-x/-y`); no sill, and no hard line between sections (the flow rule, 2026-12-13, `src/styles/section-flow.css`: tints fade in and out, dark bands float as rounded panels, the page lifts off the footer as a rounded sheet); three surfaces (ground, white, `#E9EEF5`). The list and the tokens: `docs/agent/design-tokens.md`.
