# Studio Calendar

Added 2026-12-12. A Studio tool named `calendar` ("Calendar", `CalendarIcon`) that shows one month of everything dated, so the pastor sees the month at a glance. Auburn-only; nothing here is PORTABLE.

## Files

- `src/lib/studio-calendar.ts`: the pure logic (month grid, placing items, the five kinds of item). Tests: `src/lib/studio-calendar.test.ts`.
- `src/sanity/calendar/CalendarTool.tsx`: the React tool. `src/sanity/calendar/index.tsx`: the plugin (`auburnCalendar`), registered in `sanity.config.ts` before `ncsStudioKit`. A new tool lands under "More" in the sidebar until the shell places it.
- `sanity.config.ts` also registers the `event-on-day` template (below).

## What a day shows

One chip per item, colored by kind, with a legend. Click a chip to open its document.

| Kind              | Where it comes from                                                                                                                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Events            | `event` documents through `toCalendarEvents` and `occurrences()` (`church-calendar.ts`), so a weekly event shows every week; cancelled ones struck through; an all-day run shows on each of its days |
| Sermons           | `sermon.date`                                                                                                                                                                                        |
| Notices           | `announcement` `startDate` to `endDate`, every day between (start only or end only: that one day); switched-off notices left out                                                                     |
| Publishing        | Drafts with a `publishAt`, found as Home's Coming up does (`comingUp` in `studio-home.ts`); placed on the church day they go live                                                                    |
| Different Sundays | Church facts `timeChanges` through `resolveTimeChanges` (`church-facts.ts`), read from `siteSettings`                                                                                                |

- The Studio's own session reads the dataset, drafts included: a draft wins over its published copy (`pickLatest`), and something never published shows a dashed edge and "not published yet".
- Days are church days and times are the church's clock (`CHURCH_TIME_ZONE`, America/New_York), never the browser's. Weeks start on Sunday. Today is circled.
- Month back, forward and Today. A failed read shows a calm "could not load" notice, not an error.
- Click a day (or its number) for a panel listing everything on it and an "Add an event on this day" button. A cell shows three chips, then "+ N more" that opens the panel.
- Under 700px wide the grid becomes an agenda: a heading per day that has something (and today), the items under it, and an "Add an event" button on each.

## Adding an event on a day

The button calls `router.navigateIntent('create', [{ type: 'event', template: 'event-on-day' }, { start }])`. `sanity.config.ts` registers the `event-on-day` template (`schemaType: 'event'`, one string parameter `start`); it fills `start` with noon on the church clock (`newEventOn`, DST-safe through `churchInstant`) and leaves the rest to the editor. The template is filtered out of the global "+" menu in `newDocumentOptions`.

## Changing it

- A new kind of item: add a builder in `studio-calendar.ts` with a test, add it to `KINDS`, give it colors in `useKindVars`.
- The query is one GROQ read (`QUERY` in `CalendarTool.tsx`); it reloads when the month changes and when the tab regains focus.

## Moving things (2026-12-19)

On the month grid, drag a chip to another day, or focus it and press Alt with an arrow key. `src/sanity/calendar/moveItem.tsx` writes the new date to the DRAFT only, never the website, and offers Undo. If the move made the draft and nothing has touched it since, Undo removes it; otherwise it puts only the dates back. `movePlan()` in `src/lib/studio-week.ts` (tested) decides which fields move and refuses repeating events and publish times in the past, with the reason. Changed Sundays live in Church facts and cannot be dragged. The phone's agenda has no dragging: open the item instead.
