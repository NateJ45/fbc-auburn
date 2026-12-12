# Ready to publish (Studio checklist)

While someone edits a Custom page, a News and notes post, a sermon, an event or a notice, the toolbar has a **Ready to publish** button (first of the three, ahead of the kit's "Before you publish" and "Help for this page"). It opens a short checklist; each open item has a **Show me** that opens and focuses the field. A badge beside the Published pill says "3 to do" while anything is open, and goes away when all is done. It blocks nothing and writes nothing: Publish works the same.

## Where it lives

- `src/lib/studio-ready.ts`: the rules, pure (no Sanity imports). Tests: `src/lib/studio-ready.test.ts`.
- `src/sanity/ready/ReadyPanel.tsx`: the inspector (`defineDocumentInspector`, `useDocumentPane().onPathOpen` + `onFocus` for Show me), the toolbar button text and the badge.
- `src/sanity/ready/index.ts`: the plugin (`document.inspectors` and `document.badges`, only for the five types). Registered in `sanity.config.ts` just before `ncsStudioKit`.

## The checks, per type

Only where the type has the field.

| Check                                                                                              | page                                               | post                             | sermon    | event         | notice |
| -------------------------------------------------------------------------------------------------- | -------------------------------------------------- | -------------------------------- | --------- | ------------- | ------ |
| Title (notice: internal name and message)                                                          | yes                                                | yes                              | yes       | yes           | yes    |
| Web address (slug)                                                                                 | yes                                                | yes                              | yes       | yes           | -      |
| Google summary set and at most 160 characters                                                      | `seoDescription` (skipped when hidden from search) | `seoDescription`, else `excerpt` | `summary` | -             | -      |
| Date, Bible passage, video link                                                                    | -                                                  | -                                | yes       | -             | -      |
| Start date and time                                                                                | -                                                  | -                                | -         | yes           | -      |
| Place                                                                                              | -                                                  | -                                | -         | informational | -      |
| End date ("Hide after")                                                                            | -                                                  | -                                | -         | -             | yes    |
| Every picture has a description                                                                    | all five                                           |                                  |           |               |        |
| No `[Placeholder: ...]` or `[Jacob: ...]` text left                                                | all five                                           |                                  |           |               |        |
| Links are a full address, mail, phone, `#anchor`, `{token}`, or an internal path ending in a slash | all five                                           |                                  |           |               |        |

Notes:

- Pictures use the same rule and exempt fields as the Checkup's "picture with no description" (`logo`, `favicon`, `icon`, `logoImage`). "Show me" opens the first picture's description box.
- Links are read from any `href` (rich text links) and `externalUrl` (buttons). Page picks (`internalLink`) are references, so they are always right. CLAUDE.md rule 17 and `src/lib/href.ts` are the source.
- An event's place may be empty on purpose (the website then shows the church's address), so that line is always ticked and only says which it will be.
- Inside rich text, "Show me" opens the paragraph holding the problem, because a single span or link mark cannot be opened on its own.
- A brand-new empty draft gets no badge.

## Adding a type or a check

Add the type to `READY_TYPES` and its branch in `readyItems()`, with a test. Keep every sentence plain American English with no em-dashes. The items are one short title and one sentence of help.
