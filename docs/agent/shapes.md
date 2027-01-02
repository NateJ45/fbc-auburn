# The shape system and Find your place

Added 2026-10-24. Two picture shapes and one brick slab make the church's own phone photos read as one
designed family, and a Ministries hub built on them. Styles: `src/styles/shapes.css` (the class rules, the starter's PORTABLE copy since 2026-10-27,
PORTS.md card 188) and `src/styles/shapes-auburn.css` (Auburn's values for its tokens: the gable cut, the red
brick slab, the pale tile, the 1.08 zoom; and the rules that name the Watch band). Change a shape there. The hub block:
`src/components/sections/FindYourPlace.astro`.

## The shapes

| Class                                | What it does                                                                                                                                                                                                                                                                                                                          | Where it is used                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `.shape-step`                        | A picture inside a card: a plain frame with the 14px inner corner (`.shape-step--lg`, a post's cover, takes the 20px card corner). It cut the top-left corner in three brick courses until 2026-10-25 (see below).                                                                                                                    | Find your place cards, people, posts, the Watch band    |
| `.shape-gable`                       | Cuts the picture to the roofline of the building. The pitch (`--gable-pitch`, 24%) is a share of the box, so a narrow box reads steep and a wide one reads like the porch roof.                                                                                                                                                       | Every photo in the "Image and text" block (`ImageText`) |
| `.shape-slab`                        | A red printed-brick wall (`tile-wall.svg`, a step darker than the auburn button; navy until 2026-10-27) behind the picture, from a third of the way in out past the page edge. `.shape-slab--left` runs it to the left. On a phone it is a band behind the lower part of the picture. The section around it needs `.shape-slab-host`. | ImageText photos (the side follows the picture's side)  |
| `.shape-zoom` inside a `.shape-card` | The picture grows to 1.08 over 500ms on hover or keyboard focus of the card, inside the clipped frame. No lift, no shadow. Off with reduced motion.                                                                                                                                                                                   | Find your place cards                                   |
| `.shape-tile`                        | A card with no photo: its stone icon at 96px on the flat pale navy panel (`#E9EEF5`, the one tinted surface), in the same frame. It was warm printed brick until 2026-10-25.                                                                                                                                                          | Find your place cards without a photo                   |

The shapes are `clip-path` polygons, so an image, a Photo needed example (`ShotRequest`) or a plain panel take them the
same way. A clipped border shows as a hairline along the cut, so shaped frames have `border: 0`. Board pages give
`.auburn-arch.shape-gable` square corners and a 5:4.4 box (`src/styles/board.css`).

Drawings in ImageText (the mark, the baptism graphic, the building band) and the empty-slot mark are not shaped.

**The gable is the one photo shape (audit 2026-10-25, GD-M5).** The stepped corner was retired from card photos: at
card size its three 10 to 15px notches read as jagged cropping, worst on pale photos (the road sign, a post cover), and
making it bold enough to read as brick (two 30px steps, as on the logo) took a bite out of every face in a 300px card.
So a picture that stands alone (ImageText, the page head's photo) is cut to the gable over the red brick slab, and a
picture in a card is a plain frame. The page head's photo (`.board-head__photo`) takes the gable too.
So do the event page blocks (2026-10-26, `docs/agent/sanity.md`): an Event details photo stands alone, so it
takes the gable over the slab; Cards with photos are cards, so their photos are plain `.shape-step` frames.

**The church mark is one moment (UX-M5).** ImageText's "Picture" field has a fifth option, "No picture (the words
alone)" (`art: 'none'`), which draws the words on the reading measure with no picture column. The big mark panel is
kept for About ("The story in our mark"); What we believe's "The gospel, first" and Plan your visit's "Bringing
children" (no children's photos) use "No picture" (`scripts/content/audit-visual.mjs`).

## Find your place (`findYourPlaceSection`)

A page-builder block, in the Studio as "Find your place (groups of cards)" under Basics. Ministries uses it.

- **Groups** (1 to 8), each with a short name, an optional line and 1 to 12 cards. Every group shows at once, stacked.
  The tabs on hppres.org were left out on purpose: with a small church they would leave groups of one card.
- **The layout** (2027-01-01). From 64rem each group is its name and line on the left, which follow the page, and its
  ministries as rows on the right: a brick drawing (or the photo), the words, and a third column a parent can run an
  eye down for the day, the time and the one action. Rows read the same with one ministry or twelve. They replaced cards
  in threes, which left a group of one or two with most of a wide screen empty, and a sticky index that repeated each
  group's name beside itself.
- **The index.** With two or more groups, a row of chips above them jumps to each. It stays put on a wide screen and is
  a sticky row that scrolls sideways on a phone or tablet (the current chip filled and scrolled into view). Each group's
  id comes from its name, so `/ministries/#serve` deep-links and Back and Forward work natively. A small script marks the
  group in view with `aria-current` and measures the header: the base layout hides the header on a scroll down
  (`data-state="hidden"`), so the chips, and the group names on a wide screen, slide up with it and come back under it.
- **The church at the top of the page** (2027-01-02, `ChurchWindows.astro`). With three to seven groups and a plain
  opening banner (no photo, no stone icon), the page head draws the church with a lit window for each group, the same
  links as the chips. Each group's **Who is in its window?** picks the people in it.
- **A row**: its photo or brick drawing; who it is for; the title; a sentence or two; **when and where**; and **one
  action**, which makes the whole row the link (2026-10-25): the card's own link, else "Ask about this" to
  `/contact/?topic=question&about=<title>` (the shared contact convention). An own link that is the bare contact page gets
  the same topic and name.
- **Card anchors** (2026-10-25). Every card has an id, `fyp-<title>` (`/ministries/#fyp-sunday-school`), from `fypIds`
  in `src/lib/gatherings.ts`: one id space with the groups, a repeat numbered. The Events page's "Every week" list
  links each gathering to its card by name through the same function, so the two never drift.
- **Phones** (under 640px). Every ministry is one short row (2026-12-06): the title, one line (its day and time when it
  has them, else the first sentence of its words, whole) and an arrow at the right, the whole row the link. The first
  group is the one the page leads with, so its rows read in full, each beside its drawing (2027-01-01). The group's own
  line, the "who it is for" tag and the "More" button show from 640px.
- **Times are never typed.** "When" is a day ("Wednesdays"). `rowWhen` (`src/lib/church-facts.ts`) adds the time from
  Church facts. An evening that opens with dinner starts at dinner on every row ("Wednesdays, from 6:00 pm"); any other day
  uses `dayWithTimes`, narrowed to the gathering named after the card when there is one.
- **A card in two groups** is simply in both (Duplicate in the Studio), but a card that suits everyone belongs once
  in an "Every age" group instead (Sunday School, 2026-10-25); a repeated title links to the first one.
- **Photos before launch.** Cards are keyed in `src/data/shot-list.ts` by title (`/ministries/|Kids`). Until the
  church's own photo is in, a card shows a stand-in with its small label (2027-01-02, `src/lib/stand-in.ts`): the one
  saved in the Studio, else the shot's example. With the notes on, the yellow request lies over it. A card for a person
  (`person: true`, "Coffee with the pastor") shows no stand-in, and keeps its small brick mark.
- **Filter chips** (2026-11-09, `src/lib/fyp-filter.ts`). Each card has two optional tick lists, "Who it suits"
  (`audience`: Kids, Students, Adults, Families) and "When it meets" (`when`: Sunday, Weeknight). Above the groups a
  "Show me" row offers All plus one chip per tag at least one card carries, in that fixed order; with no tags anywhere
  there is no row, so nothing changes until the pastor tags a card. Chips are pills from the scale (`--radius-pill`,
  `--fs-small`, cream `--muted` with a navy line, navy filled when pressed), real buttons with `aria-pressed`, and
  they wrap on a phone. One chip at a time; pressing the pressed chip, or All, resets. A chip hides the cards without
  its tag (`hidden`), a group left empty collapses and its index entry hides, and the cards still showing glide from
  where they were (a FLIP with the Web Animations API, 250ms; cards coming back fade up; nothing moves under
  `prefers-reduced-motion`). A polite live region says "4 ministries". The row is rendered `hidden` and shown by the
  script, so without JavaScript every card shows and there are no dead chips. Both field names are on
  `NON_STEGA_FIELDS`; since they are arrays of strings, the stega filter in `cms-preview.ts` checks the last named
  segment of the path, not the trailing index, and `cardTags()` also cleans each value with `plain()`. The
  `/styleguide/sections/` fixture carries tags and `tests/fyp-filter.spec.ts` pins the behavior there.

The Ministries content was moved onto the block by `scripts/content/ministries-find-your-place.mjs` (dry by default,
backs the page up first, carries every card's words over, and writes the "after" page for a look). The page head reads
"Find your place" and the closing band names Pastor Jacob. `scripts/content/audit-collections.mjs` (2026-10-25) moved
Sunday School and Fellowship into "Every age", turned the Giving section into one Serve card that links to /give/,
swapped the page picture from the ABC blocks to the open door, and set American spelling.

## The article page (News and notes posts)

Added 2026-10-24, from the hppres.org stories. `src/pages/journal/[slug].astro`, styles `src/styles/article.css`.

- **Head.** The sermon detail's grammar (2026-10-25, GD-M12): the brick marker and "News and notes" as the eyebrow
  (`.hb-label`), which is also the link back to the list; the title in Young Serif (up to 64px, 20ch); the standfirst
  (the post's excerpt). Every part sits on the 48px page gutter (`.art-gutter`, 20px below 960px), like every other page.
- **Cover.** The full content width, 16:9 (4:3 on a phone), framed with `.shape-step.shape-step--lg` (the 20px card corner). A stand-in cover
  wears its "Stand-in photograph" label (`journalCoverShot`), in the same shaped frame.
- **Rail and body.** From 64rem: a 13rem rail on the left, sticky under the header, holding the date (Young Serif),
  reading time, author, categories, the headings list (`CaseStudyTOC`) and the share buttons stacked full width; the
  text sits beside it at 38rem. Below 64rem the rail is one band over the text: the meta in a row, the category, and
  the share buttons as 44px icon squares (the words stay for screen readers), with a hairline under it.
- **More from News and notes.** After a `BoardRule`: a small-caps "Keep reading" eyebrow, the heading, a link to the
  whole list, and up to three cards (the related posts, or the latest in the same category). Each card is a
  `.shape-card` whose title link covers it; the picture is `.shape-step` 4:3 with `.shape-zoom`, a labelled
  stand-in, or the church's mark on `.shape-tile` when the post has no cover.

## People

`PersonCard.astro` (in the People block, `PeopleSection.astro`) is a card (UX PR E, 2026-12-06): a hairline white card, the portrait a `.shape-step` frame with the
same `object-position` (centre, 30% down) so heads line up along a row. A person with no photo gets the same frame with a
monogram of their first and last initials (`initialsOf()`, `src/lib/people.ts`), not the mark, so a grid never breaks. The name is Young Serif, the
role small caps grey. Below 40rem each card is one row with a small square face beside the words; from 40rem the 4:5 portrait sits over them, auto-fill from 14rem. The block's intro (the
existing `intro` field) is the place for "what this role is"; it already sits under the heading, before the faces.

On **Leadership** (`LeaderLetterBlock.astro`, 2027-01-02) there is no card and no tile: the portrait (`PersonPortrait.astro`,
4 by 5 with the photo's own focal point) stands on the page, its words under it. Whoever has no photo has no picture at
all, not a monogram and not a drawing: the name is set large between thin rules. The pastor's portrait beside his letter
is the largest picture on the page. `/styleguide/leadership/` shows every portrait in, none, and some of each.

## Wayfinding (the rest of the hppres.org audit, 2026-10-24)

- **Where next** (`src/components/WhereNext.astro`, at the top of the footer): three full-width Young Serif rows with
  long hairline arrows (Plan your visit, Ministries, Sermons, then About and Give as spares; the menu's own names). The
  page you are on drops out. Hover or focus sweeps brick red in from the left. Since 2026-10-25 a page that ends on its
  own closing band (`FinalCta.astro`, `data-final-cta`) does not get them: one closing device per page.
- **Two-tone page titles**: the page head's "Accent word in the heading" (`headingAccent`, now on `heroSection` too, in
  `HEADING_ACCENT_FIELDS`). StoneHeading draws those letters all auburn and the rest all navy instead of the
  every-fourth-letter rhythm; a plain title takes the auburn colour. Ministries uses "your place", Plan your visit
  "your visit".
- **The Sunday times band** (`src/components/church/TimesBand.astro`): the page head's "Show the Sunday times band" box
  (`heroSection.showTimes`). A pale panel across the bottom of an inner page head, from 30% in out to the window edge:
  "Sundays at Auburn", each Sunday gathering (time big, what it is in small caps), the address and Directions, all from
  Church facts, with the To confirm tag while unconfirmed. Under 64rem it is one bar that opens the map.
- **Fold-out questions** (`accordionSection`, `src/styles/church-blocks.css`): hairline rows, the question in Familjen
  19px weight 600 (Young Serif until 2026-10-25), a thin circled plus that fills navy and turns to a minus when open, the answer in the right-hand column on a wide
  screen. Plan your visit's "Good to know" uses it.
- **A letter** (`letterSection`, `src/components/sections/LetterSection.astro`): greeting, the letter, sign-off,
  signature picture or the name in Young Serif, role, optional button, on a sheet of warm paper with a brick-red top
  edge and a slight turn (none with reduced motion). Leadership carries Pastor Jacob's.
- **Last Sunday** (`WatchSection.astro`): the band's label ("Last Sunday" or "Latest message") huge in outline behind
  it, half off its bottom edge, and the 14px inner corner on its media. Use the outline word no more than twice on the site.
- **The phone menu** (`src/components/MobileNav.astro`, a native `<dialog>` since 2026-10-25; styles in
  `src/styles/auburn.css`): a full-screen sheet of big Young Serif rows with long arrows. A menu group (Site settings >
  Menus) shows its name as a small red label with its pages as rows beneath, always open. The menu is three groups
  (`scripts/content/audit-chrome.mjs`, 2026-10-25): New here (Plan your visit, About, What we believe, Leadership,
  Contact), Get involved (Ministries, Next steps, News and notes), This week (Sermons, Events, Bulletin, Prayer
  requests, Give). The footer's page list uses the same groups and names.
- The content moved by `scripts/content/hppres-wayfinding.mjs` (dry by default): Plan your visit's band, accent, the
  three question headings ("What about my kids?", "Where do I park?", "How will I find it?", which are also the shot
  list keys) and Good to know; Ministries' accent; the Leadership letter; Watch's "what is not streamed" ask.
