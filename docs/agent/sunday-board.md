# The This Sunday board

Added 2026-12-12. A Studio tool (`sunday`, title "This Sunday") where the pastor gets the coming
Sunday ready like a checklist. Auburn-only: nothing here is PORTABLE, and no port card is needed.

## Files

- `src/sanity/sunday/index.tsx`: the plugin (`auburnSundayBoard()`), registered in `sanity.config.ts`
  before `ncsStudioKit`. It only adds the tool.
- `src/sanity/sunday/SundayTool.tsx`: the screen. Reads with the editor's own Studio client, writes
  with it too.
- `src/lib/sunday-board.ts` (+ `sunday-board.test.ts`): every decision, pure. The tool hands it the
  documents; it hands back the rows.
- `src/lib/youtube-feed.ts` (+ test) and `src/pages/api/studio/youtube-latest.ts`: the channel's
  newest videos for the livestream box.

## What it shows

The header is `thisSunday()` over `resolveChurchFacts()` (Site settings: service times and "A
different Sunday"): the date, each gathering, and the change in a sentence when that Sunday is
different. If Site settings has a draft, the board reads the draft (what will be live once published).

Each row's state is worked out, never ticked (rule 13):

| Row                | Done when                                                                                    | Draft when                                 | Otherwise |
| ------------------ | -------------------------------------------------------------------------------------------- | ------------------------------------------ | --------- |
| Sermon             | a published sermon dated that Sunday has title and passage                                   | only a draft, or published with no passage | todo      |
| Bulletin           | a published Bulletin download, dated in the six days up to that Sunday, has a file           | draft, or no file yet                      | todo      |
| Notices (optional) | an enabled notice whose dates cover that Sunday is published                                 | an active one is unpublished               | none      |
| Events (optional)  | at least one event occurs between today and Sunday (repeats worked out with `occurrences()`) | one of them is unpublished                 | none      |
| Times (optional)   | that Sunday has an "A different Sunday" entry                                                |                                            | none      |
| Live link          | `liveUrl` resolves (live link, YouTube channel, or Facebook)                                 |                                            | todo      |

The sermon, bulletin and live link are required; "N things left" counts those. Each row's button
opens the document or, with nothing there, makes a draft (a sermon dated that Sunday with the pastor
as preacher, or a Bulletin download dated that Sunday) and opens it.

## Publish everything for Sunday

Lists the drafts behind the rows (sermon, bulletin, active notices, this week's events, and Church
facts when it has a draft). A draft that still lacks something Sanity would require (`draftNeeds` in
`sunday-board.ts`: title, date, web address, file...) is shown with what it needs and a link, and is
not ticked. A draft whose public address differs from its published copy (`pathForDoc`) is not ticked either: Sanity's own Publish files a redirect for that (`slugRedirect.tsx`, whose helper is not exported), so the board says "Its web address changed: open it and publish there". A draft with a future "Publish automatically at" is left to publish itself. Church facts
starts unticked because publishing it also publishes any other unrelated changes in it.

Publishing is one Sanity transaction: each ticked draft is copied over its published id
(`createOrReplace`) and the draft deleted, which is what Sanity's own Publish does. If any document
fails (a reference to something unpublished, say) nothing is published and the board says so. After
a success it fires `PUBLISHED_EVENT` (`src/sanity/kit/shared.tsx`) so the kit's "Is it live?" line
re-checks.

## New sermon from the livestream

`GET /api/studio/youtube-latest/` is guarded like `messages.ts` (same origin, then a signed-in
Studio member; `prerender = false`). It reads `youtubeChannelId` from published Site settings and
fetches `https://www.youtube.com/feeds/videos.xml?channel_id=<id>` (no key). Parsing reuses
`parseYoutubeFeed` from `church-video.ts`; scheduled streams with no views are dropped. It answers
`{ ok, configured, videos: [{ id, title, published, url }] }`, `configured: false` with no channel,
and a 502 when YouTube does not answer. The board shows each failure as a calm sentence.

A video becomes a sermon draft through `buildSermon()` (title, the Sunday's date, the video link,
the pastor as preacher, a dated web address) and the draft opens. When a sermon for that Sunday is
already started with no video, the button adds the video to it instead. A video already on a sermon
is tagged "Already a sermon" with a link.

## Placing it

Register order puts the tool under "More". To place it, add `'sunday'` to `toolOrder` and
`staffTools` in `src/sanity/kit.config.ts` (so a Helper sees it) and to a group in
`src/sanity/shell/AuburnShell.tsx`.

## Testing

`node --test src/lib/sunday-board.test.ts src/lib/youtube-feed.test.ts`. In the kit harness the
Sanity reads are blocked by CORS on a non-listed port and `/api/studio` answers 401, so the tool
shows its calm error and "not set up" states there; the full screen was checked with stubbed
responses.
