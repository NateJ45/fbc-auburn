# The content pages: what each one is for, and the rules they keep

Added 2026-10-25 from the site audit (a pastor's read, a first-time visitor's walk-through and a UX
review). Page copy lives in Sanity; the structure below was set by
`scripts/content/audit-pages.mjs` (dry by default, `--apply` plus `NCS_PRODUCTION_WRITE=yes` to
write). Edit the words in the Studio, but keep the block keys: anchors hang off them.

## Rules every content page keeps

- **The copy is finished, and the beliefs wait on the pastor's yes** (2026-11-19,
  `scripts/content/finished-copy.mjs`; it replaced the marked `[Placeholder: ...]` drafts of
  2026-11-09). Facts and voice come from the church's own public posts (its Facebook page and the
  pastor's sermon clips: the times, the Wednesday meal and studies, Easter, the movie nights, the
  coat giveaway, the Christmas gifts and program, the road sign, the ramp). Belief comes from the
  Baptist Faith and Message 2000 (the confession the page says the church affirms), with verses in
  the King James wording the posts quote, and practice the posts do not show (the invitation, who
  takes the Lord's Supper, joining) is written the usual Southern Baptist way. What we believe and
  those practice lines read as settled, so they must not launch until Jacob has approved them
  (`docs/PENDING.md` 1zt). **A fact no post gives is asked for, never guessed** (on the review page,
  `src/data/review.ts`, or as a `[Jacob: ...]` note in the Studio, which visitors never see; below):
  the child safety sentence, the nursery, access inside the building, office hours and email, who
  counts the offering, the budget vote, a music team, leaders' names. **No bracket survives launch.**
  The sources read are listed in the studio's private notes, not here.
- **Private notes never reach a visitor (2027-01-01).** `[Jacob: ...]`, `[Placeholder: ...]`, `[Photo: ...]`,
  `[Client: ...]` and `[Nathan: ...]` may be typed in any field in the Studio. `sanityFetch()` passes every
  published answer through `withoutNotes()` (`src/lib/unfinished.ts`): a note is cut out of the words around it,
  and anything whose NAME is only a note (an example sermon, a question nobody has answered) is left out of every
  list, page, feed, sitemap and share card. The Studio preview still shows them, and the launch list still counts
  them. A query that counts or takes the newest must add `FINISHED` to its filter. Never write a bracketed ask in a
  component. `scripts/check-private-notes.mjs`, near the end of `npm run build`, reads every built page and feed
  and stops the build on one that got through (its `KNOWN` list names, by its words, one being taken out elsewhere).
- **Facts are never typed.** Times, the address and the phone come from Church facts through
  blocks: the Sunday times band (`heroSection.showTimes`), Contact details (`contactCardSection`),
  Map and directions (`mapSection`), This Sunday. The Plan your visit walk keeps two loose times
  ("About 10:45", "11:00") because the pastor asked for exactly that; they are the one exception.
- **American spelling** (baptized, neighbors, color, around a table). The content script's
  spelling pass (`americanize()`) covers every document; run it again after a large paste.
- **Two contact verbs.** "Ask a question" (`/contact/?topic=question`, optionally
  `&about=<a few words>`, which the form shows as a line above the questions) and "Tell us you are
  coming" (`/contact/?visit=sunday-11`, always the site's own Contact form). A link with any of the
  three opens at the form, not at the top of the page (2027-01-02, `ContactFormSection.astro`), so an
  editor never has to add `#write`.
- **The church's sign** (2027-01-02, `ChurchSign.astro`): beside the Contact form, the real sign by the
  road, drawn. Its letters answer the choice made ("See you Sunday"), and say thank you with the
  visitor's first name once the message has gone. The words are in Contact page > The form > The church
  sign beside the form; empty lines use the sign's own (`src/lib/church-sign.ts`), and the Studio
  refuses words that do not fit its two rows of 13 letters. The bottom line is worship from Church
  facts. Under 1024px it shows only with the thank you; with the side card on it is left out. The same
  sign stands on the page for a link that leads nowhere (`404.astro`): "Lost? We can help", set in Page
  not found > What the church sign says. Any page can carry it: put it in `data-sign-scope` and give a
  link `data-sign-says={signSays('Welcome home')}`.
- **One child safety sentence, worded the same everywhere**: Plan your visit's Your kids, and the
  Kids and The children's room cards on Ministries. Since 2026-11-19 all three hold the same ASK
  (`SAFETY_ASK` in `finished-copy.mjs`), not a guess: it must be exactly true, so only Jacob can
  give it. When he answers, put his sentence in all three.
- **One prayer path.** Prayer requests go through the Prayer page's form (`form-prayer`, mode
  `prayer`): emailed to the pastor, and the website deletes its copy once the email has gone
  (`src/pages/api/form.ts`). The form says so once, beside the button (`FormBlock.astro`). Contact
  points prayer requests there; the Privacy policy says the same. Contact messages ARE kept, and
  the Privacy policy says that too, so the three never disagree.
- **No crisis band** (Nathan, 2026-10-26): the 988/911 notice ("If it cannot wait") was removed from
  the Prayer page (`pr-crisis`) and Need the pastor? (`pc-crisis`); backups of both pages were kept.
  Notices can still make 988 and 911 tap-to-call if one is added back.

The four sections named with a key above were added 2026-11-09 by
`scripts/content/borrowed-shapes.mjs`, shapes borrowed from a large church's site and filled with
marked drafts, finished on 2026-11-19. A stepping-stone step takes one of eight icons only (the list in
`auburnMotionSections.ts`); `npm run audit:data` says so if another is used.

## Named anchors

A section whose block key is in `src/lib/church-anchors.ts` gets that name as its heading id
(SectionRenderer), with `scroll-margin-top` so the sticky header does not cover it
(`src/styles/board.css`). Other sections keep their numbered ids.

| Link                               | Block key     | Used by                                     |
| ---------------------------------- | ------------- | ------------------------------------------- |
| `/what-we-believe/#the-gospel`     | `wwb-short`   | Home "The good news", Next steps Know Jesus |
| `/what-we-believe/#baptism`        | `wwb-baptism` | The "Baptism and the Lord's Supper" card    |
| `/what-we-believe/#baptist`        | `wwb-baptist` | (free to link)                              |
| `/plan-your-visit/#kids`           | `pyv-kids`    | Home's Worship step, the walk's kids stop   |
| `/plan-your-visit/#worship`        | `pyv-worship` | (free to link)                              |
| `/plan-your-visit/#getting-around` | `pyv-here`    | (free to link)                              |
| `/plan-your-visit/#find`           | `pyv-map`     | (free to link)                              |
| `/plan-your-visit/#questions`      | first FAQ     | `/faq/` forwards here (SectionRenderer)     |
| `/plan-your-visit/#coming`         | `pyv-rsvp`    | The page head                               |
| `/pastoral-care/#reach`            | `pc-reach`    | (free to link)                              |

## An invitation (2027-01-02)

Two Studio pages that are two halves of one thing. Neither has a field for a day, a time or an address: those are
Church facts, and events are Events (`src/lib/invite-days.ts`).

- **Invite a friend** (`page-invite`, `/invite/`): `InviteMakerBlock.astro` with `src/scripts/invite-maker.ts`. Words left
  empty fall back to `INVITE_WORDS` (`src/lib/invite.ts`). `/invite/?for=<event address>` opens with that event chosen.
  Samples, cancelled and past events are never offered, and a Sunday that is called off moves to the next one.
- **You're invited** (`page-come`, `/come/`, and `/come/wednesday/` from the same document): `InviteWelcomeBlock.astro`. Its
  answers are the rows of `visitAnswersSection` on Plan your visit. Always built, even with the page archived or
  missing, so an invitation that was already sent never breaks. Never in search or the sitemap (`astro.config.mjs`).
- **Links to it** are one line under Home's "Coming up" (`InviteLine.astro`), `Invite a friend` in the "This week" menu
  (Site settings) and "Invite someone to this" on the page of a real event. All ask `inviteIsOn()` (`queries.ts`), and
  the menu already drops an archived page, so **turning it off** is archiving `Invite a friend` and nothing else.
- **An event's own page** is what the friend opens for an event: `InvitedBy.astro` puts "Ruth would love to see you
  there." under its title.
- **The name.** The link ends in `#from=Ruth`: letters, spaces, hyphens and apostrophes, 24 characters at most, one rule in
  `inviteName()` and again in `src/scripts/invite-greeting.js` (a raw inline script, so it runs before anything that counts
  visits). It is written with `textContent`, taken out of the address, and kept only in that tab's history entry. Anything
  else reads "You're invited." `invite-greeting.test.ts` holds the hostile list: add to it, never loosen the rule.
- **Each day has an address of its own** because a text message shows the picture of the page it links to.
- **The drawing** is `scripts/lib/church-scene.mjs`, from the church's own front. After changing it run
  `node scripts/build-invite-art.mjs`; `church-scene.test.mjs` fails while the four pictures in `src/assets/brand/invite/` are old.

## The pages, in order

- **Home** (`homePage`, drawn by HomeBoard): hero (the welcome is the one "Come as you are"; the
  subhead is the church's Facebook bio, "everyone is family and loves the Lord"; second button
  "Watch a sermon" to `/sermons/`; an optional silent Background video plays over the photo, see
  `docs/agent/animation.md`), Your first Sunday (four photo panels since 2026-11-20, each step's optional Photo; Sunday School explained and optional; Worship links
  to `#kids`), **The good news** (`home-gospel`, since 2026-11-19 a Cards with stone icons block in
  the Brick wall look: four numbered stones on the red brick wall (three, then the invitation as one long stone under them from 64rem), the finished gospel of
  `wwb-short` in four parts with a verse each, the last stone linking to `#the-gospel`; drawn by
  IconCards through SectionRenderer, not as a Home band), A place to belong (HomeBoard draws the FIRST Image + text block as this mosaic, so keep it ahead of any other; each photo may carry a short caption, 2027-01-02, and a caption says only what the church's own posts say), **Bring the kids** (`home-kids`, 2026-11-20: only what Plan your visit says, linking to `#kids`; its picture is the church opened up, `ChurchRooms.astro`, with the week's times from Church facts), This week and Last
  Sunday (to `/sermons/`), Meet Pastor Jacob (his hello in the first person), Other ways in (giving
  says Sunday or by mail until online giving is live).
- **Plan your visit** (the Auburn classic order since 2026-12-02, `scripts/content/pyv-classic.mjs`):
  page head with the porch photo, "Tell us you're coming" and "See your first Sunday" buttons and the
  Sunday times band (times, address, Directions); Walk in with us (`#walk`, the section's own id;
  the guest parking is an ask; Life Groups an optional 9:45 step since 2026-12-12, when the planner came off the page); Your kids (the
  nursery and the child safety sentence are asks); By age (`pyv-kids-ages`: a nursery ask,
  children, students; both became "Children, by time of day" in January 2027); What worship is like (six drawn cards
  since 2027-01-02); Find us (the real roads and a button for each town; the note names the road sign, which
  reads "Auburn Baptist Church"); Getting in and getting around (the drawing of the two ways in); Questions people ask; Tell us you're coming (`pyv-rsvp`, an RSVP with no start time, so
  it never closes; it says "open here soon" until the RSVP database and email are switched on,
  PENDING 1h). The "On this page" rail gives the in-page links. The photo break and the closing
  band came off (in the backup).
- **About**: Who we are, A year with us (`about-timeline`: Easter, summer, fall, Christmas and
  every week, from the church's posts; it had blank years until 2026-11-19), **Our history** (`about-history`, a History timeline: seven years and closing words), **A Sunday here** (and
  a photo slot), Our building, the mark in one line, Come and see.
- **What we believe**: The gospel, first (`#the-gospel`), How to begin (`wwb-abc`: Admit, Believe,
  Confess), the beliefs, Baptism (`#baptism`, the card links to it), Questions about baptism
  (`wwb-baptism-faq`, six `faq-baptism-*` questions), **What it means to be Baptist**, the
  confession, the closing band. The whole page waits on the pastor's approval (PENDING 1zt).
- **Next steps**: **Know Jesus** set apart above the rail (Romans 10:9, a link to the gospel, "Tell
  Pastor Jacob"), then baptism, membership, a group and serving, each "Ask about ..." prefilled.
- **Leadership**: the pastor (photo slot, his TikTok named as his), How we are led (congregational;
  names Pastor Rick; deacons only with permission, an ask), Contact details (office email and hours
  once they are in Church facts).
- **Prayer requests**: page head (who reads it), the form (prayer chain box off by
  default, "call me" box and an optional phone), and a band to Need the pastor?.
- **Need the pastor?** (`page-pastoral-care`, `/pastoral-care/`, new): Call and Text first, How to reach
  him (office hours are an ask), Contact details, When life happens (hospital and home, the Lord's
  Supper at home, a funeral, a wedding, a hand when you need it), and a band to the Prayer page.
  Contact's "When life happens" now holds two cards that lead here and to Prayer, and Ministries'
  "When life happens" card links here.
- **Contact**: on phones a "Call or text" line leads the form (`src/components/sections/ContactFormSection.astro`, from
  Church facts).
- **Give** (a Studio page since 2026-10-26, `page-give`): How gifts are cared for, as a text
  section: giving as worship, the Cooperative Program, and two asks (counting and statements, the
  budget vote). Answer them in the section before launch, or remove them.
  Each page's asks are also in its "For Jacob" pill (hidden by default since 2026-12-06, open it with a `?notes=1` link); photo slots are in
  `src/data/shot-list.ts`, keyed by the heading, so a renamed heading needs its key renamed too.
