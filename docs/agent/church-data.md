# Church data: facts, This Sunday, This week, the replay and the weather

Added 2026-10-17. The church's facts are typed once, in **Site settings > Church facts**, and every
place the site shows them is derived from there at build time (CLAUDE.md rule 15). This page is
the usage note for the drop-in components; see them all at once on `/styleguide/church-data/`
(noindex).

## Where the data lives

| Fact            | Field (Site settings, group "Church facts")         | Confirmed flag             |
| --------------- | --------------------------------------------------- | -------------------------- |
| Address         | `churchAddress` { street, city, state, zip }        | `churchAddress.confirmed`  |
| How to find us  | `churchAddress.findUs` (one optional sentence)      | n/a (Jacob's own words)    |
| Service times   | `serviceTimes[]` { label, day, time (24h), note }   | each row's `confirmed`     |
| Phone           | `phone` (Identity & contact)                        | `phoneConfirmed`           |
| Takes texts     | `phoneTakesTexts` ("Call or text", an sms: link)    | n/a (rides on the phone's) |
| Pastor's phone  | `pastorPhone` + `pastorPhoneLabel` ("Pastor Jacob") | n/a (always call or text)  |
| Year founded    | `foundedYear`                                       | `foundedConfirmed`         |
| YouTube channel | `youtubeChannelId` (UC..., 24 characters)           | n/a                        |

- **The pastor's own number** (2026-12-12): `pastorPhone` (optional) resolves to `facts.pastorPhone`
  `{ display, tel, sms, label }`, or null when empty; the sms link is always on and the label
  defaults to "Pastor Jacob". It shows beside the church line, never instead of it: the Contact
  details card and "Or call" line (`ContactFormSection.astro`), a footer Contact line, the "call or
  text" lines in `FormBlock.astro`, and the Contact details block (`ContactCardBlock.astro`). The
  "Need the pastor?" Call and Text buttons use it when set (he is the after-hours number) and fall
  back to the church phone. The header menu panel's "Call the church" row stays on the church line.
- **Bible translation** (2026-12-12): the Legacy Standard Bible (LSB) is first in `TRANSLATIONS`
  and the default for the page-builder translation field; KJV, CSB and the rest stay on the list.
  The footer carries the LSB copyright notice on every page, and its fallback verse is Hebrews 13:8
  (LSB).
- **Giving** (2026-12-12): `givingUrl` (the Tithely giving page, "Online giving link (Tithely)")
  sits on the Church facts tab in `churchFacts.ts` and resolves through `resolveChurchFacts` like every fact.
  Since 2027-01-01 every Give link (header, menu, footer) opens the site's own `/give/`, and only that
  page's "Give online" buttons open Tithely: two people trying the site met a payment page headed by a
  service they had never heard of, and missed the page that explains checks. `src/lib/give.ts` writes the
  line beside the button (who is paid, and who handles the card).
- Schema: `src/sanity/schemaTypes/churchFacts.ts`, spread into `siteSettings.ts`.
- The clock (`src/lib/church-clock.ts`: the time zone, `churchNow`, `clockLabel`) is a file of its own that
  `church-facts.ts` passes on, so a browser script that needs only the time of day is not sent the rest. The same
  for `plain()` (`src/lib/plain.ts`) and for the two windows around worship (`src/lib/live-clock.ts`, which
  `live-service.ts` passes on). In anything a browser script imports, ask those files, never
  `church-facts.ts` or a file that reads it: one helper from there brings the calendar's arithmetic with it,
  10 KB on every page. `browser-imports.test.ts` follows every script's imports and names the chain.
- Resolver: `src/lib/church-facts.ts` (`resolveChurchFacts`, `thisSunday`, `thisWeek`,
  `churchJsonLd`), pure and unit-tested. Components call `getChurchFacts()` from
  `src/lib/church-data.ts`; never read the raw settings document for a fact, and never type a
  time or an address into a component.
- With Sanity empty, each fact falls back to `FALLBACK_FACTS` (the values from the church's
  Facebook page), all unconfirmed. There is no fallback phone.
- The round social buttons (header strip, phone menu, footer, and Contact's "Follow along" since
  2026-10-26) all come from one list, `resolveSocialLinks()` in `src/lib/social-links.ts` (icons in
  `social-icons.ts`; both PORTABLE since starter card 167, so edit them in the starter; the Facebook fact goes
  in as the generic `pinnedFacebook` argument): Site settings > Social links in order, with the Facebook fact added when the
  list has no Facebook entry (2026-10-24). At most `MAX_SOCIAL_LINKS` (10) rows.
- **Social links are editor-managed (2026-10-26).** The editor pastes a link and, optionally, a
  label; `platformFromUrl()` reads the platform from the address's host (Facebook, Instagram,
  YouTube, TikTok, WhatsApp, X/Twitter, Threads, Spotify, Apple Podcasts, Vimeo, LinkedIn,
  Pinterest, Nextdoor, Flickr, Linktree, Houzz; a new one is a row in `PLATFORMS` plus an icon, in the
  starter). An unknown site gets the plain link icon and the label, or its domain. The old `platform` dropdown is
  hidden, not removed (rule 1): it only stands in for an address the site does not know, so
  existing rows keep their icon. It stays in `NON_STEGA_FIELDS`.
- **WhatsApp** shows only for an https group invite (`chat.whatsapp.com/<code>`) or number link
  (`wa.me/<number>`); any other WhatsApp address is left out (and out of the JSON-LD `sameAs`),
  so there is never a broken button. Never build a wa.me link from the church phone. Until the
  church sends its link, no WhatsApp button shows (For Jacob note on Contact).
- The Studio requires https and warns (never blocks) on an odd address: a platform's home page,
  a search results page, an unusable WhatsApp link (`socialUrlWarning()`).
- **Places served.** `site.areaServed` (`src/data/site.ts`: Millville, Ross Township and
  Hamilton, OH, in Pastor Jacob's phrase "Millville, Ross and Hamilton") is the Church JSON-LD's
  `areaServed` whenever businessInfo has no service areas. Not a confirmable fact, so it always
  shows. The footer line, the Home and About descriptions, the About subhead and Plan your visit's
  "Find us" intro carry the same phrase (`scripts/content/millville-whatsapp.mjs` for the Sanity
  side).
- `day`, `time` and `youtubeChannelId` are in `NON_STEGA_FIELDS` (rule 8b).

## The "To confirm" tag

Where a fact appears without room for the tag, it waits for its flag instead: the phone shows in the
menu and in Home's header line only once `phoneConfirmed` is ticked (2026-10-24); the footer's Get
in touch and the Contact page show it straight away, with the tag.

`NotConfirmed.astro` is the small inline tag from the mockups. Pass the fact's flag:
`<NotConfirmed confirmed={facts.founded?.confirmed} />`. It renders nothing once the flag is true,
so the tag disappears on its own when someone ticks the box. Unconfirmed facts are also kept out of
the site-wide JSON-LD (`src/lib/schemas.ts` merges `churchJsonLd`): no street address, phone or
service time is published to search engines until it is confirmed. The JSON-LD type is `Church`
(Site settings > Business type, empty means Church; no `priceRange`), and each confirmed
gathering is an `Event` with a weekly `eventSchedule` (2026-10-17).

`/sunday.ics` (`src/pages/sunday.ics.ts`, `sundayIcs`) is "Add Sundays to my calendar": one weekly
event per confirmed Sunday gathering, from this Sunday, at the address. The This Sunday card links
it only once a Sunday time is confirmed.

## Times, grouped and named (re-audit 2026-10-26)

Two rules in `src/lib/church-facts.ts`, unit-tested in `church-facts.test.ts`:

- **Group by day AND time.** `timeSlots()` puts a day's gatherings that start at the same minute in one
  slot, each with its own name: Wednesday reads "6:00 pm · Bible study and prayer, Youth", never "6:00 and
  6:00 pm". `weeklyRhythm()` (Home's "Every Wednesday · 6:00 pm · ..." lines) and `thisWeek()` (one row per
  day and start time) both use it, so Home and Events agree. `timesPhrase()` says a shared time once.
- **Name each time in the short line.** `namedTimes()` builds "Sunday School 9:45 · Worship 11:00" from each
  service's own label (cut to its first words by `shortLabel()`: "Sunday School for all ages" becomes
  "Sunday School"), so two times never read as two services. The am/pm goes when every time is in the same
  half of the day. Any service without a label falls back to the old "Sundays 9:45 and 11:00 am". Used by
  the desktop top strip and the phone menu (`Header.astro`), Home's phone fact line (`SundayFacts.astro`),
  the Sunday bar (`SundayBar.astro`) and the times band's phone bar (`TimesBand.astro`). `dayWithTimes()`
  (the Find your place cards and Home's bands) names them the same way when a card covers two or more
  times ("Sundays: Sunday School 9:45 · Worship 11:00"). Never type the line into a field.

The times band (`TimesBand.astro`) also carries the address on phones since 2026-10-26, with Directions
(Google Maps) and Apple Maps under it, so Plan your visit gives the where on its first screen.

## A different Sunday (dated changes that undo themselves, 2026-10-26)

Church facts > **A different Sunday** (`timeChanges[]` on Site settings, `churchFacts.ts`): each
entry is a date, what changes (`change`: `time` a different time, `cancelled`, `extra` an extra
service), which gathering (`service`: a Service times row's key, its name such as "Worship" or the
short name "Sunday School", or `all`), the time ("10:30 am", "6 pm", "18:00"; `parseFriendlyTime`),
an extra service's name (`label`) and an optional note. The usual Service times are never touched,
and nothing is retyped (rule 15).

- **The logic** is pure, in `src/lib/church-facts.ts`: `resolveTimeChanges` (half-filled entries
  dropped), `dayPlan(facts, date)` (one date's gatherings with its entries made: a cancellation beats
  a new time; a time or cancel entry only matches gatherings that meet on that weekday, so a
  Worship change dated on a Thursday changes nothing, and an extra service can be any day),
  `changeSummary` (the sentence), `upcomingChanges` (today on, church clock; past entries are
  ignored everywhere), `sundayLineServices` (what the chrome's short lines name). Tested in
  `sunday-changes.test.ts`: America/New_York either side of midnight and the clock change, past
  entries, other weekdays, the JSON-LD and both calendar files.
- **Where it shows.** `thisSunday()` returns that date's `services` (plus `regular`, `cancelled`,
  `changed`, `change`), so the This Sunday cards (`ThisSunday.astro`, Home's `SundayCard.astro`),
  the phone menu card (`Header.astro` to `MobileNav.astro`), the footer's closing times, the times
  band (title "This Sunday at Auburn" that week), the Sunday bar ("This Sunday only"), Home's phone
  fact line and the Live now banner's start (`worshipStartThisSunday`) all follow it.
  `SundayChange.astro` draws the one line ("THIS SUNDAY ONLY Worship at 10:30 am instead of
  11:00 am. Weather: ..."), white on brick red for the tag. `thisWeek()` rows carry a `note`
  ("Instead of 11:00 am", "This week only", "Cancelled this week", the day's note) and a cancelled
  gathering stays struck through; Home's This week lists changed gatherings beside the calendar's.
- **Search engines and calendars.** With the build moment (`churchJsonLd(facts, now)`), each
  confirmed weekly Event's `eventSchedule` gets `exceptDate` for upcoming changed dates, and each
  change is told as a dated Event (`EventRescheduled` with `previousStartDate`, `EventCancelled`, or
  `EventScheduled` for an extra service; a change to an unconfirmed gathering is kept back).
  `/sunday.ics` and `/calendar/<key>.ics` write an `EXDATE` for a cancelled date and the same `UID`
  again with a `RECURRENCE-ID` for a new time (gatherings.ts passes them to the starter's
  `buildIcs` as its `exdate` and `recurrenceId` fields, starter card 177; `/sunday.ics` is still
  written by hand in church-facts.ts); `/sunday.ics` also carries a coming Sunday's extra service.
- **Why build time, not a browser check.** Every place above is already derived at build time from
  the build's clock, and the site already rebuilds on the publish webhook (the change appears about
  two minutes after Jacob publishes) and every morning at 10:00 UTC (`deploy.yml`), so the first
  build of the day after drops it. That one rule covers the HTML, the JSON-LD and the `.ics` files,
  which a browser script could not reach. The cost is the same as for "This Sunday" itself: if the
  scheduled rebuild did not run, yesterday's change would linger until the next one.
- **Studio.** "Which gathering" is a dropdown of the Service times rows plus "Everything that day"
  (`ServicePickerInput.tsx`); warnings (never errors) for a past date, a gathering that does not meet
  that weekday or no longer exists, "all" with a new time, and a time with no am/pm before 7.
  Quick update's **Change this Sunday's times** (`kit.config.ts`, id `sunday-times`) appends an entry
  in a few taps; it stores the gathering by name ("Worship", "Sunday School"), which the matcher
  accepts. Guide: "A different Sunday: change the times for one day" (Housekeeping).
- `change` and `date` are in `NON_STEGA_FIELDS` (`service` and `time` already were).

## Every week (the Events page, 2026-10-25)

Since 2026-12-13 Home draws its week inside the hero's This Sunday card (`SundayCard.astro`, "The week ahead", the same
`thisWeek()` rows), and `HomeBoard.astro` skips a This week block that comes after the hero; the block stays in the
Studio, and the Events page's `everyWeek` block is unaffected. The card shows those rows through `sundayCardWeek()`: not
the Sunday it already lists, and not next Sunday's regular services, which `thisWeek()` adds once today's have started
(2026-12-20). Events stay, and so does a service moved, cancelled or added that week.

The This week block (`thisWeekSection`) has a `mode`: `thisWeek` (the default, Home: the next seven days, one row per
day and start time, with dates) or `everyWeek` (Events: `EveryWeekList.astro`, each service time once, Sunday first). Both read the
same Service times, so Home and Events cannot disagree; add a gathering there (Youth on Wednesday was added by
`scripts/content/audit-collections.mjs`) and it shows in both, in the Plan your visit times and in the Ministries
card's "when" line. Each Every week row links to the Ministries card it is about (matched by name, `matchMinistry`
in `src/lib/gatherings.ts`, to the card anchors Find your place draws; a Sunday gathering with no card goes to Plan
your visit) and, once its time is confirmed, to "Add to calendar": `/calendar/<key>.ics`
(`src/pages/calendar/[key].ics.ts`, `gatheringIcs`), one weekly event from its next date. An unconfirmed time gets no
file and no link, the same rule as `/sunday.ics`. The file is written by `buildIcs` (`src/lib/ics.ts`, the starter's PORTABLE copy, card 158), which escapes and folds the lines.

The Events "Coming up" block (`EventsBlock.astro`) draws each dated event as a row: a date tile (month over day), the
title, weekday, time and place, and one link: "More about it" to the event's own page when it was typed in the Studio
(2026-12-12, `docs/agent/events.md`), else "Ask about it" to the contact form with the event's name (UX PR D,
2026-12-06). When there is nothing dated it draws a warm panel instead, "Nothing on the calendar right now."
From 64rem a row runs the whole width: tile, title, day over time and place, and the link at the far right with a round
arrow (2027-01-02). The heading's line ends in "The full calendar" (`headLink` on `ChurchBand.astro`), everywhere but
on `/events/` itself.
with the Sunday gatherings and their times from Church facts (`dayWithTimes('Sundays', ...)`, never typed) and a
Plan your visit button; the block's own empty text shows only when no Sunday times are on file.

`churchAddress.findUs` is Jacob's optional "how to find us" sentence (parking, which door). It
shows on the This Sunday card and in the footer under the address; empty hides it.

## Drop-in components (`src/components/church/`)

All of them fetch their own data (memoized, one Sanity read per build), take no required props,
and draw only themselves: the section, heading and band around them belong to the page.

| Component             | Where the mockups put it                                                                    | Draws                                                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SundayChip.astro`    | Plan your visit (above the opening block; not Home, whose hero already carries This Sunday) | "Worship Sunday at 11:00 am" built in; refined in the browser on the church's clock to "Worship today at 11:00 am, starts in 2 h" and "Worship is on now" (+ Watch live) |
| `ThisSunday.astro`    | Home hero, Watch band, Plan your visit                                                      | "This Sunday, October 25 · Sunday School for all ages 9:45 am · Worship 11:00 am"                                                                                        |
| `ThisWeekList.astro`  | Home "This week at Auburn"                                                                  | The next 7 days: one row per day and time, plus the church's events (linked to their pages)                                                                              |
| `LastSunday.astro`    | Watch band (Home, top of Sermons)                                                           | Latest YouTube message: thumbnail, label, title; press to play. `slot="fallback"`                                                                                        |
| `SundayWeather.astro` | Plan your visit, under the address                                                          | "Sunday: 62°, sunny." (browser fetch, Wednesday to Sunday noon, hidden on any failure)                                                                                   |
| `ServiceTimes.astro`  | Plan your visit "When" facts                                                                | Each gathering: time (and day if not Sunday), label, note                                                                                                                |
| `ChurchAddress.astro` | Footer, Contact, Plan your visit                                                            | `<address>` lines plus "Get directions" (Google Maps search from the same fields)                                                                                        |
| `NotConfirmed.astro`  | Beside any provisional fact                                                                 | The tag                                                                                                                                                                  |

Example, a Watch band that falls back to Facebook until there is a YouTube channel:

```astro
<LastSunday>
  <p slot="fallback">
    We stream live on Facebook every Sunday at 11. <a href="...">Watch on Facebook</a>
  </p>
</LastSunday>
```

## Live now and the livestream (2026-10-24, ported from First Baptist Muncie)

The church streams on Facebook today and plans a YouTube channel. Everything below works on
Facebook now and gets better by itself once the YouTube channel id is filled in.

- **Where to watch** is Church facts `liveUrl`: the Live stream link, else the YouTube channel's
  `/live` page once `youtubeChannelId` is set, else the Facebook page from Social links
  (`liveVia` says which, for the words). **Every "Watch live" on the site opens our own panel first**
  (2027-01-01, `WATCH_PATH`, `/sermons/#live`: footer, Livestream block, the This Sunday card, the
  menu, the banner, `{watch}` links), because Facebook shows a signed-out visitor "This content isn't
  available". The panel (`WatchCinemaBlock.astro`) leads with the day and time, says what to do then,
  and links every place worship streams (`watchPlaces(facts)`: the live link, then TikTok from Social
  links). Its note that Facebook asks for a log-in follows the Church facts box "Facebook asks people to
  log in first" (`facebookNeedsLogin`): untick it once the church's Page is open to everyone.
- **The Live now banner** (`LiveBanner.astro`, in `BaseLayout` above the header on every page) is
  built hidden. `src/lib/live-client.ts` shows it from 5 minutes before worship (the last Sunday
  gathering) to 80 minutes after, on the church's clock (`src/lib/live-clock.ts`). The same
  script shows Home's "Live now" tag on the watch card, points that card at the watch panel, and turns
  the phone menu's "Watch live on Sunday" row into "Live now" (via `window.__churchLive` and the
  `church:live` event). Contract: `[data-live-show]` is shown while live, `a[data-live-link]` goes
  to the stream while live, the first `[data-live-start]` carries the settings.
- **The This Sunday card** says "Can't be there? Watch live at 11:00." With a YouTube
  channel it names the coming Sunday's scheduled stream instead ("Watch "<title>" live on
  YouTube"), read from the channel feed at build time (`upcomingStream` in `church-video.ts`: a
  zero-view upload published in the week ending on that Sunday; two different titles name none).
- **A real "Live now" (YouTube only).** With a channel id, the browser also asks
  `GET /api/live-status/` (SSR, `src/lib/live-status.ts`) around worship, at most once a minute;
  a fresh answer overrides the clock and links straight to the live video. It needs the Worker
  secret `YOUTUBE_API_KEY` (a Google Cloud API key restricted to the YouTube Data API v3):
  `npx wrangler secret put YOUTUBE_API_KEY -c dist/server/wrangler.json`. Two quota units per
  check, cached 90 seconds per isolate. Without the key or channel every answer is "unknown" and
  the clock decides. Facebook has no keyless live check, so on Facebook the clock always decides.
- **The Watch band's live button** (2026-10-25) says "Next live: Sunday 11:00 am" (worship's start, `worshipStart`,
  the same time the banner keys on) and turns into "Live now" while the live layer says worship is on (its
  `[data-live-show]` span shows, a `church:live` listener hides the other) and points at the stream
  (`data-live-link`).
- **The replay** (`LastSunday`) is unchanged: YouTube only, Facebook text in its fallback slot.

Nothing live renders unless Church facts has somewhere to watch (a Facebook link in Social links,
a Live stream link or a YouTube channel id).

## The Sermons page and the Bulletin (2026-10-25 audit)

- `/sermons/` opens with the Watch panel (`WatchCinemaBlock.astro`): the newest sermon on its screen, or, before
  the first one, the front of the sanctuary drawn in brick; then when and where to watch on a Sunday (`#live`).
- **The shelf** (`SermonShelfBlock.astro`, `BibleShelf.astro`, `src/lib/bible-shelf.ts`, 2027-01-02): the 66 books as
  bricks, as wide as the book is long. A book turns solid when there is a sermon from it, worked out from each
  sermon's passage (rule 15), so nobody files anything. Pressing one lists its sermons in the order of the book and
  puts `?book=mark` in the address; a gold marker stands in the book the pastor is in now (`bookInHand`: two
  or more sermons from it in the last 60 days, the newest within 21). It is a real list, so each brick's book is read out.
  The list under it is newest first.
- "Listen on the go" shows once a sermon has a recording (2027-01-01; an empty podcast is a promise the page cannot
  keep). Its feed address is the one the visitor is on, read in the browser, so it is right on the review address and
  after launch. An optional `minutes` on the sermon feeds the podcast's duration.
- A sermon with no picture, series picture or YouTube thumbnail is the book off the shelf, turned to face you
  (`SermonArt.astro`, `.c-art--blank`): the series, else the book, else its own title.
- The series band (`sermonSeriesSection`, `SermonSeriesGrid.astro`) draws cards. With three or more series
  (`seriesUsesPreview`, `SERIES_PREVIEW_MIN` in `src/lib/sermons.ts`) it also draws a typographic list beside one
  large 16:9 picture (`SeriesPreviewList.astro`, 2026-11-09): title, sermon count (`seriesCountLabel`, shared with
  the cards) and date range (`seriesSpan`) per row, each row a plain link to its series page. Hovering or tabbing to
  a row cross-fades the panel to that series' `SermonArt` in 200ms (instant under reduced motion); every picture
  sits stacked in the one frame, so nothing shifts, and the panel is `aria-hidden`. CSS picks which shows
  (`collections.css`, "Series list with a preview"): the list only under
  `(min-width: 64rem) and (hover: hover) and (scripting: enabled)`, the cards everywhere else (phones, tablets,
  touch, no JS, browsers without `scripting`). No inline script, so the CSP hash list is unchanged. The CI snapshot
  has no series, so `tests/series-preview.spec.ts` runs on the three-series fixture on `/styleguide/sections/`.
- **A sermon's own page** (`src/pages/sermons/[slug].astro`) is one brown panel: title, passage (to BibleGateway), who,
  when and how long, the screen, the notes, and an uploaded recording as a bar across the foot (`SermonListen.astro`,
  `src/scripts/sermon-listen.ts`: back 15 seconds, on 30, a line to drag, four speeds, and the place is kept in the
  visitor's own browser). Under it, the sermons before and after it in the same book and the book as a wall, one brick
  a sermon (`BookWall.astro`, `bookWall`), then the way to a Sunday. A missing fact leaves its place out, and with no
  recording it says so and offers the passage.
- **What a video link does** (`sermonVideo` in `src/lib/sermons.ts`): YouTube plays on the page, on a press. Facebook and
  TikTok open there, the button names them, and the page says that Facebook asks for a log-in. TikTok has a player
  for other sites, but on 2027-01-02 it answered TikTok's own example video with "Watch this video on TikTok" in two
  browsers, so it is not used. A `/series/<slug>/` page is the same panel and rows, in the order they were preached.
  An example sermon titled with a `[Jacob: ...]` note has no page and is in no list
  (`src/lib/unfinished.ts`, [private notes](content-pages.md)).
- `/bulletin/` shows `bulletinToShow` (`src/lib/sermons.ts`): the newest current Bulletin, else the newest one even
  if it has come down, labelled "Last week's bulletin" when it is more than six days old, with a line saying when
  the next goes up (the block's "When a new bulletin goes up" field since 2026-10-26, when /bulletin/ became a Studio page; empty shows the ask before launch, nothing after).

## How it stays current

The site is static, so the dates, the replay and the events move when it rebuilds: on every
publish (the Sanity webhook), on every push to `main`, and on a schedule in `deploy.yml`: every
morning at 10:00 UTC and Sunday at 18:00 UTC (after the service, for the replay and to move "This
Sunday" on to next week). On a Sunday the line reads "Today" until 90 minutes after the last
service starts.

The weather is the exception: it is fetched by the visitor's browser from api.weather.gov (free,
no key, CORS open) after the load event, because a forecast in a static page would be days stale.
The grid is cached in `src/lib/sunday-weather.ts` (ILN 28,51, resolved from the street address on
2026-10-17); if the NWS re-grids, the line simply stops showing.

## Failure modes, all quiet

- No YouTube channel id, or the feed fails: `LastSunday` renders its fallback slot (or nothing).
  Failures are logged in the build output as `[church-video]`.
- No events typed under Events: `ThisWeekList` shows the
  service times alone and no "All events" row. Events come from `loadChurchEvents()`, which reads
  the Studio's event documents (`docs/agent/events.md`). A failed Sanity read counts as no events.
- A calendar event at the same day and time as a regular gathering is treated as the same
  gathering and not listed twice.

## Testing

- Live now: `live-service.test.ts` (the window either side of daylight saving, the endpoint
  override) and `live-status.test.ts` (the YouTube calls, mocked). To see the banner, set a
  Facebook link and fake the clock in the browser console (replace `Date` with a class fixed at
  a Sunday 15:10 UTC, then dispatch `astro:page-load`).
- Unit: `church-facts.test.ts`, `church-video.test.ts`, `church-calendar.test.ts` (the
  recurrence arithmetic, ported from First Baptist Muncie), `sunday-weather.test.ts`.
- Fixture build: `CHURCH_DATA_FIXTURE=1 CHURCH_DATA_NOW=2026-10-21T16:00:00Z npm run dev` reads
  `tests/fixtures/church-youtube.xml` and `church-events.json` at a fixed Wednesday;
  `CHURCH_DATA_FIXTURE=unavailable` proves the fallbacks. No deploy sets either.
- A different Sunday: `CHURCH_DATA_FIXTURE=changes CHURCH_DATA_NOW=2026-10-28T16:00:00Z npm run build`
  adds a made-up change for the coming Sunday (Worship at 10:30, no Sunday School, a note) and an
  extra service that Thursday (`withFixtureChanges` in `church-data.ts`), so every place that shows
  it can be screenshotted without touching the dataset. The JSON-LD reads the raw settings, so it
  is covered by the unit tests instead.
