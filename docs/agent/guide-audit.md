# Site Guide audit (groundwork for the wiki rewrite)

Audited 2026-12-19 against `origin/main` at the time the `studio-guides-wiki` worktree was cut. Read-only: nothing was run, built or opened in a browser. Every label below was compared with the code that draws it. A line number is `file:line` under `src/sanity/` unless a path says otherwise. Guide wording lives in `src/sanity/guides/` (`content.ts` unless named).

How to read the verdicts:

- **true**: every label I checked matched the code. "true (partial)" means no error was found but I did not line-check every label; the rewrite must still do that.
- **small fixes**: one or two wrong labels or claims, the rest stands.
- **rewrite**: the steps, button names or the job itself changed.
- **split**: right content, wrong shape (a grab bag, or one page doing several jobs).
- **drop**: remove.

Count (72 guides in code, 71 visible because `send-the-newsletter` is hidden): true 52 (11 fully checked, 41 partial), small fixes 5, rewrite 11, split 3, drop 1.

## 1. The guides

### 1a. Worst errors first

| # | Where | The guide says | The Studio says today |
|---|---|---|---|
| 1 | `weekly.ts:87,132,167`, `content.ts:1556` | "press the green button" | The button reads "Put it on the website" (`kit/QuickUpdateTool.tsx:471-478`; `kit.config.ts:420`), "Put it up" (`kit.config.ts:567`) or "Save the issue" (`kit.config.ts:523`). It is the brand accent, never green. In the editor, Publish is a dark pill (`editor/FocusBar.tsx`, `.fb-publish`; the `publish-button` picture shows it navy). |
| 2 | `content.ts:1550` | Tile "Tell people about an event: a notice with the day and time that comes down after the event" | The tile is "Add an event" and makes an Event document with a page of its own (`kit.config.ts:433-435,470-477`). `weekly.ts:130` already says `Add an event`, so the two guides disagree. The `quick-update.webp` picture also shows "Add an event". |
| 3 | `weekly.ts:56`, `content.ts:1599` | "Thursday or Friday: send the church newsletter" / "Thursday: the newsletter" | The newsletter is off: `ownNewsletter.ts` has `OWN_NEWSLETTER = false`, which hides the guide, the tour and the Quick update jobs (`kit.config.ts:846,880`). `content.ts:1282` says so, the weekly routine does not. |
| 4 | `content.ts:1843` (make-a-page-private) | "Click the `Search & sharing` tab" | The tab is "Google and sharing" (`schemaTypes/page.ts:36`, `_pageSingleton.ts:79`). `seo-fields` (`content.ts:1155`) and `share-pictures` (`:755`) already use the right name. Schema helper text still says "Search & sharing" (`page.ts:93,135`, `SeoSnippetInput.tsx:3`). |
| 5 | `content.ts:935` (contact-give-live) | Phone and email "typed under `Identity & contact`" | The Site settings tab is "Name and contact" (`schemaTypes/siteSettings.ts:30`); fields "Public email" and "Phone (optional)". `churchFacts.ts:368,397` repeat the old name. |
| 6 | `content.ts:1894` (keep-links-working) | an "`Edit` button" on Checkup | Checkup cards say "Take me there" by default or a per-rule label: "Open it", "Open the first one" (`lib/studio-checkup.ts:152`), "Open the Trash" (`:396`), "Open the notices", "Write a post" (`kit/CheckupTool.tsx:105`). "Edit" is only on Home's Needs you rows (`lib/studio-home.ts:151`). `content.ts:1993` ("`Open it` jumps to the page") is half right. |
| 7 | `weekly.ts:57` (your-week) | "read new messages ... in `Messages`" | There is no Messages menu item. `SHELL_HIDDEN` (`shell/AuburnShell.tsx`, near `:190`) hides messages, rsvps and requests; they open the Inbox, whose chips are Messages, Prayer requests, RSVPs, Forms, Team requests (`inbox/InboxTool.tsx:6-7`). The `messages` guide (`content.ts:1654`) has the same gap. |
| 8 | `studioNow.ts:36` (find-your-way) | "Edit the website holds `This Sunday`, `Quick update`, `Content`, `Calendar` and `Live preview`" | It also holds Media (`SHELL_GROUPS`, `shell/AuburnShell.tsx:119-126`, "Every photo and file you have uploaded"). Missing too: the Share with the church group (Inbox, Contacts, Rota), Keep it running (Checkup, Report, Church accounts, People), the "Recently edited" group (`AuburnShell.tsx:550`), the Sunday card, "Collapse menu" and "Keyboard shortcuts". |
| 9 | `studioNow.ts:48` (find-your-way) | bell list "under `Today` and `Earlier`" | Groups are Today, Last 7 days, Earlier this month, Older (`lib/studio-time-groups.ts:15-18`), with an Unread/All pair and a panel titled "Notifications" (`kit/NotificationBell.tsx:468-505`). "Mark all read" is right (`:479`). |
| 10 | `content.ts:1465-1469` (undo-earlier) vs `phoneGuides.ts:123-141` (earlier-versions) | undo-earlier: older history "is not yours to do ... only an administrator can open it ... ask Nathan" | earlier-versions gives a self-serve "Earlier versions" panel (`kit/EarlierVersions.tsx`, asked of `/api/studio/earlier-versions/`; says "not switched on" or offers to ask the helper otherwise). Two guides contradict each other. |

### 1b. More errors and stale claims

| Where | Wrong or stale | Today |
|---|---|---|
| `content.ts:180,206` (edit-a-page), `:808` | "`Page layout`" for any page | Only the built-in pages (Home, About, Contact, News and notes, Privacy, Sermons) use a "Page layout" tab (`homePage.ts:23`, `journalPage.ts:18`, `privacyPage.ts:19`, `sermons.ts:276`). A custom page has Content, Menu placement, Google and sharing and a field titled "Sections" (`schemaTypes/page.ts:34-36,68-70`). |
| `studioNow.ts:131` (take-down-and-bring-back) | "Move to Trash" for everything | Pages have no Trash (not in `trashTypes`, `kit.config.ts:153-165`; `lib/studio-bulk.ts:186` "Pages have no Trash here"); they use Archive and Restore (`actions/archiveAction.tsx:50`). The toast is "Taken off the website" (`actions/takeOffAction.tsx`), not "Taken off". Confirm "Yes, take it off" and "Back on the website" are right. |
| `content.ts:1771` (add-a-widget) | "Open `Presentation`" | The tool is titled "Live preview" (`kit.config.ts:145`, `toolTitles`). |
| `content.ts:1546-1560` (quick-update) | tile list from before the Auburn set | Today's tiles: Post a photo, Put up a notice, Add Sunday's sermon link, Cancel or change something this week, Change this Sunday's times, Add an event, Write a short news post, Put up this week's bulletin, Make a short link (`kit.config.ts` `quickUpdate`; newsletter tiles hidden). The picture shows the first six. |
| `studio-tours.ts:565` (What's new, 2026-12-13 Rota) | reminders "on the Thursday before" | Newer entry and `serving-rota` say three days before. |
| `studio-tours.ts:632` (What's new, 2026-10-19) | "Tell people about an event ... notice" | "Add an event" (see error 2). |
| `studio-tours.ts:98`, `:635`, `weekly.ts` header, `content.ts:74` | Site Guide "starting with Every week" / "opens on Every week" | The Site Guide opens on the featured "Start here" guide under the heading "Site Guide" (`kit/guide/GuideIndex.tsx:125`); `GUIDE_CATEGORIES[0]` is "Start here" (`content.ts:72-83`). "Every week" is the second group. The search box is labelled "Search the guides". |
| `content.ts:2-40` header, `shots.ts:19-23` header, `docs/PENDING.md:425,1118` | describe the old capture and clip-recording flow | Retake pictures on the test bench (`tools/studio-bench/shoot.mjs`); no clips ship (section 4). |

### 1c. Every guide

"Pictures" lists the `shots.ts` keys the guide uses. Row verdicts follow the key above.

| Slug | Title | Verdict | Wrong wording and what the Studio says today |
|---|---|---|---|
| start-here | Start here: how this all works | true (partial) | Uses `studio-tabs`, `publish-button`. Check the rail description against error 8. |
| edit-a-page | Change the words on a page | small fixes | `Page layout` for custom pages (1b). Pictures: studio-tabs, edit-page, live-preview, publish-button. |
| add-a-page | Add a new page | true (partial) | Check "New page" and template picker names. |
| page-templates | Start a page from a template | true (partial) | Template group names ("Visitors: Plan a visit" and the rest) did not appear as literal strings in my search; confirm against `src/sanity/pageTemplates.ts`. |
| templates-visitors, templates-about, templates-ministries, templates-life-events, templates-seasonal, templates-sermons-news | six template pages | true (partial) | Same name check. Merge into one page with a table (section 5). |
| seasonal-patterns | Add Easter, Christmas or a snow notice to a page | true (partial) | Pattern names live in `sectionPatterns.ts`; unchecked. |
| reuse-sections | Reuse a section on other pages | true (partial) | "Add a copy" / "Add synced" labels exist in `AddSectionDialog.tsx`. |
| synced-sections | Keep a section the same on every page | true (partial) | As above. |
| section-looks | Change how a section looks | true | "Look" tab in the section editor exists (`lib/section-editor.ts:29-34`: Words, Pictures, Look, More). |
| rename-a-page | Rename a page without breaking links | true (partial) | Field is "Web address" (`page.ts:51`). |
| images-and-alt | Add or change a picture | true (partial) | The Media tool exists in the rail but this guide never names it; see section 3. |
| logo-and-icon | Change the logo or the icon | true | Fields "Logo (optional)", "Square icon (optional)" match (`siteSettings`). |
| share-pictures | The picture when a page is shared | true | Uses "Google and sharing" correctly (`:755`). |
| menus-and-footer | Change the menu or the footer | true | "Top menu links (optional)", "Footer link columns (optional)", "Menus" tab match. |
| home-page | Rearrange the home page | true | "Page layout" is right for Home. |
| church-facts | Change the service times or the address | true | Fields match (`churchFacts.ts`). |
| a-different-sunday | A different Sunday | true | Which day, What is different, Which gathering, The time that day match (`ServicePickerInput.tsx:46`). |
| contact-give-live | Phone, email, giving and the live stream | small fixes | `Identity & contact` (error 5). Other fields match. |
| section-library | Sections you can add to a page | split | One long list of every block; split by group (section 5). Section names unchecked against `section-picker.ts`. |
| make-a-form | Make a new form | true | "Forms" lists match `structure.ts:317-321`. |
| prayer-requests | Prayer requests: what happens to them | true (partial) | Prayer requests live in the Inbox chip "Prayer requests". |
| snow-sunday | Put up a notice for a snow Sunday | true (partial) | "Cancel or change something this week" tile name matches. |
| put-up-a-popup | Put up a popup | true | Popup fields match. |
| vbs-countdown | Count down to VBS | true (partial) | Template string "vbs-2027" not found in code; confirm. |
| seo-fields | What the Google and sharing boxes do | true | |
| site-search | How visitors search the site | true (partial) | "Search the site" is a public string. |
| housekeeping | The occasional tidy-up | split | Grab bag; split into Trash, Checkup, People, Short links, Church accounts (section 5). |
| send-the-newsletter | Send the weekly newsletter | drop | Hidden by `OWN_NEWSLETTER = false`. Keep the data only if the newsletter is coming back; otherwise remove with its tour and jobs. |
| rsvps | Let people RSVP | true (partial) | RSVPs now sit in the Inbox chip "RSVPs". |
| studio-home | What Home in the Studio shows you | true | Home verified end to end (five buttons, Your website, setup checklist, Needs you, Coming up, Recent edits). Pictures: home-tiles, home-live. |
| website-status | The line under the top bar | true (partial) | |
| help-panel | Help for this page | true (partial) | "Help for this page", "Worth a look", "How to" not line-checked. |
| undo-earlier | Undo a change from earlier in the week | rewrite | Contradicts earlier-versions (error 10). Merge the two. |
| schedule-publish | Publish something later, by itself | true (partial) | The "Publishing" tab with "Publish automatically at" exists (`_publishAt.ts:41`). |
| quick-update | Quick update from your phone | rewrite | Event tile and green button wrong (errors 1, 2); tile list out of date (1b). Picture: quick-update. |
| sunday-checklist | The Sunday routine | rewrite | Newsletter step (error 3); button colour (error 1). |
| share-a-preview | Show someone a page before it goes live | true (partial) | The `...` menu at the bottom of the editor is right (`FocusBar.tsx`). |
| messages | Read messages from the website | rewrite | There is no Messages menu item; it is the Inbox (error 7). |
| serving-rota | Plan who is serving | true (partial) | Labels "Send reminders now", "Copy from...", "Print this month", Services, Jobs, Volunteers exist (`rota/RotaDay.tsx`, `RotaPanels.tsx`). Reminder timing: three days before. |
| add-a-widget | Add a widget from an AI or a website | small fixes | "Presentation" should be "Live preview" (1b). |
| make-a-page-private | Make a page private | small fixes | `Search & sharing` (error 4). |
| keep-links-working | Keep links working | rewrite | Checkup button labels (error 6). |
| writing-help | Get help with the words | true (partial) | |
| before-you-publish | Before you publish | small fixes | "Thursday: the newsletter" at `:1599`; `Open it` half right (`:1993`). Picture: checkup, publish-button. |
| reading-your-report | Reading your Report | true (partial) | Report is administrators only (`kit.config.ts` `staffTools`); "Give clicks" wording unchecked. |
| add-sermon | Add Sunday's sermon | true (partial) | Tabs "The sermon", "Video, audio and notes" match (`sermons.ts:39-40`). |
| sermon-series | Start a new sermon series | true (partial) | |
| podcast | Put the podcast on Apple and Spotify | true (partial) | The Sermons page has a "Podcast" tab (`sermons.ts:278`) and the table has "Page and podcast settings". |
| add-person | Add someone to the people list | true (partial) | Rail label "Staff and leaders"; pane title is "People" (`structure.ts:445`). |
| bulletin | Put up this week's bulletin | true (partial) | |
| your-week | Your week on the website | rewrite | Newsletter, Messages, green button (errors 1, 3, 7). |
| put-up-a-notice | Put up a notice | rewrite | Green button (error 1); `weekly.ts:99` fields match the Notices list. |
| tell-about-an-event | Tell people about an event | rewrite | Title and steps; matches "Add an event" but still says green button (`:132`). |
| news-post | Write a news post | rewrite | Green button (`:167`). |
| find-your-way | Finding your way around the Studio | rewrite | Menu groups and bell (errors 8, 9). |
| find-in-a-list | Find something in a list | true | Tabs All/Live/Drafts/Scheduled, row menu, pills, bulk bar all match (`lib/studio-bulk.ts:193-199`, `studio-status.ts`). Picture: content-table. |
| take-down-and-bring-back | Take something off the website, or bring it back | small fixes | Pages have no Trash; toast name (1b). |
| build-a-page | Build and rearrange a page | true | Section row menu and the "Add a section here" gaps match. |
| edit-while-you-look | Edit while you look at the page | true | Toolbar and outline menu match (`preview/PreviewToolbar.tsx:254-352`, `PageOutline.tsx:307-382`). |
| choosing-photos | Choosing and adding photos | true (partial) | Does not name the Media tool. |
| phone-editing | Using the Studio on your phone | true (partial) | |
| short-links | Make a short link like /vbs | true | Field labels match `schemaTypes/shortLink.ts`. |
| qr-codes | Make a QR code for a bulletin | true | "QR code" document action exists (`actions/qrCode.tsx:213`). |
| add-a-helper | Add someone to help with the website | true (partial) | "Invite someone", "Send the invitation", Helper/Administrator, "Simple view" found by search only. |
| studio-on-your-phone | Put the Studio on your phone's home screen | true (partial) | iOS and Android install labels not found as strings (browser-owned wording). |
| post-a-photo | Post a photo from your phone | true | "Take a photo", "Choose from your photos", "Save as a draft" match `PostPhoto.tsx`. |
| earlier-versions | Go back to an earlier version | rewrite (merge) | Merge with undo-earlier; where the panel opens ("menu with three dots at the top", `phoneGuides.ts:129`) is not confirmed from code. |

## 2. The tours

Tour definitions are in `studio-tours.ts` (`ALL_TOURS`, line 49). Every `data-tour` anchor named exists in code (document-menu, editor-back/header/history/publish/status, home-banner/coming-up/fix-it/help/is-it-live/quick-actions/recent, page-add-section, page-sections, preview-add/edit/open/outline/page/size/tabs, quick-list, quick:* by form id, section-move, section-row, shell-account/collapse/new/rail/search, table-nav/new/rows/search/tabs/tick, tool-*). Not checked: the `field:*` anchors in sermon-editor (title, date, passage, file, subject). The "Ready to publish" step of the editor tour has no anchor and shows centred.

| Tour (id, line) | Problem |
|---|---|
| welcome (52), welcome-staff (104) | `:98` says Site Guide starts with "Every week" (wrong, section 1b). `:132` ("Help is one tap away") is fine. Neither mentions Media, Contacts, Rota, Church accounts or the bell. |
| home (142) | Fine; add the setup checklist. |
| getting-around (193) | Rail order omits Media and the Share with the church group order; check against `SHELL_GROUPS`. |
| table (238) | Matches the list screens. |
| sermon-editor (285) | `:312` names the "Video, audio and notes" tab, which is right. |
| editor (317) | "Ready to publish" step has no anchor. |
| page-builder (359), live-preview (392) | Say "Page layout"; fine for built-in pages, wrong for custom pages (their field is "Sections"). |
| quick-update (436) | Anchors resolve by form id; fine once the tile list is corrected. |
| bulletin-editor (474) | Fine. |
| newsletter-editor (496) | Dropped at load by `ownNewsletter.ts` (`OWN_NEWSLETTER_TOUR`). Remove with the guide if the newsletter stays off. |
| What's new (`WHATS_NEW`, 547) | `:565` Thursday reminder; `:632` "Tell people about an event ... notice"; `:635` "opens with Every week". History text, but it is shown to editors. |

`src/sanity/guides/tours.ts` is not tours: it holds eleven unread recording scripts (add-sermon, bulletin, tell-about-an-event, post-a-photo, send-the-newsletter, news-post, find-your-way, find-in-a-list, build-a-page, edit-while-you-look, take-down-and-bring-back), and its header says "Nothing reads this file yet". Drop it.

## 3. Jobs the Studio can do that no guide covers

- **Media** (rail item, "Every photo and file you have uploaded"): finding, replacing and checking where a photo is used. `images-and-alt` and `choosing-photos` never name it.
- **Contacts** (a card per person; volunteers are contacts tagged volunteer).
- **Church accounts** tool and the **People** tool beyond `add-a-helper`.
- **Calendar** tool (named in passing only).
- **Notification bell** (only in What's new and the wrong lines in `find-your-way`).
- **Recently edited** rail group, the **Sunday card**, **Collapse menu**, **Keyboard shortcuts**, and the command palette: "Search or jump to..." with Ctrl K, rows such as "Change service times", "Open the calendar", "Take the tour", "Search all content..." (`shell/CommandPalette.tsx:140-240`).
- **Brand colors and fonts** and **Our church at a glance** (Content overview, `desk/ContentOverview.tsx:35-95`).
- **Questions and Question groups** (FAQ lists), **post categories**, **People groups**, **Saved sections** list and **Private pages** list.
- **Trash overview** ("Trash (bring things back)") and what the Trash keeps.
- The **staff view** ("See the staff view" / "Show the full Studio" on Home) and what a Helper does not see (no Report, no permanent delete).
- **Setup checklist** items on Home ("Do it", "Mark done").
- **Take the tour** and **What's new**.
- **Newsletter** (switched off; only needed if it returns).

## 4. Videos, clips and pictures

**Clips.** No clip ships. `guides/videos.ts` has `GUIDE_VIDEOS = {}` (every entry commented out) and `public/guide-videos/` does not exist. The feature code is still in the build and should come out with the video request:

- `lib/guide-videos.ts` and `lib/guide-videos.test.ts`, `lib/video-ranges.test.ts`
- `kit/GuideVideos.tsx`; `kit/GuideTool.tsx` (lines near 16-17, 87-88: "Watch how it is done" button and `data-tour="guide-videos"`); `kit/guide/GuideIndex.tsx:8,50` (the `videos` row); `kit/guide/GuidePage.tsx:35,73,242` (`kind: 'video'` block)
- `lib/studio-home.ts:9,242-289` (`guidesWithVideo`, the Home row)
- the `Guide.video?` field (`content.ts:94-101`)
- `tools/tutorial-videos/record.mjs`, `checkframes.mjs`, `scripts/lib/studio-media.mjs`, `tools/tutorial-videos` docs; the `guide-videos` anchor in the `studio-tours.ts` header (line 31)
- docs: `docs/agent/studio-kit.md` (lines 16, 50, 123, 314, 457-498, 1167), `docs/agent/changelog.md` (1010, 1270), `docs/PENDING.md` (425, 860-861, 1116-1118).

Several of those files are PORTABLE (kit and `lib/guide-videos.ts`); the removal is a starter change first, with a port card, then each site. In guide bodies no sentence points at a clip. "Video" in guides means a sermon video link or the Home banner's background video, unrelated.

**Pictures** (`guides/shots.ts`, files in `public/guide-shots/`, all opened and compared with the current Studio). The nine were retaken 2026-12-13 (git log shows three "retake" commits that day) and I found no old-Studio screen. Details:

| Key | Verdict | Note |
|---|---|---|
| studio-tabs | current | Rail shows Edit the website (This Sunday, Quick update, Content, Calendar, Live preview, Media), Share with the church (Inbox, Contacts, Rota), Keep it running (Checkup), foot Site Guide and View the website. It is the staff view: no Report, Church accounts or People. Say so in the caption. Shows `localhost:3333` and "Good afternoon, there". |
| home-tiles | current | The five Home buttons. |
| home-live | current | Shows the `localhost:3333` address bar; crop it out next time. |
| edit-page | current | Contact page, "Page layout", "Google and sharing", "The form", "All fields". Shows the Published and Draft pills and the "How to" chip. |
| live-preview | current | This page / All pages, Edit mode, Desktop/Phone; the right panel is cut off mid-tab. |
| publish-button | current | Breadcrumb "Pages / Contact page", "Changes" pill, navy Publish. Proves the button is not green. |
| quick-update | current but shows only 6 of 9 tiles | Proves "Add an event" is the tile name. |
| checkup | current | "What needs attention" with Needs doing / Worth a look / Good to know and "Check again". No per-card button visible. |
| content-table | current | Sermons table with tabs Sermons, Series, "Page and podcast settings", "How this works", "New sermon". Shows a placeholder sermon title. |

`public/guide-shots/example-editor.svg` (used by `lib/studio-look.ts:738-742`) is a drawing and says so. Alt text should be rewritten to describe what to look at, not the screen. Capture headers (`shots.ts:19-23`, `tools/guide-shots/shots.json`, `capture.mjs`) describe an old flow; use `tools/studio-bench/shoot.mjs`. Pictures needed for the wiki that do not exist: the Inbox, Media, Rota, the bell, the Notifications panel, the Earlier versions panel and a custom page's tabs.

## 5. Proposed wiki tree

Keep the slug of every page that survives. New pages get new slugs; merged pages keep the oldest slug as a redirect entry (see section 6).

**Start here**
1. Start here (`start-here`): the three jobs, how the Studio is laid out, who to ask
2. Finding your way around the Studio (`find-your-way`): rail, top bar, bell, search, shortcuts
3. What Home shows you (`studio-home`)
4. Using the Studio on your phone (`phone-editing`), Put the Studio on your phone's home screen (`studio-on-your-phone`)
5. Help for this page (`help-panel`)
6. Something's wrong? (new, `something-wrong`): "I published and nothing changed", "I cannot find my page", "I deleted something", "A button is missing" (staff view), "I cannot sign in", then who to email

**Every week**
1. Your week on the website (`your-week`)
2. The Sunday routine (`sunday-checklist`)
3. Add Sunday's sermon (`add-sermon`), Start a new sermon series (`sermon-series`)
4. Put up this week's bulletin (`bulletin`)
5. Put up a notice (`put-up-a-notice`), Put up a notice for a snow Sunday (`snow-sunday`)
6. Add an event (`tell-about-an-event`)
7. Write a news post (`news-post`), Post a photo from your phone (`post-a-photo`)
8. Quick update from your phone (`quick-update`)

**Pages and words**
1. Change the words on a page (`edit-a-page`), Add a new page (`add-a-page`)
2. Build and rearrange a page (`build-a-page`), Edit while you look at the page (`edit-while-you-look`)
3. Sections you can add: one page per group, from the split of `section-library`
4. Start a page from a template (`page-templates`) with one table replacing the six `templates-*` pages
5. Reuse a section (`reuse-sections`), Keep a section the same everywhere (`synced-sections`), Change how a section looks (`section-looks`)
6. Rearrange the home page (`home-page`), Rename a page (`rename-a-page`), Make a page private (`make-a-page-private`)
7. Make a form (`make-a-form`), Popups (`put-up-a-popup`), Count down to VBS (`vbs-countdown`), Add a widget (`add-a-widget`), Short links (`short-links`), QR codes (`qr-codes`)

**Pictures and files**
1. Choosing and adding photos (`choosing-photos`, `images-and-alt`), Media (new)
2. Logo and icon (`logo-and-icon`), The picture when a page is shared (`share-pictures`)

**People and messages**
1. The Inbox (merge of `messages`, `prayer-requests`, `rsvps`; new slug `inbox`)
2. Contacts (new), Plan who is serving (`serving-rota`), Add someone to the people list (`add-person`), Add someone to help (`add-a-helper`)

**Keeping it right**
1. Before you publish (`before-you-publish`), Publish later (`schedule-publish`), Show someone a preview (`share-a-preview`)
2. Go back to an earlier version (merge of `undo-earlier` and `earlier-versions`), Take something off, or bring it back (`take-down-and-bring-back`), The Trash (from `housekeeping`)
3. Checkup and keeping links working (`keep-links-working`), Reading your Report (`reading-your-report`)
4. Church facts: service times, a different Sunday, contact and giving (`church-facts`, `a-different-sunday`, `contact-give-live`); Menu and footer (`menus-and-footer`); Google and sharing (`seo-fields`, `site-search`)
5. The podcast (`podcast`)

Each page: icon, title, summary, minutes to read, date last checked; blocks as in the brief; end with related guides, previous and next, who to ask.

## 6. Everything that links to a guide

A change to any of these must move together.

**By slug.** `GUIDES_FOR_TYPE` (`content.ts:2056-2097`): `*` to edit-a-page, help-panel, before-you-publish, undo-earlier; announcement to put-up-a-notice, tell-about-an-event, snow-sunday, schedule-publish; popup; journalEntry; page (13 slugs); privatePage; form; homePage; siteSettings; sectionPreset; sermon; sermonSeries; sermonsPage to podcast, add-sermon; person and personGroup to add-person; download to bulletin, your-week; redirect to rename-a-page. Merging `undo-earlier` and `earlier-versions` or the `templates-*` pages changes these lists.

**By slug and heading** (`GUIDE_FOR_FIELD`, `content.ts:2107-2134`, anchored by `guideSectionId(slug, heading)`, `lib/studio-kit.ts:591`, id format `guide-<slug>--<heading-slug>`): seoTitle and seoDescription to seo-fields; alt to images-and-alt "What the description is for"; pageBuilder to edit-a-page "How a page is built"; slug to rename-a-page; look to section-looks "Change one"; serviceTimes to church-facts; urgency to snow-sunday; publishAt to schedule-publish; password to make-a-page-private "Private: only people with the password can see it"; file to bulletin "From your phone"; videoUrl to add-sermon "Copying the video link"; excerpt to news-post "A longer post, at a desk"; givingUrl to contact-give-live; capacity to rsvps. Renaming any of those headings breaks the "How to" link on that field. `lib/studio-kit.test.ts:381-405` pins the id format.

**By title.** `seealso` blocks name guides by TITLE, not slug; `lib/studio-guides.test.ts` checks them (matching by substring). Renaming a title means updating every `seealso` that names it.

**By code.**
- `kit.config.ts:20,658-666` wires `guides`, `GUIDE_CATEGORIES`, `GUIDE_FOR_FIELD`, `GUIDES_FOR_TYPE` (`forType`, `forField`).
- `kit/HelpPanel.tsx` and `kit/FieldGuide.tsx` read `forType` and `forField` (the "Help for this page" panel and "How to" chips).
- `components/GuideView.tsx` (site wrapper) passes `section` through to `kit/guide/GuidePage.tsx`; `kit/GuideTool.tsx:54` opens by slug; `kit/guide/GuideIndex.tsx` builds `guide-group-<category>` ids and the search (`guideMatches`, `searchWords`); the command palette finds guides through the same search (`shell/CommandPalette.tsx:220`, keywords "help guide").
- `lib/studio-home.ts` (Home's guide row), `home/AuburnHome.tsx:1201` ("Site Guide" link), `shell/BarMenus.tsx:118`, `shell/AuburnShell.tsx:129,167,190` (foot tool `site-guide`), `kit/HomeTool.tsx:546`, `kit/index.tsx:164` (tool `site-guide`), `lib/studio-icons.ts:156`.
- Tours and What's new point at tools by anchor (`tool-site-guide`, `studio-tours.ts:94,132`) and WHATS_NEW can carry `tour:` ids.
- `lib/studio-app.ts` and its test: the app's `start_url` is the Quick update tool, not a guide.
- Gates: `lib/studio-guides.test.ts` (unique slugs, known categories, no empty category, see-also, no em-dashes), `lib/guide-shots.test.ts` (keys and files), `lib/guide-videos.test.ts` (goes with the video removal), `lib/studio-tour-anchors.test.ts`.
- Pictures by key: `guides/shots.ts` keys studio-tabs, home-tiles, home-live, edit-page, publish-button, quick-update, live-preview, checkup, content-table; `tools/guide-shots/shots.json` and `capture.mjs`.
- Docs naming guides or videos: `docs/agent/studio-kit.md` (900-901, 1036-1051), `studio-plan.md`, `studio-home-cards.md`, `changelog.md`, `docs/PENDING.md`.

## 7. Not settled from the code

- Where the Earlier versions panel opens on a desktop (the guide says "menu with three dots at the top"; the inspector entry point is in `kit/EarlierVersions.tsx` and the document actions, not traced).
- The wording of template names, section-library names and saved-section names (a search for them found nothing under the guide's "Group: Title" form; `pageTemplates.ts` and `sectionPatterns.ts` need a read).
- Rota, People and Report labels were confirmed only by a string search, not by reading each screen.
- Whether a Helper (non-admin) sees Media, Church accounts and People; `staffTools` in `kit.config.ts:112-130` lists Contacts, Rota, Inbox, Checkup, Site Guide and Media-by-default is not stated.
- The `field:*` tour anchors on the sermon editor.
- The two stray strings in the Studio itself ("Search & sharing" in `page.ts:93,135`, `SeoSnippetInput.tsx:3`; "Identity & contact" in `churchFacts.ts:368,397`) are wrong in the schema, not just the guides.
