# Events in the Studio

Added 2026-12-12. The church keeps its calendar in Sanity, and nowhere else: the pastor adds an event once under **Events** and the build draws it everywhere events show.
This is an Auburn-only fork: the starter has no events collection on purpose (its sites keep their
calendar elsewhere), so nothing here is PORTABLE. A port card waits until another family site wants it.

## The shape

`src/sanity/schemaTypes/event.ts` (type `event`), three tabs:

- **The event**: `title`, `slug` (the page is `/events/<slug>/`), `allDay`, `start` (datetime),
  `end` (optional, hidden for all-day), `days` (all-day only, 1 to 14), `location` (empty means the
  church, from Church facts; a room here, like "Fellowship Hall", has the address put after it), `summary`, `image`, `body` (paragraphs and bullets), `cancelled`.
- **Repeats**: `repeats` (`none`, `weekly`, `monthlyDate`, `monthlyWeekday`, `monthlyLast`),
  `weekdays` (weekly only; empty means the start's weekday), `every` (1 = every, 2 = every other),
  `endsOn`, `skipDates`. "The second Tuesday" is worked out from the start date, never typed (rule 15);
  a fifth weekday reads as "the last".
- **Sign-up**: `signup` (`none`, `form`, `link`). `form` holds one `rsvpSection` in an array named
  `section`, which `/api/rsvp/` (PORTABLE, untouched) already finds by `<docId>:<key>`; `link` uses
  `signupUrl`.

`repeats`, `weekdays`, `signup`, `start`, `end`, `endsOn` and `skipDates` are in `NON_STEGA_FIELDS`
(rule 8b). Scaffold capability `events` marks the schema, its registration, the Studio list, the quick job, the
route and the calendar file; `src/lib/sanity-events.ts` and the loader stay (with no type they read
nothing).

## One list, drawn everywhere

Everything that shows events reads `loadChurchEvents()` (`src/lib/church-feeds.ts`), which now
returns the event documents mapped to `CalendarEvent` (`src/lib/sanity-events.ts`,
`toCalendarEvent`), and nothing else: there is no outside calendar feed. So repeats, skipped
dates, runs of weeks and "today's has finished" all come from `church-calendar.ts`, unchanged.

| Where                                           | What it does with an event                                                                                                                                                  |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Events page and the Upcoming events band        | Date-led row; "More about it" links to its page; a click opens the quick panel (`docs/agent/modals.md`)                                                                     |
| Events page calendar (`NoticeboardBlock.astro`) | The week as a wall, the month to press, and "Coming up" by month; a click on an event opens the quick panel (`docs/agent/modals.md`). See "The calendar on the Events page" |
| Home's This week (`ThisWeekList.astro`)         | The title links to its page; a click opens the quick panel                                                                                                                  |
| `/events/<slug>/`                               | The page (below)                                                                                                                                                            |
| `/events.ics`                                   | The whole church calendar: the confirmed weekly gatherings and every event (samples and cancelled events left out)                                                          |
| `/events/<slug>.ics`                            | One event, for "Add this event" (`AddEvent.astro`), with its repeats                                                                                                        |
| Subscribe buttons (`SubscribeButtons.astro`)    | "The whole church calendar". On the Events page from the start (`weekly`); elsewhere once a real event exists (`subscribeFeedUrl`)                                          |
| Newsletter "Coming up"                          | Read fresh at send time, each with a "More about it" link                                                                                                                   |
| JSON-LD (`calendarEventsJsonLd`)                | Each row's page as `url`                                                                                                                                                    |

- **Times.** A Sanity datetime is a UTC instant; `churchClock()` reads it on Hamilton's wall clock,
  so 7 pm stays 7 pm across the DST change. Calendar files write `TZID=America/New_York`.
- **Null, not empty.** The loader returns null when there are no events at all, so every empty state
  (the warm "Nothing on the calendar" panel, Home's band stepping aside) behaves as before.
- **Href.** `CalendarEvent`, `Occurrence`, `WeeklyItem`, `DatedItem` and `WeekRow` carry an optional
  `href`; "Ask about it" stays only as the fallback for a row without one.
- **Sign-up** (2026-12-13). `EVENTS_QUERY` reads `signup` and `signupUrl`, and `CalendarEvent.signup`
  carries the page's form (`/events/<slug>/#signup`) or the outside link, for the quick panel.

## Samples (2027-01-01)

Until launch, six made-up events and six made-up posts are live so the pages can be seen full
(`scripts/content/sample-content.mjs`). `isSample()` in `src/lib/sample-content.ts` tells them by their
id, which starts `sample-`; `toCalendarEvent` puts `sample: true` on the event, and the flag travels on
`Occurrence`, `WeeklyItem`, `DatedItem` and `WeekRow`.

- **Shown, with a tag:** `SampleTag.astro` (a small dashed "Sample") sits beside the title on Home's hero
  card and Coming up, This week, the Events page (the wall, the month and Coming up), the News and notes list,
  cards, related posts and newer/older links. The quick panel, the event page and the post page carry
  `SampleNote.astro`, which says nothing is planned for the date.
- **Left out:** `/events.ics`, the per-event files and every "Add this event" (`addEventLinks` returns null); sign-up forms and links; share buttons; the newsletter's "Coming up"; the news feed;
  the Christmas page's service cards; JSON-LD; the sitemap; and site search (a sample's page is noindex).
- **In the Studio** a sample shows "Sample" in the lists and as a badge in the editor. Editing one leaves it a
  sample, because its id does not change. Duplicate makes a copy with an id of its own, which is a real one.
- Tests: `src/lib/sample-content.test.ts`.

## Saving a date: one event, or the whole calendar (2027-01-01)

Two people who had never seen the site took "Google Calendar, Apple Calendar, Outlook" under the events to
mean the event above them. They follow everything, so now each says which it is.

- **Add this event** (`src/components/porch/AddEvent.astro`): in the event's row, its quick panel and its page.
  Opens to Google Calendar (a filled-in new event) and "Apple Calendar or Outlook" (`/events/<slug>.ics`).
  A repeating event comes with its repeats. Links from `addEventLinks` (`src/lib/sanity-events.ts`).
- **The whole church calendar** (`src/components/church-blocks/SubscribeButtons.astro`): under the board. The
  file carries the weekly gatherings as well (`gatheringIcsEvents`), so it is worth following before the
  first event is typed.
- Links a visitor keeps hold a whole address. `src/lib/this-address.ts` moves them from the build's address
  (`data/site.ts`) to the one the visitor is on.

## The calendar on the Events page

The `noticeboardSection` holds what the church does every week (Church facts, through `gatheringDays`,
with any "different Sunday" applied) and the events typed in the Studio, each said **once**, in its place
in the week (2027-01-02). Until then a strip of days stood over a ruled list, and the page repeated the
same week under "Every week".

- **The week** (the default) is a wall with a brick for each of the next seven days, so the next Sunday is
  always in the first view. What is on stands on its brick as a drawing, and its times and links hang under
  it (`porch/WallDay.astro`). A day with nothing on is a small pale brick. A day with more on has a longer
  one. The arrows step a week, six weeks ahead.
  - The drawings: `eventPicture()` (`src/lib/event-picture.ts`) picks one from the event's title ("supper",
    "study", "Easter"), and a string of flags when no word fits. Two at most on a day. A day when everything
    is called off has none. The full set is `src/lib/brick-pictures.ts`; a new one is drawn in
    `scripts/lib/event-pictures.mjs` (`npm run gen:pictures`).
  - A weekly day links to the visit page (Sunday) or to "Where your kids will be" (a day that has something
    for children), to its own card on Ministries (`dayLinks` in `src/lib/week-wall.ts`), and to one calendar
    file for the whole day: `/sunday.ics`, `/calendar/every-wednesday.ics`. No file while a time is not
    confirmed.
  - An event over several days stands on each of them ("Day 2 of 5"). A cancelled one is struck through.
  - Wide, the week is one wall; from 36rem of room each day is a row; on a phone they stack, and the quiet
    days between share a course. A week with five busy days or more stays a list at any width.
- **Month**: the month's grid, with the pressed day's brick on a sheet beside it (under it below 64rem, where
  the page scrolls to it). An **outlined** brick marks a day the church meets every week, a **solid** one
  something extra, and the key under the grid says so. Steps to the month six weeks ahead. Seven columns
  hold at 320px. A day with nothing on is a disabled button, so the keyboard stops only on days with
  something on, and each day's name says what ("Sunday, January 3: every week at 9:45 and 11:00 am, and 1
  event").
- **Coming up** (`porch/ComingUp.astro`): everything after the seven days, by month. An event that repeats is
  one row, on its next date, with its rule in words ("Second Tuesday of every month": `comingUp` and
  `repeatSaid` in `src/lib/church-calendar.ts`). One held every week is left to the week itself. With nothing
  planned it shows the block's own "When nothing is on" line and a link to the Facebook page.
- Every day is in the page. The script only says which ones show, from today's date on the church's clock, as
  soon as it arrives (not on `astro:page-load`, which waits for every picture). The buttons keep their room
  until then, so nothing jumps. Without script they are not there, the week the page was built on shows, and
  Coming up holds the rest.
- Logic: `src/lib/week-wall.ts`; `boardWeek`, `boardWeekLabel`, `boardDaySaid`, `monthGrid`, `monthEnd` in
  `src/lib/porch.ts`; `gatheringDays` in `src/lib/gatherings.ts`. Spec: `tests/events-board.spec.ts`.
- Borrowed: a month to press with the day's detail beside it (Calendly, Details:
  https://www.details.so/inspo/calendly-b1fafb); outlined beside filled blocks for two kinds of day (Superhuman
  Mail, Mobbin: https://mobbin.com/screens/4a5d7011-78f8-4b2d-9fc1-0e67ad6e3f4a); large month names beside rows
  with a small picture each (HoneyBook, Mobbin:
  https://mobbin.com/sites/sections/a2447ad3-a586-4e7d-b404-019ad43ea35b); the date at one side of a ruled row
  and its picture at the other (GKC, Details: https://www.details.so/inspo/gkc-v7c9vp).

## The event page

`src/pages/events/[slug].astro`, statically built, drawn again 2027-01-02 so that somebody who presses a
drawing on the wall lands on the same thing, larger.

- **Left:** the small line ("Event", "Cancelled" or "Sample event"), the name, the summary, the photo and the
  words, then "Invite someone to this" and the share row.
- **Right:** its day (`porch/EventDay.astro`): the drawing for its name on a brick with the date, the time,
  how it repeats, the place, then "Sign up", "Add this event" and "Directions" in one row. It stays beside
  the words as they scroll where the window is tall enough for all of it (46rem). On a phone it comes straight
  after the name.
- An event of two to seven days is a brick for each day. One that repeats lists the dates after the next one as
  a second, paler course. A longer stretch is one brick with its first day, and the dates in words under it.
- The RSVP form is at `#signup`, where "Sign up" goes. Below it, "Also coming up": the next two events.
- It writes its own structured data (`calendarEventsJsonLd`), one Event for each date, with `EventCancelled`
  when the church has called it off.
- No section draws `EventDay`, and the checks' content has no events, so the four kinds of day (one date,
  monthly, five days, cancelled) stand at the foot of `/styleguide/sections/`; `tests/events-board.spec.ts`.
- Borrowed: the date and the place in one small block that stays beside the description (Meetup, Mobbin:
  https://mobbin.com/screens/61cf79d1-c555-4922-a8c6-cf58adce9740); a picture over the date that gives the event
  its face (Cal.com, Mobbin: https://mobbin.com/screens/dd4f0769-5e35-4f63-924f-a5f60fd76fa8).

- Only events with a date still to come build a page (`hasUpcoming`); the daily rebuild drops a
  finished one-off within a day. A repeating event shows its next six dates.
- A cancelled event keeps its page: the small line says "Cancelled", the day is struck through on a pale
  brick with no drawing, and there is no sign-up, no calendar file and no way to invite anyone.
- There is no draft preview for event pages (the preview stack covers page-builder documents); the
  pastor publishes and the site rebuilds.

## In the Studio

- **Events** sits above Sermons in the desk (`src/sanity/structure.ts`): "Coming up" (soonest first;
  anything starting or ending ahead, or repeating with no last date or one still ahead) and "Past
  events".
- **Quick update > Add an event** (`kit.config.ts`, id `event`) makes a published event from a phone:
  name, start, place, a line. `buildEvent` in `src/lib/quick-updates.ts`; when the slug is taken the
  day is added. Repeats, sign-ups and a picture are added under Events afterward.
- The weekly checklist item (id `church-trac`, kept so past ticks still count) now says "Check this
  week's events". The guide "Add an event" (`src/sanity/guides/everyWeek.ts`) walks
  the quick job.

## Testing

- The iCal reader that came from First Baptist Muncie (`parseIcs` and its helpers) and
  `tests/fixtures/church-calendar.ics` were removed with the feed; `church-calendar.test.ts` builds its
  events as plain objects.
- Unit: `sanity-events.test.ts` (one-off, all-day, weekly on two days, every other week, second
  Tuesday, last Friday, same date, skipped date, DST, rows linking, next dates, the calendar file),
  `church-video.test.ts` (the loader returns the Studio events, or null), `quick-updates.test.ts`
  (`buildEvent`).
- A fixture build (`CHURCH_DATA_FIXTURE=1`, local only) reads `tests/fixtures/church-events.json`
  for the event documents, so the pages and rows can be seen without Sanity.
- CI reads the snapshot (`ci/sanity-snapshot.ndjson.gz`), which has no events until the first ones
  are entered; refresh it then.

## Still to do

- Six sample events (and six sample posts) are live until launch so the pages can be seen full: `scripts/content/sample-content.mjs`, ids starting `sample-`, removed with its `--remove` mode (`docs/PENDING.md` 1zz6).
- Enter the church's first five events (contract scope), with a backup-then-write script under
  `scripts/content/`, once Pastor Jacob sends them (`docs/PENDING.md`).
- Sign-up replies need the site's database and email wired (PENDING 1h); until then the form says
  replies open soon, like the other forms.
