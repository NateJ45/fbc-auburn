## 2027-01-02: Next steps is one brick path, and small repairs on the pages a family opens first

A second look at the pages already live, for whatever still looked ordinary or gave no way on.

- **Next steps.** Each step's picture stood on a flat red stone, the crudest drawing on the site, and
  nothing tied the five steps to the path drawn beside the question. Now they are the same path up close:
  the same bricks and numbered stops run down the left, each step's brick picture stands free, and after
  the last one the path turns and runs along to the church, beside "You belong here." Press an answer and
  the bricks behind you turn red in the steps as they do in the drawing. In the Studio the block is now
  "Next steps: a brick path to the church", and its rows are called steps. The names in the data
  (`stonePathSection`, `pathStone`) did not change.
- **The van.** "Need a ride? Ask Donette about the van." gave no way to reach her. A row of "Children, by
  time of day" can now end in a link (two new boxes, "Link text" and "Link address"), and this one opens
  the contact form with "For: Donette, a ride on the church van" filled in.
- **Two helpers, everywhere.** Three places said one background-checked adult looks after little ones and a
  fourth said two. Pastor Jacob's answer is always two. Changed in the content, and in the fallback copy, a
  page template and the one-time script that wrote the old words.
- **Plan your visit, on a 320px phone.** The bar at the foot of the page has the longer button "Tell us you
  are coming", which ran 5px off the screen. It takes two lines there, at the same height.
- **Plan your visit, the row of chips under the header.** Going back to the top left the row scrolled to its
  far end. It goes back to its first chip.
- **Plan your visit, on a computer.** A strip of the page's ground showed between "Find us" and the drawing
  of the building. A photo panel now meets a tinted band above it (`board.css`).
- **Contact.** The "About: ..." line over the form stood hard against the sentence under it.
- **Three quick presses.** One link, another, then the first again, each while the page before was still
  turning: the third was dropped, because a press made during a change was never remembered
  (`press-through.ts`). All three count now, with a mouse and with a finger.

Tests: `porch-blocks.spec.ts` (the steps behind the answer), `sunday-chip.spec.ts` (the phone bar at 320px),
`section-nav.spec.ts` (the chips go back to the start), `press-through.spec.ts` (the three presses) and
`details-blocks.test.ts` (the link needs both its words and its address).
