# Content-led design pass (2026-12-12)

Pastor Jacob's answers filled the main pages with real words (What we believe about 2,700, Plan
your visit about 1,500, About about 1,200, Ministries about 1,050). The pages still feel empty,
because the layout was drawn for short placeholder copy and stand-in photos. This pass redraws the
word-rich pages around his words, so they read as designed without waiting for photographs.

Status: research, audit and three directions done (`index.html` is the chooser), waiting on the pick. Nathan picks the direction (never
picked for him). Nothing here changes `src/**`, `brand.config.json` or Sanity data.

## What the live pages do now (measured 2026-12-12, 1280px and 390px)

Full-page captures of Home, About, What we believe, Plan your visit and Ministries.

1. **Text slabs in a half-width column with the other half empty.** Our history (7 paragraphs),
   The gospel first, What it means to be Baptist, Our Baptist convictions and Our commitment all
   run as one narrow left column of 15 to 16px text beside blank ground. This is the main cause
   of the empty feeling: the words are there and nothing is done with them.
2. **One pattern repeated.** The numbered steps rail (icon, dashed line, white card) carries both
   "A year with us" and "How to begin"; nearly every other section is heading plus paragraph.
3. **Nine beliefs as nine identical columns.** Icon, title, 90 to 120 words, verse, three across.
   Long, even, and hard to scan.
4. **No pull quotes.** His strongest lines ("You don't have to clean up your life before coming to
   Jesus", "To know Christ. To make Him known.", the Psalm 126:3 close of the history) sit inside
   body paragraphs at body size.
5. **Dates buried.** The history has 1957, 1958, 1959, 1960, 1963, 1977 and 1987 in running prose.
6. **Body text is small.** About 15 to 16px on desktop against DESIGN.md's 18px minimum, on a
   1280px page, with long measures in places.
7. **Section rhythm is flat.** Cream, white, cream. One photo band per page is the only change of
   scale; section spacing is even, so nothing reads as a peak.
8. **Header dropdowns are plain lists**, and the top utility strip repeats the header's own links.
9. **The footer is the strongest section on the site** (brick sill, This Sunday panel, sketch).
   It needs a closing line, not a rebuild.

## References gathered

Details (design references; the links are the record, nothing is copied):

- Long-form text with a pull quote and a ruled label column:
  [ALNF](https://www.details.so/inspo/alnf-88vtkh),
  [Studio DADO](https://www.details.so/inspo/studiodado-cdc558),
  [Vero](https://www.details.so/inspo/verostudio-826c54),
  [Base Habitation](https://www.details.so/inspo/basehabitation-sx1caf)
- A history as dated moments: [Audemars Piguet](https://www.details.so/inspo/audemarspiguet-4bofvu)
  (one huge year per screen), [Aventura Dental Arts](https://www.details.so/inspo/aventuradentalarts-rkowat)
  (year list beside a pinned photo), [Scout Motors](https://www.details.so/inspo/scoutmotors-yjkdn0)
  (archive photos on a ruled line), [Joby Aviation](https://www.details.so/inspo/jobyaviation-rl4fhm)
- Many statements without a wall of cards:
  [Marie Antoinette](https://www.details.so/inspo/marie-antoinette-pqiknz) (number, big serif
  title left, ruled detail right), [3200 Kelvin](https://www.details.so/inspo/3200kelvin-yk7fmc)
  (rows that open one at a time), [Stack](https://www.details.so/inspo/stack-03153f),
  [Storey Architecture](https://www.details.so/inspo/storeyarchitecture-5a55a4),
  [Amrit Palace](https://www.details.so/inspo/amritpalace-utk3ct)
- Header dropdowns: [Caeli Energie](https://www.details.so/inspo/caeli-energie-m5jdop) (a picture
  beside four ruled links), [Playground](https://www.details.so/inspo/tryplayground-ee8c4c) (a warm
  panel with one featured card), [Thanks](https://www.details.so/inspo/thanks-ff6d55)
- Footer with one strong closing element:
  [DOVV Studio](https://www.details.so/inspo/dovvstudio-a6947b),
  [BOYD](https://www.details.so/inspo/boyd-88ki0p), [FlowFest](https://www.details.so/inspo/flowfest-cvggqw)

Mobbin (patterns and flows):

- A real overhead photo of people at a table as the "come visit" band:
  [Little Amps Coffee](https://mobbin.com/sites/sections/a91c4b9d-b85a-4e50-84ed-50b471d3a57d)
- Questions grouped by topic, group name in a left column, ruled rows right:
  [YLLW](https://mobbin.com/sites/sections/5a01248f-1cb0-4b98-af99-5722b7c05f27),
  [Maxima Therapy](https://mobbin.com/sites/sections/ccc1f8b1-28cd-46a5-a2a0-9f9aaf9f512e)
- A visit flow that ends on a warm confirmation with what happens next:
  [Tripadvisor](https://mobbin.com/flows/6c4e0750-7b17-4c42-a149-d82f072f5d5a),
  [GetYourGuide](https://mobbin.com/flows/4f6058c3-d206-4d4f-a28f-583636abd179)

Details' own design rules, where they agree with DESIGN.md: about six text sizes, regular-weight
upright headings, sentence-case labels, 64 to 96px between a section title and its content, no row
of identical plain cards, a footer with one strong element, one scroll idea per new section.

## The moves this pass proposes (what each direction must solve)

- **His words, large.** A pull-quote treatment in Young Serif at display size, used at most twice
  a page, for lines he wrote.
- **A label column.** Long text sets as a ruled two-column row: a short sentence-case label and
  marker on the left, 18px text at 60 to 72 characters on the right. Fills the width honestly.
- **The history as a timeline.** Seven dated moments, the year large in Young Serif, one or two
  sentences each, Psalm 126:3 as the close. Works with no photographs.
- **Beliefs as nine ruled rows.** Number and title large on the left, the first sentence showing,
  the rest and the verse opening in place. One open at a time on a phone.
- **The gospel as the page's peak.** One full-width brown band, his four sentences set large, one
  per line group, then A, B, C as three plain numbered lines under it.
- **Wednesday night as a feature band** on Ministries: 6:00 dinner, 6:30 Bible study, 7:00 home,
  as three big times.
- **Header dropdowns as small panels**: the group's links as ruled rows with one line of help
  each, and one featured card (This Sunday, or Plan your visit). The utility strip goes.
- **Rhythm.** One dark band, one photo band and one quote per long page; section spacing in two
  sizes so the peaks read as peaks.
- **Body text to 18px**, per DESIGN.md.

Kept as they are: palette, fonts, brick mark, gable photo, one red button per page, light only,
no caps labels, native scrolling (rule 5: motion is CSS scroll-driven or IntersectionObserver
reveals only, off under reduced motion).

## Directions to build

Three single-file mockups of the same two pages (About, What we believe) with the header and
footer, at 1280 and 390, each solving every move above in a different archetype:

- **A. The printed page.** Editorial and typographic: label columns, hairline rules, big numerals,
  generous margins. Closest to Marie Antoinette and ALNF.
- **B. The wall.** Bolder and more built: full-width brown and brick bands carry the gospel, the
  timeline and the quotes; the year numerals sit on the brick course. Closest to Audemars Piguet
  and Amrit Palace.
- **C. The scrapbook.** Warm and personal: the pastor's words as signed notes, the history as
  a ruled line with paper cards and room for archive photos later. Closest to Scout Motors and
  FlowFest.

What was built (`direction-a.html`, `direction-b.html`, `direction-c.html`; captures in `shots/` at
1280 and 390; no sideways overflow at 320, 390 or 1280, no broken images, no page errors):

- **A.** Label column beside every long text, the history as large year numerals in a left rail,
  beliefs as nine numbered ruled rows, the gospel as one brown band, the address set full width
  as the footer's closing line. Rejects cards and colour bands for their own sake.
- **B.** Brown and brick bands carry the gospel, the quotes and the times; the history is a wall
  of year blocks; 9:45 and 11:00 set huge as the footer's closing element. Rejects quiet white
  space and small type.
- **C.** Paper notes and taped photos; the history alternates left and right of a dashed line (one
  column on a phone); beliefs "card by card"; the building sketch closes the footer. Rejects a
  corporate grid and hard edges.

## Decision

2026-12-12, Nathan: **B and C, blended. A is out (too bland).** The blend, built as
`direction-bc.html` for sign-off before anything reaches `src`:

- **From B (the bones):** the full-width brown gospel band, brick bands for the big quotes, the
  header dropdown panel with a featured card, the Wednesday times set large, 9:45 and 11:00 huge as
  the footer's closing element, and the bold scale of the headings.
- **From C (the warmth):** Pastor Jacob's own lines as signed paper notes, taped photos, the
  history on a dashed line with cards either side (one column on a phone), the hand-drawn building
  sketch, and paper cards wherever B used a flat tile.
- **Rule for the mix:** bands are B, things sitting on the ground are C. No more than one paper
  moment and one band in any one screen, so it stays "short and simple" (Jacob's one design ask).

Revised the same day, Nathan: **keep the scrapbook's structure, drop its material.** Paper, tape,
tilts and drop shadows compete with the brick idea and read too crafty for a doctrinal page, so
`direction-bc.html` was redrawn in one material:

- Cards are flat cream panels with a hairline border. Photos take the gable top. No shadows anywhere.
- The history keeps its two-sided layout on a solid mortar line, each year on a small brick.
- Pastor Jacob's line is a large upright quote under a short brick rule, with his name beneath.
- One red button per page body; a cream section sits between the last brick band and the footer.
- **Motion stays, restrained** (Nathan: fine if classy, controlled and premium): one-time rise and
  fade reveals, the big statements a line at a time, the mortar line drawing with the scroll and
  bricks settling onto it, photos drifting a few pixels, menus easing open. Nothing loops or moves
  sideways, scrolling is the browser's own, and all of it is off under reduced motion.
- What Jacob's own words point to, used as the test for the build: plain church, big message;
  real names; large readable type for older members and parents on a phone; Scripture as the
  loudest element; at most one dark band as a page's peak.

Carry forward: build `direction-bc.html` into the real blocks page by page after sign-off
(PENDING 1zz3).
