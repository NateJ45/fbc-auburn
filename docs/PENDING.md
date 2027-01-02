# PENDING.md - open loops in this repo

Created 2026-08-28 (PORTS.md card 15). This is a **registry, not a narrative**: every
entry is a live open loop with its blocker, and it is edited in the same commit as the
thing it tracks. When an item closes, delete it and note the closure in
`docs/agent/changelog/` (one file per change; older ones in `changelog.md`), the prose ledger.

Read this early in a session. The point is that a new session inherits the queue instead
of rediscovering it.

Related registries: `PORTS.md` (what is shared with the rest of the site family, plus the
applied-to matrix and `npm run sync-check`), `docs/agent/changelog/` (what happened, one file per
change; older ones in `changelog.md`).

---

## Queued work

### 1zz10. Home's opening: the film, or the church at dusk (opened 2027-01-02, Nathan chooses)

Home still opens on the stock photo and film. The drawing of the church at dusk is built and off. It needs
no photograph, so it also settles the first line of `npm run launch:check`. To switch it on: Studio > Home >
Opening banner > Pictures > `What is behind the welcome?`. When it is on, refresh
`ci/sanity-snapshot.ndjson.gz` with the rest of the launch content; `tests/hero-video.spec.ts` already steps
aside for Home's film once the drawing is there. Close this when Nathan has picked.

### 1zz9. Invitations: which door people use on a Wednesday night (opened 2027-01-02)

Nothing on the site says it, so a friend invited to Wednesday dinner is told when and where but not
which door. Jacob types it once: `Pages`, `You’re invited`, the field `Wednesday night: which door to
use`. The line `How to find us` in Church facts is empty too, and would show on both friend pages.
Asked on `/review/` since 2027-01-02, in the same question as the Wednesday Bible study room
(`wednesday-door` in `src/data/review.ts`). When he answers, the door goes in that field and the room on
Ministries.

### 1zz8. Apply the big statement to About and Plan your visit (opened 2026-12-13)

The Big statement block (`textShowcaseSection`) is built and on the styleguide wall. After the PR
merges and deploys, Nathan runs `scripts/content/text-showcase.mjs` under the write protocol (backup
folder, dry run, then `NCS_PRODUCTION_WRITE=yes ... --apply`). It adds `about-statement` before
`about-cta` and `pyv-statement` before `pyv-rsvp`, in the pages' own words. Close this when both
pages show the statement live.

### 1zz7. System pass follow-ups: the About page's bar at 320px (opened 2026-12-13)

The system pass (DESIGN.md, "The system") left two sideways scrolls at 320px. The copy-link icon beside
headings is done (2027-01-01: no icon on touch screens or narrow windows, `HeadingLinks.astro`). Left: the
About page's on-this-page bar (`.otp-bar__list`) is 13px too wide. Also:
`visual.yml` diffs /styleguide, so its baselines may need the update job after the pass merges.

### 1zz6. Inner pages: one idea per page, and sections that flow (opened 2026-12-13)

Twelve of the fourteen inner pages share one shape (cream hero with a small brick figure, a heading-left band,
the brown link stack). `docs/design-directions/2026-12-13-inner-pages/` has the audit of today's pages, the
brief, and two directions mocked on Prayer, Contact and Plan your visit: **A, Letters from the porch**
(editorial, personal) and **B, A guide that answers back** (interactive). Both follow Nathan's flow rule: one
ground per page, no hard bands or dividers, dark passages as floating panels, a faint brick trail behind the
page. **Decided 2026-12-13: A as the base with B's interactive moments** (README "Decision"). The flow rule shipped first (2026-12-13, `src/styles/section-flow.css`: no painted section breaks, tinted
bands fade in and out, dark bands float as rounded panels, no footer sill, the page fades into the footer, the
stone path behind every inner page). **Done 2026-12-13: Prayer, Contact and Plan your visit** as three
page-opening blocks (Prayer note, Contact porch, Sunday spine; DESIGN.md "Letters from the porch",
`docs/agent/changelog.md`), and the faint "Prefer email? / Or call / Or text" rows under the Contact
form are fixed. **Merged 2026-12-13 (fbc-auburn#439): Give,
Watch and Next steps** as Giving ledger, Watch cinema and Stone path. **Built 2026-12-13 (branch
`claude/porch-group-3`, not yet merged or applied): Leadership, Pastoral care, Events and Bulletin** as
Leader letter, Care chooser, Noticeboard and Folded bulletin; `scripts/content/porch-pages.mjs` now also
moves those four pages (Leadership's banner, people and story into the letter; Pastoral care's banner,
reach lines and five cards into the chooser; Events' banner and "Coming up" into the board; Bulletin's
banner and bulletin section into the fold). Run it dry before any write. **Built 2026-12-13 (branch `claude/porch-group-4`, not yet merged or applied): About, What we believe, Ministries, Sermons, News and notes, Christmas and Plan your visit** as Band of years, Reading column, Tabs by stage, Sermon shelf (under the cinema panel, Watch archived), Notes ledger, Christmas cards and Widening photo; the same script now moves those seven pages too. Gaps on group 4: the About and Plan your visit photo is 682 pixels square, soft when the widening photo runs full width (a wider building photo is needed); the Christmas candlelight service is typed with no time until Jacob confirms it (Events' own Christmas Eve service brings one when published); the Sermon shelf filters by series only (the old archive also had preacher and book filters); the snapshot needs a refresh before CI renders these blocks on their pages. Gaps on group 3: the folded
bulletin's order of service is empty until Jacob gives the order (none is in the dataset, so the panel
says it is inside the bulletin); no person card has a photo yet, so each line on Leadership carries a brick drawing until one is added (2027-01-02);
the care chooser has no "new baby" or "hard week" answer because the live page has no words for them. Known gaps on the three: the Contact portrait shows the Photo
needed box until Pastor Jacob's photo is on his person card; the Sunday spine's door, coffee and kids
stops carry no time of their own (the clock reads "Then" there); `walkSection` stays in the Studio
but is no longer on any page. Content applied and live 2026-12-13 (fbc-auburn#437, the three pages moved
by the same changes `scripts/content/porch-pages.mjs` makes, written through the Sanity connector and
published; backup of the three documents in `clients/_backups/fbc-auburn-porch-pages-2026-12-13/`). Still to
do: refresh `ci/sanity-snapshot.ndjson.gz` so CI renders the new blocks on these pages, after the sample
events and posts come out (the sample-content item below says why).

### 1zu4. Serving rota: apply migrations 0008 and 0009, turn on reminders, check signed in (opened 2026-12-13)

The Rota (`docs/agent/studio-rota.md`) needs `migrations/0008_rota.sql` and `0009_rota_services.sql` on the live database after the PRs merge and after 0007 (1zu3): `npx wrangler d1 migrations apply fbc-auburn-contact --remote` (`OPERATIONS.md`, "Serving rota"; take the export first). Until 0009 is there the Rota reads as not set up and nothing else breaks. Reminders also need a mail sender and a `MAIL_SECRET`; until both are set the tool says "Reminders are off" and the rest works. The cron is now daily at 14:00 UTC, reminding 3 days ahead. Checked so far: unit tests on real SQLite with every migration (the 0008 to 0009 rebuild with rows and empty, services, jobs needing two, stale writes, volunteers, copy, reminders once only, paused and away skipped, changed hands re-arming, the answer page's expired, forged and moved links); the cron and the answer page on `wrangler dev` with local D1 and the local email sink (a Sunday and a Wednesday service, a rerun sending nothing, a decline, a moved spot); and the tool in the kit harness at 1440, 375 and 320 driven against the real route handler on SQLite, with no sideways overflow. Not yet seen: the live grid signed in, the first real cron run in the Cloudflare dashboard, a reminder in a real inbox, and the print window in a real browser's print box. Not built: offering one-off services from the Sanity events list.

### 1zu3. Inbox and Contacts: apply migration 0007, backfill, check signed in (opened 2026-12-13)

The Inbox and Contacts (`docs/agent/studio-inbox.md`, `docs/agent/studio-contacts.md`) need `migrations/0007_contacts.sql` on the live database, applied by hand after the PR merges: `npx wrangler d1 migrations apply fbc-auburn-contact --remote`, then the backfill dry and applied (`OPERATIONS.md`, "Inbox and Contacts"). Until then both screens say they are not switched on; nothing else breaks. Checked so far: unit tests on real SQLite with every migration, the route guards on `wrangler dev`, the backfill on local D1, and screenshots in the kit harness at 1440, 375 and 320 with the two routes stubbed. Not yet seen through a real session: the live lists and counts, Assigned to with the members key, Reply by email opening a mail app, the RSVP spreadsheet link, and Remove on a real contact. Known limits: `/api/contact/`, `/api/rsvp/` and the newsletter confirm are PORTABLE starter files, so their rows are linked on the next Studio read (`linkUnlinked`) rather than at once; making them upsert at write time is a starter change (a port card) if wanted.

### 1zu2. Notification bell: check it signed in (opened 2026-12-13)

The bell (`docs/agent/studio-shell.md`, "Notification bell") was checked in the kit harness at 1440, 375 and 320 with the data routes stubbed; the harness has no signed-in session, so the live reads (messages, requests, RSVP counts, the deploy route) were not seen through a real session. On the live Studio: confirm the count and list match Messages, Requests and RSVPs, that a failed update shows and clears after "Try again", that Mark all read sticks after a reload, and that a Helper (no Church accounts tool) sees no account rows. Not yet covered: a bell entry for form-message replies and for Sanity's own Tasks. At 320px wide the round + is hidden to make room (it stays at 341px and up).

### 1zu1. Site Guide pictures that need a signed-in capture (opened 2026-12-12)

The Site Guide's pictures were retaken from the kit harness for the screens it can draw (menu, Home, Quick update, a list). The four it cannot draw (`publish-button`, `edit-page`, `live-preview`, `checkup`) were retaken on 2026-12-13 from the live `/studio`, signed in, in a 1280-wide frame, with the marks rewritten in `src/sanity/guides/shots.ts`. The capture tool still cannot sign in, so after a Studio redesign these four are retaken by hand the same way. **Done 2026-12-13 (Home and rail visual pass):** `home-tiles`, `home-live`, `studio-tabs` and `content-table` were retaken from the kit harness with new alt text and marks (`quick-update` re-shot to hide the dev toolbar). **Also done 2026-12-13:** `edit-page` and `live-preview` were retaken signed in from the live Studio (new rail, bell and New, avatar hidden), with new marks. All stale pictures are now retaken; `publish-button` and `checkup` are crops of the editor bar and the Checkup page and show no rail or top bar. The capture tool still cannot sign in, so after the next Studio redesign the signed-in ones (`publish-button`, `edit-page`, `live-preview`, `checkup`) are retaken by hand. **Done 2026-12-19 (cards 246 and 247):** `publish-button`, `edit-page`, `content-table` and `studio-tabs` were retaken on the test Studio with the Contact page as a draft, so a page in the editor no longer needs a signed-in picture. Only `live-preview` and `checkup` still do.

### 1zt4. Auburn classic: the smaller follow-ups (opened 2026-12-02)

The classic palette (PR 1), Home and the header (PR 2) and Plan your visit (PR 3, `scripts/content/pyv-classic.mjs`)
are live. Still open from `docs/design-directions/2026-12-02-auburn-classic/` (README "Carry forward"), any
time: the menu's dropdown labels (live: New here, Get involved, This week, Reach us; the mockup's: I'm new,
Ministries, About, Sermons; Nathan's call), and a seasonal band on Home once the church confirms its Christmas
times (a dated Notice). The classic pages' unconfirmed facts are `[Jacob: ...]` asks: the nursery (both
planners, Your kids, By age), the child safety sentence, guest parking (the walk) and access inside (Getting in
and getting around). Content goes in by script under the write protocol, with a snapshot refresh in the same PR.

## Waiting on a human

### 1zz8. Porch modals: they show once there is content to open (opened 2026-12-13)

The watch room, the event panel and the story window are built and tested on `/styleguide/modals/`
(`docs/agent/modals.md`), but the live site has nothing for most of them yet: the one sermon has no
video or audio, there are no events, and nobody has "Their story" or a photo. Each lights up on its
own as the church adds them in the Studio: a YouTube link or an audio file on a sermon, an event
with its own page, a person's photo or story (People > the person > Their story). Nothing to build.
Close this when one of each is live and checked on a phone.

### 1zz6. Sample events and posts: out before launch (opened 2026-12-13)

**Blocker: Pastor Jacob's own events and posts, or launch, whichever comes first.** Six sample events
(Christmas Eve, a monthly men's breakfast and ladies study, a soup supper and a spring workday with sign-up
forms, a five-day VBS) and six sample News and notes posts are in the live dataset so he can see the
Events page, This week, event pages, `/events.ics` and News and notes full. Written by
`scripts/content/sample-content.mjs`; every id starts `sample-` and each body ends with an italic "Sample
event/post" line. **Tagged since 2027-01-01:** everything that lists one shows a "Sample" tag, its own page says
nothing is planned for the date, and samples stay out of the calendar files, sign-ups, the newsletter,
search and structured data (`docs/agent/events.md`, "Samples"). Editing one leaves it a sample; Duplicate
makes a real one (check titles before the remove step all the same). To take them out: `node scripts/content/sample-content.mjs
--remove <backup-folder>` (dry), then the same with `--apply` and `NCS_PRODUCTION_WRITE=yes`. They are not
in `ci/sanity-snapshot.ndjson.gz` on purpose: a snapshot refresh while they are live bakes them into CI, so remove them first (1zz5). Post covers
are the church's own photos, because a stock cover shows the "Photo needed" box before launch.

### 1zz5. Events: the church's first five events (opened 2026-12-12)

**Blocker: Pastor Jacob sends them.** The calendar lives in the Studio
(`docs/agent/events.md`): the `event` type, `/events/<slug>/`, `/events.ics`, the Events list and the
"Add an event" quick job. The scope promises his first five events entered for him. When he sends them (name,
day and time, place, a line, whether it repeats, whether it takes sign-ups): write them with a backup-then-write
script under `scripts/content/` (dry run first, `--apply` with `NCS_PRODUCTION_WRITE=yes`), refresh
`ci/sanity-snapshot.ndjson.gz`, and check the Events page, This week and an event page on the review address.
Sign-up forms take replies once the database and email are wired (1h). Also an Auburn-only fork: the starter has
no events collection; write a port card only if another family site wants one.

### 1zt4b. Pastoral care's "What do you need?" panel: the church confirms it (opened 2026-12-06)

UX PR D added a panel of jump links over Pastoral care's "When life happens" cards (`src/lib/card-choosers.ts`,
`CARD_CHOOSERS`, keyed by the block's `_key`, `pc-care`), and phone rows with a "More" disclosure for any
Cards with stone icons block of five or more cards. Pastor Jacob confirms the panel's heading ("What do you need?") and
that those five needs are the ones he wants offered. If a second page wants a panel, turn the map into a Studio switch
on the block (a schema change: typegen, never a removed field). The ministry groups on `/ministries/` (New here,
Every age, Kids and youth, Adults, Serve, Care) were already in the data and are unchanged; the church can still
regroup them in the Studio.

### 1zt5. Member quotes from Jacob, then add the block (opened 2026-12-06)

The "Why I stayed" block (`memberStoriesSection`, UX PR E) is built and draws nothing until it has stories.
Waiting on Jacob for a few member quotes, each with a first name, the member's yes and an optional photo. Then add
the block to Home (after Meet Pastor Jacob) and About (before the closing band) by a script under
`scripts/content/` (backup, dry run, `--apply` with `NCS_PRODUCTION_WRITE=yes`, snapshot refresh in the same
PR). Never invent a quote or a name. `scripts/content/ux-people-about.mjs` (two people cards under Leadership's
head, and a "Plan your visit" button under About's first section) was applied on 2026-12-06 under the write protocol,
with the snapshot refreshed in the same PR. The deacons the Leadership page asks for still
need their own yes and a photo each.

### 1zt3. Photo breaks need photos of people (opened 2026-11-21)

The inner-page rhythm pass is live (#307; `scripts/content/inner-rhythm.mjs` applied 2026-11-21 under the
write protocol, backup in the vault). The four photo breaks (Plan your visit, What we believe, About,
Ministries) use the church's own building and room photos, the only ones it has: an empty pulpit under "Wear
whatever you like.", pantry tables under the About line. They break up the text but say little. After the
photo Sunday, swap each for a candid photo of people (the block's Photo field), at least 2000px wide: today's
are 1440 to 1600px and soft at full width on a big screen.

### 1zt2. Ministries filter chips: Jacob tags the cards (opened 2026-11-09)

The Find your place cards have "Who it suits" and "When it meets" tick lists (`docs/agent/shapes.md`, "Filter
chips"). No card is tagged in the dataset yet, so `/ministries/` shows no chip row. Once Jacob ticks a few cards and
publishes, check the chips at 375 and 1280 on the live page (only the chips for tags in use appear).

### 1zz4. The Studio's new sidebar: check it signed in (opened 2026-12-12)

The rail and light top bar (`docs/agent/studio-shell.md`) were checked in the kit harness at 1400,
1000, 899 and 375 wide. The phone menu was checked signed in on 2026-12-12 (it lists the groups and closes on a tap). One thing is left: walk the
rail as a Helper (staff view) to confirm only their tools show. Then delete this entry.

### 1zz3. Content-led design: built (2026-12-12); one choice and three extras left

All seven steps of `docs/design-directions/2026-12-12-content-led/direction-bc.html` are in the
site (steps in `docs/agent/changelog.md`). Open:

- **Nathan's choice:** About's "A year with us" band is brown, as the mockup has it. To put it back
  on cream, set that section's Look to Standard in the Studio. It is About's second dark band.
- Mockup extras not built: the Baptist partner card (it would repeat Pastor Jacob's sentence), the
  two-column "Believer's baptism" band, and the large "35" figure in About's columns.

### 1zz2. firstauburn.org: attached, in review mode until Jacob signs off (opened 2026-12-12)

Registered 2026-12-12 at Cloudflare Registrar on Nathan's account (billed to the church), so the zone was on
Cloudflare from the start and no records moved. `scripts/cutover.mjs --write` attached the Worker to
`firstauburn.org` and `www.firstauburn.org` as custom domains; the API token cannot write rulesets, so the www to
apex 301 is a dashboard redirect rule (Rules, Redirect Rules, "Redirect from WWW to root"), and the four TLS settings
(Always Use HTTPS, minimum TLS 1.2, SSL strict, Automatic HTTPS Rewrites) were set through the API. Sanity CORS
allows `https://firstauburn.org` with credentials, and the Studio's page links now follow the address it is opened on
(`src/sanity/urls.ts`).

**Nathan decided 2026-12-12: review mode until Pastor Jacob signs off.** So `src/data/site.ts` still names the
workers.dev address: the client notes and "Photo needed" boxes still draw (on both addresses, since they are decided at
build time), canonicals point at workers.dev, and `public/_headers` sends `X-Robots-Tag: noindex` on the domain.

**Launch, in one PR:** `_domain` in `src/data/site.ts`, `site` in `astro.config.mjs`, `domain` in
`brand/brand.config.json` and the print footer line in `globals.css` all become `firstauburn.org`;
`CLIENT_NOTES_ON` goes false (`client-notes.test.ts` fails until it does), which also takes `/review/` away; delete the two firstauburn.org noindex
rules in `public/_headers`; fix the shot-list tests that assume a pre-launch address; set the `SITE_URL` repo variable
to `https://firstauburn.org` (uptime and live-watch). After it: the analytics launch-day checks (1za: GA4 Realtime, the
sitemap in Search Console, the Report dates),
moving church mail to Google Workspace when the church has it (until then jacob@ and pastor@ forward to the pastor's inbox through Cloudflare Email Routing, set 2026-12-12; the switch is the MX records plus the form destination), `includeSubDomains` on HSTS (no other
subdomains exist), and remake any QR codes or print made before launch.

### 1zt. Finished copy: Jacob's own answers are in; the last asks (opened 2026-11-09, rewritten 2026-12-12)

Pastor Jacob returned the full questionnaire on 2026-12-12, and `scripts/content/jacob-answers.mjs`
put it in (backup, dry run, apply, read back; dataset export and per-document backups in
`clients/_backups/fbc-auburn-jacob-answers-2026-12-12*`). What we believe, the gospel (What we
believe, Next steps, Home's four stones), the Baptist convictions (in place of the Baptist Faith and
Message line, dropped by Nathan), the history on About and his own story on Leadership are now in
his words; the practice lines say how Auburn does it (open communion for baptized believers,
membership by a conversation with him, elder-led with member votes on budget and pastor, no
standing nursery, a 40-minute expository sermon, step-free access by the back of the lot); every
verse is the LSB (he wants no KJV); his cell is the call-or-text line (`pastorPhone`, PR #337);
Leadership has the seven leaders he named (monograms until photos) and no longer Pastor Rick. The
answers, mapped to pages, are in the vault (`first-baptist-auburn-jacob-answers-2026-12`).
An audit of every answer against the live site then found seven only partly in, and
`scripts/content/jacob-answers-gaps.mjs` filled them (backups in
`clients/_backups/fbc-auburn-jacob-gaps-2026-12-12*`): Matthew 25 Ministries named for the Wednesday
dinner, the 11:00 stream on Facebook and TikTok (Sunday mornings only), a warm line on About about
who comes (no head count), three new FAQ items on Plan your visit (preaching, how to be saved, the men's and women's
studies) with the affiliation in "What kind of church", requests read aloud only in certain
circumstances (Prayer, Privacy), and the Kids and Youth ages. The public address followed on 2026-12-12:
jacob@firstauburn.org, set in Site settings by `scripts/content/public-email.mjs` and forwarded with pastor@ (1zz2).
Launch gate, still open (the pastor's own share of it is Studio Home's "Your setup checklist", `docs/agent/studio-home-cards.md`; the services he and the web studio hold are listed in the "Church accounts" tool, `docs/agent/studio-accounts.md`; at launch flip Google Analytics to `connected` in `src/config/accounts.ts`):

- **Jacob reads the pages in his words** once more on the preview, since a few were trimmed to fit
  (Home's Meet Pastor Jacob is a short version of his story; Life Groups is the name he gave Sunday
  School).
- **`[Jacob:` text left (two documents, hidden from visitors since 2027-01-01):** the Christmas page's
  time ask, and the example sermon (`sermon-placeholder`; he will upload sermons downloaded from
  TikTok until a YouTube channel exists). Both still show in the Studio. Delete the example once a
  real sermon is posted.
- **Still to come from him:** how online giving works (settled: Tithely),
  photos and photo releases (his daughter Jayla takes them; no photo Sunday has happened), a recent
  bulletin, his 30-second hello video, member quotes (1zt5), ministry card tags (1zt2).
- **Templates and styleguide fixtures** still carry KJV or CSB sample verses; they are not visitor
  pages, but swap them to LSB when next touched.

### 1zs. The e2e job is pinned to ubuntu-24.04 (opened 2026-10-30)

`ubuntu-latest` moved to 26.04, where Playwright's WebKit will not launch, so every
`[webkit-iphone]` test failed in shard 3. `ci.yml`'s `e2e` job now says `runs-on: ubuntu-24.04`.
Unpin it once a Playwright release supports 26.04 (try it on a branch first).

### 1zq. Every main page a page builder: Jacob's two asks and a signed-in look (opened 2026-10-26)

Contact, Privacy, News and notes and Sermons are page builders, and Give and This week's bulletin
are Studio pages (`page-give`, `page-bulletin`; changelog 2026-10-26). Left:

- **Give, "How gifts are cared for":** the section holds Jacob's four asks as text now (it was code
  that hid itself at launch). Before launch, answer them in the section or remove it in the Studio.
  The payee ask moved into the Ways to give block (still behind `CLIENT_NOTES_ON`).
- **Bulletin, "When a new bulletin goes up":** a field on the This week's bulletin block; until it is
  filled the pre-launch ask shows in its place.
- **Signed in:** Contact was opened signed in on the live Studio (2026-10-26) and opens on the Page
  layout tab; drag a section on each of the others once.

### 1zr. The Christmas page test: Jacob's facts, and three Studio rough edges (opened 2026-10-26)

/christmas/ was built in the live Studio as Jacob would (signed in, from "Seasonal: Christmas", photos
from the Studio's Unsplash picker), published from the Studio and checked live at 320, 375 and 1280.
Two bugs it found are fixed (no false "empty section" warning on self-filling blocks; an optional
button left empty no longer blocks Publish). The "Seasonal: Event page" template is in. Left:

- **Jacob:** the Christmas Eve time (6 to 7 pm is a stand-in), and the Christmas Sunday plans. Both
  carry a `[Jacob: ...]` note on the page. The page is in no menu; add it from Menu placement when ready.
- ~~**Stale Studio after a deploy**~~ Done 2026-10-26 (starter card 179, found closed 2026-10-27):
  `src/lib/studio-stale-chunk.ts`, wired in `src/pages/studio/index.astro`, shows "The Studio was
  updated. Reloading to carry on." and reloads once, then offers a Reload button
  (`docs/agent/studio-kit.md`, "After a deploy"). Byte-identical to the starter.
- ~~**Two accent fields and two "Line under the heading" fields**~~ Done 2026-10-26: the handwritten
  accent is hidden on the opening banner, text block and Invitation band, and the formatted line hides
  while empty on the band, FAQ, Team and Listing blocks (changelog 2026-10-26). Starter note: the
  script accent and the always-visible rich twin are generic, so the same doubling exists in the
  starter and its other forks; a starter card could offer the same helpers.
- **Signed in, the other new blocks:** Event details, Schedule and Cards with photos were driven
  signed in; the converted pages (1zq) were opened, not all dragged.

### 1zs. Studio self-serve: switch-ons and ports (opened 2026-10-26)

The self-serve additions are merged and live (#205, #206, #212; changelog 2026-10-26). To finish:

- **People tool:** set the Worker secret `SANITY_MEMBERS_TOKEN` (a Sanity robot token with
  "Access Manager", no content access; `npx wrangler secret put SANITY_MEMBERS_TOKEN`), then send one
  invite signed in. Until then the tool shows Jacob the manual steps at sanity.io/manage.
- **Sanity plan: Free** (decided 2026-10-26). Free has Administrator and Viewer only, so the People
  tool invites helpers as Administrators (Helper stays greyed out with its explanation) and they get
  the full Studio unless the People tool's Simple view switch is on for them (starter cards 175 and
  176). Add `studioStaff` to the live publish webhook's filter so a Simple view change rebuilds.
- **Form addresses:** migration `0005_form_recipients.sql` applies with the other four when the form
  database is created (`wrangler.jsonc` still has the placeholder binding; see 1v). A new address must
  also be verified in Cloudflare Email Sending.
- **Embeds:** check the script hosts for Givelify, Subsplash and SignUpGenius against real snippets.
- **QR codes:** remake any printed before the domain cutover; they point at the workers.dev address.
- **Not seen signed in:** the People, Short links, QR, form-address and A different Sunday panels in
  `/studio` (unit-tested and audited only). Try each once signed in.

### 1zu. Millville and WhatsApp: apply one script, and the church's WhatsApp link (opened 2026-10-26)

- Apply `scripts/content/millville-whatsapp.mjs` under the write protocol (backup folder outside
  the repo, dry run, `--apply` with `NCS_PRODUCTION_WRITE=yes`, verify), then refresh the CI
  snapshot. It adds "serving Millville, Ross and Hamilton" to the Home and About descriptions and
  the About subhead, and "Easy to reach from Millville, Ross and Hamilton." under Plan your visit's
  "Find us". The code already carries the phrase in the footer and the JSON-LD.
- Jacob said (2026-12-12) public prayer requests go to the church by WhatsApp, now said on Prayer and Privacy. Still waiting on Pastor Jacob: whether he wants WhatsApp on the site, and its link (a group invite or
  a number link). Asked in the For Jacob note on Contact. He, or we, paste it into Site settings >
  Social links; nothing else is needed.

### 1zv. The re-audit's content: apply two scripts, then refresh the snapshot (opened 2026-10-26)

The re-audit PR's code renders right before and after its content. To finish it: under the write
protocol, run `scripts/content/menu-reach-us.mjs` (the four menu and footer groups) and
`scripts/content/reaudit-pages.mjs` (Contact's prayer topic, Home's prayer card, Plan your visit's
shorter order, Need the pastor?'s Call and Text first, the crisis-line labels), each dry first, then
`node scripts/snapshot.mjs export` in a PR of its own. Open after that: Plan your visit is about 8.1
phone screens (6,582px at 375 with the pre-launch notes; target 6 to 7), the "Look for the sign"
photo slot went with its section (its words moved into Find us; its shot request is no longer on
the page), and Android has no Georgia or Times, so its title fallback is unadjusted.

### 1zw. Search reads uploaded files: check it on the first real bulletin (opened 2026-10-25)

Search now reads inside the PDF, Word and text files the site links to (PORTS.md card 154,
`docs/agent/site-search.md`). The dataset has no downloads or sermon notes yet, so it was
verified on generated files with the collections fixture. When the first real bulletin is
uploaded and the site rebuilds: search a phrase from inside it on the live site, and read
the deploy log's `[search]` lines. A scanned bulletin (a photo of paper) is named there and
is found by its title only; ask the office to save bulletins as text PDFs (Word or
Publisher "Save as PDF", or a scanner's "searchable PDF" option). Also tune
`site.search.synonyms` in `src/data/site.ts` once the real ministry names are in.

### 1zt. The site audit: Jacob's answers, and what was left open (opened 2026-10-25)

All seven audit PRs (#170 to #174, #176, #177) are merged and their content applied (changelog,
2026-10-25). Open:

- **Jacob's answers.** Every `[Jacob: ...]` placeholder the audit added (the gospel on Home, told
  since 2026-11-19 as four short stones, size and
  music, kids and the child safety policy, what worship is like, access, Baptist distinctives,
  governance, who reads prayer requests, Need the pastor?, giving accountability, and more) is
  collected in the studio's discovery pack for him. Each answer replaces its placeholder; the same
  child safety words go on Plan your visit, Ministries > Kids and The children's room.
- **Decisions for Jacob:** whether the TikTok stays in the footer (it now reads "Pastor Jacob on
  TikTok"); whether News and notes stays in the menu before he has a few posts; the menu group
  names (New here, Get involved, This week) and what Next steps should hold.
- **A water stone icon for baptism.** Next steps uses the dove until one is drawn.
- **Not reached:** the desktop end matter is about 1,000px (target 900) and the phone footer is
  still more than one screen (1,158px on band pages and 1,401px on where-next pages at 375 after the
  2026-10-26 pass, pre-launch notes on; target about 900); GD-L5 (one reading measure) is done on Privacy only; the lockup's place
  line is about 7px on phones (11px needs a lockup redesign).
- **Not verified:** printing in Safari; the "Live now" swap during a real service; the bulletin's
  "Last week's" label with a real bulletin; the copy-email button on a real page; Events JSON-LD
  (no calendar feed yet); Google's Rich Results test after cutover.
- **Ask:** whether the sketch draw-in and the stone reveals should stay on inner pages (motion is
  otherwise Home and the 404 only).
- **Fixed test noise (2026-12-12, starter card 235):** the contrast spec on `/` sometimes read white
  headline words at 1:1 (the hero, the gospel band), because its full-page capture returned the wrong
  pixels on a loaded CI runner. A failing reading is now taken again up to twice. If it comes back, look at
  `measureOverImages()` in `tests/contrast.spec.ts` before the page.
- **At cutover:** run the HSTS subdomain check in `docs/agent/deployment.md` before putting
  `includeSubDomains` and `preload` back. A pasted form that posts off-site needs its origin on the
  `form-action` line.
- **Old content scripts still hold British copy** (found 2026-10-26, when the site went American English:
  starter card 164): `scripts/content/*` and `scripts/seed-core.mjs` say "baptised", "neighbours",
  "favourite", "enquire", "tick the box". The live dataset no longer does. Fix a script's strings before
  running it again, or it puts the British wording back.
- ~~**Ports**~~ Done (checked 2026-10-27): the audit's generic fixes are starter cards 155 (print
  reset, `print.spec`, regex-backslash guard), 156 (ContactForm POST fallback, one-pass errors and
  sessionStorage, the FaqAccordion landmark, the dark-surface ring), 157 (the `<dialog>` phone menu,
  one dropdown model, transform-only header compaction), 158 (button budget, section anchors, the 404
  search block, calendar files) and 159 (`purge-page-css`, the `_headers` cache, `form-action` and
  `Permissions-Policy` lines, `assetsInlineLimit: 0`, no canonical on noindex, JPEG share images).
  Card 164 took the British spellings out of the PORTABLE files, and the starter's docs no longer
  name `MobileNav.tsx` (only its changelog, as history). Recorded forks, not ports: Auburn's own
  `section-anchors.ts` and its navy button budget in `SectionRenderer` (card 158); fonts and
  textures under `src/assets` (the starter keeps none in `public/`, card 159);
  `src/lib/studio-large-art.test.ts` (card 249: the starter's imports `studio-interface.ts`, which
  Auburn does not have; compare by hand when the starter's changes). `sync-check`
  against starter `main` at card 201: every marked file the same.

### 1zx. The menu groups: Jacob's say (opened 2026-10-24)

The menu is four groups once `scripts/content/menu-reach-us.mjs` is applied (re-audit 2026-10-26:
New here, Get involved, This week, Reach us; it was three). Ask Jacob whether the groups and their names suit him, and what he means by Next steps (if it
is baptism and membership, it could become a group on the Ministries hub). The FAQPage loose end
closed on 2026-10-25: the first Questions block on a page emits it (#177).

### 1zy. The hppres.org wayfinding: Jacob's words and the last content move (opened 2026-10-24)

Ministries moved onto the Find your place hub on 2026-10-24 (backup in the session scratchpad, write verified). After
the deploy of the wayfinding PR: back up, dry run, then
`NCS_PRODUCTION_WRITE=yes node scripts/content/hppres-wayfinding.mjs <backup-folder> --apply`, rebuild, and check Plan
your visit, Leadership, Watch and Ministries at 1280, 375 and 320. Then, from Jacob: the ages and leaders on each
Ministries card, whether he offers coffee with the pastor, which serving teams exist, the Good to know answers
(what to wear, access, directions from Hamilton, Fairfield and Oxford), what is not streamed, his own letter (and a
signature photo if he likes), and photos for the cards on the shot list.

### 1zz. The standardising pass: port the shared fixes, and see Live preview signed in (opened 2026-10-24)

Two loose ends from fbc-auburn#112. **Ports:** several fixes are in starter components, not church ones, and
belong in `ncs-astro-sanity-starter` with a port card: FAQ questions rendering at 16px (tailwind-merge drops
`text-h3` beside `text-foreground`; `FaqAccordion.tsx`), the corner and shadow gate
(`src/lib/corner-shadow-scale.test.ts`, 2026-11-09; it skips PORTABLE files and `globals.css`, so the
starter's own copies, such as `SiteSearch.astro`'s dialog shadow and the `.card-lift` grey hover, are
unchecked until it is ported), the stats labels at 0.62rem (`StatsCounter.tsx`),
the logo strip's row hiding its first logo when it overflows (`justify-center-safe`, `LogoStrip.astro`),
`rounded-md` (8px) on content cards and photos in the section components, the journal body's headings at full
section size (`JournalPortableText.tsx`), the `.c-facts` `margin: 0` cancelling `mt-l`, and a board rule left
behind by a block that renders nothing (`board.css`). **Live preview:** the brand stylesheet also loads in the
Studio's Live preview, so the new body size and type are there too; check it once signed in after the deploy.

### 1za. GA4 events and the Report: switched on, counting from launch (opened 2026-11-06)

**Done 2026-12-12:** GA4 property and stream, Search Console domain property, service account on both, the stored privacy copy, `PUBLIC_GA_ID`, and studio-status (site data, events, site card, monthly report). The ids are in `docs/agent/analytics.md`, "This site". **Left for launch day:** the tag fires only on the address in `astro.config.mjs` `site`, so after the launch PR read GA4 Realtime in a real browser (a page view, a Give click, a directions click, a sermon press), then set the repo variable `PUBLIC_BOARD_REPORT` to `true` and redeploy (it is off because the Report reads a period with no page views as a failed Google query and shows an error), submit the sitemap in Search Console, and correct `firstMonth` and `since.all` in `src/config/board.ts`, `events-map.test.ts` and studio-status `src/site-report-email.ts`.

### 1z. Card 136: Search Console on Home (opened 2026-10-19)

**Done 2026-12-12:** `sc-domain:firstauburn.org` is verified and in studio-status `SITE_DATA` (key `auburn`), and the
binding and `SITE_DATA_KEY` were already here, so the "Found on Google" card can read it once Google has numbers (a few
days after launch, while the site is noindexed in review mode it shows none). Kept for the history below: Card 136 came in with the starter: the Visitors card can
read GA4 and a "Found on Google" card can show Search Console. Auburn stays on Cloudflare Web Analytics
(`ANALYTICS_PROVIDER` unset, Cloudflare picked first), so nothing changed on its Home. Once the church's own domain is
live and verified in Search Console, add Auburn to studio-status's `SITE_DATA` (and give its service account access), then
bind `SITE_DATA` and set `SITE_DATA_KEY` here (`docs/agent/studio-kit.md`, "Google Analytics and Search Console").

### 1y. Studio complete: pictures and tours at launch (opened 2026-10-19)

The weekly jobs are mapped in `docs/agent/studio-plan.md`. Held until launch, when the content is real: the eight
"shot to capture at launch" pictures listed there. Signed in, try each Quick update job once on
a phone (event, news post, newsletter, bulletin, and the Messages, RSVPs and newsletter tiles).

### 1x. Card 133 (Studio polish): check it signed in on the live Studio (opened 2026-10-19)

Home's ways-in tiles now fit three across with the art top left, and Live preview loads the brand layer (`auburn.css`, `starwind.css`) so the This Sunday pill shows its words instead of white on white. Both were checked on the kit bench and by build output, not on the live Studio (the preview needs the Worker token). After the deploy: open Live preview on Home and confirm the pill, and the tiles at the dashboard width. Then delete this entry.

### 1w. Card 129 (token sign-in): every editor signs in once (opened 2026-10-19)

**Blocker: each editor signs out and in once after this deploys.** `sanity.config.ts` now sets `auth: { loginMethod: 'token' }`
so the Studio's own routes (Messages, Visitors, Try again, Earlier versions) get the session token they check; a browser
signed in by cookie got 401 on them. Until an editor does the sign-out and sign-in, the Studio says so in plain words
instead of "sign in again". Check signed in: Home's Visitors card and Messages load after the one sign-in.

### 1v. Card 127 (the email backbone): a real send, and the Studio buttons signed in (opened 2026-10-18)

**Blocker: a sending domain and a signed-in Studio.** Unit-tested on real SQLite and exercised under `wrangler dev` with
a local D1 and the local `send_email` binding (OPERATIONS.md "Email"). Not yet seen: an email arriving through Resend
or Cloudflare (and how Gmail and Outlook show the template in dark mode), "Send a test to me" and "Send to everyone"
pressed signed in, the RSVPs tool and its CSV opened in Excel, Home's Newsletter card with real numbers, and the
List-Unsubscribe one-click button in Gmail.

### 1. Verify the live preview against a real Sanity project

**Blocker: this template has no Sanity project, by design.**

The 2026-08-28 upgrade installed the whole preview stack, but a template cannot prove the
half that needs credentials. What WAS verified here: the build, the embedded Studio
mounting in a real browser, `/preview/live` returning 403 without the Studio cookie, and
every preview entry point failing closed with a 503 that names the missing configuration.

What is still unproven, and what a fork should check on its first real project:

- `/preview` renders a draft page (a builder page in full fidelity, a bespoke page as its
  editable surface with the note).
- `/api/draft-mode/enable` returns **401** on a bad secret and sets the cookie on a good
  one. (With no project configured it cannot get that far and returns 503 instead.)
- Click-to-edit opens the right field, and no enum-driven block takes the wrong branch
  (that would mean a missing name in `NON_STEGA_FIELDS`).
- The in-canvas section controls appear on hover: insert before/after through the grouped
  menu, duplicate, remove, drag to reorder.
- An edit in another tab reaches the preview through `/preview/live` without a reload.
- **The floating controls from PORTS.md card 28** (added 2026-08-28). These are the least
  provable part of the stack, because every one of them needs a resolver context the host
  only builds against a real schema:
  - clicking a heading on a text block, CTA band, services grid, testimonials or FAQ
    section shows "Accent a word", and clicking a word in the card sets `headingAccent`
    in the draft (the Studio's unpublished-changes badge should move);
  - clicking the same word again clears it;
  - clicking a subhead on any of the six twin-carrying sections shows "Edit here", the box
    is seeded with the plain string, and the B / I buttons store `strong` / `em`;
  - pasting a styled paragraph out of a word processor into that box keeps only bold and
    italic and drops fonts, colours and tables;
  - the card survives the pointer travelling to it (see the own-open-state rule on the
    card) and closes on Escape, on Save, and on a click outside;
  - Ctrl+Z in the Studio undoes what the card wrote (card 27).

Whoever does this first should report back so PORTS.md cards 10 and 28's starter cells
carry a verified-in-anger note rather than an installed-and-gated one.

---

### 1a. Drive an in-canvas control on the phase-2 Sanity set until it writes back

**Blocker: the write lands in the church's real dataset, so it needs their say-so.**

2026-10-17 moved this site onto the family's phase-2 Sanity set (`sanity` 6.19.0, `@sanity/ui`
4.4.9, `@sanity/icons` 5.2.3, `@sanity/client` 8.9.0, `@sanity/visual-editing` 6.1.3; the starter's PORTS.md
card 103). The signed-in Studio was checked in a browser against this site's own project the same day: on
`astro dev` the desk, the help and overview panels and a page document; on the built site
under `wrangler dev`, Presentation with the preview iframe, `/preview/live` connected, stega present and the
overlay box drawing. All with a clean console. What is still unverified is an in-canvas control (the text
popover or the heading accent picker) writing a change back, because that leaves a draft in the church's
dataset. Do it once with the church's content in place, then close this item.

### 1b. Run `npm run cutover --write` against a real zone, once

**Blocker: this template owns no domain, and the one real cutover predates the script.**

Added 2026-09-18 with PORTS.md card 48. `scripts/cutover.mjs` generalises the
stonesteps50k.com move from GoDaddy to Cloudflare, which was done by hand that morning:
every API call in the script is one that was made, in that order, and worked. What has
NOT happened is the script itself making them.

What IS proved here: the whole dry-run path against a fake domain, and the zone audit
against `scripts/fixtures/godaddy-zone-export.txt`, which carries every fault the real
export had (25 unit cases in `src/lib/zone-audit.test.ts`).

What the next client's cutover should confirm, in order, and note here:

- The zone create returns nameservers and the script prints them before anything else.
- The import POST accepts the cleaned file, and the resulting record set matches the
  audit's `import + rewrite` count exactly.
- The script refuses to import over a zone that already holds records.
- With the zone still `pending`, step 3 stops and says nothing below was attempted.
- After the nameservers move: both custom domains attach, the redirect rule lands in the
  `http_request_dynamic_redirect` phase, and the four TLS settings read back.
- A second `--write` run is a clean no-op, with a printed reason on every step.
- The verify table: apex 200 with the title, www and http 301, MX still resolving.

Read the plan line by line before passing `--write`. The blast radius is a client's live
domain and their mail.

---

### 1x. The shot list: photos from Pastor Jacob (opened 2026-10-24)

**Blocker: Jacob's photos.** Every picture slot that held a stand-in (Facebook photos of the pantry, the
gift tables, the building, the sign and the sanctuary; the Unsplash hero and Last Sunday poster) or sat
empty now shows a yellow "Photo needed" box naming the shot (`src/components/ShotRequest.astro`, list in
`src/data/shot-list.ts`), and the For Jacob pill lists the same shots page by page. The stand-in assets
stay in the dataset untouched; uploading the church's own photo in the Studio replaces the box at once.
Since 2026-10-24 (later) each box also shows an example: a free Unsplash photo of the same kind of
shot fills the slot (a Pexels clip plays in the Last Sunday card) under a yellow "Example photo, yours
goes here" note with a "How to take yours" toggle, so the preview looks finished while still saying
which photos are Jacob's. A person's slot (Meet Pastor Jacob, Leadership) is the exception since
2026-12-12: it shows the plain "Photo needed" paper, never a stock stranger. Files and credits: `public/shot-examples/` (`CREDITS.md`). The Home hero's
example is the page's LCP element, so it ships an 800 and a 1280 copy beside the 2000px file (`heroSrcset`
in `shot-list.ts`); a new full-width example needs both copies made too, or Lighthouse's LCP gate goes red.
Every other example has 480, 640 and 800 copies for its srcset (`exampleSrcset`, 2026-10-24, from a
Lighthouse "Improve image delivery" flag); a new one needs those three made too. The Last Sunday clip
loads nothing until its card is on screen.
The shots wanted:

- Home: the hero (Sunday morning from the back of the room, landscape, left side calm for the words);
  Who we are (worship wide from the back, upright; people talking after the service, upright; a small
  group or Bible study, landscape); Last Sunday (Jacob preaching, seen from the pews, landscape); Meet
  Pastor Jacob (head and shoulders, upright).
- About, Who we are: the church family together on the steps after a service, landscape.
- Plan your visit: one for each time in "Where your kids will be" (a Life Group round the table, a family in
  the pew, the children's room ready for Sunday, the Wednesday dinner table; no children's faces without
  signed releases); the walk from the car park to the front door; the road sign from a car.
- Ministries, the top of the page: the table on a Wednesday night, people passing food and talking, landscape.
- Ministries, Serving our neighbours: volunteers at the food pantry.
- What we believe, Baptism: a baptism with the family's say-so, or the empty baptistry.
- Leadership: Jacob, head and shoulders (the Home photo works).
- News and notes: a post's stand-in cover asks for "a photo that goes with this post" (optional).

At launch, `CLIENT_NOTES_ON` false turns every box off, and no stand-in is drawn anywhere: a slot that was never
filled closes and its words stand alone (`src/lib/stand-in.ts`, 2027-01-02). Not covered:
the round signer portrait in Who we are (hidden while empty; same photo as Meet Pastor Jacob).

### 1x. The review page for Jacob: send it, then put his answers in (opened 2026-10-23, rebuilt 2027-01-01)

**Waiting on Jacob.** `/review/` is one page that takes about ten minutes on a phone: he looks at each page, answers
15 short questions, sees the ten photos that matter most, approves the design, and sends Nathan one email with all of
it. It is built only while the review layer is on (`CLIENT_NOTES_ACTIVE`), so it is a normal "page not found" after
launch with nothing to remove by hand. It is noindexed, out of the sitemap and the site search, and no menu links to it.

- The questions, pages and photos are in `src/data/review.ts`; the "For Jacob" notes read the same list. The rules
  (what is saved, what the email says, when the page is gone) are in `src/lib/review.ts`, tested in
  `src/lib/review.test.ts` and `tests/review.spec.ts`.
- **When his email comes:** put each answer on the site, then delete its question from `src/data/review.ts`. An
  answer saved on his phone for a question that is gone is simply dropped.
  - Miles from the light by the BP: the number is in all three answers under "Which way are you coming?" on Plan your
    visit. They say 3.5, his own words; the map makes it about 2.4.
  - The church's Facebook Page: once he has taken the limit off, look at it in a private browser window, then turn off
    "Facebook asks people to log in first" in Church facts.
- The stock examples behind the "Photo needed" boxes (`public/shot-examples/`) can go at launch: nothing reads them
  then.

**Nice to have from Jacob** (taken off his list on 2027-01-01 so that it stays short; none of it holds up launch):

- The verse in the footer, Hebrews 13:8: he sees it on every page, and can ask for another.
- The church's WhatsApp link, if he wants it on the site (1zu).
- A sound recording of each Sunday's message: the Podcast part of Sermons appears with the first one.
- A YouTube channel for the church, in place of or beside Facebook.
- A half-minute video of him saying hello, for Plan your visit.
- Two or three quotes from members, with their yes (1zt5).
- Which ministry cards belong under which filter (1zt2).
- A few words from each leader about themselves, beyond what their cards say.
- Who writes the news posts.

Belief icons (2026-10-24): What we believe's nine cards carry stone icons (eight new ones, `crown` to
`clouds-and-light` in `src/lib/stone-icons.ts`, set by `scripts/content/belief-icons.mjs`). Doctrine is
Jacob's, so the page's For Jacob note asks him to flag any picture that says the wrong thing; swap one by
picking another icon on the card in the Studio, or redraw it (masters in `brand/icons/`, then
`node scripts/print-icons.mjs`).

### 1x. Church Trac (retired 2026-12-12)

**Closed.** The church no longer uses Church Trac. The Church Trac tab, its six address fields, the two Church Trac sections,
the `{connect}`, `{contact-form}`, `{newsletter}` and `{members}` link placeholders and the connection-card redirect were removed.
Giving goes through Tithely (`givingUrl`, Site settings > Church facts); Contact, Prayer and the "Tell us you are coming" buttons
use the site's own forms. The calendar moved to Events in the Studio (#344), and the old calendar feed field
(`churchTracIcalUrl`) was removed with the rest; it never held a value.

### 1x. Next steps, Youth, serving and care: Jacob's answers (2026-10-24)

**Blocker: Jacob's answers.** From the newcomer and member audit
(2026-10-24), as placeholders with For Jacob notes, set by `scripts/content/next-steps-members.mjs`:
a new `/next-steps/` page (know Jesus, baptism, membership, a group, serving), a Youth card and a
"Ways to serve" section on Ministries plus a "who leads it, where it meets" ask on every card,
"When life happens" (visits, funerals, weddings, help) in Contact's extra sections, and the menu led
by About, Ministries, Events, Watch, Give (the header now shows five) with Next steps and Sermons
added. Two new Church facts: `phoneTakesTexts` ("Call or text") and `memberLoginUrl` (footer
"Members: sign in"; before launch an empty link shows a yellow ask). Open:

- "This number takes texts" is ticked as a placeholder (set after the deploy, 2026-10-24); untick it
  in Church facts if Jacob says the line cannot take texts.
- The baptism step uses the praying hands; the belief icons (fbc-auburn#124) have since merged, so
  `cup-and-loaf` (the ordinances over water) is there to swap in once Jacob has seen both pages.
- Plan your visit's last step does not link to Next steps yet; add it once Jacob has filled the page.
- Youth uses the coffee cup until a youth stone icon is drawn.

### 1x. Logo: the round brick wall follow-ups (redrawn 2026-12-13)

**Blocker: the church has not seen it yet.** The mark is a round brick wall with a cross cut
through it, drawn by code (`scripts/lib/auburn-mark.mjs`; it replaced the 2026-10-23 linocut
print). `npm run logo` builds the marks, lockups and site copies from it
(`brand/logo/README.md`). The full mark shows large (Home hero, arch page head, closing band, via
`src/assets/brand/mark-print.png`), the small mark in the header and share cards, the tiny mark in
the favicon and the Studio side rail. Open:

- Show the church the new mark and lockup, and fold in whatever they ask to change.
- The share cards (`scripts/lib/og-card.mjs`) still use the navy ground from the earlier palette,
  while the site is brick and brown; bring them onto the brick and brown ground.
- `brand/illustration/church.svg` (the traced church drawing) is not used yet, and its door frames
  have two red slivers to clean up by hand.
- `baptism-layered.svg` is still the old stone art and needs a layered redraw.
- `npm run favicon` rewrites `site.webmanifest` and drops its maskable entry and short name:
  `git checkout` it after.

DONE 2026-10-21: the auburn-and-navy palette is applied site-wide (DESIGN.md "Colors").

DONE 2026-10-21: the pebble art is replaced by brick (`docs/design-directions/2026-10-21-brick-path/`):
the section marker, the hero path (a low wall of three courses under the This Sunday card), the
walk's numbered bricks, the card, sermon and panel tiles, the sill, the Studio banner strips and the
share cards, all from `scripts/lib/brick-courses.mjs` via `npm run gen:stones`. Still stone: the
Auburn Stone letterforms (the masthead and footer "Auburn", `StoneHeading.astro`), and the two
layered pieces named above (`mark-layered.svg`, `baptism-layered.svg`).

DONE 2026-10-21: the letterforms went brick (the queued item below, as built). `scripts/lib/brick-letters.mjs`
(`brickWord` treatment A, `wallWord` treatment B; outlines in `scripts/lib/brick-font.generated.mjs`,
rebuilt by `npm run gen:letters`) draws the Home masthead, the footer signature, the page H1s
(`StoneHeading.astro`) and the share cards as A, and the 404 headline and the sermon and series art
with no picture as B; the person initials (`.c-photo--blank`) are plain Young Serif. The Auburn Stone
preload and `@font-face` are gone. DONE 2026-10-26: the Studio dropped it too (old logo work, not the
latest brand): the banner and tool titles set in plain Young Serif (no `lettering` in `kit.config.ts` or
`brand.config.json` `studio.look`), the numbered steps are plain round tokens (`look.stone: round`, no
pebbles), and `public/fonts/auburn-stone.woff2` is deleted. One social tile in brick-wall letters is not drawn yet.

Original brief (kept for the record): the letterforms go brick (decision and sheet 13 in
`docs/design-directions/2026-10-21-brick-path/README.md`, "The letterforms"). Treatment A
(brick-filled letters) for the masthead "Auburn" (`home-board.css` `.hb-word`), the page H1s
(`StoneHeading.astro`, used by `ArchHero`, `BoardPageHead` and the 404) and the footer signature
(`auburn.css` `.sf-signature`); treatment B (the word cut out of a wall) for the 404 headline, the
sermon and series art with no picture (`SermonArt.astro`, `collections.css` `.c-art__word`) and
one social tile. Build it as a build-time SVG generator: fontkitten draws the Young Serif
outlines (see `scripts/brand-logo.mjs` for the parse, and why opentype.js is kerning-only), the
`brick-courses.mjs` field fills them, one SVG per word so lines wrap on phones, the words kept as
real text (`aria-label`, and the live-preview stega run put back after, as `StoneHeading` does
now). The person initials (`collections.css` `.p-card` no-photo) can drop to plain Young Serif.
Leave the Studio banner lettering on Auburn Stone (`kit.config.ts` lettering, `studio-banner.test.ts`)
until the kit gets the generator; keep the font files until nothing on the site uses them, then
drop the preload in `BaseLayout.astro` and the `@font-face` in `auburn.css`. Gates plus the 375
and 1280 sweep on Home, About, Sermons, a blank series, Contact and the 404.

### 1c. Finish the reskin: the rest of the mockups

**Blocker: none; queued work.** The pick is recorded (A blended with B and C). The first pass
(2026-10-17) brought in the palette, Young Serif + Familjen Grotesk, Auburn Stone and
`StoneHeading.astro`, the logo and favicons, the arched hero (`ArchHero.astro`, Home masthead
and inner pages), red sentence-case buttons, the light closing band with the mark, stone
dividers, the "Off the path" 404, and church copy on Home, About, Contact, FAQ, Journal and the
404 (in Sanity and in
`src/data/defaultSections.ts`). The design source is the studio's static mockups (8 pages and a
404). Still to build, roughly in this order:

- DONE 2026-10-17: the stepping-stone rail (`stepsRailSection`, on Home as "A Sunday with us") and
  the Plan your visit timeline, which is the "Walk in with us" block (`walkSection`: each stop
  carries its time). Both in `auburnMotionSections.ts`; detail in `docs/agent/animation.md`. Plan
  your visit is a Studio page (`page-plan-your-visit`), and every built-in "Plan your visit" button
  goes to /plan-your-visit/.
- DONE 2026-10-17: "Cards with stone icons" (`iconCardsSection`), "This week" (`thisWeekSection`,
  wraps `ThisWeekList`) and "Watch" (`watchSection`, wraps `LastSunday`) blocks, in
  `src/sanity/schemaTypes/auburnSections.ts`; a stone-icon picker on the hero (`icon`, already on
  `NON_STEGA_FIELDS`; the list is `src/lib/stone-icons.ts`); Studio pages What we believe,
  Leadership, Ministries and Watch in Sanity; Home uses the cards, Watch and This week blocks.
  Studio pages also accept the team grid, FAQ and dynamic list blocks.
- DONE 2026-10-17: the Menu (a full-screen panel at every width, the header shows the first four
  links) and the footer columns in Site settings; the contact form is a visit form (editor-written
  questions in the Contact page; `?visit=sunday-11` pre-fills it).
- DONE 2026-10-24: brick laid by brick: the brick-letter titles, the sill and the stepped markers
  are laid course by course with a trowel tap (`docs/agent/animation.md`, "Brick, laid by brick").
- DONE 2026-10-24: the flow layer (`src/scripts/flow.ts`, `src/styles/flow.css`,
  `docs/agent/animation.md` "The flow layer"): line-by-line headings, staggered fade-ups, photo
  zoom and drift, the home hero drift, magnetic buttons, page-to-page lift and rise, and the footer
  verse (Site settings > Social and footer). Waiting on Pastor Jacob: which verse and translation
  for the footer (Hebrews 13:8, KJV, since 2026-10-26: the verse on the church's Facebook page; it was Matthew 11:28, CSB; he is asked to confirm). Open: the flow layer could go back to the
  starter as a port card once it has run on the live preview for a while.
- DONE 2026-10-17: the motion layer and "Walk in with us" (`src/styles/motion.css`,
  `src/scripts/motion.ts`): reveals, the rail, the mark building itself with wave drift (About,
  "The story in our mark"), the baptism ring and ripples, the background path, stone dividers and
  nav stones. The Walk's drawn plan of the lot was dropped on 2026-10-24 (phone and desktop); the
  stops down a stepping-stone path are the way-finding now, so a building plan is no longer needed
  for it. The stops' words (which door, where coffee and the children's room are) still want the
  church's check.
- Events and Prayer requests are in the menu (2026-10-24, Studio pages `/events/` and `/prayer/`);
  Events fills from the events typed in the website editor, and the prayer form sends once a
  church email is connected. Still open: Give is in the menu
  (2026-10-17) but goes to Contact until there is a giving link (swap it in Site settings >
  Navigation); the deacons' team grid once names and permissions exist.
- Waiting on Pastor Jacob (Home, 2026-10-17): the four "Your first Sunday" steps (Studio: Home,
  Your first Sunday). Their words only restate what the site already says; he confirms or
  rewrites them, and can add a place to each step ("Fellowship hall"). Also optional and his to
  fill: "How to find us" (Site settings > Church facts > address; parking, which door), and
  "Last Sunday's message" on the Watch block after each Sunday (title, passage, date, video
  link), which names the message on Home for 8 days. A one-line belief statement on Home (a
  "Who is Jesus?" door, as All Souls does) is his to write if he wants it; nothing is built yet.
- Waiting on Pastor Jacob: a head-and-shoulders photo for the round portrait beside his signature
  in Who we are (Studio: Home, Who we are, "Photo of who signed it"; square, 600px or more).
- DONE 2026-10-17: board E on Home (decision in the directions README), replacing the bold pass's
  full-height ribbon: the lockup hero, the This Sunday card, the generated stone path, Through the
  week, Who we are, This week and Last Sunday, Other ways in, the ink footer and the header's
  Sunday note. Built by `src/components/home/HomeBoard.astro`; data change
  `scripts/content/home-board-e.mjs`.
- Photos: until the church's own are in, a slot shows a stand-in with a small "Stand-in photograph" label
  (1x, the shot list; `src/lib/stand-in.ts`, 2027-01-02). After launch no stand-in is drawn at all and an
  empty slot closes, so a picture still missing that day is a gap in the page, not a stock photo on it.
- Waiting on Pastor Jacob: his welcome for Who we are. The note reads "[Two or three sentences of
  welcome in Pastor Jacob's own words.]" until he writes it (Studio: Home, Who we are, Text).
- Waiting on the church: a Give link (the Give card goes to Contact until there is one).
- Inner pages are on board E's grammar (2026-10-17): white ground, stepping-stone rules, one left
  edge, no arch. Still open there: the picture slots show shot requests until the photos come (1x, the shot list).

Service times, the 1959 founding and Hebrews 13:8 are still unconfirmed with the church; copy
marks them "to be confirmed". Since 2026-10-17 the facts themselves live in Site settings > Church
facts with `confirmed` flags, and the drop-in components in `src/components/church/` draw them with
the "To confirm" tag (`docs/agent/church-data.md`). Use those components when building the This
week list, the Watch band and Plan your visit. The prose in `src/data/defaultSections.ts` and in
Sanity page copy still types the times as words; when a section is rebuilt, put `ThisSunday` or
`ServiceTimes` there instead of a sentence with a time in it.

### 1e. The pastor's Studio login (the publish webhook is done)

**The webhook is live (2026-10-18):** a publish starts a Deploy run within seconds, tested end to end
(two publishes, two green `repository_dispatch` runs, the page live at the next build).

**Blocker: Nathan (a Sanity invite).** Jacob named the editors on 2026-12-12: himself (main), Tim Wisecup and Kassaundra Wysong (Nathan: invite Tim and Kassaundra as Viewers for now; their emails are in the vault note). Invite Pastor Jacob to the Sanity project (Editor role), and once he accepts, add his user id
to `staff` in `src/sanity/kit.config.ts` so he gets the staff view (no permanent delete).
The webhook's filter (OPERATIONS.md) skips `studioWeek`, the Home checklist's weekly tick document (card 111),
so ticking a box does not rebuild the website.

### 1k. Two secrets for "the Studio remembers" (opened 2026-10-18)

**Both secrets are set (2026-10-18).** `/api/studio/deploy-status/` answers `configured: true, state: ok`, and a
manual run of the old scheduled-publishing job passed its gate (that job is gone since 2026-12-19, card 247). What is left here
is the signed-in checks below. The two secrets, for reference:

1. **`SANITY_API_WRITE_TOKEN`**, a GitHub Actions repo secret: a Sanity token with the **Editor** role (sanity.io/manage,
   project `wdpzvn6m`, API, Tokens). It stays: the weekly link report and "put it back the way it was" write with it.
   Scheduled publishing, which it once switched on, was removed on 2026-12-19 (OPERATIONS.md, "Publishing later").
2. **`GITHUB_DEPLOY_TOKEN`**, a Worker secret (`npx wrangler secret put GITHUB_DEPLOY_TOKEN`): a fine-grained GitHub
   token on `NateJ45/fbc-auburn` only, **Actions: Read and write**. Turns on "The last update didn't go through" and
   Try again in the Studio. Steps: OPERATIONS.md, "When an update does not go through".

A first signed-in walkthrough ran on 2026-10-18 (Home, the checklist, the template and section pickers, saved
sections, the Sermons, People and Downloads panes, Quick update, Checkup, Site Guide; fixes in #50 to #52), and
Home and Quick update were checked signed in at 390px (no sideways scroll). Still to check, signed in: a hand tick on the Sunday checklist saves and the
list is fresh next Monday; the Quick update tool at 375px on a phone (each of the three forms publishes, the notice
shows on the site after the deploy); an empty list (for
example Question groups, if it is empty) shows its note and "Create the first one"; and, once a deploy fails for
real, the red line, the `deploy-failed` issue and Try again. Also run `npm run restore:doc -- <some id>` dry once
against a real backup artifact (needs `BACKUP_PASSPHRASE` and the write token in `.env`); it has only been
unit-tested.

Alt text is now required on every content photo (2026-10-18). Existing published photos with no description stay
live, but the next edit to their document will not publish until the description is filled in; the Checkup's "pictures
with no description" lists them.

### 1l. Visitor numbers on Home, and the Home dashboard signed in (opened 2026-10-18)

**Blocker: Nathan, about fifteen minutes in the Cloudflare dashboard.** PORTS.md card 115 gave Home a Visitors card
reading Cloudflare Web Analytics through `/api/studio/visitors/` (signed-in Studio members only). It says "Not set up
yet" until all of this is done, in order (full steps: OPERATIONS.md, "Visitor numbers"):

1. **Done 2026-12-12 for the church's own domain:** Web Analytics has a firstauburn.org site in manual-snippet mode
   (automatic injection added no beacon to the Worker's pages when tried), `PUBLIC_CF_ANALYTICS_TOKEN` is
   its beacon token, and `CF_WEB_ANALYTICS_SITE_TAG` names that site. The old
   workers.dev site still exists and is no longer read.
2. **Done 2026-10-18:** `CF_ACCOUNT_ID` and `CF_WEB_ANALYTICS_SITE_TAG` are in `wrangler.jsonc` `vars` (the site tag
   is the Web Analytics site id from the dashboard's edit URL). If the card says "could not load" with the token set,
   check this id against the `siteTag~in=` value in the site's Web Analytics address bar first.
3. **Done (the secret is set).** Create a Cloudflare API token, Custom, one permission: **Account, Account Analytics, Read**, on this account only.
   `npx wrangler secret put CF_ANALYTICS_TOKEN`, paste, and keep a copy in 1Password.
4. Deploy and look at Home: compare "visits in the last 7 days" with the Web Analytics dashboard. The GraphQL field
   names came from the dashboard's own query and have not met a real token yet; if the card says "could not load",
   `npx wrangler tail` shows Cloudflare's answer.

Also still to see signed in, light and dark, 375 and 1280: the dated greeting and the "Need help?" line; Coming up with
a real scheduled draft (and its empty sentence); the Fix-it list (each Edit opens the right field); Your pages (every
link opens the right form or list, and Give opens the online giving link); and a guide with a `video` once one exists.

### 1m. Studio workflow tools: two settings and the signed-in checks (opened 2026-10-18)

**Blocker: Nathan.** Two things only Nathan should do:

1. `npx wrangler secret put SHARE_PREVIEW_SECRET` (32+ random characters; OPERATIONS.md, "Studio workflow tools").
   Until then "Share a preview" says links are not set up, and `?share=` is ignored.
2. Add `"previewShare"` to the publish webhook's deny-list (sanity.io/manage, API, Webhooks; the filter is in
   OPERATIONS.md). Without it, making or stopping a preview link starts a deploy.

Also: make sure the people who should get the morning change note watch `NateJ45/fbc-auburn` (All Activity, or
Custom with Issues). Messages needs the forms on (item 1h) and `migrations/0003_message_status.sql` applied remotely.

Still to check, signed in: make a link, open it in a private window (the draft, the banner, no Exit button), stop it,
reload (the published page); Messages against a local D1 with a real Studio session; each table view sorting and
Open; the first real change-note issue. Unit-tested and checked under `wrangler dev` signed out so far.

### 1d. Church data waiting on the church

**Blocker: answers from the church, after signing.** All empty-safe today; each lights up with one
edit in Site settings > Church facts, then a publish.

- Tick `confirmed` on the address, each service time and the founding year once the church
  confirms them (the tags disappear and the confirmed address joins the JSON-LD).
- The church phone: (513) 863-3500 is set (the church's Google listing and local directories
  agree), `phoneConfirmed` waits on Jacob; a spring Facebook post gave (513) 868-1412, asked in the
  Contact For Jacob notes. The Sunday times disagree across the site, Google and Facebook (Home notes).
- The church email (Identity & contact > Public email) and `emailConfirmed`; none on file, so no
  mailto: shows anywhere yet.
- If the church streams somewhere other than its Facebook page (facebook.com/FirstAuburnHamilton,
  in Social links since 2026-10-24), the Church facts `liveStreamUrl`. The Live now banner, the
  This Sunday watch line and the menu row use the Facebook page until then.
- Optional `churchAddress.lat` / `lng` for the JSON-LD map pin.
- The contact form's transport: the privacy policy (2026-10-18) describes the intended setup, the
  message kept in the site's D1 database and emailed to the church, but `wrangler.jsonc` binds
  neither `CONTACT_DB` nor `EMAIL` yet. Wire both before launch, or reword the policy.
- The Home "Other ways in" Give card still links to Contact: a `ctaBlock` has no typed-path link
  type, so it cannot point at /give/ without a Give page document. Repoint it in the Studio once
  `givingUrl` is set (external link), or add a Give page document.
- The YouTube channel id, once the church starts streaming there (planned). One edit turns on the
  replay, the scheduled stream on the This Sunday card and the Watch live links to the channel's
  live page. Then add the Worker secret `YOUTUBE_API_KEY` so Live now follows the real stream
  rather than the clock (`docs/agent/church-data.md` says how). If the public feed proves flaky,
  port First Baptist Muncie's Data API reader (`youtube-feed-api.ts`, same key).
- Set Identity > business type to Church when the Studio kit allows it; the JSON-LD still says
  `LocalBusiness` with the starter's `priceRange`.

### 1d. Studio kit: the parts not built yet

(Since 2026-10-17 the kit files are the starter's PORTABLE copies, PORTS.md card 106: build the rest starter first.)

**Blocker: mixed; queued work plus three things only a person can supply.** The kit's first part landed
2026-10-17 (`docs/agent/studio-kit.md`): Home, Site Guide, Checkup, the staff view, Trash, the note after Publish
and the tour, checked signed in at `/studio` in light and dark. Still to do:

- **Nathan to review the Studio icons, redrawn in brick on 2026-10-24 (round 25), plus seven new ones (padlock, signpost, compass, telephone, stack of pages, code, tag).** Older note: Eight icons (guide, page, camera, home, eye, search, link, checkup) are in `brandIconArt.tsx`; eight more (help, restore, quick, mail, settings, trash, calendar, palette) followed. The restore stone has no meaning key yet (a `restore` meaning in the starter's `BRAND_ICON_KEYS` would use it).
- **The editor's Sanity user id in `kitConfig.staff`** once he has accepted the invitation. Until then the staff
  view goes by role, and he is an administrator, so he would see the full Studio.
- ~~`PUBLIC_STUDIO_HELP_EMAIL` as a build variable~~ Done 2026-10-30: set in `.env` and in `deploy.yml`'s Build env,
  so Home's Ask card shows its email button. Other local builds and CI leave it unset (no button), by design.
- **The rest of the Worker half**: the Ask form through Cloudflare Email Sending once the church's domain is on
  Cloudflare, an external link check, and the monthly report with its cron. `src/lib/studio-auth.ts` and deploy status
  landed with card 111 (item 1k); visitors (Cloudflare Web Analytics, not GA4) with card 115 (item 1l).
- **The live publish checklist** (a document inspector, plus "Publish anyway" for blocking items).
- **The signed-in Studio at 375px**: checked 2026-10-18 at 390px in a frame (Home and Quick update fit, no sideways
  scroll). Submitting a Quick update form on a phone is still untested.

### 1g. The church-speaking Studio: the signed-in click-through (opened 2026-10-18)

**Blocker: needs a signed-in Sanity session.** The 2026-10-18 Studio wording pass (changelog) passed
typegen, check, build, the unit tests and parity, and the Studio login screen loads with a clean
console, but nobody has opened the signed-in desk yet. Check: Content opens on "Our church at a
glance" (service times, address, "To confirm" flags) and "Brand colors and fonts"; there is no "Help
& Guide", "Start Here" or "Business info"; Pages lists Questions, News and notes (the list page) and
Page not found; Content lists Question groups, Questions and Notices; the "+ Add item" menu has no
founder, story, service area, guarantee or logo strip block, and its groups read "Voices and numbers"
and "About the church"; the Site Guide shows icons, not emoji; Site settings has no Reviews tab, and
"Parts of the site" shows only News and notes. Also still open: the `studioGuide` document (the
starter's old handbook, full of business text) is unshown but still in the dataset; retire it the same
way as `studioNotes` if nobody wants it, and the starter-side leftovers listed in the changelog entry.

### 1f. Authoring kit and branded Studio: the signed-in click-through (opened 2026-10-18)

**Blocker: the pastor's Sanity login (1e), then about 20 minutes with him or Nathan signed in.** PORTS.md cards
109 and 110 landed together on branch `feat/authoring-kit`: page templates (Simple page, Ministry, Event, Sermon
series, Blank page), the picture grid in "+ Add item" (thumbnails shot in Auburn's brand), saved sections that hold
several sections and go in as a copy or synced, page-builder warnings, the Studio's name, stone mark and navy accent,
the status line under the top bar, "Help for this page" and Home's quick actions. Checked so far: types, build, unit
tests (the colour gate included), and the `/studio` login screen in light and dark with a clean console. Nobody has
signed in to it yet. Signed in, in light and dark, check and screenshot:

- Make a page from each template under Pages, then Custom pages. Every "Example:" line shows a yellow warning until
  it is replaced; nothing blocks Publish.
- "+ Add item" opens on the picture grid, Auburn's blocks included; the list view and search still work. Do the same
  from the in-canvas insert menu in Live preview.
- Save a section, add two more to it under Pages, then Saved sections, publish it, and insert it on a page as a copy
  and as synced; change the saved section and check the synced page follows after a rebuild. Try it in an Extra
  sections zone (Contact, FAQ, News and notes, Privacy) too.
- Home: the greeting, and each of the four quick actions opens the right place ("Name last Sunday's message" lands
  on the home page's sections, "Change the service times" on Church facts, "Add a page" on Custom pages, "Edit the
  menus" on the Navigation tab). Fix any target that lands wrong in `kit.config.ts`.
- The status line under the top bar (needs the deployed `/build-info.json`), "Help for this page" on the home page,
  Site settings and a custom page, and the amber "Shown on every page" in Live preview on Site settings.
- Primary buttons, links, focus rings and the selected desk row are navy; Publish is still green.
- Read the console on every screen. Close this item when it is clean.

### 1l. The Studio look: the signed-in check (opened 2026-10-18)

Starter PORTS.md card 116, branch `feat/studio-branded-look`. Checked so far: the colour gate, types, build, and the
`/studio` login screen in light (with the computer set to dark) and dark at 1280 and 390, Young Serif and Familjen
Grotesk loaded; the top bar and the editor typography were checked in a throwaway page that renders the same themes,
not in the signed-in Studio. Signed in, in light and dark, check: the top bar in navy (tool tabs, search, the user
menu and its Appearance switch, the status line under it); a News post body and a rich text section showing body,
H2, H3 and a quote in the site's fonts, the style menu readable, list bullets lined up; Publish green and readable.
Known, Sanity's own: on the login screen the small "Sanity" wordmark follows the computer's setting, not the Studio's,
so with the Studio light on a dark-mode computer it is white on cream. Not fixable without styling Sanity's internals.

### 1n. Home's banner: the signed-in check (opened 2026-10-18)

Starter PORTS.md card 118, branch `feat/studio-home-banner`. Checked so far: unit tests, types, build, and the banner
in a throwaway page with the real Studio theme, light and dark, 1280 and 375 (mark on its disc, the stone path, the
name in gold, "Auburn" in Auburn Stone, no sideways scroll). Signed in, check: the banner sits under the navy top bar
as one colour, the pastor's real first name shows, and View the website opens the live site in a new tab.

### 1o. Stone icons and list-row pictures: the signed-in check (opened 2026-10-18)

Starter PORTS.md card 119, branch `feat/studio-brand-icons`. Checked so far: unit tests (every document type has an
icon meaning and a preview), types, build, and Sanity's own preview rows plus every icon at 16, 20 and 24px in a
throwaway page with the real Studio theme, light and dark. Signed in, check in light and dark at 1280 and 375: the
desk items and the Sermons, People, Downloads and News lists with their tiles; a sermon with a photo beside one
without; the field-group tabs (Church facts with the clock); the create menu and page templates; and the tools' stone
icons in the phone sidebar.

### 1p. The Studio's edges: the signed-in check (opened 2026-10-18)

Starter PORTS.md card 120, branch `feat/studio-edges`. Checked signed out under `astro dev` and `wrangler dev`: the
tab says "First Baptist Church of Auburn" with the church's icon from the first byte, the splash (mark, name in Young
Serif, the stone path) shows on the paper or the dark ground before the Studio loads, light and dark, 1280 and 375,
throttled; the sign-in card reads "Sign in to update the church website"; `#/structure` and `#/presentation` links
keep their place. Signed in, check: the white "First Baptist / Church of Auburn" wordmark beside the square icon in
the navy bar (gone on a phone), the user menu's "Invite someone from church to edit" and "Manage who can edit", and
Presentation opening a page.

### 1q. Card 121 (custom code): the signed-in Studio checks (opened 2026-10-18)

Unit-tested (`custom-code.test.ts`, the two Checkup rules in `studio-checkup.test.ts`), proved in Playwright
(`tests/custom-code.spec.ts`: the boxed probe cannot read `parent.document`, the page's localStorage or cookies; the
on-page probe can), and seen under `wrangler dev` with the site fonts loading in the box, light and dark, 375 and 1280. Not yet seen signed in: the monospace code box and its count, the warning under it, the switch appearing only
once there is code, Site settings' "Code on every page" tab, both Checkup findings opening the right field, and the
boxed frame in Presentation.

### 1r. Card 122 (hidden and password pages, link checks): secrets and the signed-in checks (opened 2026-10-18)

Built and tested locally (unit tests, the static half of `tests/private-pages.spec.ts`, the Worker half against
`wrangler dev` with the fixture page). Waiting on a human:

- [ ] `npx wrangler secret put PRIVATE_PAGE_SECRET` (32+ random characters). `SANITY_TOKEN` is already set for the
      preview. Until then `/private/<slug>/` says "not ready yet".
- [ ] Repo secret `SANITY_API_WRITE_TOKEN` (if not already there) so the Monday link check saves its report for the
      Checkup.
- [ ] Add `"privatePage"` and `"linkReport"` to the publish webhook's deny-list (OPERATIONS.md).
- [ ] Signed in: make a page from Pages, Private pages (password); check its id starts `privatePage.` (draft and
      published), set a password, publish, open `/private/<slug>/` on the live site in a private window.
- [ ] Look at the new Checkup findings on the real content (links, headings, pages nobody can reach).

### 1s. Card 123 (writing help, Before you publish, AI visitors): the key and the signed-in checks (opened 2026-10-18)

Starter PORTS.md card 123, branch `feat/studio-ai`. Unit-tested, `astro check`, build and `npm test` clean;
under `astro dev` `/api/studio/ai/` answers `configured` and refuses a cross-site POST (403) and a POST without a
Sanity session (401), and the Studio loads with the plugin, signed out, no console errors.

- **Nathan: the Anthropic key.** Make a key for the church site in its own Anthropic workspace, set a monthly spend
  limit of a few dollars there (a description costs about a tenth of a cent, a photo description under a cent), then
  `npx wrangler secret put ANTHROPIC_API_KEY`. Steps: OPERATIONS.md, "Writing help". Until then the buttons do not
  show, which is the intended state.
- **Signed in, light and dark, 375 and 1280:** "Suggest a Google description" on a page, "Suggest a summary" on a
  sermon and a journal post, "Suggest a description of the photo" on a person's photo, "Improve this paragraph" (the
  dialog, Use this on a plain paragraph, Copy on one with a link), and "Before you publish" on a page with a missing
  description and example text, "Show me" opening the field.

### 1t. Card 128 (Studio design language, Site Guide): captures, art, the signed-in checks (opened 2026-10-18)

Unit-tested, checked, built and Playwright-clean, and seen in the dev bench (`/kit-harness/guide/`, `/kit-harness/studio/`) at 375 and 1280, light and dark. Still open: (a) DONE by card 130: eight real captures in `public/guide-shots/` with the marks in `src/sanity/guides/shots.ts`; recapture a picture (and move its marks) whenever the Studio screen it shows changes; (b) art for the eight guide meanings that have only a placeholder glyph on a stone (the Gemini brief is drafted; liked art goes into Figma as it is); (c) the navbar status line: a signed-in check on the live Studio, since the clipping seen once did not reproduce under mock auth (the text now wraps; ask for a screenshot with the exact width if it persists); (d) the next card: redraw the remaining roughly twenty Studio surfaces from `src/sanity/kit/ui/`.

### 1h. Sermons, people and downloads: the human half (opened 2026-10-18)

- The signed-in Studio click-through of the new desk (the Start here panes, "Add the usual
  groups", the "Add Sunday's sermon" quick action prefilling date and preacher, Help for this page
  on a sermon, the two Checkup rules) has not been done: verified by build, typegen and tests only.
- The pastor adds "Sermons" to the menu himself (the Site Guide says how); menu data was not edited.
- Before the podcast is submitted (OPERATIONS.md, "The sermon podcast"): Site settings needs the
  church email (the feed's owner email; Spotify's verification code goes there) and the Sermons
  page needs a square podcast picture. The production feed today has neither.
- `sermonsPage`, `sermon` and `sermonSeries` have no `/preview/` route, so Live preview opens
  the live address for them (src/sanity/urls.ts) rather than a draft.

---

### 1h. Switch the form builder on (opened 2026-10-18)

**Resend live 2026-12-13.** Visitor mail now goes out through Resend from `hello@mail.firstauburn.org`
(verified sending domain `mail.firstauburn.org`; the Resend account sits under the church's web address, which
forwards through Cloudflare Email Routing; the API key is in 1Password as "Resend API key: First Baptist Auburn
website"). `RESEND_API_KEY`, `MAIL_SECRET`, `MAIL_FROM` and `MAIL_PROVIDER` are Worker secrets, and a live
sign-up confirmation was delivered. The email polish pass (lockup header, VML button, dark mode, the church's own
building and sanctuary pictures, calendar link on an RSVP) shipped the same day: OPERATIONS.md, "Email". Still open:
Reply-To on the newsletter and the "please confirm" email (the shared mail files set none; it needs a change in the
starter, see OPERATIONS.md), and a look at each email in a real Gmail, Outlook and Apple Mail inbox.

**Wired 2026-12-12.** The D1 database `fbc-auburn-contact` exists with all five migrations applied, Email
Sending is enabled for the domain (in the dashboard: the command-line token lacks that permission), the three
secrets are set, and `wrangler.jsonc` binds `CONTACT_DB` and `EMAIL`. Every form goes to the pastor's verified
inbox for now. Still open here: mail to visitors (RSVP confirmations, the newsletter) needs Workers Paid plus
`MAIL_SECRET`, and enabling Email Sending set the domain's DMARC to `p=reject`, so when the church moves to its
own mail service its DKIM must be in place before anyone sends as the domain. Proof, same day: one labelled test through the live Contact form stored row 1 in
`contact_submissions` with `notified = 1`. Not yet tested: a form-builder form (prayer request) and the
Plan your visit RSVP, and no email has been looked at in a real mail app. The original notes follow.

**Blocker: Cloudflare resources and secrets only Nathan should create, and Email Sending needs the
church's domain on Cloudflare.** Workers Paid is not needed for forms that go to the church's own
verified addresses (free on any plan, Cloudflare pricing page checked 2026-12-12); it is needed only
for mail to visitors (RSVP confirmations, the newsletter).

The form builder (Content > Forms, the Form section, `/api/form/`) is built and tested locally
against a local D1 and a simulated email binding, but `wrangler.jsonc` binds neither, so on the
live site every Form section shows "please email or call us instead". The six steps are in
OPERATIONS.md, "Forms": create the D1 database, apply `migrations/` remotely, enable Email Sending,
put `CONTACT_FROM`, `CONTACT_TO` and `FORM_RECIPIENTS` as secrets, uncomment the two bindings,
deploy, send one labelled test and read `notified = 1` back. Close this when that row reads 1.

The same two bindings switch on Plan your visit's "Tell us you're coming" (`pyv-rsvp`, 2026-12-02), where
the page head's "Tell us you're coming" button lands (both planners came off their pages on 2026-12-12) (with `?party=`, echoed above the form). Until then it says RSVPs "open here soon" with a Get in
touch link. Send one test RSVP after wiring and read it in the Studio's RSVPs tool.

Also open with it: the church names who forms go to (Site settings > Forms starts with "Church
office" and "Pastor"), and the office hours in Church facts are empty until the church gives them.

### 1i. Section library: the signed-in Studio click-through (opened 2026-10-18)

The 21 new sections render on `/styleguide/sections/` (Playwright: `tests/church-blocks.spec.ts`)
and the schema type-checks, but no one has added each from the "+ Add" menu in the signed-in Studio
yet: check the grid pictures, the plain-English descriptions, the "Who receives it" picker on a form
(it reads Site settings > Forms live), the prayer-form warning, and that a page with a notice or a
countdown publishes and shows on the next build. The Sanity dataset needs no migration: every field
is new and optional.

### 1j. Church page templates and seasonal saved sections (opened 2026-10-18)

**Blocker: the signed-in click-through.** The dataset write is done: the 12 saved sections were
seeded as drafts on 2026-10-18 (`seed-section-patterns.mjs --apply`; a rerun now reports 0 changes).

39 page templates in seven menu groups (`src/sanity/pageTemplates.ts`, shown as "Group: Title")
and 12 seasonal saved sections (`src/sanity/sectionPatterns.ts`) landed on
`feat/church-templates`. Verified by typegen (no change), check, build, unit tests (every template
and pattern: allowed blocks, fresh keys, example markers, copy rules, schema limits, and no page
warning but "example text") and four templates rendered locally at 375 and 1280.

- **Seed the saved sections.** They live in the dataset, so they are offered only once
  `scripts/content/seed-section-patterns.mjs` has run. It creates twelve DRAFT saved sections,
  skips any that exist, and never overwrites or deletes. Dry run (read only, already clean on
  2026-10-18: 12 to create): `node --experimental-strip-types scripts/content/seed-section-patterns.mjs`;
  write: the same with `--apply` and `NCS_PRODUCTION_WRITE=yes`. Then check Pages, Saved sections.
- **Signed in:** make one page from each group, check the "Group: Title" menu reads well, that
  every Example line warns, and that the red "required" boxes left for the pastor (a countdown's
  first day, a progress bar's goal and amount, which form to show) are the only errors. Insert one
  saved section as a copy.
- **Pastor's words:** the Beliefs drafts follow the Baptist Faith and Message 2000 but are Example
  lines for him to rewrite; the State Convention of Baptists in Ohio card is there for him to keep
  or remove.

### 1t. Search and share on real sermons and news (opened 2026-10-18)

**Blocker: the production dataset has no sermons or news posts yet.** Card 126 put visitor search and share buttons
on the site. Verified on a local build of the live content plus a temporary sermon-shaped page (not committed): the
dialog finds pages, the type filters, the date and passage line, the keyboard, axe, the night-menu row, the share links
and Copy link. CI builds without content, so its search tests cover pages only and its share tests find nothing to
check. Once the first sermon and news post are published and deployed:

- Search the live site for a word from the sermon and for its passage ("Romans 8"); the result shows Sermon, the date
  and the passage. Same for a news post (News, the date).
- Under the sermon, the share buttons: Facebook and X open their share pages with the sermon's address, Email opens a
  message, Copy link says "Link copied". On a phone, Share opens the phone's share sheet.
- Build with the public identifiers (`PUBLIC_SANITY_PROJECT_ID=wdpzvn6m PUBLIC_SANITY_DATASET=production npm run build`)
  and run `npx playwright test tests/search.spec.ts`: the share half finds the sermon and news pages by itself.

### Email: what the site does not send (noted 2026-12-12)

The branded templates cover every email the site sends (`/styleguide/emails/`). Not built, on purpose: a notice to the
church when someone replies to an event (today they are read in the Studio's RSVPs tool, so someone has to look), and an
automatic "we got it" reply to contact and form senders (needs Workers Paid, and can be abused to email strangers). Once
the forms are live, send one of each to a real Gmail and a real iPhone and look at them there.

## Known gaps, deliberately open

### Forks of the starter's copies of Auburn's own pieces (opened 2026-10-27)

Cards 186 to 198 took Auburn's work into the starter; Auburn then adopted the starter's copies where
nothing on screen changed. These stayed Auburn's own, each with a "Fork of the starter's ..." header
naming why: `src/scripts/flow.ts` and `src/styles/flow.css` (card 192: the starter holds the first
screen still and has no brick unit), `PhotoHero.astro` and `photo-hero.css` (card 189: different
frame and shade), `ShotRequest.astro` and `ClientNotes.astro` (card 195: Auburn's ink, wording and
classes), `scripts/lib/svg-path-compact.test.mjs` (card 197: the starter's every-SVG check tells -0
from 0 on Auburn's logos). Not adopted at all: the form builder's `site-form.ts` (card 194; Auburn's
`church-form.ts` keeps the "Prayer request" naming), business facts and the latest-video block
(cards 196 and 197; Auburn keeps church facts and `church-video.ts`), `photo-hero.ts`, `HeroVideo.astro`,
`FlowMotion.astro`, and the where-next rows and action bar as Site settings (card 191; Auburn keeps its
tables; moving them needs a dataset write). Revisit when the starter's copies grow the hooks Auburn
needs (a first-screen option and a lay unit in `flow.ts`), and when a starter fix lands in one of them.

`public/site.webmanifest` is Auburn's own (2026-12-13): `display: standalone` with `id`, `scope` and the paper `#FBF6EF`, so phones offer Install for the website. The starter's `generate-favicons.mjs` writes `display: browser` on purpose (sites are not apps) and `studio-app.ts`'s header still says so; never rerun `generate-favicons.mjs` here without restoring this file. `src/lib/site-manifest.test.ts` fails if it goes back.

Church Trac (starter card 152) removed 2026-12-12: the church uses Tithely for giving and the site's own forms and events.

### Card 137 on Auburn: try the tours signed in (opened 2026-10-19)

The tour engine, the job kinds and the capture scripts are in (PORTS.md card 137). `src/sanity/studio-tours.ts` now holds Auburn's own tours (mapped 2026-10-19). Still to do at launch: try each tour signed in (the anchors on documents and the newsletter's send step were not checked against the live Studio), and capture the shots (`tools/guide-shots/shots.json`). No clips: dropped 2026-12-19 (card 242). Detail: `docs/agent/studio-kit.md` "Spotlight tours".

### 17. Card 135: Home's banner style slot (2026-10-19)

Home's banner takes its look from `kitConfig.homeBanner.style` when the site sets one; Auburn sets none and its banner is unchanged. Nothing to do here unless the banner is restyled: do it in the slot, never in CSS by class name (docs/agent/studio-kit.md, "Home's banner style").

### 16. Cards 131 and 132: the Studio surfaces still in plain @sanity/ui (opened 2026-10-19)

Cards 131 and 132 redrew tool headings, Home (every card), the findings, the weekly checklist, "Is it live?", Quick
update, Post a photo, the tour, the Section Look radio, Messages, the empty lists, CollectionIntro (Sermons, People, Downloads), the splash and the offline page in the design language.
The Section Look radio now draws each look as a small section in the site's devices. Card 134 added the field "How to"
chip (ten fields mapped in `GUIDE_FOR_FIELD`, guides/content.ts) and icons on every document field group. The sign-in
heading is blocked in sanity 6.19: `AuthConfig` has no login component slot, and a custom `AuthStore` drops the
Studio's request handler (studio-kit.md "The edges"). Revisit on each Sanity upgrade. A chip on the sermon's video
link waits on field keys scoped by document type (`videoUrl` is also a section field). PreviewNavigator keeps its Spinner (preview stack; change it only with the
preview rules in hand). Also: check the new surfaces signed in on the live Studio (the bench uses made-up data).
Detail: `docs/agent/studio-kit.md` "Every surface in the language".

### 1u. Section looks and the photo viewer: the signed-in check (opened 2026-10-18)

Built and verified on the built site (PORTS.md card 124): the looks wall `/styleguide/looks/`, the
viewer's keyboard, focus and swipe tests, axe, and parity on the fallback build (no Sanity project in
the worktree, so real pages were not compared). Still to do signed in:

- Open a text block in the Studio, check the **Look** radio shows its three cards with their band
  pictures, pick Feature and then Standard (Standard clears the field), and publish.
- In the preview, pick Feature and Stone on a page and check the band changes without a reload
  (`look` is in `NON_STEGA_FIELDS`).
- On the live site, open a real gallery and a photo section on a phone: swipe, close, and check the
  full-size photo is sharp.

### 2. `npm run parity compare` is not a CI step

The baselines in `scripts/.parity/` are captured on a developer machine, and nobody in
this family has yet proved a Linux CI build reproduces them byte for byte. Parity is a
local gate today; `.github/workflows/ci.yml` carries the reason inline. To close this:
capture on CI once, diff against the committed baselines, and wire the step in if they
match.

### 3. `@astrojs/mdx` is installed but unused

No `.mdx` file exists in `src/` or `modules/`. It is kept because a project may want MDX
for long-form content, and removing it from a template is harder to undo than leaving it.
Drop it during a slop sweep (card 16) if it is still unused then.

### 4. The adapter and wrangler pins are tighter than the bug requires

`@astrojs/cloudflare` is pinned exact at 14.4.11 since 2026-12-18 (card 240); before that 14.3 to 14.4 (with `astro` ^7.4.0 since 2026-10-17, card 97)
and `wrangler` at `~4.151.3` (from `~4.129.0` on 2026-10-24 through Dependabot PR #16, the
undici security fix, checked by a real production deploy; `~4.129.0` itself came from 14.2.4
and `~4.110.0` on 2026-10-13, card 94, with a real `wrangler deploy`). Verified that 14.3.4 and 14.4.0 do **not** emit `legacy_env` into the
generated config, so card 14's
original failure does not reproduce here; the pin holds the pair together because the
adapter peers `wrangler ^4.125.0` and every wrangler from 4.126 bundles a miniflare 5 alpha.
Revisit when a newer adapter's peer range and emitted config are both checked by hand
against a real `wrangler dev` and a real deploy.

**Open, card 97 (2026-10-17):** the astro 7.4 / adapter 14.4.0 move was checked with a
`wrangler deploy --dry-run` (exit 0, one `k2` unexpected-field warning) and a local `wrangler dev`,
not a real deploy: this session had no Cloudflare credentials. Do one real deploy to a throwaway
Worker (or watch the first production deploy after merge) before porting it to the sites.

### 4a. Thirty npm advisories, accepted rather than fixed

**Checked 2026-09-18. `npm audit` reports 30: 14 high, 14 moderate, 2 low, 0 critical.**

**Rechecked 2026-10-17, with Sanity phase 2 (PORTS.md card 103): 42 (28 high, 11 moderate, 2 low,
1 critical).** The rise since 2026-09-18 is new upstream advisories, not the upgrade: `origin/main`'s
lockfile the same day (still the phase-1 set) reports 44. Phase 2 removes four (`@module-federation/vite`,
`@module-federation/dts-plugin`, `@sanity/workbench-cli`, `adm-zip`) and adds two CLI-only packages
(`@sanity/cli-build`, `@sanity/runtime-cli`). New since September, and flagged `fixAvailable` without
`--force`: `proxy-addr` (the critical), `compression`, `postcss-selector-parser` and
`@modelcontextprotocol/sdk`, all dev or CLI tooling. A plain `npm audit fix` is therefore no longer a
no-op; take it in its own PR, read its lockfile diff, and run the gates, rather than folding it into
a stack move. The counts below are the September baseline.

**NEVER RUN `npm audit fix --force` IN THIS REPO.** Its offered fix for the Sanity half of
the list is a DOWNGRADE of `sanity` from 6.19.0 to 5.14.1 and of `@sanity/vision` from 6.19.0
to 5.31.2, each across a major version. That takes the embedded Studio back a major line
with it, and the Studio ships with the site, so the damage lands on editors, not on a
developer's machine. It would also downgrade `@lhci/cli` from 0.15.1 to 0.6.1 and push
`wrangler` to 4.135.0, which breaks the pin CLAUDE.md rule 8 exists to hold. The plain
`npm audit fix`, with no `--force`, is harmless and already has nothing left to do.

**Why they are accepted.** Every one of the 30 is in tooling that runs at build time or in
CI. None of it is in the bundle a visitor downloads, and none of it is in the Studio
runtime either: the `sanity` and `@sanity/vision` entries are flagged through
`@sanity/cli`, the command-line package used for `typegen`, `sanity cors` and dataset work,
not through the Studio code the browser loads. The three roots:

- **The Cloudflare build chain, 5 packages.** `wrangler`, `@cloudflare/vite-plugin`,
  `miniflare`, `sharp`, `undici`. Everything here runs on the machine doing the build.
- **The Sanity CLI chain, 13 packages.** `sanity`, `@sanity/vision`, the four `@sanity/*`
  CLI packages, the two `@module-federation/*` packages, `@vercel/frameworks`, and the
  `js-yaml`, `smol-toml`, `adm-zip` and `typeid-js` underneath them.
- **Lighthouse CI, 12 packages.** `@lhci/cli`, `@lhci/utils`, `lighthouse`,
  `puppeteer-core`, `@puppeteer/browsers`, `extract-zip`, `tmp`, `external-editor`,
  `inquirer`, `qs`, `body-parser`, `uuid`. This one only ever runs in
  `.github/workflows/lighthouse.yml`.

**What would actually change this.** Upstream releases, nothing else. The Sanity set moves
as one planned set (phase 2 was taken on 2026-10-17, PORTS.md card 103), which is a
deliberate piece of work and not an audit fix. `undici` moved to the patched 7.30.1 on
2026-10-24 with wrangler 4.151.3 (PR #16); `sharp` clears when a wrangler release inside the
`~4.151` line picks up a patched one. Several of the others (`proxy-addr`, `compression`,
`postcss-selector-parser`, `body-parser`, `@modelcontextprotocol/sdk`) were taken from
Dependabot PRs the same day, so rerun `npm audit` before trusting the counts here. Lighthouse CI clears when `@lhci/cli` ships a 0.15.x that drops
the old `puppeteer-core` and `tmp`.

**To check whether anything has changed since this was written:** run `npm audit`. If the
summary still reads 30 with the same 14/14/2 split, nothing has moved and this entry stands.
If the numbers differ, find out which root moved before editing anything, and re-read the
`--force` warning above before touching a dependency.

### 5. Seven eslint warnings, all unused bindings

`npm run lint` is a CI step now (2026-09-06) and exits clean, but it still prints seven
`@typescript-eslint/no-unused-vars` warnings: unused imports in `Footer.astro`,
`richSections.ts`, `structure.ts`, the journal index and a couple of others, plus one unused
`SHOW_THRESHOLD` in `BaseLayout.astro`. Warnings do not fail the run. Triage them in a
slop sweep (card 16); each is either a dead import to delete or a binding that was meant
to be used and is not, which is the more interesting kind.

### 7. Two PORTABLE scripts are excluded from prettier

`scripts/sync-check.mjs` and `scripts/page-parity.mjs` are the only marked files whose
quoting `prettier --write` would rewrite, and reid-design-site, mas-monograms and
presacademy carry them byte-exact. Formatting them here would put four repos into DRIFT
the moment anyone runs `npm run sync-check`. They are in `.prettierignore` with that
reason inline. To close: format them in ONE pass that lands in every repo in the family
at the same time.

### 8. The sibling repos will report DRIFT on the new test files

The family test standard's six canonical files were written here on 2026-09-06
(`playwright.config.ts` and five of the six files in `tests/`). The client repos got the
same standard the same day, but their copies were written against their own sites and
carry different comments and, in `a11y-dark.spec.ts`, an inline `FORM_ROUTES` that has
been moved out to `routes.ts` here. So the first `npm run sync-check <repo>` after this
lands will report DRIFT on those files. That is the library of record working as
designed, not a bug: the next sync session pushes this repo's copies out. Do the sync
before treating any drift report from those paths as meaningful.

### 9. `apply-brand` is not idempotent on globals.css

**Cosmetic, found 2026-09-13, deliberately not fixed in the same commit.**

CLAUDE.md and the script's own header call `apply-brand` idempotent, and semantically it
is: running it twice produces the same STYLESHEET. It does not produce the same FILE.
Running it on this repo, whose globals.css already matches its own brand.config.json,
rewrote 75 lines: single quotes to double on the `@import` lines, and lowercase hex to
uppercase (`#434e5c` to `#434E5C`, because the config stores uppercase). Prettier then
disagrees with the result, so `npm run format:check` fails on a file nobody edited.

That is harmless until somebody runs the script on a project with a clean tree, sees a
75-line diff in the most load-bearing file in the repo, and has to read all of it to
confirm it says nothing. To close: normalise hex case and quote style to what Prettier
writes before comparing, or run the file through Prettier at the end of the rewrite.

### 10. The scaffold is finished (DONE, 2026-09-18)

`faq` and `about` are marked, and so are `testimonials` and `philosophy`, which this item
did not ask for and which a race site or a school wants gone just as much. Seven
capabilities are removable now: `about` (31 files), `faq` (34), `journal` (31),
`philosophy` (16), `process` (29), `services` (32), `testimonials` (21). Each was proven
by running its own removal followed by typegen, `astro check`, build and the unit tests,
and all seven together were proven the same way.

This item's open question was whether re-pointing tests at a section every project keeps
counts as editing tests to suit a tool. It does not, and the reason is worth keeping: in
all three files the faq section was the EXAMPLE and something else was the subject, so
pointing the example at a block nobody removes is a correction, not a concession. The
same turned out to be true of `about`: `storySection` and `founderSection` were the
cadence suite's stand-in CONTENT and SELF_CONTAINED types, and a fork dropping about
would have lost coverage of the cadence itself. Where a section really IS the subject it
kept its name and took a marker.

The seed audit landed with it, along with the modules archive, the reserved-slug
cleanup, and the Studio audit ported from the Stone Steps build.

### 15. Studio app, Post a photo, Earlier versions (starter card 125): switch on and check (opened 2026-10-18)

Built, unit-tested and checked on the build (manifest valid, worker on /studio/ only, offline page, Chrome's
installability check clean). To switch Earlier versions on: the nightly backup running (`sanity-backup.yml` with
`BACKUP_PASSPHRASE`, `SANITY_AUTH_TOKEN` and the `SANITY_PROJECT_ID` variable), the repo secret
`SANITY_API_WRITE_TOKEN`, and the Worker's `GITHUB_DEPLOY_TOKEN` (fine-grained, this repo only, Actions: Read and
write) with `GITHUB_REPO` in wrangler.jsonc. Until then the panel offers "Ask Nathan to restore this". Not yet done:
install it on an iPhone and an Android phone, post a photo from a phone into a gallery and into a News and notes post
(signed in), and one scan and restore round trip on a real page, finished with Discard changes.

### 11. Three things the scaffold work left open

**Queued, 2026-09-18.** None blocks anything; each is a smaller job than it looks and
each is written down because the reason decays faster than the code.

**`dynamicListSection` cannot lose its last source cleanly.** Its four sources (journal,
services, testimonials, faqs) each belong to a capability, and the block itself belongs
to none. Removing all four now leaves a valid build, because the `source` prop widened to
`string` and the GROQ `select()` gained a `[]` default arm, but it also leaves an
editor-facing block whose dropdown offers nothing and which can only ever render empty.
Either the block should become a capability of its own, or the schema should hide it when
its options list is empty. The second is probably right and is a ten-line change.

**Seed markers cannot express a capability inside another capability's page.** Markers
never nest, so the aboutPage seed is `about` end to end including the `valuesSection` in
its pageBuilder, which is `philosophy`. Remove philosophy while keeping about and the
seeder plants a block of a type the schema no longer declares. It is a dataset problem
rather than a build one and the boundary is defended in the file's header, but a fork
doing exactly that combination will see an unknown-type block in the Studio.

**`lighthouserc.json` still says "the nine module routes under modules/".** There are two
staged modules now and eleven archived ones. The file is owned by another agent's wave
(the family test standard, PORTS.md card 35), so the sentence was left alone rather than
edited across an ownership line. One-line fix, next time someone is in there.

### 13. `measure-tap-targets.mjs` reports closed `<details>` content

**Closed 2026-10-04 in the starter (PR: fix/tap-scan-closed-details).** The script now skips anything inside a closed
`<details>` other than its own `<summary>`, with `--include-closed-details` as the opt-out, and
`scripts/lib/measure-tap-targets.test.mjs` pins it; see PORTS.md card 83, "Closed `<details>`". What is left is the per-site
resync only: presacademy, mas-monograms and nixoncreativestudio each carry the previous marked copy and take the new one
by straight overwrite (starter PR first, then the three, in the order in `.claude/rules/library-of-record.md`). Delete this
item once all three have merged. The original report follows.

**Queued, 2026-10-04.** False positive found by the mas-monograms port (PR #72, PORTS.md card 83 lesson 3). Content
inside a closed `<details>` other than its `<summary>` (a mobile filter panel, say) is not rendered, but the script still
reads its geometry and hit-tests it, and the point lands on whatever sits underneath. mas-monograms `/style-gallery/`
reported 68 stolen-tap warnings; with the panel opened it was 0 under 44px and 0 stolen. Teach the script to skip any
element inside a `<details>` without the `open` attribute unless it is that `<details>`'s own `<summary>`, add a fixture
check for it, and say so on card 83. The script is `PORTABLE`, so the order in `.claude/rules/library-of-record.md`
applies: starter PR as a draft first, then the three ported sites (presacademy, mas-monograms, nixoncreativestudio) resync.
Until then, open the panel in the scan or read the list and ignore warnings under a closed `<details>`. Not done in the
2026-10-04 docs PR on purpose: it changes a marked file.

### 6. `docs/agent/` deep-dives still carry client-specific nouns

Flagged in the topic index (now docs/claude/topic-index.md, formerly in CLAUDE.md) since the fork. The 2026-08-28 pass corrected every
stale `studio/` path and every `studio:deploy` instruction in the live docs, but the
examples inside them were not retoned. Trust the patterns; fix nouns when you touch a
file.

### 14. Share images: the styleguide (opened 2026-10-18)

The branded share cards (OPERATIONS.md, "Share images") cover every visitor route. Two loose ends:
`/sermons/` and `/bulletin/` have cards (2026-10-18); a sermon or series page shares its own
picture or YouTube thumbnail and falls back to `sermons.png`, so there is no card per sermon. The
one left: the four noindex `/styleguide/` pages point at `/og/styleguide*.png` files that do not exist (harmless,
nobody shares them; a `STATIC_ROUTES` row each, or leave them).
