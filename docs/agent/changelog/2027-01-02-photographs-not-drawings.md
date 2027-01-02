## 2027-01-02: A photograph stands in for a photograph

Nathan, after seeing the pages: real pictures of the church carry this site. A drawing in the place of a
person, a room or a ministry read as a gimmick, so those are gone and no new ones are drawn.

- **What a picture slot shows now**, the first of these it has: the church's own photograph or clip; a
  stand-in saved in the Studio; the shot list's example from `public/shot-examples/`; nothing. Both kinds
  of stand-in wear one small "Stand-in photograph" label (`StandInLabel.astro`, with the name of the shot
  in `data-stand-in`). Until today a stand-in saved in the Studio was treated as an empty slot before
  launch, and a visitor saw a brick drawing.
- **After launch no stand-in is drawn anywhere.** `sanityFetch()` takes them out of every answer
  (`withoutStandIns`), so no page has to remember it: the slot is empty and closes. "Words beside a
  picture" becomes words on the page's reading measure, and the empty arch with the church's mark is gone.
- **A person's place never shows a stand-in**, before launch or after. Ministries' "Coffee with the pastor"
  showed a stranger's portrait in its request; it is marked as a person now. Contact without a portrait
  closes the striped box and sets the pastor's name and role with the words, and the ways to reach him
  stand beside them.
- **Home's opening** keeps a photograph or clip that somebody chose, stand-in or not, instead of laying the
  stock clip over it. The query passes a clip's file name on, so a stand-in clip gets its label.
- **The message card on Home** kept its phone layout for the yellow note when the notes were closed, and
  shrank to its two lines. It keeps its shape now.

The rule is in `src/lib/stand-in.ts` (tests: `stand-in.test.ts`, `shot-list.test.ts`,
`tests/clean-view.spec.ts`, `tests/hero-video.spec.ts`) and the reason in `DESIGN.md`.
