# Change history

_2027-01-02: small things on Give, and a button's arrow stays off its neighbour._ **Give.** "By mail" ended in "Get directions"; somebody posting a check wants the address, so the button is now "Copy the address" (`CopyButton.astro`, a small button any page can use; where a browser will not copy, the words are selected instead). The ledger's dotted leaders are left out on a narrow card, where a title runs to two lines and the dots stood beside it like stray marks; the titles have that room instead. **Buttons.** The round arrow that slips out of a button on hover is wider than the gap between two buttons, so on eight pages it covered the start of the one beside it ("Call Pastor Jacob" over "Text Pastor Jacob"). A button with a neighbour has none. **Photo break.** The Studio says not to use a photo of a sign: the line lies over the sign's own words.

_2027-01-02: Leadership looks finished without a single photograph._ The page was one brown panel reading "JW" and eight large tiles of initials, two of them JW again, and nobody knows when the portraits will come. Now the title comes first (on a phone it stood under the pastor's picture), then who is writing beside his letter, which carries a stamp of the church; a brick mailbox puts its flag up until there is a photo. Everyone else is a line in a directory: the name large, the role, their own note, on a shelf where a small brick picture of what they do stands (a pulpit, a ladder and toolbox, the church van, a music stand, a piano, a teacher's desk, blocks), read from the role. Add a photo to somebody's person card and it takes the drawing's place, framed; a page with some of each still looks meant. The pastor is not listed twice. A long note shows its first sentence and the rest opens where it is, so the window of its own is gone. New on the person card: "Small drawing (optional)". Notes in `docs/agent/sanity.md` and `shapes.md`; drawings in `scripts/lib/people-pictures.mjs`, where a part of a picture can now move by itself (`turns()`, CSS inside the SVG, off for anyone who asked for less motion).

_2027-01-02: About, the rest: a street of drawings, a wall for the year, two quotations._ **Text in columns** has two more ways to be drawn: a small brick drawing over each column (coats and food, a pile of wrapped gifts, a movie on the lawn, the red cross beside the sign), all standing on one pavement, and the Brick wall look, where each column is a brick. **Quote** takes a button, and a signed quote with words under it is a spread on a wide screen. Large quotations were set with the reading line height (125px lines for 78px words, a side effect of the October type scale in `auburn.css`); they are tight again on every page. The Studio's words for the looks say brown, sand and brick, which is what they are. Drawings: `npm run gen:pictures`. Notes in `docs/agent/sanity.md`.

_2027-01-02: one ground on every page._ The flow rule (soft band edges, dark bands as floating panels) reached only the pages that open with a page head, so the ones that open with a porch block (Events, Leadership, What we believe, Next steps and the rest) still had hard, full-width bands, cream strips between two tinted ones, and a faint paper grain under some sections and not others. The rule now covers every page with a section break, and the grain is gone (it was retired in October and had come back with the footer fold). The grain had also kept the contrast check from seeing the page: without it, a verse that inks in word by word was found waiting at 15% ink, so it now waits at 65%, which anyone can read. Styles only (`section-flow.css`, `board.css`, `flow.css`); Events is 340px shorter at 1280.

_2027-01-02: The faint trail behind the inner pages is a brick path._ It was the mark's three stepping stones, one every 104px down a long curve, and it read as petals blowing down the page. Now it is a garden path in running bond that is led round the words: the page is read into a grid, the cheapest way down it is found, and only the courses that touch nothing are laid, each stretch starting and ending ragged. Same faint ink, same rules (still under reduced motion, hidden in print, off on Home), none on a phone, and its script is fetched only by the pages that draw it. To make room for it, the "This Sunday" chip stopped sending Plan your visit the whole of `church-facts.ts` for two small functions: the church's clock is `church-clock.ts` now, and the chip runs on that and `sunday-chip-words.ts`. The Live now banner did the same on every page and has `live-clock.ts`; `browser-imports.test.ts` keeps it that way. `src/scripts/brick-trail.ts`; notes in `docs/agent/animation.md`, "The stone path".

_2027-01-02: the way to an invitation._ "Invite a friend" is one line under Home's "Coming up", a link in the "This week" menu, and "Invite someone to this" on the page of every real event, which then opens `/invite/` with that event chosen. An event's page says "Ruth would love to see you there." to a friend who came through an invitation. Archiving `Invite a friend` takes all of them away. The pastor's review list (`/review/`) has the page too, and his bar there sits under the "Send by text" button, not on it. Also mended: an event in one of the church's own rooms ("Fellowship Hall") sent "Directions" to a map search for any fellowship hall, and put only the room in a phone's calendar. Both now carry the church's address (`inThisBuilding()`, `src/lib/church-facts.ts`).

_2027-01-02: share cards in the church's brown._ The picture a text message or Facebook shows for a page was still navy, from before the brown palette. It is now the church itself, brick by brick, on a brown road that says when and where: every Sunday time and the address on Home and Plan your visit, the day and time on an invitation, and an event's own date, time and place (an event with a photo used to share the photo, which said none of that). Six in the evening or later draws the church with its lights on, on the card and on the invitation alike. `scripts/lib/og-card.mjs`, `src/lib/share-card.ts`; OPERATIONS.md, "Share images".

_2027-01-02: invite a friend._ A member opens `/invite/`, picks this Sunday, Wednesday night or a real coming event, adds a first name if they like, and sends a card from their own phone: by text, through the phone's share sheet, by copying the words, or as a saved or printed picture. The card is drawn on the phone itself (`src/lib/invite-card.ts`) in the church's own brick, and turns to evening with the lights on for a Wednesday. The friend opens `/come/` or `/come/wednesday/`, which starts with the name of the person who asked and then says when, where, which door, what to wear and what happens with children. Two new sections (`inviteMakerSection`, `inviteWelcomeSection`), two Studio pages, a Site Guide page, and one drawing for both (`scripts/lib/church-scene.mjs`). The name travels only after the `#` in the address, is taken out of it at once, and is never stored or counted. How it works: `docs/agent/content-pages.md`, "An invitation".

_2027-01-02: the Studio's preview no longer gets stuck._ Moving on from a preview before it had finished loading could leave every later preview of Home, Events and any page with service times as an error page, until Cloudflare started the Worker again. The church's facts and its events are read once and kept, and what was kept was the unfinished request itself; called off, it never finished. `kept()` (`src/lib/kept.ts`) keeps the answer instead, and the three files that did it the old way use it. The preview also asks again after ten seconds, so a service time published a moment ago shows there. Found when the same fault stopped Home on a local copy; visitors never met it, because their pages are built ahead. `kept.test.ts` holds the rule.

_2027-01-02: every page ends at the church door._ The last band of nine pages was a heading, a line and a button with half the width blank; on Next steps it was a centred logo right above the same logo in the footer. A drawing now stands beside the words on the edge of the footer (`EndScene.astro`). With "Plan your visit" it is the church's own porch: the doors open as the page comes to its end and somebody at the door puts a hand up to a parent and child. With a button to Contact it is two people with coffee, a lamp over them. The rule is `endScene()`, the editor's choice "Drawing beside the words" beats it, and one set of styles in `FinalCta.astro` replaces three. No script; with motion off the doors stand open. Also: the footer's photo of the building is left out on Plan your visit and About, which already show it.

_2027-01-02: every page is another 25 KB lighter._ The bricks along the foot of the phone menu were drawn in the HTML of every page, 82 of them with their chips and flecks, for a menu most visitors never open. They are now one cached picture (`src/assets/textures/sill.svg`, written by `npm run gen:stones`), fetched the first time the menu opens, and still laid from left to right. They look the same. About 8 KB less to download on each page.

_2027-01-02: Home's logo is back in line, and the menu no longer touches it._ The old line of Sunday times in Home's header had been hidden since 2026-10-23 but still took its room: it pushed the logo 24 to 43 pixels off the page's left edge and made the bar 24 pixels taller. It is gone, with the round mark nobody saw any more. From 1440 pixels up "New here" stood 8 pixels from the logo on Home and 17 on every other page; the gaps between the menu and its buttons are now the same at every width, which leaves 87. And once Home has moved, its see-through bar has the hero's own dark behind it (not on a computer with motion on, where the words lift away first), so "Come as you are." goes in under the bar instead of through the logo. Held by `tests/front-door.spec.ts`.

_2027-01-02: Wednesday stands beside Sunday in the footer._ On a computer the last band of every page had Sunday's two times and a blank right half, with Wednesday as a line of small text. The four times now stand in a row at one size, a hairline between the two days, over the address and its links, and the photo is a square with less car park in it. Between 961 and 1279px the link columns had been squeezed into half the row since the old panel left; they have the whole row back. On a tablet the four groups sit side by side, and the contact rows line up everywhere. A phone keeps its one line for Wednesday and is no longer than it was.

_2027-01-02: a lost link meets the church's sign._ The page for a link that leads nowhere had "4, the mark, 4" over a narrow column with both sides blank. The church's sign now stands beside the words and says "Lost? We can help"; pointing at a way back, or reaching it with the keyboard, changes the letters ("See you Sunday", "Come and listen", "Welcome home"). In the Studio, Page not found has a box for the sign's words, its small line and heading now reach the page, and the photo and third button the page never used are hidden. The sign's styles have a file of their own (`church-sign.css`), and a "/" in its words says where the second row starts.

_2027-01-02: the church's sign answers on Contact._ Contact was a good form beside a column of small text. The sign that stands by the road is now drawn beside it, with its letters and the red cross: "Come and say hello" until somebody picks what it is about, then "See you Sunday", "We are here for you", "Ask us anything" or "We are listening", and "Thank you, Maria" once the message has gone. Its words can be changed in the Studio, where anything too long for its two rows is refused; its bottom line is when worship is, from Church facts. It stays in view while the form is filled in. On a phone it comes with the thank you. Decoration only: the form says everything that matters, a screen reader skips it, and with motion off the letters simply change. The Contact form's picture in Add a section is new.

_2027-01-02: our own pages open in the same tab, and a jump lands where it says._ Ten buttons ("Tell us you're coming" on Home, "Ask a question" on Next steps) opened one of our own pages in a new tab, which on a phone takes the back button away: every block asked whether the address was typed in the web address field, and our own pages are typed there too. One rule now answers for every link, `src/lib/new-tab.ts`: only another website, or a link with "Open in new tab" ticked. Its test fails if a component goes back to working it out for itself. In the Studio the choices read "A page on this site" and "A web address", and the tick box says to leave it off. `/what-we-believe/#the-gospel`, linked from Home and Next steps, landed at the top of the page: when the gospel column opens a page its second heading now carries the name from `church-anchors.ts`. `npm run check:links` also checks that every `#jump` exists (`--check-fragments`), so a renamed section fails the check. It found one more: with the older Watch section on the Sermons page instead of the cinema, every "Watch live" pointed at a spot that was not there and the section's own button went nowhere. `WatchSection` is that spot on `/sermons/` now, and its button goes on to the stream.

_2027-01-02: the smallest text is 14px._ An older member who tried the site named the little headings on Home ("This Sunday", "The week ahead") and the footer as faint. Every eyebrow, tag, caption and small heading reads one token, `--fs-tag`, and it went from 13px to 14px; nothing wraps that did not before and no page scrolls sideways at 320px. Only the road numbers and the credit on the map stay at 13px.

_2027-01-02: Ministries opens on the church with a light on for each group._ The right half of the page's first screen was empty. `BoardPageHead` now draws the church there (`ChurchWindows.astro`, measurements and tests in `church-front.ts`): the brick side with four windows, the porch with one each side, the ramp, the steeple, and the names of the six groups under them. Pointing at a window leaves its light on and puts the others out; pressing it goes to the group. Links and CSS only, no script. It shows on any page with a **Find your place** section of three to seven groups whose opening banner has no photo and no stone icon; each group has a new choice in the Studio, **Who is in its window?** (`fypGroup.windowScene`). On a phone it is a small picture over the title. **Next steps** had the same empty half: beside "Where are you?" one brick path now winds up to the church door with a stop for each step, and somebody walks along it to the answer you press (`PathToTheDoor.astro`; where everything stands is worked out and tested in `path-drawing.ts`). The trail down the steps is brick too, no longer pale gold dashes. Nothing new to fill in: it uses the steps' own names, two to seven of them.

_2027-01-02: ten minutes for Jacob, `/review/`._ One page where the pastor looks at each page, answers 15 short questions, sees the ten photos that matter most, approves the design, and opens one email to Nathan with every answer written out. Made for a phone: one thing at a time, and the church's own round mark at the top, which starts as an empty wall and is laid brick by brick as he answers; his approval of the design lays the last one (`npm run gen:mark` now also writes the cross, `MARK_CROSS`). Answers are kept on his own phone as he gives them; the site sends and stores nothing (an email too long for a link is copied, and the email says where to paste it). A page he opens from the list carries a bar at its foot with "Looks good", "Change something" and the way back to his place. The 45 notes in `src/data/client-notes.ts` became those questions in `src/data/review.ts`, which the "For Jacob" pill now reads; what he had already answered is gone, and what is only nice to have is in `docs/PENDING.md` ("The review page for Jacob"). Built only while the review layer is on, so it is gone at launch. A visitor downloads none of its code: a check in `ClientNotes.astro` fetches the bar (`review-bar.ts`, and the questions with it) only in a tab that came from `/review/`. The yellow highlighter moved out the same way (`src/scripts/note-marks.ts`, fetched only if a page holds a bracketed note, which a published page never does), so every page is about 1.5 KB of script lighter than before. Shared code for the next site: `src/lib/review.ts`, `src/components/review/`, `src/styles/review.css`, `src/styles/review-bar.css`.

_2027-01-02: what stands between today and launch, in one command._ `npm run launch:check` prints two lists in plain words, the church's and the website's, worst first: what, where, whether it stops the launch, and what to do. It reads the things themselves (published content, the code, GitHub's settings, the address), takes about ten seconds and writes nothing. It found three things nobody had written down. The top of Home still holds a stock photo of another congregation, which launch would have uncovered with the words "Stand-in photograph" on it. `public/llms.txt` and `llms-full.txt`, which AI assistants read, were still the template's, selling consultations: they are the church's now (the page list, and 20 questions in its own words; no service times, because those change and the pages have them). And the Studio's setup checklist counted the six sample events as Pastor Jacob's first five. Both lists now read `src/lib/launch-church.ts`.

_2027-01-02: where your kids will be, and smaller things two first-time visitors tripped over._ A parent could not find where a four-year-old and a nine-year-old go, with whom, or when. **Children, by time of day** (`childrenTimesSection`, `ChildrenTimesBlock.astro`) says so in one place on Plan your visit: 9:45, 11:00, after worship and Wednesday night, each with the floor, the people, and a small drawing of the church cut open with that floor laid in brick (`ChurchFloors.astro`). Times come from Church facts. Dropping off and picking up has its own box and shows nothing until the church fills it in. **Home's "Bring the kids"** gets a new picture choice on Image and text, "The church opened up, with the week's times in its rooms" (`ChurchRooms.astro`), in place of two small drawings at the foot of an empty house shape. **Ministries on a phone:** each row shows the first sentence of its words whole; eight of them ended in "..." mid-thought. **Header:** the word Search sits beside the glass from 1280px. **Home's Sunday card:** its links are underlined at rest, Directions is a button at every width, and the week's list uses the whole card on a phone. **Site search** knows "walker", "wheelchair" and "ramp". The footer never leaves a time alone on a line. **Photos can carry a caption** on Image and text and on Home's "A place to belong" (`caption` on the image, `.photo-caption`, the third row of `.hb-mosaic`): boxes on folding tables now say they are the food pantry. **Coming up** uses the whole width of a computer screen, the day and time in their own column and the way in at the far right, and its heading's line ends in "The full calendar" (`headLink` on `ChurchBand.astro`), everywhere but on the Events page.

_2027-01-02: every page is 25 KB lighter._ The row of bricks along the top of the footer has been switched off since the sections were blended into each other, but all 83 of them were still written into every page, hidden. `Sill.astro` and its styles are gone; the same bricks along the bottom of the phone menu stay. Found because Plan your visit went over its size limit when the map arrived. In the same check: "Write to us" and every link that fills in part of the Contact form land on the form itself, also when the side card is switched on (on a phone the card comes first, and the jump stopped there).

_2027-01-02: Plan your visit shows the way._ **Find us** had a grey cross with a pin for a map. It now draws the real roads (`MapRoads.astro`): 27, 127 and 129 at their true shapes, the river, Oxford, Hamilton and Fairfield by name, and a round close-up of the one confusing spot, where 27 and 129 share a street in Millville. Visitors press their town (**Ways to drive in**, `mapSection.ways`) and its route is laid in brick to the church while its turns show beside it. Plain radio buttons and CSS, no script, no map service; a printout carries every way. The lines were made once by `scripts/church-map.mjs` from OpenStreetMap (credited under the map) into `src/data/church-map.ts`, and the script prints each route road by road so it can be read against the church's own directions. If Church facts ever gives another address the drawing steps aside. **Getting in** has a new picture choice on Image and text, "The church opened up, with the ramp in front and the level door at the back" (`ChurchWayIn.astro`), with two typed lines under it, in place of the same photo a third time. **What worship is like** can be six drawn cards, which a phone folds to rows. The questions sit beside their heading from 64rem, the visit form has a door held open beside it, and the opener takes its crop from the photo's focus point. **Contact:** a link that fills in part of the form (`?topic=`, `?about=`, `?visit=`) now opens at the form; on a phone it used to open two screens above it. The form has a heading of its own, "Write to us" (`formHeading`, The form tab). **Cards with stone icons** never stop short on a wide screen: two cards stand beside their heading, and a count that would leave one over goes four across. **Every form** says what went wrong at 17px (it was 15px). **Going from page to page**, the old page leaves before the new one arrives; for a moment two pages used to lie on top of each other.

_2027-01-02: About's history is built as you read it._ The years used to slide sideways in the top half of a computer's window while the lower half stayed empty for about five screens. Now one wide brick drawing stands under them and grows with each, using only what the church's own story says: the Staton home with ninety bricks in its walk for the ninety children at Bible school, the rented building with its stove, the acre with the church still a dashed outline, the basement and then the brick church, the hall, ten acres with ten flags, and "Today" with the ramp, the cross and the sign beside the closing words. The years along the bottom are bricks to press. A phone, a short window and anyone who asks for less motion get the finished drawing once and the years as a list. The bricks are laid by a script (`npm run gen:history`), no new library. In the Studio the block is now "About: our history in brick"; its photo field is gone (the drawing is the picture) and the closing words are "Today". How it works: `docs/agent/animation.md`, "The history that gets built". References: Details, Motive and Aventura Dental Arts; Mobbin, Patreon's "2013 / Today" and Büro. Replaces the sideways band (Details, Red Dot).

_2027-01-01: watching, giving and writing to the church, from two people who tried._ A parent on a phone and an older member on a computer were asked to use the site for the first time. **Watch live** went straight to Facebook, which shows a signed-out visitor "This content isn't available". Every Watch live now opens the strip at the top of Sermons (`/sermons/#live`, `WATCH_PATH` in `live-service.ts`): "Sunday at 11:00", what to do then, a countdown, and Facebook and TikTok side by side, with a plain note that Facebook asks for a log-in (the Church facts box "Facebook asks people to log in first"). **Give** in the header, menu and footer went straight to the payment service; it now opens the Give page, where "Give online" is the first button, one line says who is paid and that Tithe.ly handles the card (`src/lib/give.ts`), and "By check or cash" goes down to those ways. **Forms** answer beside the button: a send that fails keeps every word, says so and gives the pastor's number (Contact, RSVP, the church forms); a link's "about" is a line over the boxes that can be taken off, not words already in the message; what was typed before the script woke up on a slow phone is kept; the Contact thank-you takes the focus and comes into view. `RsvpForm.tsx` is shared with the starter, so the visit form does its part from its wrapper: `RsvpBlock.astro` and `form-chips.css` move the line beside the button and show the phone number when a reply did not send. Contact's question "What is this about?" gains "Someone needs a visit" (`?topic=care`). The footer says which verses its Bible notice is about. Detail: `church-data.md`, `components.md`, DESIGN.md. **Headings** lose their faint copy-link icon on touch screens and narrow windows, where it read as something unfinished and pushed a few pages 22px too wide at 320 (`HeadingLinks.astro`); with the icon small enough to hang in the margin, its measuring script is gone too.

_2027-01-01: the calendar shows that the church meets every Sunday._ The Events page marked only one-off events, so every Sunday and Wednesday was grey and read "nothing on": a parent looking at the month thought there was no church on Sunday. The board now holds both (`NoticeboardBlock.astro`): an outlined brick for what happens every week, from Church facts, and a solid one for something extra. List opens on the next seven days from today; Month puts the pressed day's times on a sheet beside the grid. "Month" works at once; it used to wait for every picture on the page. **Saving a date:** each event has "Add this event" (Google, or a file for Apple Calendar and Outlook, `/events/<slug>.ics`), and the three buttons under the board now say "The whole church calendar", which carries the weekly gatherings too (`/events.ics`). Saved links use the address the visitor is on (`src/lib/this-address.ts`). Details in `docs/agent/events.md`.

_2027-01-01: private notes never reach a visitor._ The example sermon was public with its note to the pastor as its name, so a browser tab read "[Jacob: an example sermon. Replace it ...]", and its page was in the sitemap. `sanityFetch()` now passes every published answer through `withoutNotes()` (`src/lib/unfinished.ts`): a `[Jacob: ...]`, `[Placeholder: ...]`, `[Photo: ...]`, `[Client: ...]` or `[Nathan: ...]` note is cut out of the words around it, and anything named only by one is in no list, page, feed, sitemap or share card. The sermon queries that count or take the newest leave them out themselves (`FINISHED`). The bracketed asks typed into the Bulletin, podcast and sermon templates went; the review notes ask them instead. `scripts/check-private-notes.mjs` runs in every build and stops it if a built page or feed still holds one. With no real sermon yet, Sermons says "Sermons will be posted here after each Sunday." and the podcast part waits for the first recording; its feed address is now the one the visitor is on. Home's "Last Sunday" card waits for the first message as well (`HomeWeekWatch.astro`): with the example gone it would have shown a play button over a stand-in film.

_2027-01-01: no stock photo passes for the church, and Ministries as one list._ **Pictures.** With the notes off, a picture slot that is still waiting for its photo draws one or two of the church's brick drawings on a brick ledge (`ShotRequest.astro`, `shotDrawings` in `src/data/shot-list.ts`) where it used to show a stock photo: a stranger on "Coffee with the pastor", somebody else's classroom on "Bring the kids". The stock examples still show with `?notes=1`. `tests/clean-view.spec.ts` holds the rule. **Ministries.** `FindYourPlace.astro` draws every group as its name on the left and its ministries as rows on the right, one row of jump chips above, and on a phone the first group reads in full (`docs/agent/shapes.md`). `rowWhen` gives a row one start time. The Wednesday night card shows its three times with a plate, an open Bible and a house joined by a course of brick, and no longer repeats a gathering that starts as dinner does. **Image + text** gains a third Layout, the whole photo with nothing cut off, for a picture with words in it. The House drawing joins the icon list. The footer's scripture notice and the closing verse's reference are 13px at least.

_2027-01-01: the sample events and posts say they are samples._ Six made-up events and six made-up posts are live so the pages can be seen full, and nothing said so: Home's hero and the Events page showed a men's breakfast for the next morning. Everything that lists one now carries a small dashed "Sample" tag (`SampleTag.astro`), and the quick panel, the event page and the post page open with a note that nothing is planned (`SampleNote.astro`). Samples also left `/events.ics`, "Add to my calendar", sign-ups, the subscribe buttons, share buttons, the newsletter, the news feed, the Christmas service cards, JSON-LD, the sitemap and site search. The rule is the document's id (`src/lib/sample-content.ts`); in the Studio a sample has a badge, and Duplicate makes a real one. Detail: `events.md`, "Samples".

_2027-01-01: what to know before Sunday._ A new section, **What to know before Sunday (quick answers)** (`visitAnswersSection`): what about my kids, when is it, where do I park and go in, what do I wear, is there something midweek, each answered in a few words. The rows are typed once on Plan your visit and Home shows the same ones; the When row comes from Church facts. With it, on the same pages: the Brick wall look is red brick (the last blue brick, missed by the December palette) and four cards lay as three stones with the invitation long under them; a contact form with its details card switched off puts "what happens next" beside the form from 1024px; an RSVP form no longer repeats its heading when the event has no date or place; the widening hero closes up when its times are off; a section after a photo panel keeps its space on a phone; the Sunday times card never breaks "11:00 am" over two lines. Detail: `sanity.md`.

_2027-01-01: the front door, shared parts first (website push)._ Found by opening every front page as a parent on a phone would. **Home's two hero buttons were invisible on a 1280 by 800 or 1024 by 768 laptop until the visitor scrolled**: the reveal observers in `src/scripts/flow.ts` and `motion.ts` ignore the bottom 12% of the screen, and the buttons sat in it; what is already on the first screen now lands on the first report. The first hero button is solid cream (`.hb-solid`), since brown on the dark photo could hardly be seen. The see-through header takes its cream ground as soon as the section rising over the pinned hero reaches it (the menu was white on cream for that stretch). A place to belong lies on the page's cream, without the dark band cut across it. The Sunday walk on Plan your visit no longer fades the stops you have not reached, and a stop with no photo shows its drawing alone. Footer: the Sunday times come before the links, the Wednesday line says it is Wednesday, and Home drops the three big rows that repeated Other ways in. Form field edges reach 3:1 (`--input` #8F7565). FAQ rows lose the loose link icon on touch screens. Rules: DESIGN.md (Footer, The system).

_2026-12-20: Contacts' "Remove for good" is readable, and its box opens in the middle._ The button had the same fault as the Rota's (dark words on dark red, 2.23 to 1): `color:inherit` for buttons in `src/sanity/inbox/inbox.css.ts` outranked `.aib-btn--solid`, and now leaves it out. The "Remove ...?" box opened in the top left corner; it is centered, like the Rota's dialogs. No other Inbox or Contacts button changed.

_2026-12-20: the rota's red buttons are readable._ "Add a job", "Done", "Open Services" and the other solid buttons on the Rota had dark words on dark red (2.23 to 1). The `color:inherit` rules in `src/sanity/rota/rota.css.ts` (the page, the dialogs, the assign popover) outranked `.arota-btn--solid`; they now leave it out, so its white words show. No other button changed.

_2026-12-20: Home's Sunday card stops listing next Sunday's services._ On a Sunday, once Life Groups or worship had started, a new build added next Sunday's two to "The week ahead". They said nothing new, and the taller card pushed the welcome button to 819px on a 1280x800 laptop while the Live now strip showed, which failed `tests/clean-view.spec.ts` on any Sunday-morning build. `sundayCardWeek()` in `src/lib/church-facts.ts` leaves them out (tested with a fixed Sunday); events and changed services stay.

_2026-12-20: the church's large drawings are in the Studio (starter PORTS.md card 249)._ One drawn object stands beside Home's greeting, on the welcome window, the empty lists, the clear Checkup and the finished screens; a smaller cut of the same drawing is used inside cards and on a phone. An empty Sermons list shows an open Bible, an empty Events list a clock tower. The shared parts are the starter's (`src/lib/studio-large-art.ts`, `src/sanity/LargeArt.tsx`); which list has which drawing is `src/sanity/studioArt.ts`; the files are in `public/studio-art/large/`. Where each one shows: `docs/agent/studio-home-cards.md`, "The large drawings". The Site Guide picture of Home is retaken to match.

_2026-12-19: fewer false warnings in the Checkup (starter PORTS.md card 248)._ The Checkup and "Before you publish" treated a type the Checkup skips (`checkup.ignoreTypes`) as not there, so a link to one read as broken, and "redirect not in use" could never show. Both now look links up among everything published. The Checkup also knows event, newsletter and search addresses now: they are in one list, `src/sanity/page-addresses.ts`, which a test compares with `src/pages`. "Christmas week at Auburn" was flagged for a good link to an event. `guide-wording.test.ts` is the shared copy again; the one name Auburn's own Home does not draw is listed in `guides/outside.ts`.

_2026-12-19: scheduled publishing is gone, and the Studio loses a few small faults._ "Publish automatically at" was removed (PORTS.md card 247): GitHub ran its job about every 8 hours, not every half hour, so the time an editor picked meant little. To go up on a day, leave the draft and press Publish that day; a notice or popup can wait with `Show from`. Gone: the field and its `Publishing` tab on pages, sermons, posts, notices, popups and downloads; the `Scheduled` pill, tab and Quick update job; Home's `Coming up` card and its tour stop; the Calendar's `Publishing` chips; the Sunday board's "set to publish itself" case; `publish-due.yml`, `scripts/publish-due.mjs` and `_publishAt.ts`; the guide "Publish something later, by itself" (its links open "Start here", which says what to do instead). Kept: dragging events on the Calendar, `Show from` and end dates, the `SANITY_API_WRITE_TOKEN` secret (the link report and "put it back the way it was" use it), `scheduledDrafts: { enabled: false }`, and old-backup handling in `restore-doc.mjs`. `src/lib/no-scheduled-publishing.test.ts` fails if any of it comes back. Card 246 in the same change: a post with no title gives the site name in the tab (`pageTitle()` in `BaseLayout.astro`, bar kept, no existing tab title changes) instead of stopping the build; "Ready to publish" skips the same pictures as the Checkup (`altExemptFields`); the "Needs you" badge on Home now shows the same number as the "N things need you" line (`needsCount()`; sign-ups and refresh rows are not counted in either); links in a live Studio use the address it is open at, never localhost (`studio-site-url.test.ts`). Page pictures in lists already had square corners and one picture per row here, so they needed no fix. Four Site Guide pictures (Home, the Publish button, editing a page and the Sermons list) are retaken to match, with their marks moved.

_2026-12-19: the guides say where the three dots are._ On a wide screen Publish is only in the top bar and the three dots stay alone at the bottom right; on a phone both are at the bottom right. Seven guide steps and the newsletter tour said "the three dots beside Publish" and now say "the three dots at the bottom right", which is true on both. Two steps that name Publish at the top right also say where it is on a phone. `src/sanity/kit/HelpPanel.tsx` is the starter's current copy (PORTS.md card 244).

_2026-12-19: a slow connection no longer loses a click into Content._ Sanity 7 shows a document opened by a link at `__resolve__<id>` while it finds the list; the "unknown address" rule (`src/lib/studio-desk-nav.ts`) took that for a bad address and sent people to the overview. Also: Back clears the last page's name from the top bar, and between 900 and 1200px the search box no longer slides under Sanity's Drafts menu (below 1000px it is its icon).

_2026-12-19: the Studio shows your pages and watches them go live._ A publish card (three bricks, then a picture of the live page), This Sunday as a brick wall, a week card on Home, page pictures in the Pages table and the command palette, palette actions for the open document (Publish, Copy its link, See it), and drag to reschedule on the Calendar with Undo. Detail: `studio-delight.md` ("The publish card", "The Sunday wall", "Pictures of pages"), `studio-home-cards.md`, `studio-calendar.md` ("Moving things").

_2026-12-19: one bad entry can never stop the website updating._ The starter's address guards (PORTS.md card 245) replace the first guard added earlier today (`redirect-spaces.ts`, `address-rule.ts`, both removed). Every slug field uses `addressRule()` (the custom page also checks the reserved names; the group and newsletter addresses may stay empty), and a live address that breaks the rule still publishes with a warning. A redirect or short link Cloudflare would refuse is left out and named, a last build step (`scripts/check-deploy-files.mjs`) takes out any bad `_redirects` or `_headers` line, and the Checkup says what was left out, with a route for each type that has a page. A page whose address would stop the build is left out of its list, a link to a deleted document no longer breaks a build, and `npm run test:awkward` (also in CI) builds the site from deliberately awkward content. That build found a journal post with no title stopping the layout, now fixed.

_2026-12-19: the Site Guide is a wiki._ The shared layout from the starter (PORTS.md card 242): contents at the side, a search through every word, links between pages, "On this page", "Something's wrong?" and the day each page was checked. All 71 guides were read against the Studio and rewritten as 78: ten were merged into others, "Sections you can add to a page" became one page per group, and eight jobs had no page before (what to do when something is wrong, the calendar, questions, Media, the Inbox as one page, Contacts, the Trash, Church accounts). Old addresses still open (`was`). The tables of section kinds are drawn from `SECTION_CATALOG`, so they cannot disagree with the Add a section window (`guide-sections.test.ts`), and every button a guide names is looked up in the Studio's own words (`guide-wording.test.ts`). "Search or jump to" finds guide pages. The clip player, its recorder and the unread video scripts are gone. Wrong words fixed in the tours, the `People` help and a few schema messages that named old tabs. A word an editor may not know has dots under it and opens a card with its meaning (card 243); Auburn's own words are in `src/sanity/guides/glossary.ts`, the shared ones in `src/lib/studio-glossary.ts`. How to write one: `docs/agent/studio-guides.md`; Auburn's own wiring: `docs/agent/studio-shell.md`, "The Site Guide here".

_2026-12-19: the Studio keeps your place and moves between screens._ After the Sanity 7 upgrade: a sidebar link goes back to where you were in that tool, screens cross-fade and a row's title grows into the top bar, every tool shares Home's buttons and one heading, and the editor shows one title, one status and one Publish on both wide screens and phones (`docs/agent/studio-shell.md` "Continuity", `studio-delight.md`, `studio-editor-layout.md`).

_2026-12-14: the footer's slow line plays again on Play._ Nathan: after Pause then Play it stayed still until a click elsewhere. The band paused on `:hover` and `:focus-within` of the whole band, which the Pause button sits inside, so the button kept it paused. The hover pause is now on the words only (`.sf-marquee__window`) and the focus pause is gone; the button is the keyboard control (`footer-play.css`).

_2026-12-14: the big "Auburn" in the footer is gone._ Nathan asked for it out. The cropped, aria-hidden place name under the small print (`.sf-wordmark`) is removed from `Footer.astro` and `footer-play.css`; the building photo, the slow line and the liquid arrow stay.

_2026-12-14: Events opens on the first busy week._ An empty "This week" made every day read "nothing on", Sunday included, with Christmas Eve one click away. The board now starts on the first week with an event and says so (`NoticeboardBlock.astro`, `data-board-quiet`).

_2026-12-14: Sanity paid features hidden in the Studio._ Tasks and Comments are switched off in `sanity.config.ts` (on the free plan both only lead to an upgrade screen), joining Releases and Scheduled Drafts. Sanity has no setting for its upgrade prompt, so `src/sanity/shell/shell.css.ts` hides it: the unlabelled bolt button in Sanity's bar on wide screens, the "Upgrade from free" row of the phone menu drawer (the row just before "Manage who can edit") and the trial dialog. "Manage who can edit" and "Invite" stay: they are free and are how an administrator adds editors.

_2026-12-14: Studio round 3 (rota, palette, contacts, logins)._ The Rota shows "Awaiting reply" (dashed edge plus words), struck-through "Can't make it. Find cover", an "N awaiting reply" chip per service and a "Before you send" summary before reminders go out; the command palette gained plain-words rows (Add an event, Update this Sunday, Open the rota, See this Sunday's rota, Find a person); Contacts has a three-figure ruled stat grid; Church accounts lists Studio logins with Active, Never signed in and Invite sent, and Resend through the People route's own action (no new route, a 10 minute rest per address). Small fixes: the Inbox key hint breaks between hints, never inside one; the Rota intro no longer strands a word. Not changed, for the starter: Studio Home's blank gap before the dashboard (the splash in the PORTABLE `index.astro` is removed when React mounts, before Sanity's 5 MB config chunk has arrived) and the sign-in `sw.js` message; see `studio-rota.md`, `studio-contacts.md`, `studio-accounts.md`, `studio-shell.md`.

_2026-12-14: footer photo and big place name, a slow tagline line, and a liquid arrow on buttons._ After three Details ideas (5, 13 and 9). The footer's closing Sunday band gains the building photo (Site settings > Menu photo) beside the times from 48rem, and a cropped, aria-hidden "Auburn" closes the page; a slim band drifts the Site settings tagline (pause on hover and focus, a Pause button, still under reduced motion); and on hover-capable mice with motion allowed a round arrow slips out of the right end of the page buttons (`.btn-auburn` in `main`). All in the new `src/styles/footer-play.css`; detail in `docs/agent/animation.md` ("Footer play and the liquid arrow"). Phones show only the slow line, +45px.

_2026-12-14: six blocks from the Details scout._ New page-builder blocks (capability `porch-pages`, no colour field, logic in `src/lib/details-blocks.ts`): **Photo that opens wide** (`photoGrowSection`), **Travel times** (`travelTimeSection`, directions links worked out from Church facts), **Stacked cards** (`stackedCardsSection`, sticky from 64rem), **Notes from the pew** (`pewNotesSection`, reuses the Why I stayed rules), **Photo strip that curves** (`circleGallerySection`, opens the photo viewer) and **Contact panel** (`contactPanelSection`, a church form in the porch modal drawer; `porch-modal.ts` fires `porch:modal-ready`, `church-form.ts` wires the clone). Scroll-driven motion gates on `animation-timeline: view()`, a 64rem non-coarse desktop and no reduced-motion request; phones get a calm version. The church fills in every minute, quote and photo; empty blocks draw nothing. Tests: `tests/details-blocks.spec.ts`, `src/lib/details-blocks.test.ts`.

_2026-12-14: Events page date column, List / Month control and quick panel._ After Details round 2, idea 12 (Populous list band, SAFDS numbered rows, Calendly month picker): each row on the noticeboard now leads with weekday, big day number and month, then title, time and place; a List / Month control (List by default, keyboard operable, hidden without script) swaps the week strip for a month grid whose pressed day shows its events beneath (seven columns at 320px, so it stays on phones); a row with its own page opens the quick event panel like Home's Coming up, and Back closes it. Docs: `docs/agent/events.md`, `docs/agent/modals.md`. Spec: `tests/events-board.spec.ts`.

_2026-12-14: no appearance choice in the Studio's phone menu._ Sanity's own phone drawer listed System, Dark and Light, but the Studio is light only (`sanity.config.ts` writes light before every mount), so picking Dark did nothing. The list and its rule are hidden in `src/sanity/shell/shell.css.ts`, found by Sanity's button label "Use dark appearance"; if Sanity renames it the list just shows again. The desktop bar never had one.

_2026-12-14: the Home hero leaves as one piece._ Nathan: the welcome faded as the page rose but the This Sunday card stayed solid over the next section, and the photo's zoom stopped halfway and sat frozen for the rest of the exit. From 961px the card now lifts and fades with the welcome, a beat behind it (10% to 80% of the 40svh pin, `hb-away-copy`; a card link holding focus keeps it solid), and the photo or clip zooms 1 to 1.2, drifts up 8% and darkens to 60% over the hero's whole exit (0 to 100svh, the pin plus the rest of the screen, which is where the rising section covers it). `src/styles/home-hero-full.css`. Measured at 1280x800: card and welcome both at 0 by 240px of scroll, zoom still moving at 720px and done at 800. Phones unchanged.

_2026-12-13: the porch modals and a cursor label._ A sermon with a YouTube video or an audio file now plays in a watch room over the shelf or list (Details: Mario Roudil), an event with its own page opens a quick panel with when, time, where, what, Sign up and the full page link, a sheet on phones (Details: OH Architecture), and a person with "Their story" (new optional People field, plain paragraphs) or a photo opens a story window from their card or Leadership face (Details: dhk Architects). The PORTABLE photo viewer is dressed in porch paper, writes `?open=photo` for Back and reveals each step from its side (Details: Tengile MalaMala), untouched in its own files. On a desktop mouse a small brown label ("Play", "Open", "Read", "View") trails beside the pointer over anything that opens one (Details: Studio Namma); off for touch and reduced motion, aria-hidden, the system cursor kept. Every opener is still its real link without script; Back closes every window (the history steps are kept from Astro's router); focus returns; scroll locks without a sideways shift. `docs/agent/modals.md`; `/styleguide/modals/`; `tests/porch-modals.spec.ts`; `src/lib/porch-modal.test.ts`; `porch-modal.css` joins the porch scale gate.

_2026-12-13: Studio round 2, small moments in our own tools._ Home's setup checklist steps open in place to the how and the Do it button, finished ones wear a Done chip, and the list folds into a "Setup complete" chip when all six are done. The Inbox sits under Today, Last 7 days, Earlier this month and Older, shows Reply and Done on a row on hover or keyboard focus, and Mark done offers Undo for five seconds before anything is saved; an empty New view says "Nothing waiting". The bell has Unread and All tabs on the sliding pill and the same time headings (`src/lib/studio-time-groups.ts`, tested). References: Expensify and Square getting-started cards, Superhuman's grouped list, Contra, Microsoft Loop and folk notification panels. `docs/agent/studio-delight.md`.

_2026-12-13: About's band of years runs sideways on a computer._ After the Details reference Red Dot (https://www.details.so/inspo/reddottours-e71a16): on a desktop with a mouse (from 64rem, a fine pointer, motion allowed, a browser with scroll timelines) the years band pins under the header and its photo and one panel a year travel sideways as the page scrolls down. Pure CSS (a view timeline on the tall track driving a transform; `porch.css`, "The sideways band"); the wheel and the page's own scrolling are untouched. Each year is a tab stop there, and a focused year is scrolled into the middle of the stage. Phones, tablets, touch screens, reduced motion, `?still`, no JS and Firefox keep the band as it was. New token `--header-clear` (auburn.css; the header's height plus 12px, which `scroll-padding-top` now reads too). Plan your visit's "Walk in with us" stops stay vertical: their gold stepping-stone path runs down the page on purpose. Tests: `tests/years-sideways.spec.ts`; the lit-column test in `porch-blocks.spec.ts` now opens the wall with `?still`.

_2026-12-13: chip-first forms and an illustrated 404._ The church forms (Form block, Prayer note) and the Contact form ask set-answer questions with tappable chips instead of dropdowns: `ChoiceChips.astro` (radio for "choose one", checkbox for "tick any"), a toggle chip for a yes/no box and "Send this without my name", all real inputs over their whole 44px pill, posting the values the dropdown and boxes did (the Details "FANCY" contact chips). A sent form gives way to a ring and tick that draw themselves in over the form's own success line (`FormSent.astro`; the Contact form's existing thank-you gets the same check; the Details "Ando" confirmation, 0.4s eased out after 0.4s; none with reduced motion). The church forms now send without JavaScript: `novalidate` moved to the script, hidden `formId` and return ids, and `/api/form/` reads a plain post (`rawFromFields`) and answers with a 303 to `#…-sent`, `#…-off` or `#…-retry`, shown by `:target` (`noScriptReturn` keeps it on the same site); the "needs JavaScript" notes went. A missing radio answer says "Please choose one." The 404 is rebuilt in the porch look: "4, the mark, 4" with the round church mark as the zero (resting on a quarter tips it on a spring, the Details "Kiel Foods" 404, CSS only), then the existing words, the site search and Plan your visit, Sermons and Home as ruled rows. The RSVP form is the starter's PORTABLE copy and keeps its dropdowns until the starter takes chips. Tests: `tests/forms-404.spec.ts`, `src/lib/church-form-noscript.test.ts`; `tests/church-blocks.spec.ts` now picks a chip.

_2026-12-13: the section motion pass, verse and gospel reveals, and a row peek._ Four scroll moments on the inner pages and one mouse moment, each borrowing only the motion of a Details reference (`docs/agent/animation.md`, "Section motion pass" and "Row peek"). **Panels rise:** the floating dark panels on About, What we believe and Plan your visit come up and open from 94% as they enter (scroll-scrubbed; Fame Real Estate). **Photo break steps:** three cream courses lift off the top of a Photo break as it arrives (PrimeAsia Leather). **Verses ink in** word by word as they cross the screen (Scripture block, Prayer note verse, verse quotes such as About's Psalm 126:3, Next steps' Romans 10:9; Andrea Diego Studio and Vault text-reveal-02). **Gospel lines rise** word by word out of a mask, once (Gospel column, What we believe's "The gospel, first", Next steps' "Know Jesus" paragraph; Vault text-reveal-01). **Row peek:** with a mouse, an earlier note or a sermon row shows its picture in a small card that eases after the pointer (Studio375). All native scroll, transform and opacity only, off under reduced motion, `?still`, print and no JS; the word reveals split in place so screen readers read one run and never touch `/preview`. New: `src/scripts/text-reveal.ts`, `src/scripts/row-peek.ts`, `src/lib/text-reveal.ts` (+ tests).

_2026-12-13: the big statement._ A new block, **Big statement** (`textShowcaseSection`, under Voices and numbers; capability `porch-pages`): one of the church's own lines set very large, the words inking in with the scroll word by word, grouped by rendered line, each line a beat after the last (opacity 0.5 to 1 only; `src/lib/showcase.ts`). Full text in the HTML, read once by screen readers (a visually hidden copy beside the aria-hidden words), still with reduced motion, no layout shift. Reference: Details MONOLOG (bymonolog.com, Text Showcase), composition and motion only. `scripts/content/text-showcase.mjs` puts About's "Together we seek to know Christ, make Him known, and glorify God in all that we do." before its closing band and Plan your visit's "Whether you have followed Christ for years, ... you are welcome here." before the RSVP form, only where the page already says it (dry by default; not applied). Tests: `tests/text-showcase.spec.ts`, `src/lib/showcase.test.ts`, `scripts/lib/text-showcase.test.mjs`.

_2026-12-13: a smaller desktop menu that slides between labels._ After the Details reference "Plasma", each desktop menu group opens one small rounded cream card under its label instead of the floating mega-menu: rows of the link's name (brown ink, display face) with its short line under it (muted), a pale fill on the row under the pointer or focus (the first row when a group opens). With the script the nav is marked `data-enhanced` and the cards act as one shared panel: centred on the open label (measured against the nav row, kept 16px inside the window), and moving to another label starts the new card from the old one's left and height, which slide across in 300ms (`cubic-bezier(0.22, 1, 0.36, 1)`); the rows fade up from 3px below at 99% scale in 180ms; nothing under reduced motion. A 12px invisible bridge spans the gap; it closes 180ms after the pointer leaves, at once when focus leaves the row or a link is followed. Enter or Space opens, the arrow keys (and Home, End) walk the rows, Escape closes and returns focus to the label. With no script the `<details>` still opens the card under its label. A row's line is the typed "Short line in the header menu", else the first sentence of the page's opening subhead (`pageLine` in the menu query, `firstSentence()` in `nav-href.ts`), else the name alone. Dropped: each group's title and line, the Plan your visit photo card (photo, Sunday times, street), the dimmed page and the faded labels (Site settings' "Line under the heading" and "Menu photo" are kept but now say they are not shown). Tests: `tests/header-menu.spec.ts`.

_2026-12-13: the system pass, one standard on every page._ Measured all 33 public routes at 375 and 1280 (computed styles: gutters, section padding, type, line height, measure, cards, buttons, tap targets, colour) and moved the porch blocks onto the house scale (DESIGN.md "The system"). Token layer: `--gutter` (20px to 960px, then `--spacing-l`; `--board-gutter`, `--hb-gutter`, `--phone-gutter` and every `max-w-content` column read it), `--fs-page-title` (every H1 but Home's masthead; `--text-h1` reads it), `--lh-snug`, the 4px grid `--space-1` to `--space-24`, `--space-block`, `--section-open` and `--section-open-panel`; the porch palette now names its colours once. `porch.css`: 116 hand-typed font sizes, every line height, every gap, margin and padding, and 22 loose hex colours now go through tokens; cards take `--pad-card`, dark panels `--pad-panel`; a porch title that follows another block is H2-sized; the porch eyebrow is the house label (13px); the prayer note is flat. Fourteen kinds of standalone link got the 44px hit area or height; two contrast failures fixed (Prayer's waiting steps, the Ministries index numbers). New gate `src/lib/porch-scale.test.ts`.

_2026-12-13: About, What we believe, Ministries, Sermons, News and notes, Christmas and Plan your visit in "Letters from the porch"._ Group 4, the last of the page-opening blocks (DESIGN.md "Letters from the porch"; capability `porch-pages`, "Page openers" in the Add menu, all seven in `PAGE_OPENERS`). **Band of years** (`yearsBandSection`, years `yearMark`, up to 16): the band's two ends and the lit year are worked out (`yearMarks`, `yearSpan`, `litIndex` in `src/lib/porch.ts`); from 64rem the stage is CSS sticky and the page's own scroll lights a year. **Reading column** (`gospelColumnSection`): the opener of a page meant to be read; it reuses the section index (no second index) and is keyed `wwb-open` on the live page so `/what-we-believe/#the-gospel` still lands (`src/lib/church-anchors.ts`). **Tabs by stage** (`stageTabsSection`, tabs `stageTab`, links `stageLink`): ARIA tabs, arrow keys, Home and End (`nextTab`), Find your place stays below. **Sermon shelf** (`sermonShelfSection`): reads the sermons; series pills (`seriesPills`) with `?series=`; on the styleguide wall it borrows `tests/fixtures/collections.json` when the dataset has fewer than two sermons. **Notes ledger** (`notesLedgerSection`): reads the notes, newest first, keeps the newsletter switch. **Christmas cards** (`christmasCardsSection`, services `christmasService`): Events first (a Christmas-looking title or summary in December), typed services only fill the other days, past ones drop (`christmasServices`); no time is ever made up. **Widening photo** (`wideningHeroSection`): `animation-timeline: scroll(root)`, end state without support, on phones and with reduced motion. Sermons now opens with the group 2 cinema panel in the old banner's words (Watch stays archived). `scripts/content/porch-pages.mjs` moves all seven pages (still dry by default; not applied). References: Details Aventura Dental Arts, Applied Compute, Resurf, Zypsy, Mallard & Claret, Gravelle du Parc, Agrumea Farm; Mobbin Büro, Harvest, Affinity, Superpower, Windsurf, Trawelt, Mural, GitBook, VEED, Eventbrite, Glide, The New Yorker. Tests: `tests/porch-blocks.spec.ts` (group 4), `src/lib/porch.test.ts`.

_2026-12-13: Leadership, Pastoral care, Events and Bulletin in "Letters from the porch"._ Group 3 of the page-opening blocks (DESIGN.md "Letters from the porch"). **Leader letter** (`leaderLetterSection`): the pastor's letter with portrait or initials, sign-off, P.S. and ask, then the people as faces; a face opens one native `<dialog>` (a right-hand panel, a bottom sheet on phones) with that person's note, Esc and Close return focus (the Details "Inversa" team grid, adapted; Mobbin: Until's rounded tiles, Intercom's "Read the bio" line). **Care chooser** (`careChooserSection`, answers `careAnswer`, 2 to 8): a brown night card with `pastorPhone` from Church facts (the church phone if unset), then "What has happened?" rows as disclosure buttons, one answer open beside them (the Details "CoffeeTech" approach rows; Mobbin: 1Password's first-person topics, Stripe's side contact card). **Noticeboard** (`noticeboardSection`, words only): six weeks of `loadChurchEvents()` occurrences as a Date, What, Where board under a week strip built in the browser on the church clock; a day button pins that day's rows (the Details "Populous" ruled list; Mobbin: Clockwise's today pill, Zendesk's date tab); the calendar subscribe buttons close it. On the styleguide wall only, with no events in the dataset, it borrows `tests/fixtures/church-events.json` moved into the coming weeks. **Folded bulletin** (`bulletinFoldSection`, lines `orderLine`, up to 16): a new block rather than an extended `bulletinSection` (that one has no heading and cannot open a page; it stays in the library): this week's file, the order of service and earlier bulletins as a tri-fold, one panel open at a time from 64rem by corner plus and minus buttons, and the current line lit on a Sunday morning (`litLine`; the Details "Base Habitation" partner cards; Mobbin: Eventbrite's time column). Logic tested in `src/lib/porch.ts` (`initialsOf`, `letterParagraphs`, `firstNameOf`, `careAnswers`, `weekStartOf`, `boardWeek`, `boardWeekLabel`, `litLine`); `tests/porch-blocks.spec.ts` covers the interactions, the no-script state, axe at 375 and 1280 and 320px overflow. Fixtures on `/styleguide/sections/`, thumbnails shot, section picker (care and bulletin page rules) and editor updated. `scripts/content/porch-pages.mjs` extended for page-leadership, page-pastoral-care, page-events and page-bulletin; not run against Sanity.

_2026-12-13: a sticky section nav and copy-link headings (the polish pass)._ **Section nav:** `OnThisPage.astro` keeps the wide-screen rail (sticky in the left gutter, scroll-spy, current tick brick red; it costs no reading height and the header keeps its own row of links) and replaces the closed "On this page" disclosure under 1024px with a sticky row of 44px pill chips pinned under the header: it rides up with the header when that hides on a scroll down, scrolls sideways with a faded right edge, fills the current chip and slides it into view, and hides while the phone menu is open. `html` gets `scroll-padding-top: 9.5rem` under 1024px on pages with the row, so anchors land below both. The threshold is three H2s (was five), every Custom page shows it unless its slug is in `INDEX_SKIP` (Prayer, Contact, Ministries with its own chips, the bulletin, Give), and each entry carries a short chip label derived at build time (`chipLabel()`: the first clause, "Our"/"The" dropped, the section's eyebrow for a long heading, else cut at a word with an ellipsis). Today: About, Christmas, Leadership, Need the pastor?, Plan your visit, What we believe. **Readable heading ids:** every headed section is named from its heading (`sectionIds()` in `page-index.ts`, the starter's `sectionAnchors()` with Auburn's pinned names as overrides, stega stripped so the preview matches); beliefs (`belief-<slug>` under a heading) and FAQ questions (`anchorSlug`) get ids too. **Copy-link headings** (`HeadingLinks.astro`, in `BaseLayout`): a link icon after each section heading (on hover or focus with a mouse, faint and always there on touch, 44px), a "Copy link to this belief" button inside an open belief; a click copies the address with the anchor and says "Link copied" (polite live region), or shows the address selected when the clipboard is blocked. Landing on an anchor opens the belief or FAQ question it names (`FaqAccordion.tsx` is now controlled and opens from the hash) and glows the heading for a moment (no animation under reduced motion). **Events** now have the share row (Web Share first, copy fallback) the sermons and News posts had. Already there and left alone: site search with "/" and Ctrl or Cmd+K, Astro's hover prefetch (on with the ClientRouter), the photo lightbox, reading progress, the friendly 404 with search, BreadcrumbList JSON-LD on sermons, events and posts, the "Where next" rows that end every page, external links marked for screen readers. Tests: `page-index.test.ts`, `tests/section-nav.spec.ts`.

_2026-12-13: Give, Watch and Next steps in "Letters from the porch"._ Three more page-opening blocks (DESIGN.md "Letters from the porch"). **Giving ledger** (`givingLedgerSection`, rows `ledgerRow`, 2 to 7): the why beside a paper ledger of where a gift goes, no amounts; the rows ink in as the card arrives, then the line nearest the middle of the screen sharpens while the rest sit back (the Details "Native" services list, adapted). **Watch cinema** (`watchCinemaSection`): WatchSection's data in one brown panel, a countdown as dark day, hour and minute tiles over the Watch live button (the Details "The Art of Documentary" hero countdown, adapted; screen readers get the sentence), "Live now" from the live layer, the latest message big; it holds the page's red button only when there is a stream link (`SectionRenderer` `drawsRed`). **Stone path** (`stonePathSection`, stones `pathStone`, 2 to 7): "Where are you?" chips that light a numbered step and set the rest back (the Details "Ruul" how-it-works rows, chosen by chip instead of scroll). Pure logic tested in `src/lib/porch.ts` (`ledgerRows`, `minutesUntilWorship`, `countdownParts`, `liveCountdownLabel`, `pathStones`); `linkHrefField` is now exported from `auburnMotionSections.ts`. Fixtures on `/styleguide/sections/`, thumbnails shot, section picker and editor updated. `scripts/content/porch-pages.mjs` extended for page-give, page-watch and page-next-steps and Prayer's verse (LSB); not run against Sanity.

_2026-12-13: Prayer, Contact and Plan your visit in "Letters from the porch"._ The first three pages of the inner-page design Nathan chose (direction A with B's interactive moments, `docs/design-directions/2026-12-13-inner-pages/`), as three new page-builder blocks that open their page and draw its h1 (`SectionRenderer` passes `opens` to the first visible section): **Prayer note** (`prayerNoteSection`): a brown panel with a verse and a line from Pastor Jacob beside the prayer form drawn as a paper note (ruled request lines, the tick boxes, "From," and "Reply to" signed at the bottom, both optional: left empty, the request goes without a name, `form[data-auto-anonymous]`), then "What happens to your request", whose steps tied to a tick box light up as it is ticked (`lightsWith`, in `NON_STEGA_FIELDS`). **Contact porch** (`contactPorchSection`): the pastor's portrait (a Photo needed box before launch, `contactPortraitShot` in `shot-list.ts`) beside three doors from Church facts (call, text, write; "Write to us" goes to the Contact form, now `#write`) and the live time in Auburn. **Sunday spine** (`sundaySpineSection`): the morning down a column of bricks, each stop lighting at the middle of the screen while a small clock follows and turns to its time; Life Groups and Worship take their time from Church facts (`service`), other stops their own; a stop without a photo shows its stone icon on laid bricks; the section answers to `#walk`. Logic in `src/lib/porch.ts` (tested), styles in `src/styles/porch.css`, fixtures on `/styleguide/sections/` and thumbnails. The church forms' browser script moved from `FormBlock.astro` to `src/scripts/church-form.ts` (shared, and it now re-runs after a view-transition page swap). The Contact form's "Prefer email? / Or call / Or text" rows were 15px at three-quarter ink with grey icons and read as switched off: now body size, full ink, brick icons. Content written by `scripts/content/porch-pages.mjs` (backup, dry run, apply): Prayer's banner, form and talk band became the note; Contact's banner became the porch; Plan your visit's walk became the spine, word for word.

_2026-12-13: a floating menu and a footer the page lifts off._ The desktop menu panels are a floating cream card under the bar instead of a full-width brown band (Nathan: over the see-through Home header it dropped a solid band across the screen). Reference: the Details "Caeli Energie" mega-menu, adapted: the Plan your visit photo card on the left, the links as ruled rows on the right, the card sliding down out of the bar, the page behind dimming and the other labels stepping back, a line drawing under the hovered row with an arrow sliding in (`auburn.css`, "Menu panels"; the markup in `Header.astro` is unchanged). Its per-link photo swap is left out: the menu items have no photos of their own. The footer: the blended fade into the brown (`main::after`) is gone; following the Details "Sidejob" footer, the page is a sheet lying on the footer, and as the footer comes up the page's bottom draws in to 95% and its corners round over the brown while the footer's contents rise from -8vw and brighten from 0.25 (`section-flow.css` section 4, CSS scroll timelines on the footer's view timeline, nothing under reduced motion). Checked on a production build at 1280 (Home over the hero, About) and 375: no sideways overflow, no console errors.

_2026-12-13: the inner pages move like Home, and a quieter Pause button._ Every page now runs the full flow layer (headings rise line by line, photos settle and drift, the church mark is laid on About, the footer verse slides); `flow.ts` makes a page calm only if its `<main>` holds `[data-flow-calm]` (none does), and `[data-flow-full]` now only marks the pages whose desktop first screen animates in (Home, the 404), so inner pages still paint their first screen at once. The Home hero's Pause video button is a small round icon button (its words kept for screen readers): the hero's bottom-right corner under the card from 961px, top right under the bar on phones (`home-hero-full.css`). Checked on a production build at 1280 and 375: no sideways overflow, no console errors.

_2026-12-13: Home opens full screen._ The photo hero fills the first screen with the header lying over it (no ground, white words, the new white-letter lockup `src/assets/logo-on-photo.svg`, Give as an outline); past the hero the bar is the plain cream ground, not the frosted white one. The welcome sits near the foot of the screen; the This Sunday card no longer hangs past the hero and ends with "The week ahead", the next seven days from `thisWeek()` (weekday gatherings and calendar events, up to five, then a link to Events), so `HomeBoard` skips the This week block after the hero (the block stays in the Studio). From 961px the hero is pinned through 40svh while the next section, on the cream ground with rounded top corners, rises over it, and, as the page rises, the photo or clip zooms slowly (1 to 1.12), drifts up 4% (slower than the page) and darkens to 70% brightness while the welcome lifts by --space-12 and fades over the first 60% of that (the pin, 40svh), all on CSS scroll timelines (`hb-away-*`, 2026-12-13; no effect without scroll timelines or under reduced motion); phones keep the words at the foot of the first screen and get the same rounded edge without the pin. All of it keys on `html[data-hero-under]` and `--hdr-h`, set by the header script (`Header.astro`, which also sets `data-over-hero`), so no script means the old Home. `src/styles/home-hero-full.css`; `tests/reaudit.spec.ts` now reads the card's week list. Two things keep it from jumping: an inline script right after the header turns the hero on before the first paint (the module script alone left Lighthouse measuring a 0.52 layout shift), and on Home `BaseLayout.astro` holds the first paint with `<link rel="expect" href="#hb-hero-end" blocking="render">` until the hero is parsed, since words anchored to the foot of the screen move if the hero paints half-streamed. The welcome stays on the first screen with the review notes open and with the Live now strip showing (`--live-h`). Checked at 1440x900, 1280x800 (fits exactly), 1024x768 (26px over), 375 and 320: no sideways overflow, no console errors. Layout shift 0 on a throttled phone run.

_2026-12-13: Sections flow into each other._ Nathan's flow rule (references: the Markopolo and Beside v3 landing pages). A new `src/styles/section-flow.css`, loaded after `motion.css` in both layouts, scoped to Home and the inner pages: the spacers between sections paint nothing, the alternate band and the Stone look fade in and out over 64 to 140px instead of starting at an edge, the Feature and Brick looks and the Image + text panel float as rounded panels (20 to 28px) inside the content column, the footer's brick sill is hidden and the end of the page fades from the ground into the footer brown, and `BoardPageHead` hands `motion.ts` the stone pictures so the stone path (at 0.16 opacity) runs behind every inner page. No schema or content change. Checked on ten pages at 1280 and 375: no sideways overflow, no console errors.

_2026-12-13: A shorter footer on phones._ Follow-up to the footer trim the same day. On phones the link rows are 36px, Give stays beside the church name from 360px, Contact runs as one flow (email and number share a row, Watch live sits beside the social icons), the Sunday close drops the church number that Contact already shows and sets its labels at body size, and the bottom bar drops its one-line description. About at 375: 1,490px to 1,229 (1,670 before either change). Desktop is unchanged at 884.

_2026-12-13: A shorter footer._ The building sketch scene under the links is gone, the page list sits in one row of columns on wide screens with Contact a little wider (its social icons were stacking into a 422px column), the Sunday times are set at up to 4.25rem instead of 9.5rem, and the top padding is tighter. About at 1280: 1,297px to about 900; at 375: 1,670 to about 1,490. BuildingSketch.astro stays for the About band, the Plan your visit walk and sermon art.

_2026-12-13: The website installs as an app._ Chrome on Android said "This app cannot be installed" because `public/site.webmanifest` had `display: browser`, the starter's deliberate default. It is now `standalone` with `id: "/"`, `scope: "/"`, `start_url: "/"`, a short description and the page's paper colour (`#FBF6EF`) for theme and splash in place of the starter navy. The Studio keeps its own app (`/studio/manifest.webmanifest`, scope `/studio/`). Guarded by `src/lib/site-manifest.test.ts`; fork recorded in `docs/PENDING.md`.

_2026-12-13: Four Site Guide pictures retaken from the kit harness after the Studio redesign._ `studio-tabs` (now the whole Home screen at 1280 by 960: the lighter rail with Inbox, Contacts and Rota, the bell and New in the top bar, the one-row greeting buttons, the Your website card and Needs you), `home-tiles` (one row of five buttons, no longer four tiles), `home-live` (the Your website card with its address bar, without the old launch bar) and `content-table` (tighter crop, no status strip or rail edge). `quick-update` was recaptured only to hide Astro's dev toolbar, which had been drawn over its bottom edge. `tools/guide-shots/shots.json` now covers `astro-dev-toolbar` and the account avatar, and `studio-tabs` gains Inbox, bell and New marks. The Home tour says "one row of buttons", and the Studio basics guide names the Inbox. `edit-page` and `live-preview` were then retaken signed in from the live Studio (new rail, bell and New) with new marks; `publish-button` and `checkup` are crops with no rail or top bar and stay as they were.

_2026-12-13: The serving rota takes any service, jobs that need more than one person, and volunteers with skills and away dates._ **Services** (Sunday worship to start; add a weekly service on any day or a one-off date like Christmas Eve, retime, pause, remove, and untick jobs a service does not need) make the grid's columns, one per date and service in date order, with a chip row to show one service. **Jobs** gain "people needed" (1 to 10); a cell stacks its spots, and lowering the number never deletes a filled spot ("More than needed"). **Volunteers**: add with an optional email ("No email means no reminders") and phone, tick the jobs they do, add away dates, pause, or take them off the rota (their upcoming spots go back to open after a confirm; the contact and history stay). The picker suggests people who can do the job and are free, and warns, never blocks, for away, paused, already serving at that service, past a monthly limit (a setting, default 2) and no email. **Copy from...** copies an earlier date of the same service into empty spots; **Print this month** opens a clean page of one service's month, names and jobs only. Two people changing one spot no longer overwrite each other: the second gets a 409 and the tool reloads that spot with a note. Reminders now run **daily** at 14:00 UTC for everyone serving 3 days ahead (a setting), skip paused, away and no-email volunteers (counted in the log), and a spot that changes hands gets a fresh link and reminder; a link for a spot that has moved says "This spot has been covered". Migration `0009_rota_services.sql` rebuilds `rota_slots` keeping every row. Inbox, bell and contact timelines name the service. `docs/agent/studio-rota.md`; open loop 1zu4.

_2026-12-13: A new logo, the round brick wall._ The linocut print is replaced by a mark drawn in code (`scripts/lib/auburn-mark.mjs`, seeded): a cream disc inside a thin brick ring, a round wall of worn brick with a cross cut through it. The upright curls in from the lower left and runs straight up, the crossbar arches over it, both run to the edge of the wall, the bricks beside the cut are reshaped to meet it and a thin even mortar line follows the cut. Three sizes: full (64 px and up), small (flat, under 64) and tiny (a solid disc cut into four pieces, 32 px and under: the favicon and the Studio side rail). The name is one lockup everywhere: small tracked caps "First Baptist Church of" over a large "Auburn" in Young Serif, with no place line; the header lockup is 251x60 and phones size it with a clamp in `auburn.css`. New files: `mark-tiny.svg`, `lockup-horizontal-mono.svg`, `lockup-stacked-reversed.svg`, `public/studio-banner/mark-tiny.svg`. Removed: the traced masters, `brand/logo/source/`, the seal, the roadside-red alternates and the small mono and reversed marks. `npm run gen:mark` now reads the 50 brick outlines (10 courses) from the generator and writes `MARK_WALL`; the mark build clips to the wall's circle at 30 ms a brick. The share cards, the Studio side rail and the email header picture (the reversed lockup, 600x120) were redrawn to match. Docs: `brand/logo/README.md`, `DESIGN.md`, `docs/claude/build-and-scripts.md`, `docs/agent/animation.md`, open loop 1x in `docs/PENDING.md` (the church has not seen it yet).

_2026-12-13: A serving rota in the Studio (the fifth of five Studio PRs, on the shared surface system)._ **Rota**, under Share with the church, is a grid of four Sundays by roles (Greeter, Sound, Slides, Nursery, Coffee, Reader to start; renamed, moved, hidden or added under Roles) on a wide pane and one card per Sunday on a phone. A click opens a popover (a bottom sheet on a phone) to pick a contact, add a new volunteer (a contact tagged volunteer), set the answer or take them off; Copy last week fills only empty spots. Data is D1 only (`migrations/0008_rota.sql`: `rota_roles`, `rota_slots`). Reminders go out Thursday 14:00 UTC from a Worker cron (`src/auburn-worker.ts` wraps the PORTABLE `src/worker.ts` untouched and adds `scheduled`; the adapter carries `triggers` into the built config) or from "Send reminders now", once per slot (`reminded_at`), in the #417 email look with a signed Yes button and a can't-make-it link. The public `/api/rota/respond/` page needs no sign-in, changes nothing on GET, shows only the reader's own role and date, and refuses expired, forged or reassigned links. A decline lands in the Inbox (kind Rota) and the bell; contact timelines list rota spots. Preview at `/styleguide/emails/#rota`. `docs/agent/studio-rota.md`; open loop 1zu4 in `docs/PENDING.md`.

_2026-12-13: One Inbox and Contacts in the Studio (the fourth of five Studio PRs, on the shared surface system)._ Messages, prayer requests, RSVPs, forms and team requests now share one **Inbox** (three panes on a wide screen, one column with Back on a phone): views New, Mine, Done and All, a kind filter, and per item a status (New, In progress, Done), an assignee, a private note, Reply by email (a mailto with the subject and their words quoted; nothing is sent from the server) and a link to the person's card; j, k, e and Escape work from the keyboard. The old Messages, RSVPs and Requests addresses open the Inbox on the matching kind, and the bell's rows do the same. **Contacts** (decided by Nathan the same day) keeps one card per email in D1, never Sanity: stage, tags, notes, assignee and a timeline of everything the person sent, with "Remove this person" behind a dialog that names what goes. Migration `0007_contacts.sql` adds `contacts`, `inbox_state` and `contact_id` on the four submission tables; `scripts/contacts-backfill.mjs` links the rows already there (dry by default, `--apply` plus `NCS_PRODUCTION_WRITE=yes` on the live database). Prayer requests never link to anyone. Everyone signed in sees both screens, and the Contacts and People screens say so. Docs: `studio-inbox.md`, `studio-contacts.md`.

_2026-12-13: A notification bell in the Studio top bar (the third of five Studio PRs, on the shared surface system)._ A bell with an unread count sits beside New and the avatar (wide and phone bars). It opens a short list grouped Today and Earlier, one line per item: the website's last update (going live, live, failed), new messages, open requests, RSVP counts, and church accounts that need attention or renew within 30 days. A click opens the right screen. The rules are pure and tested (`src/lib/studio-notifications.ts`); read state is per browser, with Mark all read; reads are once a minute at most and pause in a hidden tab; failures are silent. A bottom sheet on a phone. Checked in the kit harness at 1440, 375 and 320 with no sideways overflow; at 320 the round + is hidden to keep the menu button. `docs/agent/studio-shell.md`.

_2026-12-13: Studio Home's launch list became the pastor's own setup checklist, and a Church accounts tool was added (the second of five Studio PRs, on the shared surface system)._ "Getting ready to launch" (twelve items, mostly the web studio's work) is now **Your setup checklist**: six things only Pastor Jacob can give (first 5 events, giving funds beyond General, photos and releases, a bulletin, the Christmas Eve time, the inbox for pastor@ mail), each with a plain why, a **Do it** deep link and auto-done where the data can tell (`src/lib/studio-launch.ts`, tested; "tell us" items keep a Mark done tick in the browser only). New tool **Church accounts** under Keep it running: a Connected group above Not set up yet, one row per service with a line icon, what it does, a status pill, who holds the login (a role), the renewal date and an Open button (`src/config/accounts.ts`, `src/lib/studio-accounts.ts` tested, `src/sanity/accounts/`). On phones the Home quick-action grid no longer leaves This Sunday alone. Docs: `docs/agent/studio-accounts.md`, `studio-home-cards.md`, `studio-shell.md`. No schema or dependency change.

_2026-12-13: Studio Home and rail visual pass (the first of five Studio PRs: setup checklist, Church accounts, notifications, one inbox and the serving rota follow, on the same pieces)._ A shared surface system for Auburn's Studio, `src/sanity/ui/surface.ts` (palette, 8px scale, hairline, radii, 150 to 200ms motion and the `.asu-` card, skeleton, empty-state and fade classes) with `EmptyState` and `Skeleton` in `src/sanity/ui/EmptyState.tsx`. One pill system: `status.tsx` pills now sit on five tones (`PillTone`), a new `TonePill` draws the website's Live / Updating pill, and the purple Request tone and Home's own Live colours are retired. Home: a greeting band with Auburn's stepping stones and the quick actions as one compact row (Add Sunday's sermon, Quick update, New page, New event, This Sunday); the Your website thumbnail gained an address bar, a page-shaped skeleton and drops the frame rather than show an empty box; empty lists show the church's illustrated icons with one action; content fades in. Fixed: the alert edge on Home's cards never showed, because the Tailwind prettier plugin trims the leading space of a conditional class in a className template literal (`cx()` now); the same pattern is still in `CalendarTool.tsx`, `BoardScreen.tsx` and `StudioTour.tsx` (the last two PORTABLE). The rail is lighter: a quiet lift and peach marker for the current screen instead of a solid brick block, smaller items, grey group titles. Copy updated in the welcome, the two Home tour stops, the Site Guide and What's new. Docs: `docs/agent/studio-home-cards.md`, `docs/agent/studio-shell.md`.

_2026-12-13: The four Site Guide pictures that still showed the old Studio are retaken from the live Studio, signed in: the Publish button in the editor bar, editing a page (the Contact page's three sections), Live preview with the page outline, and Checkup. New sizes, descriptions and marks in `src/sanity/guides/shots.ts`._

_2026-12-13: On a phone, Live preview's tab row reads **Page / Nav / Edit** instead of Sanity's "Presentation / Navigator / Structure" (an `i18n` bundle in the `presentation` namespace in `sanity.config.ts`)._

_2026-12-13: Three phone fixes from the pastor-side test on a real phone. (1) Tapping something in Live preview now opens it in the editor tab: Sanity only noted the tap in the address and stayed on the page panel (`src/lib/studio-phone-preview.ts`, `PhonePreviewOpener` in `AuburnShell.tsx`). (2) The section editor no longer has the top bar drawn over its header and close button: in Live preview it sits in the panel's layer (z 1), under the bar's Sanity layer (z 100), so the bar's layer stops stacking while the editor is open. (3) The Studio is always light: a phone in dark mode that had once stored "dark" or "System" opened the Studio dark, with brand-red labels on navy, and Auburn's shell has no Appearance menu to change it back (`sanity.config.ts` writes light before every mount). (4) The Drafts / Published pill opens: its menu was drawn zero pixels tall, and only the small arrow was a button, so a tap on the word "Drafts" did nothing. The menu gets its height back and a press anywhere on the pill opens it._

_2026-12-13: A publish in the Studio reaches the website sooner._ It took about 2 minutes 15 seconds, and about 4 minutes when it landed behind another update. `deploy.yml` now skips type generation and the unit tests on a publish run (it changes no code), keeps `node_modules` between runs (keyed on the lockfile), checks the Cloudflare credentials in a step instead of a separate job, and is split into a cancellable `build` job and a short `deploy` job that is never interrupted, so a second publish no longer waits out the first. A failed build or deploy still opens the `deploy-failed` issue (now from its own `tell-someone` job). Docs: `docs/agent/deployment.md`.

_2026-12-13: The New menu and the account menu in the top bar open again on a wide screen. After the phone pass un-hid the shared popover layer they were drawn, but with a height of zero: both asked Sanity UI to limit their height (`constrainSize`), and it wrote `max-height: 0`. Every other menu in the Studio, which does not ask, was fine. The setting is removed; both lists are short._

_2026-12-13: Phone pass over the redesigned Studio (375 and 320 wide)._ Measured every screen in the kit harness with touch emulation and fixed what a thumb would hit. (1) The rule that hid Sanity's "What's new" card hid its whole popover portal, and Sanity draws every menu and dialog in that one portal, so the New menu, the account menu and the welcome dialog never appeared; it now hides only the card. (2) On a phone the Sections list squeezed each row's title to about 70px (a drag handle, thumbnail, "..." menu, two move buttons and the eye shared one line); the words now get the full width and the buttons sit on a line under them, the drag handle is gone (Move up and Move down do the job) and "Add a section here" is 40px tall. (3) The Published and Draft chips were cut off at the left in a 107px strip beside eight icons; they now take their own line and the icons wrap under them. (4) The floating bulk bar on a table stuck to the end of the whole list (1345px down on an 812px phone); it now stays at the foot of the screen. (5) Buttons Sanity draws at 27px (header icons, Publish, the "..." menu, How to links, the section editor's link and arrows, tour Back, Next and Skip, menu rows, Home chips and Edit buttons) are 40 to 44px; the presence button leaves the phone bar; the account menu drops "Keyboard shortcuts", which did nothing on a phone. (6) The magnifying glass in the phone bar now opens the command palette (a full-screen sheet) and "Search all content..." still reaches Sanity's search; the tour points at the menu button and the glass, and the "Make the menu smaller" step is skipped on a phone. Docs: `docs/agent/studio-shell.md`.

_2026-12-13: The note after publishing from a table reads right for one item ("It goes on the website in a few minutes", not "They go ... at the next update"). Seen on the live Studio while testing the new row menu, which was checked there too: Publish and Move to Trash from a row both work and Trash offers Undo._

_2026-12-13: a "..." menu on every row of the Studio tables._ Each row now ends in a "..." button with Open, View on the website (live rows with an address), Publish (drafts and rows with changes) and, under a divider, Move to Trash in red (only for types that may go to the Trash; pages do not, as in the bulk bar). Publish and Trash are the bulk bar's handlers called for one row, so the toasts and Undo are the same. The button is always visible on a phone and fades in on hover or focus with a mouse; using it never opens or ticks the row. Code: `src/sanity/collections/CollectionTableView.tsx`, `src/lib/studio-bulk.ts` (`rowMenuItems`, tested); docs in `studio-collections.md`; one sentence added to the "Find something in a list" guide article.

_2026-12-13: The words beside a greyed Publish button check "nothing waiting" before "has an error". A live page with no changes but an old gap in one section (a missing required field) said "Not ready to publish yet"; it now says "Up to date on the website", and the tooltip only points at the bottom of the page when there is a draft with something to fix._

_2026-12-12: the Studio's tours, Site Guide and help rewritten for the redesigned Studio._ Every tour now points at something that exists on screen today: new tours for finding your way (menu, search, New, account), a list (New button, tabs, search, tick to work on several), the editor bar and publishing, building a page with sections, and the live preview with its outline, plus rewritten Home, welcome and sermon tours. The menu, top bar, list, editor bar, section rows and preview toolbar got `data-tour` anchors (Auburn-only files), and the old `tool:` anchors, which stopped matching in the new menu, became `tool-<name>`. New test `src/lib/studio-tour-anchors.test.ts` fails when a tour step names an anchor no component draws, or a tour is not 3 to 8 steps. Site Guide: new articles (Finding your way around the Studio, Find something in a list, Take something off the website or bring it back (now with Take off the website and Hide from visitors, both shipped the same day), Build and rearrange a page, Edit while you look at the page, Choosing and adding photos, Using the Studio on your phone, in `guides/studioNow.ts`), and the older ones rewritten where they named a place that moved (Start here, Change the words on a page, Add a new page, What Home shows you, Publish later, the Sunday routine, Add or change a picture, the sermon, bulletin, people and short-link guides, the `Publish` button now at the top right of the editor). A What's new entry dated today explains the new look and the page builder. Tutorial-video scripts updated and five added. Guide pictures retaken where the harness can draw the screen (see docs/PENDING.md for the ones that need a signed-in capture)._

_2026-12-12: The top bar title follows the open document. It was read once when the document opened, so a brand-new sermon (which does not exist yet at that moment) stayed "Untitled" in the bar after it was named, and a renamed page kept its old name. `useDocTitle` now listens for changes to that one document and rereads the title once typing settles._

_2026-12-12: The section editor menu fix now takes effect. The rule shipped earlier today nested one `:has()` inside another, which CSS does not allow, so the browser dropped the whole rule and the photo menus still opened under the editor. It is rewritten with a plain descendant selector, and the exact rule text was applied on the live Studio before shipping (menu drawn above the editor at z 30010). Lesson: never put a constant that already holds `:has()` inside another `:has()`; a dropped rule fails silently._

_2026-12-12: Studio fixes from the second hands-on test as Jacob (R1 to R11)._ A published sermon, post, notice or event now has "Take off the website" in its actions menu (Sanity's own Unpublish never shows in the Drafts view, the only view the church uses): it asks first, keeps the words as a draft, removes the published copy and offers Undo; pages keep Archive. Beside a disabled Publish the words are "Up to date on the website" or "Nothing new to publish", and "Not ready to publish yet" only when a check really blocks it. "Before you publish" now says how many Ready to publish items are open, so it no longer disagrees with the "N to do" badge. Tables no longer repeat their name in a thin strip under the top bar. An address Content does not know (for example #/structure/staff) goes to the Content overview. The permanent Delete has no keyboard shortcut and sits last, under a divider. Move to Trash from an open document gives one toast with Undo and goes back to the list. An archived page whose published copy is archived says "Archived, off the website" ("still on the website until you publish" only when the draft is archived and the published copy is not). The editor keeps one width on every tab (the Publishing tab no longer shrinks the form and loses the rail). One publish gives one "Live on the website" note, once. A future publish time shows as "Scheduled for Sun, Dec 20, 9:00 AM" in the bar and the Status card. Files: `src/sanity/editor/takeOffAction.tsx`, `trashAction.tsx`, `actionWrappers.tsx`, `publishWatch.tsx`, `FocusBar.tsx`, `EditorLayout.tsx`, `src/sanity/ready/ReadyPanel.tsx`, `src/sanity/desk/deskFocus.tsx`, `src/lib/studio-status.ts`, `studio-editor-polish.ts`, `studio-desk-nav.ts`.

_2026-12-12: Hide this section._ An editor can now hide a section from visitors and keep everything in it (a Christmas notice in January). Every section has a "Hide this section" switch in its More tab, and in the page's Sections list and the live preview's outline a row has "Hide from visitors" / "Show to visitors"; a hidden row is muted and tagged "Hidden". Visitors never see a hidden section (no band, no gap, no colour step, nothing in search); the live preview still shows it, dimmed, with a "Hidden from visitors" label. Additive: one optional boolean, `hidden`, added to all 65 section types in one place (`_hiddenField.ts`); nothing is written to existing content, and showing a section again removes the field. Code: `src/lib/section-hidden.ts` (tested), `SectionRenderer.astro`, `HomeBoard.astro`, `SectionListItem.tsx`, `PageBuilderInput.tsx`, `PageOutline.tsx`; docs in `docs/agent/sanity.md` ("Hide this section").

_2026-12-12: Menus opened inside the wide section editor are visible again. The editor is a fixed layer at z 30000; Sanity draws a field's menus and pickers in the pane's layer at z 5500, so the photo "Select" menu (library, Unsplash, Media) opened underneath and looked like a dead button. Popovers, menus, autocompletes and tips are lifted above the dialog while it is open. Found and checked on the live Studio (menu visible, a library photo chosen)._

_2026-12-12: Live preview toolbar no longer collapses. On the live Studio the new toolbar measured 0px wide (it is a size container inside Sanity's flex row, so it had no width of its own) and its controls stacked without labels; it now takes the row's width. The page outline panel is at least 320px wide on screens 1200px and up, so section names are not cut short. Found and checked on the live Studio (toolbar 1442px, labels showing; outline 320px)._

_2026-12-12: Studio editor, shell, Home and tables fixes (hands-on test round 1, E1 to E13)._ The focus bar is now the first thing in a document's form: the editor plugin is listed before the Presentation tool, so the notice row ("Give this page a web address to preview it", no longer "slug") sits under the bar, and Sanity's own small type label and big title are hidden while the bar shows the title (`focus.css.ts`). A disabled Publish is a clear grey button with its reason beside it ("Nothing new to publish"). A document opened by a New button or the New menu (`__edit__<id>,type=sermon`) gets the same back link and top-bar crumbs as one opened from its table (`tableForType`, `parseIntentGroup`). Bulk Move to Trash has an Undo (`untrashMany`, the same restore as the Trash's Bring it back). Archive and Restore on a page are an Auburn action (`editor/archiveAction.tsx`, the starter's `pageActions.tsx` is PORTABLE): the status reads "Archived, not published yet" and the toast has a Publish now button. Home's Needs you folds unpublished saved sections into one row, and Recent edits no longer lists Trash records. Tables are `width:100%` (a flex child with auto margins had shrunk to its content); Staff and leaders, Groups, Downloads, Bulletins, Series, Redirects, Short links, Questions, Question groups, Popups, Forms, Newsletter, Post categories, Saved sections and Private pages now open as the same table with header links (`LISTS` in `studio-collections.ts`). The document actions menu scrolls inside itself on a short screen. "Live on the website" now needs a build stamped 45 seconds after the publish, measured from the server time of the publish, so an earlier publish's build cannot report a later one live (E12). The shell's wide-only search box never draws below 900px and the Sanity announcements popover box is hidden (E13).

_2026-12-12: the live preview gets a page outline and a clearer toolbar (the Studio editing plan, phase 3)._ The left side of the live preview now has a "This page / All pages" switch. This page lists the open page's sections as cards with a picture and their own heading: click one and the preview scrolls to it while its editor opens; drag a card, or use Move up and Move down in its "..." menu, to reorder; Duplicate, Add a section below and Remove (with a "Remove it / Keep it" check) are in the same menu, and a "+ Add" in every gap opens the Add a section window at that spot. While a section is open, the editor on the right widens (about 610px at 1440) and the page list folds away, so the preview stays in view. The bar above the preview is now words, not tiny icons: Page: Home (a menu of pages), Desktop / Phone, an Edit mode switch, Reload and Open on the website. Phone shows a real 390px phone in a simple frame, centred. Not shipped: section tools inside the preview itself (they could not be proved without a signed-in Studio; the outline does the same jobs) and Hide (there is no hide field). Code: `src/sanity/preview/`, `src/lib/preview-outline.ts` (tested); docs: `docs/agent/sanity.md` ("The live preview"), `docs/agent/studio-editing-plan.md`.

_2026-12-12: sections area fixes after a hands-on test as Jacob._ The section editor is now really wide (960px) and keeps one size on every tab: before, it was about 570px wide on the live Studio and changed height with each tab, so the header and tabs jumped and a click on the next tab could land outside and close it. Now the card is min(960px, 94vw) by min(86vh, 900px), its header and tabs stay put, only the fields scroll, and under 600px wide it is full screen. The row numbers ("section 3 of 3", "section 4 of 3") now come from the live list, so they are right after a remove. Each row has Move up and Move down buttons (drag was the only way to reorder; Sanity's "Copy" menu item is gone since it had no Paste). The Add a section dialog is bigger, min(1120px, 94vw) by min(86vh, 860px); Enter in its search box adds the top result; a saved section shows its first section's picture with a "+1 more" badge instead of a collage. A row's problem names its field ("Goal amount is missing (and 4 more)"). Text boxes, text areas and drop-downs have a border you can see (3 to 1 contrast, was about 1.1 to 1). Options, components and CSS only: no field changed (`src/sanity/sectionEditor/`, `src/sanity/components/sectionPicker/`, `src/lib/section-picker.ts`, docs/agent/sanity.md).

_2026-12-12: Add a section (the Studio editing plan, phase 1)._ Adding a section now opens one big window instead of Sanity's small popover: kinds of section down the left (Suggested for this page first, then Saved sections, then Basics, Your first visit, Media and the rest), real pictures in two or three columns with a plain name and a line saying what each is for, and a search box that understands plain words ("map", "times", "money"). Arrows move, Enter adds, Esc closes; on a phone it fills the screen with one column. A "+ Add a section here" line sits above every section, so a new one goes straight into the middle of a page, and the rows are cards with a picture, the section's own heading and its first problem in words. The whole list shows (no "Show all 9 items"). Saved sections moved into the window (the separate button is gone). Sanity's own Add item is turned off so there is one way to add; duplicate, move and remove are unchanged. The section pictures were retaken sharper, as WebP, with real church photos. Plan of record: `docs/agent/studio-editing-plan.md`; detail in `docs/agent/sanity.md` (Authoring kit).

_2026-12-12: a wide section editor._ Opening a section of a page now gives a wide editor (about 960px, the whole screen on a phone) instead of a narrow box squeezed beside the page list. At the top: a picture of the section type, its heading, "Section 3 of 9", arrows to the section before and after, and "See it on the page", which opens the live preview at that section. The fields sit in tabs, Words, Pictures, Look and More, so a long opening banner is four short lists. Visual choices (the banner style and height, which side the image is on, text width, columns) are small picture cards instead of radio text. Each field's "..." and comment buttons show only when you point at or tap the field, and a photo shows a smaller preview with its description beside it. The page form's tabs are one calm line that scrolls on a phone, and a tab with a problem says how many and jumps to the first. Options and components only: no field changed (`src/sanity/sectionEditor/`, `src/lib/section-editor.ts`, docs/agent/sanity.md "The section editor").

_2026-12-12: moving through Content, and a focused editor._ Content now moves like a website builder's CMS. Each Content link in the sidebar opens its table straight away (Pages, Sermons, Events, News and notes, Questions and notices; Staff and leaders and Downloads open their lists), and on a computer the old thin "Content" and folder columns no longer sit beside it, so the table fills the screen. A folder's other lists are a row of links under the table's title (Sermons · Series · Page and podcast settings, with "How this works"; Pages has its built-in pages in a menu, plus Private pages, Saved sections, Redirects and Short links). Clicking "Content" itself opens a new overview: a card per collection with its counts and a New button. Opening a document puts it in focus mode, so it takes the whole canvas, with a "< Sermons" link back to the table and a solid Publish button at the top right beside the status (it presses the same Publish as the footer, which stays). Every old link still works; phones are unchanged. Code: `src/sanity/desk/`, `src/sanity/editor/FocusBar.tsx`, `src/lib/studio-desk-nav.ts` (tested); docs in `studio-shell.md`, `studio-collections.md`, `studio-editor-layout.md`.

_2026-12-12: A calmer Studio Home and a fuller top bar._ Home is now Auburn's own (`src/sanity/home/AuburnHome.tsx`, CSS `home.css.ts`), swapped in for the kit's component by `auburnShell` (the kit's PORTABLE Home is untouched): a greeting with no banner, four quick actions (Add Sunday's sermon, Quick update, Add a page or event, This Sunday), one **Your website** card (a scaled, script-free live thumbnail of `/`, the Live or Updating pill, "Updated N minutes ago", View the website, and the launch list as a bar with a disclosure), one **Needs you** list merging Checkup findings, open requests, new messages, unpublished changes, things due for a refresh and sign-ups (`mergeNeeds()` in `src/lib/studio-needs.ts`, tested; six, then Show all; pills from `NeedPill` in `src/sanity/ui/status.tsx`), compact Coming up and Recent edits, and one stats strip for visits and Google. Cards lost their colour stripe and icon tile; only a card that needs attention gets an edge. One skeleton per card. 12 cards and 7 tiles became 5 cards and 4 tiles; harness height 2307px to 861px at 1440 and 2021px to one screen at 1920. The top bar gained a solid New menu (Sermon, Event, Notice, Page, News post) and an account menu (name and role, Site Guide, Keyboard shortcuts, View the website, Sign out) in `src/sanity/shell/BarMenus.tsx`, replacing Sanity's + and avatar, plus a "Content / Sermons" breadcrumb inside Content; phones get a round + and the avatar. Retired: `src/sanity/home/LaunchCard.tsx`, `GlanceCard.tsx`, `DraftsCard.tsx` and `kitConfig.homeRail`. Docs: `docs/agent/studio-home-cards.md`, `docs/agent/studio-shell.md`.

_2026-12-12: editor polish._ Four small things around saving and publishing. (1) Undo: after **Move to Trash** and **Unpublish**, a toast with an Undo button stays for 8 seconds and puts the item back (the page or post as it was, drafts included; Unpublish returns to published). (2) After **Publish**, one calm note: "Published. Updating the website...", which turns to "Live on the website" with a "View it" link once the site has rebuilt (checked from `/build-info.json` every 20 seconds, for up to 12 minutes, pausing while the tab is hidden); if that cannot be read it says "Usually live within a few minutes." The kit's own publish note is switched off (`features.publishNote: false` in `kit.config.ts`) so there is one message. (3) The editor header on sermons, posts, events, notices and pages says "Edited 8 minutes ago by Jacob", refreshing each minute. (4) A **History** button beside it opens Sanity's own Review changes panel. Rules in `src/lib/studio-editor-polish.ts` with tests; files in `src/sanity/editor/`; detail in `docs/agent/studio-editor-layout.md`.

_2026-12-12: bulk select in the collection tables, and friendlier empty lists._ Sermons, News and notes, Pages, Events and Notices now have a checkbox column. Tick rows and a bar floats at the bottom: Publish (drafts and rows with changes), Move to Trash (Sermons, posts and Notices, with a question first when it is more than one) and Clear; Esc clears too. A toast says what happened ("3 sermons published"). An empty list now says what it is for with a New button, and an empty tab (Past, Drafts) says so calmly. Files: `src/lib/studio-bulk.ts` (+ test), `src/sanity/collections/bulkActions.ts`, `CollectionTableView.tsx`, `CollectionPane.tsx`, `studio-collections.ts`; docs in `docs/agent/studio-collections.md`.

_2026-12-12: a keyboard shortcuts sheet in the Studio._ Press ? anywhere (except while typing in a box) to see a short list of keys that save time: search and jump, collapse the menu, publish, undo and redo (Command instead of Ctrl on a Mac). It also opens from the search box (type "keyboard") and from a small link at the foot of the sidebar. One column on a phone. The list lives in `src/lib/studio-shortcuts.ts` with a unit test; see `docs/agent/studio-shell.md`.

_2026-12-12: the Studio sidebar collapses._ On a computer, "Collapse menu" at the foot of the sidebar (or Ctrl+\, Cmd+\ on a Mac) shrinks it to a slim strip of icons, with counts as dots and the names on hover; it stays that way until you expand it again.

_2026-12-12: Make a graphic removed._ Nathan asked for the graphics maker to go entirely: the Studio tool and its sidebar entry, the "Make a graphic" document action on sermons, series and pages, the drawing engine (`src/lib/graphics/`), its tests, the wall (`/styleguide/graphics/`), `scripts/shoot-graphics.mjs`, `scripts/graphics-sheets.mjs`, the Site Guide article and `docs/agent/graphics.md`. It stored nothing in Sanity, so no content changed. The fonts, mark and textures it inlined are shared with the site and stay; the design record in `docs/design-directions/2026-10-27-graphics/` stays as history.

_2026-12-12: Studio Home is shorter._ Messages, RSVPs and Due for a refresh merge into one "At a glance" card (three rows, each with a count or "None" and an open link; a row opens into a short list only when it has something). "Getting the website ready" shows the next three open items with "Show all N open" and tighter rows; "Waiting to publish" shows five then "Show all N". From 1400px of pane width the rail takes two columns (not sticky), the dashboard may grow to 2240px, and the main column stays single until 1800px. In the harness the rail went from 3362px to 2114px at a 1920 window (main 1696px) and is 2054px against main 1537px at 2560. Files: `src/sanity/home/GlanceCard.tsx`, `LaunchCard.tsx`, `DraftsCard.tsx`, `kit.config.ts`, `shell/shell.css.ts`; the three old cards are deleted.

_2026-12-12: a two-column editor on wide screens._ Sermons, News and notes posts, events, notices and pages open with the writing on the left and small setting cards on the right (Status with the Live/Draft pill and last change, Web address with the live link, Image, Organize, Google) once the editor pane is about 1000px wide; narrower panes, phones and tabs where the split makes no sense keep Sanity's single column. Presentation only, no schema change. Rule in `src/lib/editor-layout.ts` with tests, mapping in `src/sanity/editor/layout.ts`: `docs/agent/studio-editor-layout.md`.

_2026-12-12: Sermons, News and notes, Pages, Events and Notices open as full-width tables._ Each has a header with the count, All / Live / Drafts / Scheduled tabs with counts, a title search and a "New ..." button; rows show a small picture, the title with its web address, the status pill, the key date, one extra column and "Updated", and sort by Title, date and Updated (Events opens on Coming up, soonest first, with Past and Drafts tabs). On a phone or a narrow pane the rows become stacked cards. Drafts fold into their published copy. Logic in `src/lib/studio-collections.ts`, pane in `src/sanity/collections/`; builds on the shared status pill (PR #377). `docs/agent/studio-collections.md`.

_2026-12-12: the contrast check stops flickering._ CI on `main` went red and green on the same code: the contrast spec reported Home's white headline words (the hero, then the gospel band on the brick wall) at 1:1, which neither can be. Its photo pass used a full-page capture that sometimes returned the wrong pixels on a busy CI runner; a failing reading is now taken again up to twice and the best kept (a real problem fails every time), and the box follows the element if the layout moved. Nothing on the site changed. Starter card 235.

_2026-12-12: the sidebar places the new tools, counts the Content lists and updates live._ This Sunday, Calendar and Requests sit in the sidebar groups; Requests shows how many are open; Pages, Sermons, News and notes, Staff and leaders and Downloads show how many are on the website and how many changes are waiting. The counts now update the moment anyone saves or publishes. A shared status pill (Live, Changes, Draft, Scheduled, Ended) is ready for every list and card (`src/sanity/ui/status.tsx`).

_2026-12-12: Home shows launch progress._ A "Getting the website ready" card first in the rail: a progress bar ("N of M done") and 12 launch items derived from the data (confirmed facts, leftover bracket notes, leader photos, Google descriptions, YouTube and giving links, a real sermon, a bulletin), each with a button to the right field; it hides when all are done. Rules in `src/lib/studio-launch.ts`, card in `src/sanity/home/LaunchCard.tsx`, see `docs/agent/studio-home-cards.md`.

_2026-12-12: Plan your visit keeps one timeline._ The tick-box planner ("Who's coming with you?") came off the page and what only it said went into Walk in with us (`scripts/content/visit-one-timeline.mjs`, applied, backup in `clients/_backups/`): the door step now gives both arrival times in its words, and a new 9:45 step, "Life Groups, if you would like", says it is optional and that teens join the adults. No page carries the planner block now; it stays in the Studio's section list and `tests/planner-steps.spec.ts` exercises it on the styleguide. The `#plan` anchor has no target (nothing linked to it). CI snapshot refreshed.

_2026-12-12: the This Sunday board._ A new Studio tool that gets the coming Sunday ready like a checklist: the date and gatherings (and any different time), then the sermon, bulletin, notices, events this week, times and live link, each worked out from the documents with a button to open or make it. "Publish everything for Sunday" publishes the drafts behind those rows together, and "New sermon from the livestream" turns the channel's newest video into a sermon draft (route `/api/studio/youtube-latest/`). Auburn-only (`src/sanity/sunday/`, `src/lib/sunday-board.ts`, `src/lib/youtube-feed.ts`); detail in `docs/agent/sunday-board.md`.

_2026-12-12: Home shows what is waiting and what is stale._ Two more Auburn-only Home cards for people with the Content tool: **Waiting to publish** (every document with saved changes, newest first, with its kind, how long ago, and a New or Changes tag; five show, the rest behind "N more") and **Due for a refresh** (pages untouched for six months, notices and popups still showing after their end date, and a sermon archive with no new sermon in three months, each saying why). Rules in `src/lib/studio-stale.ts` with tests; cards in `src/sanity/home/`; detail in `docs/agent/studio-home-cards.md`.

_2026-12-12: Requests._ Our own stand-in for Sanity's paid Comments, Tasks and approvals: a "Leave a to-do" action on content documents, "Ask to publish" in place of Publish for Helpers (the staff view), and a Requests tool (Open and Done, Assigned to me, Open to publish, Decline; publish requests close themselves once the page is published). Stored in D1 (`migrations/0006_requests.sql`, not yet applied remotely), route `/api/studio/requests/`, `useOpenRequestCount()` for a sidebar badge. See `docs/agent/studio-requests.md`.

_2026-12-12: a Calendar tool in the Studio._ One month grid of everything dated (events with their repeats, sermons, notices, pages set to publish, changed Sundays), each a colored chip that opens its document; click a day to add an event there; an agenda list on phones. Logic in `src/lib/studio-calendar.ts`, tool in `src/sanity/calendar/`, the `event-on-day` template in `sanity.config.ts`. See `docs/agent/studio-calendar.md`.

_2026-12-12: "Ready to publish" checklist in the Studio._ Pages, posts, sermons, events and notices get a toolbar button that lists what is still to do before publishing (title, web address, picture descriptions, Google summary, sermon date, passage and video, event start, notice end date, leftover placeholder text, link form), each with a Show me that jumps to the field, plus a "N to do" badge. Pure rules in `src/lib/studio-ready.ts`, plugin in `src/sanity/ready/`: `docs/agent/studio-ready.md`.

_2026-12-12: Home loses the planner._ The "Your first Sunday, planned in a minute" section came off Home (`scripts/content/home-no-planner.mjs`, applied, backup in `clients/_backups/`): the hero and the This week band already give Sunday's two times, so it was a third telling with boxes to tick. The full planner stays on Plan your visit. `tests/planner-steps.spec.ts` now expects none on Home, and the CI snapshot is refreshed. The block's compact Home variant is still in `PlannerBlock.astro`, unused.

_2026-12-12: a command palette in the Studio._ The top bar's search box (now "Search or jump to...") and Ctrl K / Cmd K open one box that goes to any tool or Content list, starts a new sermon, event, notice, page or post, changes the service times, opens the website or the tour, and finds documents by name as you type. Sanity's own search is still there as "Search all content...". Auburn-only (`src/sanity/shell/CommandPalette.tsx`, `src/lib/studio-palette.ts`); detail in `docs/agent/studio-shell.md`.

_2026-12-12: Home shows messages and RSVPs._ Home's status rail has two Auburn-only cards: **Messages** (the newest three form messages still marked New, how long ago, the count, and an Open the inbox action) and **RSVPs** (upcoming events with "N coming of M", each opening its page, plus a link to the RSVPs tool). Each shows only to people who have the matching tool and falls back to a calm sentence when forms are not set up or the list will not load. Files in `src/sanity/home/`; detail in `docs/agent/studio-home-cards.md`.

_2026-12-12: one spacing scale on phones._ Below 961px `src/styles/phone-rhythm.css` now sets every gap from four numbers: 20px side gutters, 56px above and below each section, 72px on the quote and statement bands, 56px above and below a page's opening words (Home's photo hero keeps a clear strip of picture under the header; the words touched it whenever the before-launch photo note was hidden). The 24px cream strip between painted bands is gone, and two sections on one ground share one gap. Desktop is unchanged; the older phone padding rules in `board.css` were removed.

_2026-12-12: the Studio sidebar says more._ Content shows how many changes are saved but not published, Messages shows how many form messages are still New, every sidebar item has a hover hint, a Recently edited group lists the last four documents changed, and a This Sunday card at the foot shows the coming Sunday's gatherings from Church facts (flagged Changed when that Sunday is different). The top bar names the open document after the list ("Pages / Ministries"). Auburn-only (`src/sanity/shell/`); detail in `docs/agent/studio-shell.md`.

_2026-12-12: event times in lowercase._ The event page's reply form and the reply email now say "3:00 pm", as the rest of the site does, through a `mailSkin.when` hook (PORTS.md card 234).

_2026-12-12: the forms are switched on._ `wrangler.jsonc` now binds the D1 database (`CONTACT_DB`, `fbc-auburn-contact`, five migrations applied) and Email Sending (`EMAIL`), so the Contact form, the form builder and the prayer request store each message and email it in the branded templates. Every recipient key points at the pastor's verified inbox until the church has its own mail service. Mail to visitors (RSVP confirmations, the newsletter) is still off.

_2026-12-12: content-led design, step 7: About and Ministries._ **Text in columns** now takes two to five columns. On About, the "Ask around Auburn" paragraph became four columns and **A year with us** became five on the brown band (its Look set to Standard puts it back on cream; the stepping-stone list and its closing line "And the story goes on." are gone). **Service times** gained **Which times?**: "Wednesday night, as big times" draws dinner, the Bible study and home as huge numerals; Church facts > Service times gained **Dinner beforehand at** and **Home at** for it (6:00 and 7:00, from Pastor Jacob's words), and Ministries opens with the block. The Sunday planner's photo takes the gable top. Content: `scripts/content/content-led-pages.mjs` (applied).

_2026-12-12: the Studio on phones, and line icons in Content._ Phones get the light top bar too (menu button, cross mark, create, Drafts, search; the cut-off workspace name is gone) and the three-line menu is the sidebar's deep brick-brown. The Content lists' navigation rows use the sidebar's line icons; document thumbnails keep the illustrated art. Editor field names are a touch firmer. "View the website" has a globe icon. Auburn-only files plus the icon import in `structure.ts`.

_2026-12-12: content-led design, step 6: the header menu panels and the closing times._ Each desktop menu group (`Header.astro`, still a server-rendered `<details>`) now opens a full-width brown panel: the group's name and a line, its links with a few words each, and a featured Plan your visit card with a gable-topped photo, the Sunday times and the street from Church facts. New optional fields: a dropdown's **Line under the heading**, a link's **Short line in the header menu** and Site settings > Navigation > **Menu photo** (filled by `scripts/content/menu-panels.mjs`, applied). The thin utility row is gone; Watch live moved into the panel that holds Sermons and the confirmed phone into the one that holds Contact. The footer's small This Sunday panel became the close on every page, Home and Plan your visit included: the coming Sunday's times set huge (`.sf-close`), the Wednesday times, Directions, phone and calendar link under them.

_2026-12-12: the church's public email._ The site now shows jacob@firstauburn.org (Site settings > Public email, confirmed), written by `scripts/content/public-email.mjs` (applied, idempotent, backup in `clients/_backups/`). That address and pastor@ forward to the pastor's inbox through Cloudflare Email Routing on the domain until the church has its own mail service. Forwarding is receive-only: replies leave from the inbox they landed in.

_2026-12-12: every email in the church's own look._ The six kinds of email the site sends (contact form, form builder notices, newsletter confirm and issue, event reply, "confirm this address") share one shell (`src/lib/auburn-mail.ts`): cream ground, brown header with the church mark, a brick course rule, a flat panel, one brick button, each with a plain-text twin and a hidden preview line. Notices to the church lead with who and how to reply; a prayer request's words never reach the subject or preview line. Newsletter and RSVP footers show the address and Sunday times from Church facts. The starter gained a per-site skin hook for this (PORTS.md card 234), and the RSVP email now says "signed up". Preview at `/styleguide/emails/`. Nothing was switched on and no email was sent.

_2026-12-12: content-led design, step 5: long text with a heading column._ A **Text block** with a heading and left alignment now sets the heading in a column of its own from 64rem (`RichTextSection.astro`), and a list whose items open in bold ("Biblical authority: ...") draws as numbered rows. `scripts/content/about-who-we-are.mjs` (applied) made About's "Who we are" a Text block ("Here to proclaim the gospel.", words unchanged) and moved its building photo beside the page title, cut to the gable.

_2026-12-12: content-led design, step 4: the beliefs as rows._ The **What we believe** block (`BeliefsBlock.astro`) draws numbered rows that open in place (native `<details>`, one open at a time on a phone): number on a brick, heading, the first sentence from 768px, then the words with the verse set beside them. `scripts/content/beliefs-rows.mjs` (applied) moved What we believe's nine stone-icon cards into it, Jacob's words unchanged, with the heading "Nine things we believe"; the one "More on baptism" card button went (the Baptism section comes next).

_2026-12-12: content-led design, step 3: the big words._ The **Quote** block (`QuoteBlock.astro`) now draws two shapes. On the page's ground it is a signed quote: a short brick rule, the words large and upright, the name under them. With the Feature look or the new **Brick band** look (`brick`, surface `.surface-brick`, measured in `surfaces.ts`) it is a full-width statement band with the larger peak spacing (`--spacing-section-peak`), each typed line rising in turn. New fields: small heading, words before, words under, and one line to set larger. `scripts/content/statement-bands.mjs` (applied; backup `clients/_backups/fbc-auburn-pages-before-content-led-2026-12-12.json`) made the gospel on What we believe a brown band signed Pastor Jacob, "To know Christ..." and Psalm 126:3 brick bands, and the "ordinary people" line on About a signed quote; Jacob's words are unchanged. A page whose only body button repeats the header's now draws it red, so each page body has one red button.

_2026-12-12: the Studio sidebar, second pass._ The rail is plainer and easier to read: deep brick-brown, the cross mark with the church name and place, 15.5px labels with line icons, groups named for the job (Edit the website, Share with the church, Keep it running), Content's lists shown only while you are in Content, and Site Guide and "View the website" at the foot. The top bar names the screen you are on and has a labelled search box; Sanity's repeated logo, workspace button and search icon step aside there, and its "What's new" card is gone. Content's columns get display-face titles and roomier rows. All in `src/sanity/shell/`; no starter copy, schema or content changed.

_2026-12-12: the Studio gets a sidebar._ On a wide screen the tools moved from the top bar's tab row into a brick rail on the left (`src/sanity/shell/`, Auburn's own): the wordmark, four groups (Every week, Share, Look after, Help), Content's desk lists as sub-links, today's date at the foot. The top bar and its "Website up to date" strip are light beside it, Home's banner is calmer and its ways in are compact tiles. Phones are unchanged apart from the drawer listing the same groups. No starter copy, schema or content changed.

_2026-12-12: content-led design, steps 1 and 2._ Built from the signed-off mockup (`docs/design-directions/2026-12-12-content-led/direction-bc.html`). Step 1: cards are flat cream panels with a hairline border and a 4px corner (the card shadow tokens draw nothing), ordinary bands share one section spacing, and calm-page reveals rise 14px over 900ms. Step 2: **History timeline** (`timelineSection`) sets each year large over its card on a solid mortar line, alternating sides from 64rem, with a small brick per year; the line draws and the bricks settle with the scroll (CSS scroll timelines, still where unsupported or under reduced motion). It gains **Closing words** (`after`). About's "Our history" moved into it with `scripts/content/about-history-timeline.mjs` (Jacob's sentences, split by year).

_2026-12-12: the rest of Jacob's answers._ An audit of each answer against the live site found seven only partly in; `scripts/content/jacob-answers-gaps.mjs` (applied, idempotent, backups in `clients/_backups/fbc-auburn-jacob-gaps-2026-12-12*`) fills them: Matthew 25 Ministries named for the Wednesday dinner (Ministries, Events), the 11:00 stream on Facebook and TikTok, Sunday mornings only (FAQ, About), a line on About about who comes, three new FAQ items (`faq-preaching`, `faq-saved`, `faq-mens-womens`, all three on Plan your visit, the one general questions block) and the affiliation in `faq-what-kind`, a request read aloud only in certain circumstances (prayer form, Privacy), and the Kids (0 to 10) and Youth (6 to 17) ages on Ministries. Two client notes his answers settled are updated. CI snapshot refreshed.

_2026-12-12: Pastor Jacob's answers, in his words._ `scripts/content/jacob-answers.mjs` (applied, backups in `clients/_backups/fbc-auburn-jacob-answers-2026-12-12*`) put the pastor's questionnaire into the dataset: his gospel (What we believe, Next steps, Home's four stones), his nine beliefs, what makes us Baptist, the Baptist convictions (the Baptist Faith and Message line is gone), the history on About (a new `about-history` rich text section) and his own story on Leadership; the practice lines rewritten to how Auburn does it (open communion for baptized believers, membership by a conversation with the pastor, elder-led, no standing nursery, a 40-minute sermon, the step-free way in by the back of the lot, directions from Hamilton, Fairfield and Oxford); Sunday School shown as Life Groups; the Wednesday shape (free dinner 6:00, Bible study 6:30 for kids and adults); every verse in the LSB; the prayer form and Privacy say public requests go to the church's WhatsApp prayer group; seven leaders as people cards, Pastor Rick's card off the page (his person document stays); the Music cards removed (no team to join). Church facts: founded 1959 confirmed, the church line call only, `pastorPhone` set (code in PR #337). CI snapshot refreshed.

_2026-12-12: Pastor Jacob's call or text line, and the LSB in place of KJV._ Church facts gains `pastorPhone` and `pastorPhoneLabel` (`church-facts.ts` resolves them to `pastorPhone`, sms always on). It shows beside the church phone on the Contact details card, in the footer, in the form blocks' call or text lines and on the Contact details block; the Need the pastor? Call and Text buttons ring it when set. The Legacy Standard Bible is now first in `TRANSLATIONS` and the default translation, the footer's fallback verse is Hebrews 13:8 (LSB), and the footer carries the LSB copyright notice as small print.

_2026-12-12: Home steps aside when it has nothing to show._ Three things on Home told a visitor nobody was home, so each now hides itself. **Coming up** (`EventsBlock.astro`): with no dated events the block draws nothing on `/`; Events and every other page keep the warm empty panel. **Last Sunday** (`HomeWeekWatch.astro`): when the newest message the card can name (the YouTube replay, else the hand-typed message, else the newest sermon) is more than 21 days old (`WATCH_STALE_DAYS` and `watchIsStale()` in `src/lib/sermons.ts`), the public page drops the Watch column, and the whole band when This week is not beside it; an undated card (the block's own words) stays, and the draft preview always shows it so an editor can find the block. **A person's photo slot** (`ShotRequest.astro`): a shot marked `person` no longer draws its stock example, because a stranger under "Meet Pastor Jacob" read as the pastor; it shows the plain "Photo needed" paper until the real portrait is uploaded (Home and Leadership). Nothing changed in the dataset or the schema.

_2026-12-06: UX upgrade finishing pass._ The planner's button now reads "Tell us you are coming", the site's wording everywhere (it said "you're" beside the phone bar's "you are"). Home's compact planner lists the morning one stop per line (`plannerSummary` joins with a newline; the card sets `white-space: pre-line`) instead of one run-on sentence. The planner block's retired `button` field is hidden in the Studio (never removed, rule 1).

_2026-12-06: date-led events, ministry rows, and Give's ways (UX upgrade, PR D)._ Measured at 375px, the card stacks were the long pages: Ministries 8,196px (the groups alone 4,649px), Christmas 6,885px (three photo cards 1,657px), Pastoral care 4,710px, Home's "Other ways in" 852px. Now: **Ministries** keeps its six groups (New here, Every age, Kids and youth, Adults, Serve, Care; they were already in the data, so no map was needed) and draws each ministry on a phone as one row, name over one line (its day and times from Church facts, else its description) and an arrow, the whole row the link (`FindYourPlace.astro`; the picture, the "who it is for" tag, the "More" button and the group's own line stay for 640px and up). **Cards with stone icons** of five or more draw as phone rows too (`cardsAsRows`, `src/lib/card-choosers.ts`): the small icon, the title and a "More" disclosure holding the same words (Pastoral care's "When life happens" and What we believe's nine cards; from 640px unchanged), and a block named in `CARD_CHOOSERS` opens with a "What do you need?" panel of pill links, one per card, that land on the card and open its "More" on a phone (Pastoral care's `pc-care`). Link cards (a Button row in its cards layout, Pastoral care's "Or write it down") and Home's "Other ways in" are hairline rows on a phone, and photo cards (Christmas's "Share Christmas with someone") are a 88px picture beside the title and three lines. **Events** (`EventsBlock.astro`, Events and Home's Coming up): each date is a tile (month in small caps over the day), then the title, the weekday, time and place, and one link, "Ask about it" (the contact form with the event's name; the Church Trac feed carries no page of its own). An empty list is a warm panel, "Nothing on the calendar right now." with the Sunday times from Church facts (`dayWithTimes`; the block's own empty text is used only when there are no Sunday times on file) and a Plan your visit button, and the subscribe buttons still follow. Christmas already had its When and Where card (`EventDetailsBlock`, date, time, place, calendar and directions, with the event's note above it as the What), so nothing was added there. **Give**: each way (On a Sunday, By mail, Online) ends in one button, Plan your visit, Get directions (the address's own map link) and Give online, or "Coming soon" with "Ask about another way" while Church facts has no giving link; no provider, account or amount is named. Measured at 375px: Ministries 5,420px, Christmas 6,099px, Pastoral care 4,419px, Home 8,416px, Give 3,841px (was 3,674px: the buttons), Events 3,364px with its empty panel (was 3,239px with the bare line), no overflow at 320px. No content change, no schema change. Specs: `tests/ux-rows.spec.ts` is new; `src/lib/card-choosers.test.ts` is new.

_2026-12-06: people cards, a Why I stayed block, the Contact details card, empty states and one focus ring (UX upgrade, PR E)._ **People** now draw as cards (`PersonCard.astro`, `collections.css`): a hairline card, one to a row on a phone with a small square face beside the words (a short row, not a full-width portrait), three or four across from 40rem; a person with no photo shows a monogram of their first and last initials (`initialsOf()` in `src/lib/people.ts`, tested) instead of the brick mark; the email link is a 44px target on phones. **Why I stayed** (`memberStoriesSection`, `builderSections.ts`, `MemberStoriesBlock.astro`, `src/lib/member-stories.ts`, under Media): up to six quotes, each with a first name and an optional photo; it draws nothing at all until a story has both words and a name, and `SectionRenderer` drops an empty one before the cadence (outside the editor's preview) so it leaves no rule, gap or step in the alternation; no colour field, schema change with typegen, wall fixtures (sample words only) and a thumbnail. It is on no page yet (PENDING: quotes from Jacob first). **Contact** (`ContactFormSection.astro`): the details column is a compact card (Sunday times, address with directions, phone with text, email, all from Church facts) beside the form from 1024px and above it on a phone; the phone line that led the form is gone, and the social buttons (`ContactSocials.astro`) come under the form on a phone. **Empty states**: `WatchLiveLine.astro` ("Watch live Sundays at 11:00 am" from worship's start, linking the YouTube channel, else the live stream or Facebook page, all from Church facts) stands in on Sermons (`SermonArchive.astro`, also when the only sermon is the pre-launch example, which the clean view hides) and Bulletin. **Focus ring**: one rule at the end of `auburn.css` sets 2px, offset 2px, no box-shadow ring, on links, buttons, summaries, form controls and custom widgets (colour untouched, so the dark-surface rings keep working; the two whole-card links keep their card ring); reveals were already off under reduced motion (`html.motion` is never set), now pinned by a test. **Leadership and About content** is the script `scripts/content/ux-people-about.mjs` (two `person` documents and a People block under Leadership's head; an outline "Plan your visit" button under About's first section), dry by default; it is written but NOT yet applied (see PENDING). About has no dated history to draw as a timeline (its "A year with us" steps rail is the timeline). Measured at 375px: Contact's form button 1,123px to 1,576px (the card now leads), Sermons 3,328 to 3,469px and Bulletin 1,981 to 2,066px (the empty states add a card), Leadership and About only change once the script is applied; no overflow at 320px. `tests/people-stories.spec.ts` is new; `tests/portrait-reveal.spec.ts` uses a tall window for its "first screen" check because the cards sit above Jacob's photo.

_2026-12-06: the hero gives back the Live now strip's height._ During Sunday worship the Live now strip (`LiveBanner.astro`, about 42px) sits above the header, which pushed Home's welcome button to 806px on a 1280x800 laptop and failed `clean-view.spec.ts` on every Sunday-morning CI run (PRs D and E both hit it). From 961px the hero's min-height drops by the strip's height while it shows (`photo-hero.css`, `body:has(.live-banner:not([hidden]))`). A new test reveals the strip itself, so the case is pinned on any day. The strip also moved the visual suite's styleguide shot by 42px, so `live-client.ts` now leaves it hidden in automated browsers (`navigator.webdriver`); visitors are unaffected.

_2026-12-06: the planner as steps, the RSVP hand-off and Next steps as rows (UX upgrade, PR C)._ At 375px the planner was about 1,794px on Home and 1,823px on Plan your visit, Home 9,655px, and Next steps' "Then, one step at a time" 2,079px with its first button 1,510px down. Now: the chips come first and only the chosen party's rows show, tighter on phones (the photo steps aside, a row's note sits behind its title, a tap opens it); the card ends in a summary ("6 stops, 9:30 to 12:00") and one navy button, "Tell us you're coming", to `/plan-your-visit/?party=grownups,kids#coming` (`plannerComingHref`, `plannerSummary`, `partyWords` in `planner.ts`, tested). Home (path `/`) draws it compact: chips, a one-sentence summary of the morning and "See your whole morning" (derived from the page, no new field; the block's old `button` field is no longer drawn). `RsvpBlock.astro` reads `?party=` and shows "You told us: grown-ups, a toddler" above the form (known keys only; no param, no line); the form is still not wired. `StepsRail.astro` rows keep number, title and action on a phone and put the words behind a "Details" disclosure (open as before from 768px). Measured at 375px: planner 889px on Plan your visit and 570px on Home, Home 8,545px, Next steps' section 993px with its first button 333px down; no overflow at 320px. No content change, no schema change. `tests/planner-steps.spec.ts` is new.

_2026-12-06: the frosted header, and Home's bar hides on phones (UX upgrade, PR B)._ Once the page scrolls the header is 90% white with a 14px backdrop blur (`auburn.css`, solid white where backdrop-filter is unsupported or the visitor asks for less transparency). The blur sits on `.site-header` itself because the header carries `view-transition-name` (a backdrop root), and the `-webkit-` spelling comes first because the minifier keeps only the last one (both vault gotchas). The hide-on-scroll-down in `BaseLayout.astro` now covers Home below 64rem too; Home keeps its bar from 64rem up, where its lockup swaps in and the Sunday walk's panels stick under it. `tests/header-scroll.spec.ts` pins the three behaviours. Also from PR A's follow-up: in the clean view a list item or card whose heading is nothing but `[Jacob: ...]` asks hides whole, so no empty heading is left (axe `empty-heading` on /sermons/).

_2026-12-06: the pre-launch notes hidden by default (UX upgrade, PR A)._ The clean view of the notes layer is now the default: a first visit to the preview shows no "For Jacob" pill, no yellow highlights, no `[Jacob: ...]` asks and no "Show notes" button (`html[data-clean-default]`). A `?notes=1` link (or `?clean=0`) opens the notes and the choice is kept for the tab; "See it as a visitor would" still chooses the clean view on purpose and brings "Show notes" back. A small inline script in `BaseLayout.astro`'s head sets the attributes before first paint so the notes never flash; `applyClean()` in `ClientNotes.astro` mirrors it. On Home this takes the hero's video request card and the pill off the first phone screen, so the This Sunday strip rises into view. The phone This Sunday strip (2026-10-24) and the phone Sunday bar (`SundayBar.astro`, 2026-10-25) were already in place, so the plan's compact hero and booking bar needed no new code. `tests/clean-view.spec.ts` pins the new default.

_2026-12-02: Auburn classic Plan your visit (PR 3)._ `scripts/content/pyv-classic.mjs` (backup, dry run, applied, verified; snapshot refreshed) put Plan your visit in the classic order: the page head takes the porch photo (arch style, title beside it) and two buttons, "Tell us you're coming" (`#coming`) and "See your first Sunday" (`#walk`), over the Sunday times band it already had; then the walk, a Plan your Sunday planner (`pyv-planner`, "Who's coming with you?", rows and photo copied from Home's at run time), Your kids, By age, What worship is like, Find us, Getting in and getting around, Questions and a new **Tell us you're coming** RSVP (`pyv-rsvp`, no start time so replies never close; until PENDING 1h wires the database and email it says "open here soon" with a Get in touch link). The photo break and the closing band came off (in the backup). The walk's parking stop is a `[Jacob: ...]` ask now, and its kids stop says "below". Home's planner button "Let the pastor know" goes to `/plan-your-visit/#coming` (was `/contact/`). New named anchors `plan`, `find` and `coming` (`src/lib/church-anchors.ts`); `#walk` is the walk section's own id. The "On this page" rail is the mockup's jump bar, so no new block. Checked at 1280, 375 and 320 (no sideways scroll).

_2026-12-02: Auburn classic Home and header (PR 2)._ The header's utility row (the old eyebrow strip, same `site-header__eyebrow` hook class, still server-rendered) now shows on every page, Home included, from 1024px: Watch live (the live stream from Church facts, else `/sermons/`), Events (`/events/`), Give (the giving link) and the phone once confirmed, right-aligned in muted text, brick on hover and on the current page; it folds away when the page scrolls (`auburn.css`). The email and social icons left it (the menu and footer carry them). New block **Plan your Sunday** (`plannerSection`, `PlannerBlock.astro`, `src/lib/planner.ts`; `docs/agent/sanity.md`). `scripts/content/home-classic.mjs` (backup, dry run, applied, verified) put Home in the classic order: hero, This week, the planner, A place to belong, Bring the kids, the good news, Coming up (`eventsSection`, three dates), Last Sunday, Meet Pastor Jacob, Other ways in; the "Your first Sunday" steps came off Home (the planner says it for the visitor's own family; it is in the backup). A place to belong stays ahead of the kids block because HomeBoard draws Home's first Image + text block as the Who we are mosaic. The nursery row is a `[Jacob: ...]` ask. Snapshot refreshed. Mop-up from the palette: the pale-blue literals (`#dbe3ee` light text on brown to `#ead9c8`, `#d3dce8` borders and the Stone swatch to the line `#e4d6c8`, the slate caption `#3f4d63` to `#5a4136`, the sky tile regenerated warm), Home's navy body text `--hb-body`, the footer's navy borders and pale-blue muted text, and the photo break's navy shade. Not done here: the seasonal band (no confirmed seasonal facts yet) and the menu's four dropdowns.

_2026-12-02: the Auburn classic palette._ Nathan chose the Auburn classic direction (`docs/design-directions/2026-12-02-auburn-classic/`, decision in its README) and asked to take it live. The palette went first: brick `#8E3519` is now `--primary` and `--link`, and every navy role moved to a warm brown one for one (navy `#1F3A5F` to `#33170E`, ink to `#2B130B`, navy mid to `#6B3A26`, light navy to `#E3BFA6`), on a ground of `#FBF6EF`. Applied through `brand.config.json` and `npm run apply-brand`, then a literal sweep of the CSS, the surface swatches (`surfaces.ts`), the graphics tool, the SVG tiles and stone icons and the photo-hero scrim. Fonts unchanged. The header utility row, the menu and Home's new section order follow in their own PRs.

_2026-11-21: the inner-page rhythm pass._ Measured at 390px, the inner pages were one cream band after another with almost no pictures (Plan your visit 7,795px with one photo, What we believe 8,461px), and the cadence's "muted" band painted the same cream as the ground, so its alternation was invisible. Five changes. (1) **The alternate band is white on the inner pages** (`board.css`: `main:has(.board-head) section.bg-muted` paints `--card`, and keeps its full top padding like a look band; the closing band stays cream; Home untouched; the tint `#E9EEF5` stays the Stone look's). (2) **Photo break** (`photoBreakSection`, `builderSections.ts`, `PhotoBreakBlock.astro`, styles in `builder-blocks.css`): a full-width photo with one short Young Serif line on a navy shade and an optional small white link; it widens from an inset rounded frame to full bleed as it scrolls in, with a little parallax, CSS scroll-driven animation only; self-contained in the cadence; no photo means a Photo needed request before launch and nothing after. (3) **Image + text panel layout** (`layout: 'panel'`, `IMAGE_TEXT_LAYOUT_OPTIONS` in `layout-variants.ts`, `.itp` in `shapes-auburn.css`): the photo edge to edge in one half, the words on the Feature navy in the other, stacked below 1024px; `layout` was already on `NON_STEGA_FIELDS`. (4) **"On this page"** (`src/lib/page-index.ts`, `OnThisPage.astro`): five or more H2s on a Custom page or About earn a slim rail in the left gutter from 1024px (opens on hover or focus, current heading in auburn, `aria-current="location"`) and an "On this page" disclosure under the page head on phones; derived at build time (rule 13); the stone-icon card titles now carry ids when they are the page's H2s. (5) **Page transitions** (`flow.css`): `<main>` fades out to a 7px blur over 180ms, the new page in over 320ms (`cubic-bezier(0.25, 0.46, 0.45, 0.94)`; the reference used 0.5s each way, which felt slow on a phone and broke the UX-L7 "a tap never feels missed" rule) while the new page comes in from that state; header and footer stay put; off with reduced motion; still Astro's own view transitions. Content: `scripts/content/inner-rhythm.mjs` (plan in `inner-rhythm-plan.mjs`, tested in `scripts/lib/inner-rhythm-plan.test.mjs`) adds one photo break each to Plan your visit, What we believe, About and Ministries (the church's own photos, lines taken from each page) and turns "Getting in and getting around" into a panel; dry by default, not yet applied. `shoot-section-thumbnails.mjs` now takes the first fixture of a type (two Cards with stone icons fixtures had stopped it).

_2026-11-20: sentence-case labels and the phone hero._ Every caps label on the site (eyebrows, the This Sunday card, step and stop labels, tags, footer headings, the menu's group labels) is now sentence case with normal letter spacing; the tracked caps read as decoration and the Details design rules ask for plain labels. The sweep removed `text-transform: uppercase` and its tracking in the CSS and the `uppercase` / `tracking-*` utilities in the components; `tracking-eyebrow` is retired (`docs/agent/design-tokens.md`). The site search dialog keeps its caps until the starter changes it (`SearchPanel.astro` and `SiteSearch.astro` are PORTABLE). On phones the hero no longer repeats the church's name and town under the header (`.hb-name`, `photo-hero.css`), which brings the This Sunday times up into the first screen.

_2026-11-20: the Home rhythm pass._ A review against the Details design rules found Home was one pattern seven times over (a small brick label, a 48px title, then text or a row of cards), with almost no photos below the hero and nothing said to parents. The Sunday walk is now four photo panels (`HomeWalk.astro`, `.split`): on a wide screen they stack under the header as you scroll, each held 18px lower than the last; below 1024px they are a row you swipe through, the next one peeking in (the stacked phone version had doubled the walk to 2,385px; the row is 823px, down from 1,117). Steps gained an optional **Photo** (`railStep.image`, schema change, typegen run); empty or stand-in steps show their Photo needed request (`/|Your first Sunday` in `src/data/shot-list.ts`). The eyebrow labels over titled sections are gone (the walk and This week in code; the good news, A place to belong and Meet Pastor Jacob in data), "Other ways in" got a real H2 and a two-column grid for two or four cards (Prayer requests sat alone on a row), and This week and Last Sunday became one tinted band without the "Nothing extra on the calendar this week" line. `scripts/content/home-rhythm.mjs` clears the three eyebrows, gives the front door and Worship steps the church's own building and sanctuary photos, and adds **Bring the kids** after A place to belong (it must follow it: HomeBoard draws the first Image + text block on Home as the Who we are mosaic, and the first run, which put it after the good news, turned the kids block into the mosaic until the order was fixed the same evening) (only what Plan your visit already says, linking to `/plan-your-visit/#kids`, with a children's room photo request at `/|Bring the kids`). Run it after the deploy that adds the Photo field.

_2026-11-19: the good news as four stones on the brick wall._ Comparing Home with fbcbremen.org, the one flat stretch was "The good news": a paragraph on white, the least designed thing on the page about the most important thing the church says. Cards with stone icons gained a third look, **Brick wall** (`bricks` in `src/lib/section-looks.ts`, offered by that block only): the navy brick (`tile-navy.svg`) over the Feature navy, with each card a cream stone numbered One, Two, Three (`IconCards.astro`), four across on a wide screen and icon-beside-title on a phone. The cadence treats it as Feature (a dark band, never beside another). HomeBoard hands a Brick wall card block to SectionRenderer instead of drawing it as a Home band. `scripts/content/home-good-news-bricks.mjs` turned Home's `home-gospel` into that block (crown, cracked heart, cross, broken chain), each stone a part of the finished gospel from What we believe (`wwb-short`, after finished-copy.mjs) with its verse in the note, the link to `#the-gospel` on the last stone; Pastor Jacob approves it with the rest of What we believe (PENDING 1zt). Sketch and pick: `docs/design-directions/2026-11-19-good-news/`. On the sections and looks walls; pinned by `sectionCadence.test.ts`.

_2026-11-19: finished copy in place of the best-guess drafts._ `scripts/content/finished-copy.mjs` (150 guarded changes in 39 documents, backed up, dry run, applied, verified) turned every `[Placeholder: ...]` into finished copy written from the church's own Facebook posts and, for belief, the Baptist Faith and Message: the times confirmed in Church facts (Wednesday adult Bible study moved to 6:30, as the road sign and posts say), Our story so far became A year with us (Easter to Christmas), the example post became the Children's Christmas Program, and six Facebook photos already in use (building, sign, sanctuary, fellowship hall, Christmas gifts; no people) stopped counting as stand-ins (`fbca-church-*`); the sign also went on the Ministries Plan your visit card. Facts no post gives stay `[Jacob: ...]` asks; the beliefs wait on the pastor (PENDING 1zt). The For Jacob notes and the walk caption were rewritten to match.

_2026-11-09: the church building as the footer's scene._ The building sketch, which sat behind the footer's links at 16% where almost nobody saw it, is now a short band of its own between the links and the bottom bar: the drawing in pale navy standing on a few hand-drawn lawn strokes that run out to both edges from its horizon, under a low band of sky (the light navy mixed into the ink, a soft two-stop band). Last in the footer so no link moves down; about 140px on a phone, about 195px at 1280. Decoration (`aria-hidden`), no motion, not printed. `.sf-scene` in `Footer.astro` and `auburn.css`; notes in `docs/agent/page-architecture.md`, "Page endings".

_2026-11-09: a Candlelight block for Christmas Eve._ `candlelightSection` (`builderSections.ts`, drawn by `CandlelightBlock.astro`): a heading ("Light a candle" unless changed), an optional line and 5 to 9 flat SVG candles. "Lights down" (`<button aria-pressed>`) dims the band alone to navy and lights the candles left to right 120ms apart with a gentle flicker; reduced motion lights them at once; with no script they show lit on cream. AA in both states, measured in `candlelight.test.ts`. Added to the "Christmas Eve candlelight" saved section (re-seed `scripts/content/seed-section-patterns.mjs` to reach the Studio). Docs: `sanity.md`.

_2026-11-09: the sermon series as a list with a large picture._ On a wide screen with a mouse, three or more series show as a list (title, count, date range) beside one 16:9 picture that follows the hovered or focused row (`SeriesPreviewList.astro`, `collections.css`); phones, tablets, touch and no JS keep the cards. Detail in `docs/agent/church-data.md` ("The Sermons page"); test `tests/series-preview.spec.ts`.

_2026-11-09: filter chips on Find your place._ Cards take two optional tick lists in the Studio, "Who it suits" and "When it meets" (`audience`, `when`; schema change, typegen run, both on `NON_STEGA_FIELDS`, whose filter now reads the last named path segment so arrays of strings are covered). Once a card is tagged, a "Show me" chip row above the groups hides the other cards, collapses empty groups and their index entries, and glides the rest into place (FLIP, 250ms, none with reduced motion), with a polite "N ministries" announcement. No tags, no row; no JavaScript, no row. `src/lib/fyp-filter.ts`, `tests/fyp-filter.spec.ts`, detail in `docs/agent/shapes.md`.

_2026-11-09: one brick for a section label; the stepped three stay with the page head._ `SectionLabel` takes `marker`: `steps` (the three stepped bricks, passed only by `BoardPageHead`) or `brick`, the default, which draws the marker's bottom brick alone at 27 by 10px (`.hb-marker--brick`). Home had five stepped markers down the page and they read as wallpaper; an inner page keeps its one in the head.

_2026-11-09: a clean view of the pre-launch site, and the Home hero back in the first screen._ The "For Jacob" panel opens with "See it as a visitor would": it sets `html[data-clean-view]` (kept for the browser tab; `?clean=1` and `?clean=0` in a link do the same), which hides the yellow highlights and their brackets, the `[Jacob: ...]` asks, the "To confirm" tags and the photo request notes, leaving drafts as plain words over the example pictures. A small "Show notes" button brings it back. The highlighter now puts each bracket in a `.fj-edge` span, flags asks (`.fj-mark--ask`) and ask-only paragraphs (`.fj-askonly`). On Home the hero's video request is folded under "What to send us" (`ShotRequest` `collapse`) and the hero opens 56px higher while the note shows: open in full it made the hero 1,031px tall at 1280 by 800 and cut the headline at the fold. Pinned by `tests/clean-view.spec.ts`.

_2026-11-09: four borrowed page shapes, as marked drafts._ `scripts/content/borrowed-shapes.mjs` added By age cards to Plan your visit, How to begin (Admit, Believe, Confess) and Questions about baptism (six new `faq-baptism-*` questions) to What we believe, and Our story so far (a timeline with blank years) to About. All are existing blocks, so no schema change; the "For Jacob" pill names each one.

_2026-11-09: best-guess drafts in place of empty asks._ `scripts/content/best-guess-drafts.mjs` replaced 60 `[Jacob: ...]` asks in 14 documents with `[Placeholder: ...]` drafts Pastor Jacob can edit: the gospel and the nine beliefs (from the Baptist Faith and Message 2000, King James verses), baptism, what it means to be Baptist, what worship is like, kids and the child safety sentence, access, giving, how the church is led, pastoral care and next steps. All still show yellow, and each guessed fact keeps a short ask naming what to check. The rule change (belief may be drafted, marked, never launched unconfirmed) is in `docs/agent/content-pages.md`; the "For Jacob" pill says so on Home and What we believe.

_2026-11-06: GA4 events and the Report, ready for launch (starter cards 217 and 218)._ The shared event layer (`src/lib/track.ts`, `SiteEvents.astro`, `event-kinds.ts`) and the Report tool (`studio-board.ts`, `src/sanity/kit/board/`, `/api/studio/board/`, the bench `/styleguide/report/`) came in from the starter. This site's own map is `src/config/events.ts` (giving, calendar files, social, Facebook video; `site_search` off because the shared search sends none) and its Report is `src/config/board.ts` (starts 2026-11-25). The Contact form, Form blocks and the own-list newsletter box send `generate_lead`; the 404, News and notes posts and forms carry the markers. Both are inert until `PUBLIC_GA_ID` and `PUBLIC_BOARD_REPORT` are set: with no tag nothing is sent and the privacy page claims no Google Analytics. The privacy code copy names the kinds of event, derived. A Site Guide entry, `Reading your Report`, says the Report is the administrator's tool. Launch steps and the stored privacy copy to change: `docs/agent/analytics.md`, "This site".

_2026-10-30: CI reads Node from `.nvmrc` (starter card 209)._ Every `actions/setup-node` step asked for `node-version: 22` and took whatever 22.x the runner image had cached, and Astro 7.4.4 refuses anything below 22.23.4. A repo-root `.nvmrc` now pins 22.23.4, every workflow reads it with `node-version-file: .nvmrc`, and `engines.node` rises to match. `docs/agent/studio-kit.md` is resynced with the starter in the same change (card 210's Inbox section), so `sync-check` reads SAME.

_2026-10-28: Make a graphic, new capabilities (from the graphics research report)._ A caption and
alt text written from the same words (`captionFor`, `altTextFor` in `src/lib/graphics/content.ts`),
each with a Copy button in the tool; a second print path, "Save a PDF for the print shop", at the
full size with 1/8" bleed and the SVG inlined so text stays vector (`src/lib/graphics/print.ts`,
`printForShop`), beside "Print at home"; the postcard's mailing side (`postcard-back`, USPS EDDM
Retail indicia, return address, "Postal Customer", `src/lib/graphics/mailing.ts`); a new kind,
Invite a friend, on a business card (`invite-card`) and a square post (`src/lib/graphics/invite.ts`);
both drawn by shared templates through a wrapper in `directions/index.ts`, and limited to the kinds
they suit with `onlyFor`. The New here QR points at the Church Trac connect card when Church facts
has one (`qrLabel`). The door hanger's hint says never to put one in a mailbox. Also a carousel (3 to 5 tall
posts from the same words, each drawn by the look and numbered, saved as `carousel-01-...png` in
order; `src/lib/graphics/carousel.ts`) for event, sermon, New here and Sunday; sermon series art (a
1920 x 1080 title slide, a 1080 square and a 3000 x 3000 podcast cover, `SERIES_ART` in `formats.ts`,
words from `series-art.ts`); and "Make a short video" under the Story preview, a calm 7 second
1080 x 1920 MP4 (WebM where MP4 is not recorded) made in the browser with canvas and MediaRecorder
(`video.ts`, `recordStoryVideo` in `raster.ts`). Tests, the Site Guide entry and
`docs/agent/graphics.md` updated.

_2026-10-27: Make a graphic._ A Studio tool (`src/sanity/graphics/`, engine `src/lib/graphics/`,
`docs/agent/graphics.md`) that draws the church's posts, stories, Facebook and YouTube covers, the
Sunday slide and print (flyer, bulletin insert, connect card, postcard, door hanger, yard sign) in
the browser as PNGs, or prints a print size to PDF. Seven kinds, words from Church facts
(`dayPlan()`), sermons, series and event pages; times read-only, pre-launch notes never printed,
unconfirmed times flagged. Two fixed looks, Light and Bold, picked over three review rounds by a
designer, a pastor and slop auditor, and a UX reviewer (`docs/design-directions/2026-10-27-graphics/`);
the first direction, Night, was retired. Also a "Make a graphic" document action on sermons, series
and pages, a Site Guide entry, the wall `/styleguide/graphics/`, `scripts/shoot-graphics.mjs` and
`scripts/graphics-sheets.mjs`, and `src/lib/graphics.test.ts`. No new dependency.

_2026-10-27: Auburn takes the starter's copies of the pieces it gave the family (PORTS.md cards 186 to
198), nothing visible changed._ `npm run sync-check` is all SAME (405 marked files). Adopted:
`sync-check.mjs` (186); `cta-budget.ts` replaces `red-budget.ts`, `cta-href.ts` with
`church-cta-href.ts` adding the sermon route, `page-path.ts`, `page-switches.ts`, `published-links.ts`
(187); `shapes.css` with Auburn's gable, brick slab, tile and zoom as tokens in
`src/styles/shapes-auburn.css`, `site-layout.ts` with the `board` hero and `motion` slot (Auburn stays
`reveal`: its own flow layer does not read it), the generated `font-fallbacks.css` (`npm run
font-fallback`, now with Linux metric twins) (188); `hero-video.ts` (189); `wayfinding.ts` (191);
`flow-split.ts` (192); `studio-messages.ts`, `MessagesTool.tsx`, `studio-icons.ts` (194); the client
notes lib (195); `place-line.ts` (196); `svg-path-compact.mjs` and the budget spec
`tests/page-weight.spec.ts` with `tests/page-weight.config.json` (Auburn's own checks moved to
`tests/page-checks.spec.ts`) (197); `regex-backslash.mjs` (198); `section-anchors.ts` (Auburn's
key-pinned anchors moved to `church-anchors.ts`). Kept as forks, each with a header saying why:
`flow.ts`, `flow.css`, `PhotoHero.astro`, `photo-hero.css`, `ShotRequest.astro`, `ClientNotes.astro`,
`svg-path-compact.test.mjs`; Auburn's church form (`church-form.ts`), church facts and church video
stay its own. Proved: parity on all 32 pages (only the notes pill's new marker attribute and
build-random ids differ) and byte-identical full-page screenshots of nine pages at 375 and 1280.

_2026-10-27: the client notes layer moved onto the starter's shape (PORTS.md card 195), nothing visible changed._ `ForJacob.astro` is `ClientNotes.astro`, `for-jacob.ts` is `client-notes.ts` (`PRE_LAUNCH_NOTES` is `CLIENT_NOTES_ON`, and `CLIENT_NOTES_ACTIVE` is that switch plus a pre-launch `site.url`), `Jacob` is in `MARKERS`, and the stand-in file rule is the exported `STAND_IN_FILE`. The pure rules are the starter's `src/lib/client-notes.ts` (adopted byte for byte, with its test). The component and `ShotRequest.astro` stay Auburn forks (own ink, wording and class names). Switching the site to its real domain now fails `client-notes.test.ts` until `CLIENT_NOTES_ON` is false, which stops the deploy.

_2026-10-27: no blue brick left._ The Bible verse panel (`.cb-verse`) is the red wall (`tile-wall.svg`,
pale quote mark `#F1D3C6`). Sermon art with no picture (`.c-art--blank`, three navy tones) and the
play card (`.cb-play`) are flat navy, and the Stone look (`.surface-stone`) and sign-up panel
(`.cb-sky`) are the flat `#E9EEF5` tint; their contrast is still measured on `--stone`. The Studio's
`studio.look.texture` pointed at a file that did not exist; `npm run gen:stones` now writes
`public/textures/tile-wall.svg` and the config points there. Still navy brick: the share cards
(`scripts/lib/og-card.mjs`, `tile-navy.svg`).

_2026-10-27: the numbered bricks are red too._ Home's "Your first Sunday" bricks (`.hb-walk__stone`
in `src/styles/home-board.css`) and the Studio's numbered steps (`brand.config.json`
`studio.look.markColors`) move from navy to the slab's two red tones, `#6A2B20` and `#7A3326`
(white numerals 10.6 and 9.0 to 1). The connectors stay light navy. The last pebbles went the same day:
the phone menu's "you are here" marker (`auburn.css`), the timeline stops (`.cb-moment__stone`, now
printed bricks in the two red tones), the gold tab over beliefs, columns and link cards (a small
printed brick) and the Affiliations initial (a 4px tile) in `church-blocks.css`.

_2026-10-27: the brick slab is red._ The wall behind ImageText and Event details photos (`.shape-slab`
in `src/styles/shapes.css`) was navy brick, so every colour on those pages but the one button was blue.
It now uses `tile-wall.svg`, a new `wall` tile in `scripts/gen-stones.mjs`: red brick a step darker and
browner than the auburn button, so the button stays the page's one red action. Other tiles unchanged.

_2026-10-26: the Studio's numbered steps are Home's printed bricks (starter card 180)._ The plain round
markers became the same navy bricks as Home's "Your first Sunday": two navy tones, a darker rim heavier along the
bottom, and the linocut flecks. `brand.config.json` `studio.look` sets `stone: brick`, navy `markColors`, the light
navy step dashes (`#7F98B8`, Home's `--step-dash-color`) and `stoneFlecks: /studio-banner/print-flecks.svg`, which
`npm run gen:stones` now writes beside `src/assets/textures/print-flecks.svg` so the two stay identical.

_2026-10-26: the Contact form honours the Studio address (starter card 174)._ `src/lib/form-recipients.ts`
and its test are now PORTABLE copies of the starter's, and the PORTABLE `/api/contact/` sends to the
confirmed "contact" row first, then `CONTACT_TO`. `/api/form/` and the Studio panel work as before; the
confirmation page keeps its colours, now passed in by `/api/form-recipient/confirm/`. Auburn keeps
`migrations/0005_form_recipients.sql` (the starter's copy has its own number; both are `IF NOT EXISTS`).

_2026-10-26: the Studio drops the old stone lettering and pebbles._ The Studio still wore two pieces of the
early logo work: banner and tool titles in the Auburn Stone brick letters, and hand-laid pebbles behind the
numbered steps. `brand.config.json` `studio.look` now has `stone: round` and no `lettering`, and the Home banner in
`kit.config.ts` has no `lettering`, so titles set in plain Young Serif and the numbers sit on plain round tokens.
The unused `public/fonts/auburn-stone.woff2` and its licence are deleted.

_2026-10-26: the People tool moves to the starter (card 176), with a Simple view switch._ The People tool's files are
now the starter's PORTABLE copies (`studio-people.ts` and test, `/api/studio/people/`, `src/sanity/people/`). The
church's words and plan moved to `kitConfig.people` (`plan: 'free'`, the Helper description, the lead line), and
`ncsPeopleTool(kitConfig)` takes the config. New: a **Simple view** switch beside each administrator under "Who can edit
the website" (card 175), so a helper invited as an Administrator on the free plan gets the simple Studio with no
deploy; the free-plan steps and the guide now say so instead of "ask Nathan". With Helper greyed out the form starts on
Administrator. Detail: `docs/agent/studio-people.md`.

_2026-10-26: one accent box and one "Line under the heading" per block._ Building a page in the
live Studio, the opening banner, text block and Invitation band each offered two accent boxes
("Handwritten accent word" and "Accent word in the heading"), and the Invitation band, FAQ, Team and
Listing blocks showed two boxes both titled "Line under the heading" (plain and formatted). No live or
snapshot document used the handwritten accent or the formatted line. The handwritten accent is now
hidden (`scriptAccentField()`): always on the opening banner, which never draws it here, and on the
text block and band unless a block already holds a word. The formatted line hides while it is empty,
so one box shows; it appears, replacing the plain one, once the in-canvas editor has bolded a word.
No field was removed and no page renders differently (parity checked).

_2026-10-26: the staff view by role, with a list that adds to it (starter card 175)._ The kit's staff view now goes
to everyone who is not a Sanity administrator, PLUS the ids in `kitConfig.staff`, PLUS any account marked "Simple
view" on the kit's new `studioStaff` document (id `kit.studioStaff`). Before, a non-empty list replaced the role
rule. Synced from the starter (`studio-kit.ts`, `kit/shared.tsx`, `kit/index.tsx`, new `kit/staffType.ts` and the
rest); `structure.ts` hides the type; typegen. Add `"studioStaff"` to the publish webhook's filter next to
`"studioWeek"`. Detail: `docs/agent/studio-kit.md`, "The staff view".

_2026-10-26: Playwright installs time out instead of hanging (starter card 70)._ Three docs-only PRs across the family sat 40 to 60 minutes in "Install Playwright system libraries" on 2026-10-26: the runner's Azure Ubuntu mirror fed a normal 30-second `install-deps` at 29 kB/s, and the workflows had no timeout, so a stuck apt could hold a required check for GitHub's 6-hour default. Each install attempt now runs under `timeout` (180s for `install-deps`, 360s for a full browser download), so a crawling first try is killed and the retry resumes the partial download; the step has `timeout-minutes` (8 and 15) and the Playwright job 30. This replaces the three 5-minute tries the self-serve PR put on `install-deps` the same morning, so the step matches the rest of the family.

_2026-10-26: an open Studio reloads itself after a deploy (PORTS card 179)._ Signed in to the live
Studio, a tab opened before a deploy showed a raw red "Failed to fetch dynamically imported module" inside the
image field's Unsplash picker: every merge and every publish redeploys, and Workers keep only the newest build's
code files. The Studio page now catches that error, says "The Studio was updated", and reloads once after 2.5 s;
a repeat within a minute offers a Reload button instead of looping. Sanity saves edits as they are typed, so
nothing is lost. Detail: `docs/agent/studio-kit.md` ("After a deploy").

_2026-10-26: an optional button left empty no longer blocks Publish._ Building a Christmas page in
the live Studio, a fresh Event details block stopped Publish with "Button text: Required" and "Link type:
Required" on its optional button: `ctaBlock`'s "Open in new tab" had `initialValue: false`, so every new
block carried a half-made button whose required fields then fired. `ctaBlock` now has no initial value
and asks for the words and link type only once any part of the button is filled in; `CtaLink` draws
nothing for an empty button object (it used to fall back to "Get in touch"), and an empty Invitation
band button no longer takes the page's red. No published page had an empty button.

_2026-10-26: holiday and event templates use the event blocks._ A new "Seasonal: Event page" template
(replacing "Event (any)") opens on a photo and runs Event details, a Schedule, Cards with photos, the map
and an invitation band. The VBS, Easter, Christmas, Homecoming, Revival week, Trunk-or-treat and
Thanksgiving templates are rebuilt on the same blocks. The "Easter services" and "Christmas services"
saved sections now open with Event details and a Schedule (the unedited drafts were replaced, backed up
first), and "Advent Sundays" and "Christmas Eve candlelight" are new saved sections. The Schedule block
now keeps one time column for the whole section, so "4 pm" under one day and "10:30 am" under another
start their titles on the same edge. Docs: `docs/agent/sanity.md` (the authoring kit).

_2026-10-26: no "empty section" warning on blocks that fill themselves._ Checked signed in, the
Contact page's form and the News and notes post list each carried "This section is empty... Fill it in or
remove it", because their content comes from another tab or a collection. Eleven such blocks (sermons,
series, archive, podcast, downloads, bulletin, posts, contact form, privacy policy, Watch, This week) are
now in `SELF_FILLING_SECTIONS` (`src/sanity/pageBuilderConfig.ts`), and `authoring.test.ts` checks a
fresh one of each raises no warning.

_2026-10-26: every main page is a page builder._

**Decision.** Pastor Jacob should be able to rearrange, remove and add sections on every main page,
as on Squarespace. Contact, Privacy, News and notes and Sermons kept a fixed top and an "Extra
sections" zone; Give and Bulletin were code with no Studio document. Now Contact, Privacy, News and
notes and Sermons render a Page layout through `SectionRenderer` (defaults in `defaultSections.ts`),
and Give and This week's bulletin are Studio `page` documents that `[slug].astro` always builds
(`BUILT_IN_PAGES`), so `give.astro` and `bulletin.astro` are gone. Six new blocks hold what those
pages drew in code: Contact form and Privacy policy text (offered on their own page only), News and
notes posts, Every sermon, Podcast and This week's bulletin; the series grid can hide itself until
there is a series. The old fields are hidden fossils; `scripts/content/builder-pages.mjs` moved the
live content (run before the deploy, which the old code ignored). The orphaned Questions page left
the Studio's page lists. Pages look the same; the differences are in the parity notes of the PR.
Docs: `page-architecture.md`, `sanity.md`, `routes.md`.

_2026-10-26: event and holiday page blocks._ Three new page-builder blocks so Jacob can build an event
page himself: **Event details** (dates and times from a list, the place or the church's own address from
Church facts, a photo, a sign-up button, an automatic "Add to my calendar" file and Directions; past dates
drop off and the block comes down after the last one), **Schedule** (times and what happens, by day) and
**Cards with photos** (two to six, columns from the count). The opening banner gains a Style, "Photo behind
the words", which draws Home's photo hero on any page; Home's hero now shares that frame
(`PhotoHero.astro`, styles moved to `photo-hero.css`, Home parity unchanged). `look` reaches six more
blocks. Docs: `docs/agent/sanity.md` ("Event and holiday page blocks").

_2026-10-26: the embed registry moves to the starter (card 172)._ `src/lib/embed-providers.ts`,
its test and `EmbedPasteInput.tsx` are PORTABLE copies now, and the PORTABLE `build-csp.mjs`
adds a known embed service's script origins itself, so `build-embed-csp.mjs` and
`scripts/lib/embed-csp.mjs` are gone (one CSP writer). The Studio wording stays this site's
(`EMBED_WORDS` in `sections.ts`), and a one-off approved origin now goes in
`site.embeds.approvedScriptOrigins`. Nothing visible changes.

_2026-10-26: the self-serve PRs landed together, and CI stops hanging._

**Decision.** #207 to #210 kept conflicting with each other in the changelog and waiting on CI, so they landed as one PR (#212) after the People tool (#206). The "Install Playwright system libraries" step in `ci.yml` hung for 30 minutes or more five times in two days; each try is now capped at 5 minutes, with three tries. Visual baselines regenerated for the new header, footer, Contact and share cards.

_2026-10-26: short links, QR codes and paste-and-go embeds._ Jacob can make `/vbs`-style short
links (Pages > Short links, or Quick update's "Make a short link"), for now (302) or for good (301),
with an optional last day; the build writes them at the top of `_redirects` and skips clashes,
which the Studio flags first. Every short link and page has a **QR code** button (SVG and PNG;
new dependency `qrcode-generator` 2.0.4, MIT, no dependencies, Studio only). The Custom code or
embed block takes a pasted link or embed code from fifteen known services and sizes and sets
itself; unknown script code never runs on the page; a known service's script origins join the
policy only on builds that use it (`build-embed-csp.mjs`). Docs: `studio-links.md`, `seo.md` (Short links, QR
codes), `custom-code.md` (Paste-and-go).

_2026-10-26: a different Sunday, form addresses in the Studio, and two new question kinds (Studio self-serve)._

**Decision.** Nathan wants Pastor Jacob to do the everyday changes himself. Three of them land here.
(1) **A different Sunday**: Church facts > A different Sunday holds dated changes (a different time,
cancelled, an extra service, a note). The This Sunday cards, the times band, the Sunday bar, the
menu card, the footer panel, This week, the Live now banner, the JSON-LD (`exceptDate` plus dated
Events) and both `.ics` files show it for that date, and the next morning's rebuild puts the usual
times back; Quick update gains "Change this Sunday's times". Build time, not a browser check, because
the JSON-LD and calendar files cannot be fixed in a browser and the site already rebuilds on publish
and every morning (`docs/agent/church-data.md`). (2) **Where form messages go**: an administrator sets
each recipient's address (and the Contact page's) under Site settings > Forms; addresses live in D1
(`migrations/0005_form_recipients.sql`, not yet applied), are confirmed by an emailed link before use,
and `/api/form/` reads them before `FORM_RECIPIENTS` (OPERATIONS.md, "Forms"). `/api/contact/` is the
starter's PORTABLE route and still reads `CONTACT_TO`. (3) **A date** and **Tick any that apply**
join the form builder as Auburn's own question types (`formQuestionMore.ts`), checked on the server,
laid out in the email and stored with `kind` and `values` in D1; the shared `formQuestion` is
untouched.

_2026-10-26: "Invite a helper" (the People tool)._ An administrator can now add someone from inside the Studio: `People` in the top bar takes a name, an email and Helper (Sanity Editor: edits and publishes, the simple staff view, no permanent delete) or Administrator, lists the members and the pending invitations, and resends or cancels one. It calls Sanity's Access API through `/api/studio/people/`, which only an administrator can use, with the new Worker secret `SANITY_MEMBERS_TOKEN` (an Access Manager robot token); Administrator invites go out as the caller, since Sanity lets only administrators invite administrators. On a plan with no Editor role (the free plan) Helper is greyed out and the tool shows the sanity.io/manage steps. New guide "Add someone to help with the website". The staff view already follows the role while `kitConfig.staff` is empty; making the id list add to the role rule is a starter change to `studio-kit.ts`. Detail: `docs/agent/studio-people.md`.

_2026-10-26: searching your own misspelling finds nothing honestly (starter card 166)._ Nathan: fix it. Pressing "Search for "cnotact" instead" said "1 result" and showed the Give page, which has no such word: Pagefind 1.5 returns loose pages for some typos. That search now drops pages that matched no word (`matchedOnly()` in `src/lib/site-search-client.ts`), so it says "Nothing found"; every other search is unchanged. It also turned up intermittently as a failed `tests/search.spec.ts` misspelling test in CI.

_2026-10-26: share images, logo and icon, and popups from the Studio._

**Decision.** Part of making the Studio complete for Jacob (self-serve additions). Three things:

- **Share images make themselves.** The committed `public/og/*.png` and `scripts/generate-og-pages.mjs`
  (and `npm run og:pages`) are gone. BaseLayout marks each prerendered page that has no picture of
  its own (`src/lib/og-card-marker.ts`); `scripts/build-og-cards.mjs` draws its card as a JPEG at
  build time, cached by content hash (29 pages: 3.2 s cold, 0.1 s warm; about 100 KB a card against
  240 KB for the old PNGs). Sermons without a Studio picture now share their own card (series or
  "Sermon" over the title) instead of the YouTube still. Site settings' default share image moved
  below the cards. The card generator was already broken on main (it read the retired
  `building-sketch.webp`; now `building-sketch-lines.webp`).
- **Logo and icon from the Studio.** The existing `logo` field got guard rails and a preview and now
  also feeds the phone menu; a new `siteIcon` feeds the favicon set (`scripts/build-brand-icons.mjs`),
  the footer mark, Home's small mark, the share cards and the podcast artwork. Empty, the brand kit's
  files ship as before.
- **Popups.** A new `popup` type with one-at-a-time, 4 seconds plus scroll, once per visitor or
  visit, native `<dialog>` (docs/agent/studio-brand.md, "Popups"), a fixture at `/styleguide/popup/`
  and `tests/popup.spec.ts`.

Three new Site Guide pages: "Put up a popup", "Change the logo or the icon", "The picture when a page
is shared".

_2026-10-26: Millville, and social links Pastor Jacob can add himself._

**Decision.** Pastor Jacob's goal is a "digital front door for Millville, Ross and Hamilton", and
Millville was nowhere on the site; his round 1 reply also listed WhatsApp with Facebook and TikTok.
The phrase now appears in the footer line, the Home and About descriptions and About subhead, Plan
your visit's "Find us" intro (content via `scripts/content/millville-whatsapp.mjs`, dry by
default) and the Church JSON-LD `areaServed` (`site.areaServed`). Nathan asked that the church
can add social accounts without us: Social links now take a pasted link and read the icon and name
from the address (fifteen platforms, a plain link icon otherwise), with https required, gentle
warnings and a cap of ten. WhatsApp shows only for a real invite or number link, and none is set
yet; a For Jacob note on Contact asks for it. Contact gains a "Follow along" row of the same
buttons. Detail: `docs/agent/church-data.md`.

_2026-10-26: search waits for its index to be written whole (starter card 165)._ This PR's CI artifact carried `pagefind/pagefind.js` cut at 32,768 of 45,555 bytes, so every search said "Search is not available right now". `build-search-index.mjs` closed Pagefind before its binary had flushed; it now waits for `dist/client/pagefind/` to settle, then syntax-checks every script it wrote and fails the build on a cut one.

_2026-10-26: American spelling everywhere (starter cards 163 and 164)._ Nathan's call: every family site is American English. Starter cards 163 and 164 copied byte-identical (164 moves the shared Studio and site text to American spelling, including "check" for a checkbox and "Website inquiry" as the contact email subject, and makes `build-csp.mjs` fail when the CSP line passes 2,000 characters). This site's own strings had the same pass: text only, no field name, option value, key, slug or CSS class renamed. The live Sanity content was checked the same day and fixed where needed.

_2026-10-26: the Studio catches up with the re-audit._

**Decision.** Nathan asked whether the re-audit left the Studio behind. It had mostly kept up (the
menus guide, the hero video text and the new fields' help came with it). The Site Guide's "What
each section is for" now mentions Contact details' `Lead with big Call and Text buttons` and the
Notice's `Small label` and tap-to-call numbers. The block picker's Walk and This week pictures are
reshot (`npm run thumbnails`); the other pictures came out the same to the eye and were left as they
were.

_2026-10-26: no crisis band, and two leftovers._

**Decision.** Nathan removed the 988/911 "If it cannot wait" band from the Prayer page and from Need the pastor? (content, `pr-crisis` and `pc-crisis` unset after a backup of each page). The Ministries phone thumbnails still cut the retired stepped corner (`FindYourPlace.astro`); they are now a plain frame with the inner corner like every card picture. Contact's For Jacob note no longer points at care drafts that moved to Need the pastor?. CI snapshot refreshed.

_2026-10-26: the Studio's own newsletter is hidden._

**Decision.** Nathan: hide it. Auburn's email list lives in Church Trac (2026-10-24), so the Studio's
screens for writing and sending the website's own issues (card 127) were for a list that is switched off.
One constant, `OWN_NEWSLETTER = false` in `src/sanity/ownNewsletter.ts`, leaves out Home's Newsletter
card (the kit's new `features.newsletter`, starter card 163; RSVP rows stay), the Quick update job "Start
this week's newsletter" and the "Send the newsletter" tile (`kit.config.ts`), Content > Newsletter
(`structure.ts`), the newsletter entry in the "+" menu (`sanity.config.ts`), the "Send the weekly
newsletter" guide page and its video script, and the newsletter editor tour (`studio-tours.ts`). The
weekly guide now says to send the newsletter from Church Trac. The `newsletter` schema type stays
registered, so nothing is lost; the file says how to bring it back.

_2026-10-26: the re-audit's fixes (six bugs, six of Nathan's changes)._

**Decision.** The five-reviewer re-audit of 2026-10-26 confirmed six bugs on the live site, and Nathan
made six calls. The code is in one PR; the content half is two dry-run scripts the lead applies, and
the code renders right before and after they run.

- **This week's Wednesday line.** Home read "6:00 and 6:00 pm · Bible study and prayer and Youth". Times
  are now grouped by day AND start time (`timeSlots`, `weeklyRhythm` in `src/lib/church-facts.ts`;
  `thisWeek` gives one row per day and time), so it reads "Every Wednesday · 6:00 pm · Bible study and
  prayer, Youth", and `timesPhrase` says a shared time once. Unit-tested.
- **The short times line names each time**: "Sunday School 9:45 · Worship 11:00" (`namedTimes`,
  `shortLabel`), from each service's label in Church facts, in the top strip, the phone menu, Home's
  fact line, the Sunday bar, the times band and the Find your place cards. Falls back to the old
  phrase when a service has no label. Unit-tested.
- **Prayer has one door.** Contact drops its prayer topic (in code and, by script, in the Studio's
  question), `/contact/?topic=prayer` goes to `/prayer/`, and Home's Ask card loses "something we can
  pray about" while a Prayer requests card links to `/prayer/` (content). The prayer form gains a
  "Would you rather talk? Call ... or send a text" line from Church facts.
- **Focus is never invisible.** Any flow, reveal or brick unit holding focus shows at once (end of
  `src/styles/flow.css`) and `flow.ts` lands it on `focusin` (`docs/agent/animation.md`).
- **The phone Menu pill is a real `<button>`** once the script runs, so Space opens it (it scrolled the
  page 710px). The no-JS link to the footer's page list stays.
- **Lining figures**: one `html { font-variant-numeric: lining-nums tabular-nums }` rule, so Young
  Serif's "11:00" no longer reads "II:00".
- **Title layout shift on phones**: metric-matched local fallbacks for Young Serif (Georgia and Times
  with size-adjust and ascent and descent overrides) second in the display stack; the preload stays.
  Load CLS at 375, font held 1.5s, throttled, median of three: Ministries 0.054 to 0.002, Plan your
  visit 0.053 to 0, What we believe 0.050 to 0.001, Need the pastor? 0.081 to 0.019, News and notes
  0.051 to 0.001 (`docs/agent/design-tokens.md`).
- **The header's red is the only red that repeats.** A body button that goes where the header's Plan
  your visit goes draws navy (`src/lib/red-budget.ts`, `SectionRenderer` and `HomeHero.astro`), Home's
  hero included; the red passes to the page's own step or to none.
- **Four menu groups**, Reach us beside the others (Contact, Need the pastor?, Prayer requests), in
  the menu and the footer (`scripts/content/menu-reach-us.mjs`, dry run only). The desktop row fits
  at 1024 and 1280 (64px and 48px between the lockup and New here) and the footer lays them out in a
  2 by 2 grid on a phone and one column each on a wide screen.
- **Plan your visit, shorter** (`scripts/content/reaudit-pages.mjs`): Good to know folds into the walk's
  intro, the sign into Find us, Find us moves up beside the walk, the walk loses its own copy of
  "Tell us you are coming" (the closing band is the invitation; the opener's copy is gone from the
  code), and the access asks become one list ask with every question kept. The times band carries the
  address with Directions and Apple Maps on a phone, the map card is a slim strip there, and the walk
  is tighter. 8,316px to 6,582px at 375 after the content runs (7,950px with the code alone);
  "Tell us you are coming" four times to two (the closing band's button and its line).
- **The phone footer**: groups in a 2 by 2 grid with 36px rows, the name and Give on one row, a
  shorter sill, the Directions link beside the address, no where-next rows on the Bulletin, a sermon
  page or the 404. At 375 with the pre-launch notes: 1,310px to 1,158px on band pages, 1,553px to
  1,401px on where-next pages, the Bulletin and the 404 1,553px to 1,158px. Not yet one screen.
- **Need the pastor? leads with action**: the contact card's new `callButtons` box draws big Call and
  Text buttons (tel: and sms: from the Church facts phone, the To confirm tag while unconfirmed),
  and Call takes the page's red. Notices make 988, 911 and phone numbers tap-to-call, and take an
  optional `label` ("If it cannot wait" on the two crisis lines, by script). The prayer form becomes a
  link card at the end instead of the red closing band (content).
  _2026-10-26: phones get a small copy of the Home hero video._

**Decision.** The re-audit found phones downloading the full 1 MB, 1280px hero clip on 4G, and the
Studio allowed 6 MB. Nathan asked for a phone-sized copy. Sanity serves files as uploaded (no
transcoding), so the Home banner gains an optional **Phone video** upload (`backgroundVideoPhone`):
under 768px the hero's script picks it before building the `<video>`, so only one copy is fetched,
and phones fall back to the main clip when it is empty. The example clip has a 640px copy
(`public/shot-examples/hero-pews-640.mp4`, 267 KB). The clip is also skipped when the browser
measures a downlink under 1 Mbps, on top of 2G/3G, Save-Data, reduced motion and print. The Studio
warns above 3 MB for the main clip (was 6 MB) and above 1 MB for the phone copy.

**Measured** on Home at 375px, throttled 4G (1.6 Mbps, 150 ms, CPU 4x, Playwright, three runs):
video 1,000 KB before, 267 KB after; LCP about 2.55 s both ways and still the poster image. At
1280px the full clip still plays. Lighthouse mobile on a local build scored the same before and
after (80 and 86 over two runs), with page weight down from 1,654 KB to 922 KB.

_2026-10-25: the Studio catches up with the day's site changes._

**Decision.** Nathan asked whether the Studio needed the day's content, page and design changes too.
Its fields, page list and preview links had kept up; three other things had not.

- **The Site Guide** (`src/sanity/guides/`): the menus guide describes the three groups (New here,
  Get involved, Stay connected) and the Give button; the live stream link shows at the top of Sermons,
  not on Watch; the newsletter guide says the list is kept in Church Trac (the website's own list is
  off here); and new lines cover the Home banner's background video, the This week block's `Show`
  choice and a sermon's length in minutes.
- **The block picker's pictures** (`public/section-thumbnails/`, `npm run thumbnails`): reshot, so
  they show the restraint pass, the quieter page heads, the gable photo shape and the Walk block's
  sketch. The calendar block draws nothing without a feed, so it keeps its earlier picture.
- **The loading splash** (`/studio`): it laid five pebbles joined by dashes after the site had moved
  to brick. `brand.config.json` sets `studio.look.splash: "motif"` (starter card 162), so the splash
  draws no stone path and `src/sanity/StudioSplashMotif.astro` sits in its place: the brick strip of
  the Studio Home banner, laid brick by brick in the sill's order (`src/lib/brick-lay.ts`), held,
  lifted and laid again while the editor loads. Reduced motion shows it laid. The offline page shows
  the strip without the path.

_2026-10-25: a stock clip plays in the Home hero before launch._

**Decision.** Nathan asked for a placeholder church video until Jacob's clips are cut. The hero's
shot request (`'/|hero'` in `src/data/shot-list.ts`) gains `video: hero-pews`, a 19 second Pexels
clip of a congregation reading in pews under stained glass (RDNE Stock project, 5875502, re-encoded
silent at 720p with fast start, 1 MB, credited in `public/shot-examples/CREDITS.md`). The first pick
(8675023) was swapped out the same day because a woman in a clerical robe walks through it, which
would not suit a Southern Baptist church; the new clip has no clergy in any frame. It has a new file
name because `/shot-examples/*` is cached for a year. `HomeHero.astro` plays it exactly
like an uploaded Background video (after load, over the example photo as poster, never with reduced
motion, Save-Data, slow connections or print, with the Pause button). It goes with the shot request
at launch (`PRE_LAUNCH_NOTES`), and an uploaded video replaces it straight away.

_2026-10-25: the hero video field checks for fast start._

**Decision.** Nathan asked whether the hero video streams like hppres.org's. It does: Sanity's CDN
answers range requests, so the browser plays an .mp4 as it arrives (hppres is a plain fast-start
mp4 on S3 too, not HLS). The catch is the file's layout, so the Background video field now reads the
first 64 KB of an .mp4 upload and warns when it is not saved for fast start
(`mp4FastStart()`, `checkFastStart()` in `src/lib/hero-video.ts`, unit tested), and its
description asks for "Fast start" or "Web optimized". Export settings and the ffmpeg commands:
`docs/agent/animation.md`, "Streaming and fast start".

_2026-10-25: the Home hero can play a video._

**Decision.** The audit asked for a video in the Home hero, and the shot request asks Pastor Jacob for
clips of church life that Nathan cuts into one silent video. The hero block gains **Background video
(Home only, optional)** (`heroSection.backgroundVideo`, a Sanity file limited to .mp4 and .webm; the
Studio errors on another type and warns over 6 MB). `HomeHero.astro` keeps the background photo as
the first paint and the LCP, then after the load event adds a muted, looping, inline `<video>` with
that photo as its poster, under the same shade; it fades in once it plays. Never with reduced motion,
Save-Data, a 2G or 3G connection, or in print (`src/lib/hero-video.ts`, unit tested); those
visitors get the still and download nothing. A Pause / Play button at the top right (WCAG 2.2.2)
remembers the choice on the device, and the clip pauses while the hero is off screen. A video fills
the hero's shot request, so its "Photo needed" note goes. Checked on
`/styleguide/home-hero/` (fixed data, the stock `sermon.mp4`) by `tests/hero-video.spec.ts`. No
CSP change: no `default-src` is set, so `media-src` is open to cdn.sanity.io.

_2026-10-25: CI builds the same site from the snapshot as a local build._

**Decision.** CI's `site` job built 19 pages where a local build of the same snapshot built 28, and
Plan your visit lost its Church and FAQPage JSON-LD. The cause: `ci.yml` and `lighthouse.yml` set no
`PUBLIC_SANITY_PROJECT_ID`, and `sanityFetch` treats a missing id as "no Sanity" and returns its
fallbacks without a request, so the snapshot server was never asked anything (the build log said
`[sanity] PUBLIC_SANITY_PROJECT_ID is not set`). The nine missing pages were events, leadership,
ministries, next-steps, pastoral-care, prayer, what-we-believe, the pastor's journal note and the
placeholder sermon. Both workflows now set the ids at the workflow level (as fbcm and stonesteps-50k do),
and `tests/page-weight.spec.ts` checks FAQPage, Church and the eager Ministries photo strictly again.
The guard that stops this happening silently (`snapshot.mjs run` reads the id from the snapshot, or
fails) is starter card 161, now copied here too.

_2026-10-25: a Give button, a red visit button, and a wider footer._

**Decision.** Nathan asked for a more obvious Give button in the header and footer, a red Plan your visit in the header, better use of the footer's width now the This Sunday card is often gone, and less padding at its bottom. The header shows Give (solid navy, hand-heart icon, the Give page or the online giving link through `giveHref`) beside a red Plan your visit; each turns to the outline on its own page, because the muted current-page fill hid white text. The phone menu puts the two side by side under This Sunday. The footer's name row ends with a light-outline Give. With no This Sunday panel the footer's links run as four even columns (New here, Get involved, This week, Contact) instead of the left half with Contact below. The pre-launch pill's 64px under the bottom bar became room at the bar's right end from 768px (`ForJacob.astro`).

_2026-10-25: the five-reviewer site audit, fixed in seven PRs._

**Decision.** Nathan had the pre-launch site audited by five reviewers (UX, graphic design, web
development, a pastor and a first-time visitor) and asked for every finding to be fixed and put live.
Six agents worked in parallel areas; the lead merged one at a time and applied the content.

- **Core (#170):** the flow layer's word splitter had lost its backslashes (`split(/(s+)/)`, so
  headings were cut on the letter "s"); it moved to `src/lib/flow-split.ts` with a test, and
  `scripts/lib/regex-backslash.test.mjs` now guards every script against stripped regexes. A print
  stylesheet (`src/styles/print.css`, `tests/print.spec.ts`): printed pages had been blank below the
  first screen. The contact form posts without JS, shows every error in one pass, keeps its draft in
  sessionStorage, and reads `?topic=` and `&about=`. White focus rings on dark surfaces
  (`data-dark-surface`). Motion: the full flow layer only on Home and the 404 (`data-flow-full`), a
  200ms fade elsewhere, quicker page transitions.
- **Pages (#171, `scripts/content/audit-pages.mjs`):** American spelling everywhere; a new
  "Need the pastor?" page (`/pastoral-care/`); Plan your visit restructured (times band at the top,
  Good to know, one Your kids block, What worship is like, Getting in and getting around); one prayer
  path with one privacy promise; named section anchors (`src/lib/section-anchors.ts`, e.g.
  `/what-we-believe/#the-gospel`). Every fact or doctrine only the church can give is a
  `[Jacob: ...]` placeholder; none was drafted.
- **Collections (#172, `scripts/content/audit-collections.mjs`):** the sermon list, the live button
  by state, the podcast link and the no-picture art; Events' "Every week" mode with card links and a
  build-time `.ics` per gathering (`/calendar/<key>.ics`); the bulletin falls back to last week's; a
  plain 404 with search; Ministries as compact rows on phones (14,168px to about 7,150px at 375) with
  one action per card.
- **Chrome (#174, `scripts/content/audit-chrome.mjs`):** the phone menu on a native `<dialog>`
  (`MobileNav.astro`, no React island); one dropdown model; the Menu pill hidden from 1024px; one
  closing device per page; a slimmer footer; the Sunday bar on Plan your visit too
  (`church/SundayBar.astro`); the menu's "This week" group (Sermons, Events, Bulletin, Prayer
  requests, Need the pastor?, Give); "Pastor Jacob on TikTok".
- **Visual (#173, `scripts/content/audit-visual.mjs`):** one red button per page (`SectionRenderer`
  assigns it; the rest use `variant="navy"`); less brick; markers only beside a worded eyebrow;
  shorter page heads; one H2 colour; the gable as the one photo shape (stepped corner retired); H1 at
  most 88px; Young Serif from 24px up; ImageText's "No picture" option.
- **CSP (#176):** the deploy of #172 failed because the one CSP line in `_headers` passed
  Cloudflare's 2,000-character limit; `vite.build.assetsInlineLimit: 0` now ships processed scripts
  as files (`docs/agent/deployment.md`).
- **Performance (#177):** per-page CSS purge (`scripts/purge-page-css.mjs`, 56% of the inline CSS);
  the Toaster removed; fonts and textures hashed under `src/assets/`; the first photo eager; FAQPage,
  Event and PodcastEpisode JSON-LD; `form-action` and `Permissions-Policy`; HSTS without
  `includeSubDomains` until cutover.

Content was written by the four scripts in the order collections, pages, visual, chrome (each backed
up first, dry run read, applied, verified live). CI snapshot refreshed in #177. The Home hero shot request now asks for clips of church life that Nathan cuts into one video (the hero cannot play a video yet: PENDING 1zt).

_2026-10-25: the header no longer shakes near the top._

**Decision.** On desktop, scrolling back up to within a few pixels of the top made the sticky header
flip between its compact and full sizes every few frames, and the page jumped with it (Nathan). From
`lg` up the bar is up to 36px taller when open, it sits in the flow, and the browser's scroll anchoring
moves the scroll position by that much to keep the content still, which crossed the single 8px line
again. The bar now compacts past 64px and opens again only at 8px or less (`Header.astro`,
`updateHeaderState`), a gap wider than the change in height. Phones never had it: the bar keeps its
height there.

_2026-10-24: the menu in three groups, and two pages folded into others._

**Decision.** The menu had grown to thirteen links of equal weight, so a visitor on a phone read the
whole list to find one thing (Nathan, from a screenshot). It is now three labelled groups: New here
(About, What we believe, Leadership), Get involved (Ministries, Next steps, Events) and Stay
connected (Sermons, News and notes, Give, Contact). On a phone each group's name is a small red label
with its pages as rows beneath, always open (`MobileNav.tsx`, `auburn.css`); the tap-to-open group
row is gone. On a wide screen the header's first items are now the three groups as dropdowns. Watch
folded into Sermons: `/sermons/` opens with the Watch band (live stream, Facebook, the latest
message) in place of the Latest sermon block, the Watch page is archived, and `/watch/` forwards
to `/sermons/`. Questions folded into Plan your visit: two Questions sections above its closing
band, the first one `id="questions"`, `src/pages/faq.astro` deleted and `/faq/` forwarding to
`/plan-your-visit/#questions`; the Questions singleton left the Studio's Pages list. The Questions
block now sits on the page's left edge (rule 17; it was centred). Prayer requests left the menu (it
stays in the footer) and Contact's "When life happens" gained a card linking to it. Content moved by
`scripts/content/menu-groups.mjs` (backup, dry run, write, verified); CI snapshot refreshed.

_2026-10-24: three phone decisions (the Sunday strip, the menu order, no walk plan)._

**Decision.** Three calls from Nathan after the phone polish pass. (1) Home's This Sunday card is a
compact strip on phones and tablets (961px down): the label and "To confirm" tag, the date with one
44px Directions button beside it, then the two times, 162px tall at 320, 375 and 414 (it was 395 to
423px). The forecast, the calendar link, the watch line and the full address are hidden there (the
address is a span of its own in `SundayCard.astro`, so Directions stays); the footer card still
carries the address. The phone Sunday bar still docks once the strip has scrolled away. Desktop is
untouched. (2) The phone menu (below 64rem) opens on the search field, then a compact This Sunday card
(date, times, Directions; a "Live now" row only while worship streams) and a full-width Plan your
visit button, then the 64px rows; the full card stays in the right column from 64rem, and each card
is `display: none` at the other width so only one is ever focusable. A menu row pointing where the
visit button does is dropped. (3) The Walk in with us plan (the stone-mosaic map of the lot, labels
about 6px on a phone) is gone on every width: the stops are one column down a gold stepping-stone
path, each with a stone icon picked in code from its words (`src/lib/walk-stops.ts` and its test),
46rem wide on desktop, the 18vh phone spacing kept. Removed with it: `src/lib/walk-plan.ts` and its
test, the plan lighting in `motion.ts`, the plan CSS in `motion.css`. No schema fields changed (the
plan had none); the walkSection title and descriptions no longer mention a drawing, and typegen gave
no diff. The section went from 4188px to 2176px tall at 1280. Files: `SundayCard.astro`,
`home-board.css`, `MobileNav.tsx`, `auburn.css`, `WalkSection.astro`, `motion.css`, `motion.ts`,
`board.css`, `auburnMotionSections.ts`.

_2026-10-24: the phone polish pass._

**Decision.** A section-by-section audit of every page at 320, 375 and 414 turned up 21 phone fixes;
all are phone only (below 768px, or below 961px in the board and Home files) and desktop is unchanged
(every element's box identical at 1280 on eight pages). Page head titles break a word longer than the
column instead of scrolling the page (the placeholder sermon title pushed it to 385px), and a title
still holding a yellow placeholder opens its lines so the next line's highlight no longer cuts the
descenders. Section headings, walk steps and card titles balance their lines, so none ends on one
word. An inner page's section ends about 40px above the next rule (it was 112px), Home drops the bare
rule before an editor's section, and that band ends on Home's 48px rhythm. Plan your visit's walk
steps are their words plus an 18vh gap (they were 422px boxes) and the caption sits left; the Next
steps rail uses a 48px stone in a 56px column with one pebble between steps (117px to 28px); What we
believe's icon cards put a 48px icon beside the title, a heading every 189px (it was 254px). The
closing invitation, the 404 and a text-and-picture band's one button go left and full width; the
footer's two buttons stack, its page links are a two-column list in 18px type, Get in touch is one
44px row per line with Text and the "To confirm" tag kept together, the Where next rows sit on the
20px gutter, and the 140px of navy under the bottom bar is gone (the Sunday bar hides while the footer
shows, so nothing is reserved for it; the For Jacob pill lifts above the bar only while it shows).
Under 360px the Sunday bar reads "Sundays / 9:45 & 11:00" with a map pin for Directions, so it stays
67px (it was 98px). The phone menu rows are 64px (88px) on the 20px gutter. Also: the Watch ghost
word is hidden below 640px, the Ministries chip row fades at its right edge, empty picture slots are
a 160px strip with the mark on the left, About's mark is 160px on the left, journal cards pad 20px,
a sermon's facts stack label over value, the Contact phone links are 44px tall, the Ways cards share
one height, FAQ groups are 48px apart, and search excerpts stop at three lines (in auburn.css, since
SearchPanel is PORTABLE). Files: `board.css`, `auburn.css`, `motion.css`, `home-board.css`,
`collections.css`, and the components named above.

_2026-10-24: a tighter page head on phones._

**Decision.** Below 961px the inner page head carried 66px above the eyebrow and, on nine pages, its
stone icon as a 112px picture on a row of its own under the title, so it took 144px of the first
screen for a decoration and pushed What we believe's first words below the fold (Nathan, from a
screenshot of Plan your visit). The icon is now a 48px mark at the top right, level with the eyebrow,
whose line stops short of it; the head pads 44px above and 36px below. Heads with an icon are about
175px shorter at 375px, the rest about 34px (`src/styles/board.css`). A head photo still follows the
words at full width; desktop is unchanged.

_2026-10-24: Watch gets a livestream icon._

**Decision.** The Watch page head wore the music note, which reads as worship music, not "watch
live" (Nathan). Round 26 drew a screen with a red play button in the same brick style (Gemini,
traced as drawn; master `brand/icons/stone-icon-play-screen.svg`, printed by
`node scripts/print-icons.mjs`) and added it to `STONE_ICONS` as `play-screen`. The data change is
`scripts/content/watch-icon.mjs`, which moves the Watch hero (`w-hero`) from music to the new icon
and leaves it alone if someone has already picked something else. It runs after the code deploys,
so the live page never asks for an icon the build does not have. Music stays in the picker for
worship and choir cards.

_2026-10-24: the phone Home hero is a photo band._

**Decision.** Below 961px the hero was a block 78% of the screen tall with the welcome at its foot,
so most of a phone's first screen was empty photo (Nathan, from a screenshot). The photo is now a
band (`--hb-band`, 44svh between 220 and 380px) whose foot fades into the tiled ground, and the
welcome starts on its last 160px, then carries on over the navy ground. Before launch the "Photo needed" note fills
the band and the words follow it directly. Desktop is unchanged (`src/styles/home-board.css`).

_2026-10-24: the background stone path no longer stalls phones._

**Decision.** The 362ms long task Lighthouse blamed on the Cloudflare beacon on Plan your visit was
not the beacon: with the beacon blocked the same task stayed (359 and 361ms), booked to the site's
own scripts instead. A CPU profile at 4x throttle put about 940ms of main thread per load in
`layPath()` (`src/scripts/motion.ts`), the faint background stones on pages with a rail or a walk.
It appended a stone and then asked an SVG path for the next point, and `getPointAtLength` needs fresh
styles, so every stone forced a style recalculation of the page, twice per load (first lay and
`fonts.ready`). It now reads the page once, works out the curve's points in plain arithmetic, and
swaps all the stones in at once: about 45ms for both lays, the same stones within a fifth of a pixel
(375 and 1280). Local Lighthouse mobile on Plan your visit: 99 and 99, TBT 0 and 6ms (live before:
89 and 89, TBT 387 and 291ms). The beacon itself costs about 100ms of script and stays as it is.

_2026-10-24: the mark lays itself, brick by brick._

**Decision.** Nathan asked for the mark to build up slowly into the cross, one brick at a time. `MarkBuild.astro` now
draws the print as 32 clipped bricks (`npm run gen:mark` splits them out of `brand/logo/mark.svg`) and lays them
bottom course first when the mark scrolls into view, about five seconds, ending in one slow swell. About's "The story
in our mark" and the Steps rail both use it; no JS, `?still` and reduced motion show the finished mark.

_2026-10-24: mobile audit._

**Decision.** A full phone audit (Lighthouse mobile on six pages; a sweep of 20 routes at 320, 360,
375 and 414 for overflow, tap targets, text size, alignment, fixed bars, images and the menu). No
overflow, no input under 16px, no fixed bar covering the footer, and the phone menu traps focus,
closes on Escape and locks the page. Fixed: (1) the flow layer held each page's first screen until
the fonts were in and the stagger reached it, so the main words showed 2.7 to 3.1s after they had
loaded; phones now show the first screen as it is (`flow.ts`, `flow.css`; animation.md). Local
Lighthouse mobile: Plan your visit 83 to 97, About 89 to 96, Sermons 91 to 99 (the local build has
no analytics beacon, so part of Plan your visit's gain is that). (2) The Home hero's photo and words
size to `svh`, the screen with the browser's bars showing, with a smaller top space on short phones,
so the welcome and Plan your first visit sit in the first screen once the pre-launch photo note is
gone. (3) The footer's Text link is 44px wide, the Next steps rail links 44px tall, and the Plan your
visit button runs the full column on phones like the Home hero's. Left as they are: the Cloudflare
beacon (a 362ms task on one page; a PORTABLE file, and it measures Web Vitals so it must load early),
13px uppercase labels (eyebrows and tags, by design), the 20px side gutter, and links inside sentences
(WCAG 2.5.8 exempts them). The small standalone links the sweep flagged already carry an invisible
44px hit area (`auburn.css`, `.hit-44`).

_2026-10-24: smoother phone scrolling; the footer verse reads on phones._

**Decision.** Phones felt laggy as a scroll started: the sticky header compacted (8px less padding over
300ms) the moment the page moved, and because it sits in the flow, every frame of that transition
re-laid the whole page and nudged the content up under the thumb. The bar now compacts from `lg` up
only; below that it keeps its height and just gains the white ground and shadow (`src/styles/auburn.css`).
The footer verse slid as one line about four screens wide on a 375px phone, through about 630px of
scroll, so only four or five words were ever visible. Under 768px it is now hidden, as on the
reference site (Nathan's pick over a wrapped sentence); `scrubVerse()` in `flow.ts` does nothing
there, and picks the slide up if a phone turns to landscape past 768px.

_2026-10-24: Dependabot sweep, wrangler to 4.151.3._

**Decision.** Ten Dependabot PRs merged: eight single-package bumps (#104, #103, #99, #11, #10, #9, #8, #2), the
17-package minor-and-patch group (#56, red only because its CI ran while `docs/agent/studio-kit.md` had drifted from the
starter; green once updated from main), and #16, which moved `wrangler` off the `~4.129.0` pin to `~4.151.3` to take the
undici 7.30.1 security fix. The group raises the Astro integrations' minimum Node to 22.22; CI and deploy use the latest
22.x, so nothing changed there. The first production deploy on wrangler 4.151.3 succeeded with no config warnings and the
static pages, `/preview/`, `/private/<slug>/` and `/studio` all answered. Rule 8's pin text in
`.claude/rules/dependencies.md` is updated; the starter and the sibling sites stay on 4.129 until moved on purpose.

_2026-10-24: the "night" share card._

**Decision.** With the brick letters gone the share cards were plain, so five directions were drawn
(`docs/design-directions/2026-10-24-og-cards/`) and Nathan picked "night": the navy stone-tile ground of the site's
dark bands, the white mark and name, the page head's eyebrow as an auburn kicker, a cream title, the building sketch
faint on the right and a two-course brick sill. `scripts/lib/og-card.mjs` draws it; `scripts/generate-og-pages.mjs`
now reads each page's eyebrow for the kicker. Cards grew from about 90 KB to about 240 KB with the texture.

_2026-10-24: page headings are plain type, not brick._

**Decision.** Nathan found the brick-letter H1s too busy. `StoneHeading.astro` (every inner page head through
`BoardPageHead`, and `ArchHero`) now renders plain Young Serif in deep navy, and the 404's brick-wall headline went the
same way. Then the rest: the share cards (`scripts/lib/og-card.mjs`, all 19 regenerated, plus first cards for events, next steps and prayer) set the title and the Home "Auburn" in plain navy, and the sermon and series art with no picture sets its word in plain cream type (`SermonArt.astro`, `.c-art__word`). The generator (`scripts/lib/brick-letters.mjs`), its tests and the flow layer's `lay` kind stay, unused.

_2026-10-24: the rest of the hppres.org audit._

**Decision.** Everything else worth taking from hppres.org, in Auburn's own shapes: "where next" rows at the top of the
footer on every page; two-tone page titles (headingAccent on the page head, set in auburn); a Sunday times
band under inner page heads (from Church facts, one bar on a phone); fold-out questions restyled as hairline rows; a
letter block for the pastor; an outlined ghost word and the stepped corner on the Watch band; a full-screen phone menu
of big serif rows; a new News and notes article layout (sticky rail, stepped cover); and stepped people portraits with a
brick stand-in. Plan your visit is headed with the visitor's own questions. Ministries moved onto the Find your place
hub in the live dataset the same day. Detail: `docs/agent/shapes.md`.

_2026-10-24: the shape system and Find your place._

**Decision.** From an audit of hppres.org: pictures take two Auburn shapes instead of rounded rectangles (a stepped brick
corner on cards; the building's gable over a navy brick slab on every ImageText photo), and Ministries becomes a "Find
your place" hub: a new `findYourPlaceSection` block with groups (New here, Kids and youth, Adults, Serve, Care) stacked
beside a sticky index that follows the scroll and the header, chips on a phone. Card times come from Church facts through
the new `dayWithTimes` (Home's bands use it too). All groups show at once rather than as tabs, because a small church's
groups would hold one card each. The CI snapshot pins the new Ministries page. Detail: `docs/agent/shapes.md`.

_2026-10-24: every Studio icon is brick._

**Decision.** The Studio's icons (desk lists, tabs, tools, templates, the Site Guide) mixed two styles: the newer
brick-course icons (Ministries, most beliefs) and the older pebble mosaic. Round 25 redrew the 24 pebble icons in brick in
Gemini (home, page, guide, search, camera, eye, link, envelope, gear, bin, undo arrow, lightning, help, health check,
calendar, palette, clock, map pin, music, open Bible, praying hands, giving hand, dove, broken chain), traced as drawn into
`brand/icons/` under the same names, so the site's pictures and the icon pickers update too. Seven meanings that still
fell back to `@sanity/icons` got their own: padlock (password pages), signpost (redirects), compass (the not-found page),
telephone (Contact), stack of pages (the Content tool), code brackets (custom code) and a label tag (categories), wired in
`src/sanity/brandIconArt.tsx`. The undo arrow was mirrored so it turns back. The trace now gives each brick its majority
colour, which removed Gemini's navy speckle. The toy blocks and the clouds stay as they were. The Home tile "Add a page" opens a pane, which has no document type to take art from, so `kit.config.ts` names its icon outright (`brandIcon('pages')`).

_2026-10-24: Lighthouse green again on Home. The "Photo needed" examples (#130) put a 2000px, 166 KB stock photo in the Home hero, which became the page's LCP element and took the mobile LCP past the 4.5 s gate (CI median 4656 ms; 5483 ms locally). The hero now has `srcset` with 800 and 1280 copies (16 and 29 KB, `heroSrcset` in `src/data/shot-list.ts`) and `sizes="(max-width: 767px) 150vw, 100vw"`, because on a phone the landscape photo is cropped to cover a taller box and is drawn about 1.5 times the screen width. Home's local median fell to 4001 ms (perf 0.78 to 0.87). The rest of the gap is the shared render-blocking CSS, unchanged._

_2026-10-24: a Church Trac tab in Site settings._

**Decision.** The seven Church Trac addresses (Church Trac address, connection card, contact form, prayer form, online
giving, calendar feed, member sign-in) sat among the church's facts. They now have their own tab, in the order the church
would set them up, under a short intro that says what each does and names Church Trac's Embed Domain setting. Display only:
the field names and data are unchanged, so no migration and nothing for "Remove field" to touch. The live stream link and
YouTube channel stay in Church facts (they are not Church Trac). The tab wears the link icon (`brand/brand.config.json`, the Studio icon groups).

_2026-10-24: Church Trac on the site, from fbcm (PORTS.md card 152)._

**Decision.** The church will run on Church Trac, and the site's own forms could not deliver. fbcm's three Church Trac pieces
came over, adapted to Auburn: Church facts boxes for the Church Trac address, connection card, contact form and prayer form;
`{token}` links filled in `queries.ts` (not `sanity.ts`, which is PORTABLE); a shared frame that replaces the Contact and
Prayer forms once a box is set (and sends the visit buttons to the connection card); a "Church Trac form" band; and a "Church
Trac page" band that reads a named Church Trac page at build time. Code stays in the church sites by decision (no starter
code); the card maps it. `docs/agent/church-trac.md`.

_2026-10-24: Ministries gets its own icons. Youth, Fellowship and Greeters all wore the coffee cup, Sunday School the clock and Workdays and grounds the map pin; round 24 drew seven new stone icons in the same style and five colours (backpack, chalkboard, plate and cutlery, handshake, open door, toolbox, grocery bag; masters in `brand/icons/`, printed by `node scripts/print-icons.mjs`, added to `STONE_ICONS`), and redrew the toy blocks with A, B, C under the same `blocks` name, so Kids, The children's room, the Ministries page head and the Studio's children icon all pick it up. `scripts/content/ministry-icons.mjs` set six cards: Youth (backpack), Sunday School (chalkboard), Fellowship (plate), Greeters (handshake), Food pantry and outreach (grocery bag), Workdays and grounds (toolbox). The open door is in the picker only._

_2026-10-24: the livestream features from First Baptist Muncie._

**Decision.** Auburn streams on Facebook and plans YouTube, so the live pieces work on Facebook now and
improve by themselves when a channel id is set. A Live now banner above the header on every page,
Home's watch card tag and the phone menu row share one clock (`src/lib/live-service.ts`, worship from
5 minutes before to 80 after, church time). The This Sunday card says where to watch, and names the
coming Sunday's scheduled YouTube stream once there is one. `/api/live-status/` (YouTube Data API,
needs `YOUTUBE_API_KEY`) is ported but dormant. The live link now prefers the YouTube channel's live
page over Facebook when both exist. Detail: `docs/agent/church-data.md`.

_2026-10-24: what visitors and members need, after an audit against two other church sites._

**Decision.** Auburn's newcomer pages already answered more than either reference (a FAQ, service
length, dress, the first-Sunday walk), but the member side was thin. Added as placeholders with For
Jacob notes (`scripts/content/next-steps-members.mjs`): a Next steps page, Youth and Ways to serve on
Ministries with a leader and place ask on each card, When life happens on Contact, Events and
Sermons in reach (the header shows five links: About, Ministries, Events, Watch, Give), and two
Church facts: `phoneTakesTexts` for "Call or text" and `memberLoginUrl` for a footer member
sign-in. Open items in PENDING.md 1x.

_2026-10-24: examples in the shot list. Each "Photo needed" slot now shows a stock example of the shot it asks for (12 Unsplash photos, one Pexels clip for the Last Sunday card, all in `public/shot-examples/`, about 2 MB, credits in its CREDITS.md) under a pinned yellow note with a "How to take yours" toggle, so Jacob sees a finished-looking site and exactly which pictures are his to take. `Shot.example` / `Shot.video` in `src/data/shot-list.ts`; the hero and the watch card draw theirs behind the tag note. The clip respects reduced motion. Removed at launch with `PRE_LAUNCH_NOTES`.

_2026-10-24: the shot list. Every photo slot that held a stand-in (the Facebook pantry, gift-table, building, sign and sanctuary photos; the Unsplash hero and Last Sunday poster) or sat empty now shows a yellow "Photo needed" box naming the photo we want, so the preview doubles as Pastor Jacob's shot list. Code-side only, no data written: `src/data/shot-list.ts` holds the shots (keyed by page and block heading) and decides when a slot shows one (before launch, while empty or a stand-in: an `fbca-fb-*` or `stand-in-*` upload or an Unsplash asset); `ShotRequest.astro` draws it (a frame in a picture slot, a pinned note over the hero and the Last Sunday card); the For Jacob pill lists the same shots. Open loop: PENDING 1x, the shot list._

_2026-10-24: eight belief icons for What we believe. Drawn in Gemini in the stone-icon style and the site's five icon colours (navy, navy mid, navy pale, auburn, auburn dark), traced as drawn into masters in `brand/icons/` (crown, cross, dove, cracked heart, broken chain, cup and loaf over waves, church, clouds with light), printed by `node scripts/print-icons.mjs`, and added to `STONE_ICONS` in `src/lib/stone-icons.ts`, so every stone-icon picker offers them. `scripts/content/belief-icons.mjs` set the icon on each of the page's nine cards (The Bible keeps the open Bible). The page's For Jacob note asks him to flag any picture that says the wrong thing._

_2026-10-24: the building sketch redrawn from the real site. The first sketch put the road sign and cross on the wrong side and gave the long wall five narrow windows; the redraw (Gemini, from street and aerial photos, the first sketch as the style reference) has the four tall windows, the white base, the portico with steps and the ramp to the right, and the steeple on the front gable. Nathan chose the building only, no road or sign, since Gemini kept misplacing the sign. `node scripts/brand-sketch.mjs` regenerated the webp (43 KB); the walk opener's door pin moved to the new doorway._

_2026-10-24: the pre-review pass (from a portfolio critique, 6.5/10 before it), and two of Jacob's named pages._

**Decision.** Before Jacob reviews the preview: Home's hero shows the church's own sanctuary photo (its Facebook page; hotspot on the "Jesus > Everything" banner) in place of a stock stand-in, with a two-line placeholder welcome and a dot in the kicker; an empty picture slot shows the brick-cross print on the Stone tint, shorter than a photo slot; the For Jacob pill moved bottom right and smaller (it covered left-edge text), with room under the footer bar so it never covers Privacy policy or Back to top; icon cards share one icon height (the Ministries titles drifted 12px) and What we believe's one stray icon is gone; Plan your visit's head has the map-pin and one intro; empty states are quiet cards; Journal's category row needs two categories; FAQ opens with the section marker; ten shadow recipes became three tokens; the Other ways in icons grow a little on hover. The walk map's outside follows the aerial and street photos (lot across the front and down the west side, the drive on the east, the sign at the east corner by the road, doors facing the road, annex at the back); its rooms are still a guess. New Studio pages `/prayer/` (a prayer-mode form: never stored, name optional, opt-in sharing) and `/events/` (the weekly rhythm and the Church Trac events), in the menu and the footer's Belong column (`scripts/content/prayer-events.mjs`, `scripts/content/pre-review.mjs`).

_2026-10-24: the building sketch back in the footer, faint (16%, 12% on one column) behind the top area at the bottom right, so the compact footer keeps its height; and the phone, now set but unconfirmed, shows only where it can carry the "To confirm" tag (the footer and Contact), not in the menu or Home's header line until `phoneConfirmed` is ticked._

_2026-10-24: the church phone, (513) 863-3500 (the church line on its earlier website and local listings), set in Site settings with `phoneConfirmed` false by `scripts/content/church-phone.mjs` under the write protocol; it shows with the "To confirm" tag and stays out of the JSON-LD until the church ticks the box. An earlier run the same day set a personal number by mistake; this replaced it._

_2026-10-24: the church's TikTok (@auburn.pastor, its bio names the church and address) added to Site settings > Social links after Facebook, by `scripts/content/social-tiktok.mjs` under the write protocol (document and dataset backups outside the repo, dry run, apply, `audit:data` clean). The footer draws it as an icon button beside Facebook._

_2026-10-24: a compact footer._

**Decision.** The footer was 1,523px on desktop and 1,646px on a phone, a third of a page. Nathan picked the compact option from three mock-ups: the display-size tagline and its line, the building sketch and the full-width brick "Auburn" signature are gone; the mark, the two buttons and the link rows share the left column beside the This Sunday panel (726px desktop, 1,224px phone; on one column the panel follows the buttons). The buttons stay as the closing invite on the pages that have no band of their own. The Studio's "Footer: the line under the big heading" field (`footerInvite`) is hidden, not removed, so its stored value is never offered for "Remove field"; the `tagline` field's help now says it shows in the menu. The repeated church name under Get in touch is gone (the bottom bar carries it).

_2026-10-24: checked live after the standardising pass merged._

**Decision.** Live builds from the church's real content, which the CI snapshot does not carry, and it showed two misses. A section an editor adds to Home below the board (the live "Meet Pastor Jacob" text-and-picture band) got none of the board grammar, which was scoped to `main:has(.board-head)`: a 24px gutter, a cream ground on white, 140px under its rule, and the arch the inner pages drop. The scope is now `main:is(:has(.board-head), :has(> .hb))`, and such a section paints no ground of its own on Home. And the brand's `cards: soft` layout gave every `.card-lift` card a 14px corner (globals.css), with the standalone sermon art on the inner 14px too; both are the 20px card corner now.

_2026-10-24: one scale for type, corners, buttons and spacing._

**Decision.** A computed-style audit of every route at 375 and 1280 px found about a hundred distinct font sizes, card corners of 12 to 22 px, section H2s at four sizes and three line heights, form fields at 8 px beside 10 px buttons, a 52 px hero button pair, three hand-rolled buttons (Contact's scheduling link, the email page's Unsubscribe, the newsletter's Subscribe), and FAQ questions rendering at 16 px because tailwind-merge dropped `text-h3` as a colour. All of it now reads from tokens at the top of `auburn.css` (`docs/agent/design-tokens.md`); Tailwind's xs/sm/base point at 13/15/18 px. Display type (the masthead, brick H1s, 404, countdown) was left as designed. Home's sections padded only their foot, so a heading under the hero's brick sill or the navy belong band sat on its edge; every Home section now pads its top with `--hb-rhythm` (`--spacing-section-md`), and pads its foot too before a tinted band. On the inner pages a section now ends on its padding, not its last paragraph's margin (gaps between sections were 163 to 189px, now 163 to 165), and the Watch band lost its own edge lines, which doubled the board rule. A further sweep the same day covered every block on `/styleguide/sections/`, pages that only exist with content (built from a throwaway local snapshot with a sermon, a series, a post and an issue), keyboard focus, hover and press, the open menu and search, 768 and 1024, and tap targets. It fixed stats labels at 9.9px, `rounded-md` on content cards and photos, a logo strip hiding its first logo, a lone board rule under an empty block, the sermon facts list flush under its summary (`.c-facts { margin: 0 }` beat `mt-l`), journal body headings at full section size, the starter's 4% paper grain showing as a darker band down a post, three looks for the "To confirm" tag, focus rings at 2, 3 and 4px offsets (now one: 3px, offset 3px, white on the hero photo, outside the FAQ question), presses that only some buttons had, three-across grids at 768 (now from 64rem), and 138 links under 44px on a phone (0 now, with the card 82 hit area).

_2026-10-21: the letterforms went brick (docs/design-directions/2026-10-21-brick-path/, sheet 13)._

**Decision.** The Auburn Stone letterforms (Young Serif split into pebbles, a webfont) are replaced by build-time SVG. `scripts/lib/brick-letters.mjs` draws a word as treatment A (each Young Serif glyph clips a running-bond field, every fourth letter in auburn) or treatment B (the word cut out of a stepped wall). The glyph outlines and kerning are baked into `scripts/lib/brick-font.generated.mjs` (`npm run gen:letters`), so the generator reads no files and runs in the Worker too. `StoneHeading` draws one SVG per word so a title still wraps, keeps the clean text in an aria-label plus a hidden copy, and puts the preview's stega run back after. The masthead, footer signature and share cards use A; the 404 headline and the sermon art with no picture use B. The Auburn Stone preload and `@font-face` are gone; the font file stays for the Studio banner lettering.

_2026-10-19: CI builds from a pinned content snapshot (starter card 138): `ci/sanity-snapshot.ndjson.gz`, `scripts/snapshot.mjs`, a daily non-blocking `live-watch.yml`._

_2026-10-19: Auburn's own tours and Quick update jobs on card 137._

**Decision.** The Phase A tour data became `src/sanity/studio-tours.ts` (pastor and staff first-run tours, Home and Quick update screen tours, three editor walk-throughs, a What's new entry), using the kit's anchors in place of the `needsHook` stops. Quick update gained a bulletin job (a `create` job with a PDF box, since the bulletin is a new download each week), Messages and RSVPs link tiles and a Send the newsletter tile that opens the Newsletter list, so the test-first send is unchanged. `guides/tours.ts` keeps only the video scripts. No new pictures or videos: Auburn is not launched.

_2026-10-19: the Studio teaches itself: tours, clips, Quick update jobs as data (PORTS card 137)._

**Decision.** The card 106 tour becomes a spotlight engine whose steps are plain data in each site's `src/sanity/studio-tours.ts`, anchored to the kit's own `data-tour` hooks and to a short, documented list of Sanity selectors; a missing anchor centres the popover rather than failing, so a Sanity rename degrades a tour instead of breaking it. A welcome and a dated What's new open once per person from localStorage and open nothing when storage is blocked. Quick update gains six job kinds declared as data, so a site covers its weekly jobs without writing save code; edits write the published copy and any open draft together so they never drift. Guides play the site's own clips from a registry by key, poster first. The recorder and the screenshot script drive the local kit harness with writes refused and the avatar and names covered. Background music is optional, mixed at a quiet bed, and never committed: the repos are public and the track's licence is not theirs.

_2026-10-19: Home's Visitors card reads Google Analytics 4, and a Search Console card (PORTS card 136)._

**Decision.** No Google key in any site Worker: the studio's own Worker, studio-status, already holds the read-only
service account, so it gains a `SiteData` RPC entrypoint and each site binds to it (`SITE_DATA`, `SITE_DATA_KEY`). The
site builds the report bodies and maps the answers onto the same shape the Cloudflare source makes, so the card draws
either. `ANALYTICS_PROVIDER` picks the source; unset, Cloudflare wins when it is set up, so no existing site moves.
GA4's own AI Assistant channel feeds the AI assistants group, with the source names as a fallback. Search Console is
its own card under Visitors, hidden until set up, reading 28 days that end three days ago because Google's search
figures lag. A refused key says "finish connecting Google" and nothing more. The in-Worker JWT sign-in, built first,
stays as a tested optional fallback for a site outside the studio's account. Fixtures, a mock binding and a throwaway
key in the tests; nothing calls Google.

_2026-10-19: the Studio covers the pastor's whole week (studio-plan.md)._

**Decision.** `docs/agent/studio-plan.md` maps each weekly, monthly and seasonal job to the Studio surface that serves it. Quick update gained three phone jobs (an event notice, a short news post, starting the week's newsletter, which is saved and never sent from there); the bulletin, which needs a file box Quick update does not have, replaced "Edit the menus" on Home's big buttons. The Site Guide opens on a new "Every week" category with four new guides and six more "How to" field chips. New screenshots and videos wait for launch, when the content is real; tours and video scripts are written as data in `src/sanity/guides/tours.ts` for the shared tour pieces (starter card 137). Sermon, post and newsletter web addresses now always keep their date (`datedSlug`), so a long title can no longer make two the same.

_2026-10-19: Home's banner look is a style slot, not site CSS (PORTS card 135)._

**Decision.** Five sites restyled Home's banner with CSS files that selected the kit's class names and Sanity's `data-ui` markup, so a kit rename would have switched their looks off without a failing test. The look is now data in `kitConfig.homeBanner.style` (eyebrow, greeting, title, the button's shape and colours, the background, the motif's place, a stamp), checked for contrast and for anything that could break a stylesheet, and the only markup a site may select is a short documented set (`data-hb-part` names, `data-hb-*` attributes, `--hb-*` variables) that a unit test holds. It lives in `kit.config.ts` beside the banner's other fields, not in `brand.config.json`, because a banner's fonts and button are not devices the whole Studio shares and a TypeScript type catches a wrong key. With no style set the banner is unchanged. The five sites' rules are written as migration recipes in studio-kit.md.

_2026-10-19: a "How to" beside fields, and icons on every field group (PORTS card 134)._

**Decision.** A field the guides config names (by field name, or by schema type) gets a quiet "How to" chip after its
description that opens that Site Guide section in a dialog; every other field is left exactly as Sanity draws it, and
the lookup is cached so the form does not slow. Field-group tabs take their icons from `brand.config.json` alone. The
branded heading inside the sign-in card stays undone: sanity 6.19 offers it only through a custom auth store, which
loses Sanity's own expired-session and CORS screens.

_2026-10-19: Studio polish, Home's ways-in tiles (PORTS card 133)._

**Decision.** Home's job tiles use a 260px minimum so the dashboard column holds three across at most, and a tile's art sits top left beside its title instead of floating at the middle. A title wraps to two lines, not three.

_2026-10-19: real Studio screenshots in the Site Guide (PORTS card 130)._

**Decision.** The guides that most need a picture now show the church's own Studio, captured signed in on the live site,
with numbered stones, rings and arrows on the real controls. A guide asks for a picture by key and
`src/sanity/guides/shots.ts` holds the eight captures (`studio-tabs`, `home-tiles`, `home-live`, `edit-page`,
`publish-button`, `quick-update`, `live-preview`, `checkup`) as WebP files in `public/guide-shots/`, each cropped, with
the account avatar and the greeting name covered. They sit in "Start here: how this all works", "Change the words on a
page", "What Home in the Studio shows you", "Quick update from your phone" and "Before you publish". Those last three also
gained a few lines of text so the words match what the pictures show (the tiles, the Sunday checklist and "Is it live?",
the fourth Quick update job, the Checkup). The unit test `guide-shots.test.ts` checks the files, the alt text and the marks.

_2026-10-19: the Studio design pass, part two: Home, Post a photo, the tour, the splash and offline page (PORTS card 132)._

**Decision.** A finished step is laid only in the calm mark colours (`look.calm`), so "On the website" is never the
warning colour, and a step not yet done is the same hand-laid stone outlined in its colour rather than a circle. Home's
ways in are tiles with the colour edge and the site's art; Coming up rows carry a date on a stone; Recent edits and
Pick up rows carry the type's art; Visitors is a display-font figure over bars in the calm colours; the newsletter and
RSVP cards match. Post a photo is a three-stone path, the tour has a stone trail and a lettered banner, the splash lays
the path while the Studio loads and the offline page shares it (with the last stone not yet laid). `restore` is a
meaning of its own. The Section Look radio draws each look as a small section in the site's devices. The last kit spinners are the
laid-stones loader.

_2026-10-19: eight more stone icons for the Studio (help, restore, quick, mail, settings, trash, calendar, palette)._

**Decision.** Six more meanings now draw stone art in `src/sanity/brandIconArt.tsx`: help, quickUpdate (the quick-update tool), message (messages and the newsletter), settings (Site settings and the settings and meta groups), trash (the Trash) and publishing (the scheduling group, drawn as the calendar), plus brandKit as the palette. They were generated in Gemini and vectorised faithfully. The restore (undo arrow) stone is in `src/assets/brand/` but not mapped: no meaning key stands for it yet, because the guides' `restore` and `bolt` are glyph names, not meanings.

_2026-10-19: every Studio surface in the design language, first pass (PORTS card 131)._

**Decision.** The Studio's middle now draws in card 128's language instead of plain @sanity/ui. Tool headings carry the
site's rule, art and display type; Home's cards are white cards with a marker and a display-font title; findings are
white cards with their severity along the left edge, grouped "Needs doing / Worth a look / Good to know", with an
all-clear that lays three stones over the motif; the weekly checklist is a path whose stones are the checkboxes; "Is
it live?" and the navbar line are three stones (Saved, Building, On the website); Quick update has art tiles and a
done screen that shows the path laid so far; a prayer request in Messages is a gentle sky callout. The pieces are
presentational (`kit/ui/surfaces.tsx`) so a dev-only bench can draw them with made-up data. The kit stylesheet now
goes into the page once instead of once per card. Severity is always words as well as colour; every new colour pair
is in the contrast gate.

_2026-10-19: eight stone icons for the Studio (guide, page, camera, home, eye, search, link, checkup)._

**Decision.** Eight more meanings now draw the brand's stone art in the Studio: guide, page, image, home, preview, search, link and checkup, in `src/sanity/brandIconArt.tsx` and `src/assets/brand/stone-icon-*.svg`. They were generated in Gemini and vectorised faithfully, with no redrawing. `page` replaces the building-blocks stone it used before; `pages` and the section meanings keep theirs.

_2026-10-18: the Studio's design language and a redesigned Site Guide (PORTS card 128)._

**Decision.** The Studio now has a small design language the site's brand drives: a marker, a stone shape, a connector,
three callout hues, a motif and optional lettering, set in `brand.config.json` `studio.look` and resolved to light and
dark tokens that hold AA text and 3:1 marks. The shared pieces live in `src/sanity/kit/ui/` for later surfaces. The Site
Guide is redrawn in it: a banner and a featured "Start here" on the index, a rule and marker per section, stones for
steps, and note, tip and careful callouts, with annotated screenshots available. Callout markers keep the brand's true
hue and take a darker outline for contrast (a first pass darkened the fill and the gold went brown). Guide icons are
meanings now, not emoji.

**Why.** The guide is what editors read most, and it read as documentation pasted into a form. A vocabulary also stops
each new surface rebuilding its own look.

**Left open.** Real screenshots for GuideShot, art for guide meanings with none, a signed-in look at the navbar status
line, and the next card's roughly twenty surfaces (`docs/PENDING.md`).

_2026-10-18: the email backbone: one sender, a newsletter with double opt-in, RSVPs (PORTS card 127)._

**Decision.** Everything the site emails now goes through one module (`src/lib/mail-send.ts`) with two providers
behind it, Cloudflare Email Sending and Resend, picked by a Worker setting; with neither, every piece says "not set up
yet". The contact form sends the same message through it. One D1 database (`CONTACT_DB`) now also holds newsletter
subscribers (address, status, timestamps only), the send log with a per-person claim that makes a second send to anyone
impossible, and RSVPs. A Newsletter document is sent from the Studio ("Send a test to me", "Send to everyone", in
batches); an RSVP section on any page takes replies with capacity and a waiting list decided in one SQL statement, and
the Studio's RSVPs tool lists them with a CSV download. A provider-hosted list was weighed and left out: one more
account and a second home for people's addresses.

_2026-10-18: section looks and a photo viewer (PORTS card 124)._

**Decision.** Editors can pick a section's look instead of a colour. The five content blocks (text, image + text,
gallery, quote, video) carry a `look` radio: Standard (the white board), Feature (the church blue with white text) and
Stone (the pale stepping-stone tiles with dark text). There is no Quiet look here: the board is already white.
SectionRenderer's cadence resolves the look with the neighbours in view, so two of the same look never touch and a
Feature never touches a dark band; every surface is a measured AA pair (Stone measured on the darkest gap in the tile). Rule 9 now allows that
one enum and still forbids free colour fields, and the gate test says so. Unset means Standard, so no page moved
(parity). Gallery photos, the photo section and journal post photos now open a full-screen viewer (native `<dialog>`, no dependency):
caption and position, arrows and swipe, Escape, a focus trap and focus return, reduced motion respected, and with
JavaScript off each photo is a link to the full-size picture. A Squarespace-style free background picker was weighed
and left out: it is how a site drifts.

_2026-10-18: the Studio on a phone, "Post a photo", and earlier versions from the nightly backups (PORTS card 125)._

**Decision.** `/studio` installs to a phone's home screen: its own manifest (`/studio/manifest.webmanifest`, scope
`/studio/`, standalone, the site's name and icons plus a padded maskable one, the Studio's navy and paper) and a small
service worker scoped to `/studio/` that keeps only the hashed code files, icons and an offline page ("You're
offline"). It never stores a Sanity answer, a login or anything from `/api/`, and fetches the boot page fresh every
time. Quick update gains "Post a photo": camera or gallery, a required description, into a gallery on any page or a new
post, saved as a DRAFT only (the editor presses Publish), with the photo redrawn smaller and without its EXIF location.
Every document gains an "Earlier versions" panel that reaches the last 14 nightly backups: the Worker
(`/api/studio/earlier-versions/`, same origin, a signed-in editor, rate limited) starts `restore-doc.yml` with the
existing deploy token, CI decrypts and either lists which fields differ (names and list lengths only, because public
run logs are public) or writes ONE draft after a dry run, with `NCS_PRODUCTION_WRITE` on that one step. Weighed and
left out: decrypting in the Worker (it would need the passphrase and a backup can exceed a Worker's memory), and a
network-first-with-timeout shell (a stale boot page can point at code a later deploy removed).

_2026-10-18: visitor site search and share buttons (PORTS card 126)._

**Decision.** Visitor search is on for this site (`site.search.enabled`). Pagefind 1.5.2, pinned as a
devDependency, indexes the built HTML straight after `astro build`, main content only, skipping noindex pages; the
index ships as static files under `/pagefind/`. A round search button beside the Menu pill and a row at the top of
the night menu open a native dialog styled from the theme tokens, with type filters, dates and sermon passages,
keyboard movement, a live result count and friendly suggestions when nothing matches. Nothing loads until search is
opened. Share buttons (Facebook, X, email, copy link, and the phone's share sheet) sit under every sermon, sermon
series and news post in the outline button style, as plain links with no third-party code. Pagefind's own UI was
left out: heavier, its own look.

_2026-10-18: writing help, "Before you publish" and AI visitors in the Studio (PORTS card 123)._

**Decision.** Three editor features that hosted site builders now ship. "Suggest" buttons under the Google
description, photo description and summary fields, and "Improve this paragraph" in rich text, ask a new Worker route
(`/api/studio/ai/`, guarded like deploy-status, an hourly limit per person) that calls the Claude API with a plain fetch
in the site's own voice; the editor accepts, edits or ignores every suggestion, and nothing is written or published by
it. Without the `ANTHROPIC_API_KEY` secret the buttons do not appear. A "Before you publish" document panel shows the
Checkup's findings for the open document as it will be once published, by running the Checkup's own rules with the
draft swapped in, with a "Show me" per field; it blocks nothing. Two new Checkup rules: example text left from a page
template, and stale or template `llms.txt` files. The Visitors card gives AI assistants (ChatGPT, Perplexity, Copilot,
Gemini, Claude and others) their own source group with a week-on-week count. No new dependency.

_2026-10-18: custom code, safe by default (PORTS card 121)._

**Decision.** Editors can paste a widget (a countdown, a sign-up gadget, a map, something an AI wrote) into the block
now called "Custom code or embed". Pasted code runs in its own box by default: an `srcdoc` iframe sandboxed without
`allow-same-origin`, so it gets an opaque origin and cannot read the site's cookies or localStorage, where the
embedded Studio keeps a signed-in editor's session, or touch the page. The box sizes itself (a height message the
parent checks by source, origin and shape, then clamps), and a base stylesheet gives it the site's fonts and light
colours. Before this, embed code was `set:html` straight into the page. Two deliberate opt-outs keep that power for
trusted providers: a "Runs directly on the page" switch on the block, and "Code on every page" in Site settings (head
and end of body, never on /studio or /preview). The Checkup lists both while they are in use. Field names are
unchanged (rule 1); `runsOnPage`, `headCode` and `bodyEndCode` are new. The "not both URL and code" check now reads
the block (`context.parent`) instead of the document, so it finally fires. A full CSP was weighed and left for later:
it would not stop same-origin script reading localStorage, which is the actual risk here.

_2026-10-18: hidden pages, password pages, and link and heading checks in the Checkup (PORTS card 122)._

**Decision.** "Hide this page from Google and the menus" now also keeps a page out of the menus, the menu picker and
site search. Password pages are a separate type, `privatePage` (Pages, Private pages), stored under a private id path
because the dataset is public (a password on an ordinary page would leave its words readable over the API), served
at `/private/<slug>/` by a server-rendered route with a hashed password, a signed cookie and a rate limit, and never
built. The Checkup gained dead external links (from the weekly link check), internal links to missing pages, skipped
headings, vague link words, long Google text, pages nobody can reach, and private-page guards. Detail and the
security note: `docs/agent/private-pages.md`.

_2026-10-18: custom code, safe by default (PORTS card 121)._

**Decision.** The pastor and editors can paste a widget (a VBS countdown, a sign-up gadget, a map, something an AI wrote) into the block
now called "Custom code or embed". Pasted code runs in its own box by default: an `srcdoc` iframe sandboxed without
`allow-same-origin`, so it gets an opaque origin and cannot read the site's cookies or localStorage, where the
embedded Studio keeps a signed-in editor's session, or touch the page. The box sizes itself (a height message the
parent checks by source, origin and shape, then clamps), and a base stylesheet gives it the site's fonts and light
colours. Before this, embed code was `set:html` straight into the page. Two deliberate opt-outs keep that power for
trusted providers: a "Runs directly on the page" switch on the block, and "Code on every page" in Site settings (head
and end of body, never on /studio or /preview). The Checkup lists both while they are in use. Field names are
unchanged (rule 1); `runsOnPage`, `headCode` and `bodyEndCode` are new. The "not both URL and code" check now reads
the block (`context.parent`) instead of the document, so it finally fires. A full CSP was weighed and left for later:
it would not stop same-origin script reading localStorage, which is the actual risk here.

_2026-10-18: Studio brand polish._

**What changed.** The stone icons fill their list tiles (inset 0 in brandIconArt.tsx; each file is already cropped to its art). The About page shows the church mark (aboutPage maps to the overview meaning, drawn with the full-colour mark). The Home banner strips draw the mark green run in a lighter #5E9B6B so it reads on navy; every other stone path keeps the mark six colours.

_2026-10-18: the Studio's edges: its own /studio page, the church's words, a wordmark (PORTS card 120)._

**What changed.** `/studio` is now the site's own page (`src/pages/studio/index.astro`) instead of @sanity/astro's:
the tab says "First Baptist Church of Auburn" with the church's icon from the first byte (no "Sanity Studio", no red
S), and while the editor loads the page shows the church's mark, its name in Young Serif and the stone path on the
Studio's own paper or dark ground, so there is no white flash. The sign-in card says "Sign in to update the church
website"; the signed-out notice and the user menu use plain church words ("Invite someone from church to edit"). The
navy top bar shows the white "First Baptist / Church of Auburn" wordmark beside the square icon on wider screens.
Settings: `src/sanity/studioEdges.config.ts` and `src/sanity/StudioSplashMotif.astro`. astro.config no longer sets
`studioBasePath`; `applySiteFavicon` is no longer called.

_2026-10-18: the stone icons across the Studio, and a picture on every list row (PORTS card 119)._

**What changed.** The eight stone icons from the brand kit now stand for what they mean all through the Studio: the
Bible for sermons, series and downloads, the clock for service times and the church facts, the coffee cup for notices
and news, the giving hand for giving and the people who serve, the map pin for the address and the newcomers'
questions, music for the podcast, praying hands for prayer and the forms, and the blocks for pages and sections. They
show on the desk, on the document types (lists, search, the create menu), on field-group tabs, on page templates and
on the tools in the phone sidebar, drawn exactly as in the kit. Every list row has a picture: its own photo when it
has one, else its stone icon on a small tile (a stone-coloured tile in dark mode, where the navy and green stones
would sink into a navy one). Subtitles say the date and status plainly: "Sun, Nov 8, 2026 · John 10:1-18" for a
sermon, "Mon, Nov 9, 2026 · Bulletin" for a download, "Shows until ..." for a notice. Art: `src/sanity/brandIconArt.tsx`;
which type means what: `brand/brand.config.json` `studio.icons`.

_2026-10-18: Home opens on a branded welcome banner (PORTS card 118)._

**What changed.** The plain text at the top of the Studio's Home is now a navy banner, the same colour as the top
bar: the date, "Good afternoon" with the editor's name in gold, "First Baptist Church of Auburn" with "Auburn" in
Auburn Stone (white, water and gold letters, as in the footer signature), the reassurance line and a View the website
button. The church's full-colour mark sits on a cream disc, and the stone path runs along the foot from the water to
the red cross, every stone rounded (the share card's filters). Settings: `homeBanner` in `src/sanity/kit.config.ts`;
the stone strips are `public/studio-banner/stone-path{,-phone}.svg`, written by `npm run gen:stones`.

_2026-10-18: the Studio's safety net (PORTS card 117)._

**What changed.** Four tools modelled on the Theology Matters WordPress admin. A **morning change note**: every day at
about 6 AM Eastern, `change-note.yml` lists what changed in the Studio in the last 24 hours (who, what, which page,
Studio and live links) as a GitHub issue "What changed on <date>", which GitHub emails to whoever watches the repo;
quiet days post nothing. **Share a preview**: a private link to one page's draft that works for 1, 3, 7 or 14 days
with no login, can be stopped, is noindex, and is signed on the Worker (`SHARE_PREVIEW_SECRET`), never a Sanity
token. **Messages**: the forms' submissions from D1 with New / Needs a person / Replied / Spam, prayer requests shown
only as "one arrived", nothing personal in Sanity; it says "Forms are not set up yet" until the forms are on.
**Table views** of sermons, downloads and people beside the normal lists.

_2026-10-18: the Studio reads as the church's own admin (starter PORTS card 116)._

**What changed.** The Studio now opens light for a new editor (the Appearance menu still switches and remembers), on a
warm paper, with the top bar in the church's deep sky navy (#1B4A75) in light and dark, and it really loads Young Serif
and Familjen Grotesk (`src/sanity/studioFonts.css`) instead of falling back to system fonts. Headings stay at Young
Serif's one weight. Body text, H2, H3 and quotes in rich text fields are edited in the site's fonts at a reading size.
Publish and the other solid status buttons are one step deeper in light mode, so their labels read at AA. The colour
gate checks every tone in both appearances, on the Studio and the top bar. No new packages. The paper is derived from
the site's white; `studio.paper` in brand.config.json can set it (for example the cool `#F3F6F9` ground-soft) if the
cream reads too far from the site.

_2026-10-18: the Studio Home dashboard (PORTS card 115)._

**What changed.** Home now reads like the WordPress dashboard on the studio's other sites: today's date above the
greeting; "Coming up" for pages set to publish by themselves; a Fix-it list naming each page that needs a picture
description, a Google description or a fact confirmed, each with an Edit button (the Checkup's own rules); a Visitors
card with the week's visits, a four-week chart, the most-read pages and how people found the site (Cloudflare Web
Analytics through `/api/studio/visitors/`, signed-in members only; it says "not set up yet" until Nathan adds the
token, PENDING 1l); a "Your pages" card with every page in the menu's own words; and a "Watch how it is done" row that
appears once a guide has a video. A new guide, "What Home in the Studio shows you", explains each card.

_2026-10-18: links in text accept addresses on this site._

**What changed.** The link in the privacy policy, question answers and News posts used Sanity's default URL check, which only accepts full https addresses, so the privacy policy's own link to /contact/ (written by visitor-audit.mjs) blocked Publish with "Not a valid URL". Those four link fields now accept a page on this site (/contact/), https, http, mailto: and tel:, and say so in the field help. Found by Nathan in the Studio.

_2026-10-18: fixes from the first signed-in Studio walkthrough._

**What changed.** Releases and Scheduled Drafts are switched off in `sanity.config.ts` (paid features that only showed an "Upgrade to unlock" screen; scheduling is the site's own "Publish automatically at"). The Content panel's inner "Content" list is now "Questions, notices and forms". "Privacy Policy Page" reads "Privacy page". "SEO title" and "SEO description" read "Google title" and "Google description" on every page type except the PORTABLE `_seoFields.ts` (starter first). The Home "Add a page" card no longer lists four templates. The "After Sunday: name the message" guide is retired: "Add Sunday's sermon" replaced it, and Home's help panel points there. Checked signed in: Home, the checklist, the template picker, the section picker, saved sections, Sermons, People and Downloads start panes, Quick update and Checkup.

_2026-10-18: the Studio remembers (PORTS card 111)._

**What changed.** For the pastor editing alone on Sanity's free plan. **Scheduled publishing** is ready:
`publish-due.yml` runs every half hour, reads `SANITY_API_WRITE_TOKEN`, skips cleanly without it, and starts a deploy
after it publishes; "Publish automatically at" is now on notices, posts, sermons and downloads as well as pages. **A
failed deploy says so**: `/api/studio/deploy-status/` reads `deploy.yml`'s newest run from GitHub (Worker secret
`GITHUB_DEPLOY_TOKEN`, var `GITHUB_REPO`), the status line and Home say "The last update didn't go through. Nathan has
been told." with Try again, and `deploy.yml` opens a `deploy-failed` issue so he is. **Undo from earlier in the week**:
`npm run restore:doc -- <id>` puts one document back from a nightly backup as a draft (dry by default, rule 16's
gate), plus a Site Guide entry telling the pastor to ask. **Sunday checklist** on Home: sermon, bulletin, news and
notices tick themselves, "Checkup is clear" too, and "Check this week's events in Church Trac" is ticked by hand on a
`studioWeek` document per week. **Quick update**, a phone tool with three forms (a notice with a last day, Sunday's
sermon link, a change or cancellation this week); builders in `src/lib/quick-updates.ts`, tested. **Alt text
everywhere**: every image field goes through `imageWithAlt()` (`schemaTypes/_imageWithAlt.ts`), still `type: 'image'`,
hotspot on, a required "Description of the photo" on content photos and a warning on logos, share images and hidden
legacy fields; no field removed or renamed. **Empty lists** the pastor uses explain themselves with "Create the first
one". New guides: "Undo a change from earlier in the week", "Publish something later, by itself", "Quick update from
your phone", "The Sunday checklist"; the guides now name Nathan.

**Not done here.** The two secrets (PENDING 1k) and every signed-in check. The starter carries the PORTABLE half
(draft PR first, per the marked-file order).

_2026-10-18: the section library brought up to Home's standard (block polish)._

**What changed.** The 21 church sections and the four collection blocks now use Home's own objects,
so a page built from blocks reads as the same hand-made site. No schema or field changed. Shared:
section H2s in the everyday deep sky (as the sermon archive's); `ChurchBand` gained `beside`
(heading in the split's text track, the object in the narrow track) for the countdown, newsletter,
calendar and form blocks; hand-laid stones in the walk's four shapes (`.cb-stone--0..3`, soft on
every side). Per block: **service times** on the This Sunday card's deep stone ground, a column per
day; **timeline** a gold stepping-stone rail with round pebble stones, the year in its own column
and a photo beside the words at 1024+; **countdown** the number on the deep stone card beside the
words; **giving** and **contact details** on Home's "Through the week" board with stone icons
(praying hands, map pin, giving hand); **Bible verse** on a green stone panel with a gold quote, as
the pastor's welcome on Home; **events** in the sermon rows' grammar; **progress** a path of twenty
gold brick stones; **accordion** a stone toggle that turns gold when open; **beliefs**, **columns**
and **link cards** led by one gold step, link cards with Home's lift; **affiliations** an initial on
a deep stone until a logo is uploaded; **live stream** the play card on the navy stone ground;
**newsletter** and **calendar** on a pale sky stone panel. Collections: **SermonArt** with no
picture is now series art (one of three stone grounds picked from the series title, the book in
Auburn Stone with white, sky and gold letters like the footer's Auburn, sized to its length); series
cards lift on hover; a person with no photo gets their initials in Auburn Stone on the pale sky
stones; the bulletin box is led by the gold steps; a series page with no picture shows its stone art
beside the sermon count. New generated tiles `tile-green.svg`, `tile-navy.svg`, `tile-sky.svg`
(`npm run gen:stones`, the same Voronoi stones as `tile-deep.svg`). Parity: every built page's HTML
is unchanged except the shared inline CSS, which lost the 357 bytes of `ServiceTimes.astro`'s
scoped style now that only `/styleguide/church-data/` uses it. Insert-menu thumbnails re-shot.

_2026-10-18: church page templates and seasonal saved sections._

**What changed.** The "new page" menu grew from five starting points to 39, in seven groups
(Visitors, About us, Ministries, Life events, Seasonal, Sermons and news, Blank). Sanity's menu has
no headings, so `sanity.config.ts` shows each as "Group: Title" (`templateMenuTitle`) and the list
is kept in group order. Every template is a sequence of existing blocks with warm, plain copy: lines
only the church can supply (names, dates, rooms, claims about how something is run) start
"Example:", generic true sentences are left plain, and service times, address, phone, giving and the
live stream come from the Church facts blocks, never typed. Verses are typed in the King James
Version. The builders moved to `src/sanity/templateBlocks.ts`. Twelve seasonal and one-off
**patterns** (Easter, Christmas, Homecoming, Revival week, Trunk-or-treat, Thanksgiving meal,
Building fund, Anniversary year, Snow Sunday notice, Lottie Moon, Annie Armstrong, Memorial for a
member) live in `src/sanity/sectionPatterns.ts`; the Seasonal templates reuse them, and
`scripts/content/seed-section-patterns.mjs` (dry by default, create-only, drafts) puts them in
the dataset where "Insert a saved section" reads them. The Site Guide gained a "Page templates"
category: the refreshed "Start a page from a template" guide, one guide per group and one for the
saved sections. The template tests now also check copy (no em-dashes, AI-tell words, UK spellings
or prices), schema limits, stone icon names, group order, and that a fresh page trips no warning
but "example text". The "Phone, email, giving" guide's emoji icon became `info`.

**Not done here.** Sermons landing: `/sermons/` already is one, so there is no template for it.
No new blocks were needed. The dataset write is queued in PENDING 1j.

_2026-10-18: sermons, people and downloads._

**What changed.** Three collections the pastor keeps himself. **Sermons**: `sermon` (title, date,
service, passage, preacher from the people list or a guest name, series, summary, video link,
audio file, notes file, picture), `sermonSeries` and the `sermonsPage` singleton (page head,
passage translation, podcast name, description, category, picture, Apple and Spotify links). Routes
`/sermons/` (latest, every sermon with series, preacher and book filters and "Show more", series,
podcast), `/sermons/<slug>/` (YouTube lite embed, Facebook link-out, audio player, BibleGateway
link, notes, more in the series; VideoObject or CreativeWork JSON-LD), `/sermons/series/<slug>/`
and `/sermons/podcast.xml` (RSS 2.0 + iTunes, only sermons with audio). The book, the passage
link, a series' order, dates and count, and the podcast are derived at build time (rule 15,
`src/lib/sermons.ts`, unit-tested including Apple's required tags). **People**: `person` and
editable `personGroup` documents; the People block replaces "Staff and leaders" (`teamSection`,
unused in the dataset, kept registered, offered nowhere). Email shows only when ticked, a
missionary's place only when unticked; the GROQ leaves both out otherwise. **Downloads**:
`download` (bulletin, newsletter, form, policy, other; expiry date) and `/bulletin/`, always the
newest current bulletin. Four page-builder blocks (`collectionSections.ts`): Latest sermon,
Sermon series grid, People, Downloads list, with thumbnails, in the Media and About the church
groups. The home "Last Sunday" card and the Watch band now name a sermon preached in the last eight
days first, then the YouTube replay, then the hand-typed message, then the newest sermon of any age,
then their own words; with no sermons both render exactly as before (parity 17/18, the 18th being
the sections wall). Studio: Sermons, People and Downloads headings, each opening on a "Start here"
pane (`CollectionIntro.tsx`; People offers to add the usual five groups), a Home quick action
"Add Sunday's sermon" (date = the Sunday just gone, preacher = the person whose role says Pastor),
two This week tasks, two Checkup rules, five Site Guide entries. Local example data:
`COLLECTIONS_FIXTURE=1` builds from `tests/fixtures/collections.json`; nothing was written to the
dataset. The collection styles ride in the site stylesheet (`collections.css`, imported by
`auburn.css`), so no page gains a stylesheet request.

_2026-10-18: the section library and the form builder._

**What changed.** Twenty-one page-builder sections so the church can build any page without a
developer (`src/sanity/schemaTypes/churchSections.ts`, components in `src/components/church-blocks/`
behind one `ChurchBlock` branch in SectionRenderer, styles in `src/styles/church-blocks.css`):
service times, map and directions (reuses `ChurchMap`), contact details, what we believe (Bible
references link to BibleGateway, optional Baptist Faith and Message 2000 link), history timeline,
fold-out questions (inline, apart from the FAQ collection), tabs, Bible verse, a notice with
start and end dates, a countdown, ways to give, progress toward a goal, live stream (Live now from
Service times, click-to-load player), upcoming events from the Church Trac feed with keyword filter,
calendar subscribe buttons (Google, Apple, Outlook, derived from the feed), newsletter sign-up
(reuses `NewsletterSignup`, which gained `hideHeading` and `idPrefix`), our wider Baptist family,
a row of buttons or link cards, text in columns, one wide photo, and a Form section. The photo pair
was not built: the photo gallery set to two across already is one. Derived values (date windows,
days left, dollars, Bible and calendar links, the live window) live in `src/lib/church-blocks.ts`
with tests. Church facts gained `officeHours`.

The form builder: a `form` document (Content > Forms: questions using `formQuestion`, a recipient
key from the new Site settings > Forms list, a prayer mode that warns in the Studio, an anonymous
option, a thank-you line), and `/api/form/` (`src/pages/api/form.ts`), Auburn's own endpoint so the
PORTABLE `/api/contact/` is untouched. It checks answers against the form's questions
(`src/lib/church-form.ts`, tested), stores them in D1 (`migrations/0002_form_submissions.sql`),
emails the recipient whose address comes from the `FORM_RECIPIENTS` secret, and clears a prayer
request's words once its email is accepted. Not switched on yet: see PENDING 1h.

Site Guide: "Sections you can add to a page", "Make a new form", "Prayer requests: what happens to
them", "Put up a notice for a snow Sunday" and "Count down to VBS". Rendered markup of every
existing page is unchanged (parity: only the shared CSS bundle grew, by the library's styles).

_2026-10-18: share images in the church's brand._

**What changed.** The share (Open Graph) cards were navy text in a thin frame on white, the
starter's generic card. They are now drawn by `scripts/lib/og-card.mjs`, site-specific: the
church lockup top left, the page title in Auburn Stone with the mosaic letter colours (deep sky
alone when it needs three lines), and the stone path rising across the foot from the water to the
red cross (a new `og` preset in `stone-mosaic.mjs`, seed 4, with stricter shape limits so no stone is pointy). Home and `og-default.png` carry the
masthead and the Site settings tagline. Picked from three directions (stone path; deep sky with the
This Sunday card ground; an arched mosaic window): the path won on brand (it is the site's own H1
and path) and on long titles, which the arch squeezed to five lines. Titles fit from 120px down to
64px in three lines; the cards are deterministic and rewritten only when their bytes change.
`renderCard({ title, kicker, outPath })` is the reusable call for new collections; journal posts
get their date as the kicker. Seventeen leftover cards from the starter's source site (portfolio,
shop, quiz and the rest) were deleted. `render-og.mjs` (PORTABLE) and `og-theme.mjs` are
untouched and no longer called by the generators.

_2026-10-18: the visitor audit fixes._

**What changed.** From a live audit of the pre-launch site. Church facts gained `emailConfirmed`,
`givingUrl`, `liveStreamUrl` and an optional map pin (`churchAddress.lat`/`lng`), and the resolver
(`src/lib/church-facts.ts`) now hands out the phone, email, Facebook page, live link and giving link,
so the header, menu, footer, Contact and Watch read one source; all hide when empty and carry the
"To confirm" tag until confirmed. The JSON-LD adds the logo, the map pin and the email, confirmed
only. A new `/give/` page (in person, by mail, online) takes the menu's Give link, and every menu
link to it swaps to `givingUrl` once set (`src/lib/give.ts`). Plan your visit names Sunday School
before worship (derived, `earlierSundayLine`) and shows a drawn map card with Google and Apple Maps
links under "Getting here" (`ChurchMap.astro`, no embed, nothing loads until clicked). Every title
uses "|"; `npm run og:pages` now draws a card for every Studio page plus /give/ and 404 (the four
`/[slug]` pages had 404ing OG images) and imports `closeRenderer`, which it called but never
imported. Focus rings are solid `--ring` everywhere (light `#96c3ea` in the footer and the night
menu), the desktop nav links are 32px tall, the 320px header no longer crowds the Menu pill, the
page-head title fits at 320px, Ministries' card titles are h2 when the band has no heading, and the
address reads "Hamilton, OH 45013" everywhere. Data (`scripts/content/visitor-audit.mjs`): the
church's privacy policy and the menu's Give link to /give/.

_2026-10-18: the Studio speaks church._

**What changed.** An audit of the Studio found about forty business-starter leftovers an editor could
see; this removes or rewords them. The desk opens on "Our church at a glance" (`ChurchOverview.tsx`,
read live from Church facts, with "To confirm" flags) and "Brand colors and fonts"; the "Help & Guide"
list, the "Start Here" panels and "Business info" are gone, so help lives in one place, the Site Guide.
`studioNotes` (type, panel, seed row) is removed and its one document retired by
`scripts/content/retire-studio-notes.mjs` (backup, dry run, apply, verify: 0 left). One name per thing,
as on the public site: News and notes and Posts, Questions and Question groups, Notices, Page not
found, Saved sections, Site settings. Section words read "Opening banner", "Small line above the
heading", "Line under the heading", "Closing invitation", "Invitation band", "Staff and leaders". The
founder, story, service-area, guarantee and logo-strip blocks stay registered but no builder or
insert-menu group offers them; the groups are "Voices and numbers" and "About the church". Posts lost
the Before/After and Source card blocks and the "Sourced from" mark (no post existed). Contact hides
the business dropdowns and booking-link fields (the church's own questions replace them; the old
placeholder data stays, hidden), and the roadmap is "What happens after you get in touch". Site
settings: Business type fixed to Church and hidden, the Reviews fields, the satisfaction guarantee and
every visibility switch but News and notes hidden, Pinterest and Houzz gone from the social list, the
header button fallback reads "Plan your visit". SEO help says "Start with the church name or
Hamilton"; the badge reads "Add search text"; guide icons are `@sanity/icons`, not emoji; US
spelling and no em-dashes in editor text. Rendered pages unchanged (parity 17/17 against `main`).
**Left in the starter's PORTABLE files** (fix there, then sync): the "Save a section as preset..."
action label (`saveSectionPreset.tsx`, quoted by `PageBuilderInput.tsx` and `PreviewNavigator.tsx`,
which must match it) and "colour" in `UndoRedo.tsx`. `privacyPage.ts` still has the old wording
(owned elsewhere). The signed-in click-through is `docs/PENDING.md` item 1g.

_2026-10-18: the authoring kit and a Studio that looks like the church's (PORTS.md cards 109 and 110)._

**What changed.** Ported from the starter, with Auburn's own pieces. New pages start from a template: Simple page,
Ministry, Event, Sermon series or Blank page (`src/sanity/pageTemplates.ts`), with every placeholder line starting
"Example:" and a yellow warning on any section that still has one. The "+ Add item" menu opens on pictures of each
block, shot from `/styleguide/sections/` in Auburn's brand by `npm run thumbnails`, the five church blocks included.
Saved sections can hold up to twelve sections and go onto a page as a copy or as a synced section that follows the
saved one (`syncedSection`, resolved in `sectionsProjection()`, expanded in `SectionRenderer` before the cadence); the
same "Insert a saved section" button sits under the Extra sections on Contact, FAQ, News and notes and Privacy. The
Studio is named "First Baptist Church of Auburn", shows the stone mark on the login screen, the workspace and the tab,
and uses the navy primary for buttons, links and focus rings, contrast-guarded by `studio-theme.test.ts`. Home has a
greeting and four quick actions for the pastor's jobs (last Sunday's message, service times, a new page, the menus),
a status line sits under the top bar, and "Help for this page" shows the page check and the right Site Guide entries.
The Site Guide gained Start a page from a template, Reuse a section and Keep a section the same on every page; Add a
page and Rearrange the home page mention them. `StudioLogo.tsx` is gone (Sanity 6 never drew it). Rendered pages are
unchanged (parity 16/16 against `main`). The signed-in click-through is `docs/PENDING.md` item 1f.

_2026-10-18: the pastor can run the site without a developer._

**Decision.** Nathan: "Jacob should be able to do as much as he wants without me." An audit of
the Studio found the gaps; this closes the ones that need no credentials. A custom page's "Show
in the top menu" and "Show in the footer" switches now work (`src/lib/page-switches.ts`, tested:
the page joins the end of the menu and the last footer row, never twice); the non-existent
Services/Resources placement is hidden and the empty Extra sections tab removed. Dropdown menu
links use the page-picker link type (no saved data used the old typed one). The footer's words
are Site settings fields (`footerInvite`, `footerSecondaryCta`, `footerAbout`) with the old
wording as fallback, and the state comes from Church facts. Contact, FAQ, News and notes and
Privacy gained an Extra sections zone (`additionalSections`, rendered before each page's closing
CTA). `studio`, `preview` and `api` are reserved slugs. The journal post page lost the starter's
"Studio Journal" wording and sales CTA (it reads the Journal page's Final CTA, church fallback).
The Site Guide gained Rearrange the home page, Change the service times or the address, and
After Sunday: name the message, and corrects Rename (redirects are automatic), Add a page and
the menu guide. Data: `scripts/content/faq-church.mjs` added church FAQ categories and six
questions from facts the site already states; the four starter questions were retired the same
day on Nathan's yes (`--retire`, backup in the studio's Sanity backups, 2026-10-18-faq-retire). The publish webhook (OPERATIONS.md, PENDING 1e) needs Nathan's token.

_2026-10-18: the footer and the menus rebuilt to feel alive._

**Decision.** Recorded in `docs/design-directions/2026-10-17-fbc-auburn/README.md`. Footer
(`Footer.astro`, CSS in `src/styles/auburn.css`): a sill of the mark's stones across the top edge
(`Sill.astro`, from the new `sill` preset in `scripts/lib/stone-mosaic.mjs`, `SILL` in
`stones.generated.ts`; it lays itself once in view), the closing invitation at display size
beside a live This Sunday panel (date, times, address, Directions, calendar link), the Sanity
footer columns as a directory of big serif links, a full-width mosaic "Auburn" signature running
off the bottom, and a bottom bar with a Back to top link. The floating back-to-top button is
gone (`BaseLayout.astro`). Menu (`MobileNav.tsx`): numbered links rise in one after another; the
number turns into a stone in the story's next colour on hover and focus, and the current page
keeps its stone (`aria-current`); a This Sunday card with the visit button (first on phones);
the sill laying itself along the bottom; the Menu pill's icon is three stones. Desktop nav: three
gold steps grow in under a link on hover and stay under the current page. Motion is CSS only and
off under reduced motion. Measured at 320, 390, 1280, 1440: no sideways scroll; the menu's sill
shows on a 1440x900 and 1280x800 screen; Tab and Escape behave.

_2026-10-17: Home after the church-site research: Your first Sunday, the phone Sunday bar._

**Decision.** Four research passes over about 100 church sites (first screen, first visit,
events and watch, closing and craft); recorded in `docs/design-directions/2026-10-17-fbc-auburn/README.md`.
Home is now hero, Your first Sunday (`HomeWalk.astro`, from a `stepsRailSection`, whose steps
gained `gathering` and `place`; `gathering` is in NON_STEGA_FIELDS), Who we are, This week beside
Last Sunday, Other ways in. Through the week is retired (`scripts/content/home-first-sunday.mjs`,
which also folded the footer's Connect column into Visit). This week shows the weekday rhythm
from Church facts, dated calendar events (a cancelled one struck through: `occurrences()` takes
`includeCancelled`, `WeekRow.cancelled`), and an empty-state line. The Watch card names last
Sunday's message for 8 days from `watchSection.lastMessage` and shows "Live now" during worship;
its poster is no longer dimmed. Header: the round mark alone on Home below 1280px until the hero
lockup passes; the menu opens on the Sunday times and address. Phones get a Sunday bar once the
This Sunday card scrolls away (it replaces back-to-top on Home). The footer's first row is the
closing invitation (Plan your visit, Ask a question). JSON-LD is a `Church` with weekly service
schedules; `/sunday.ics`; `churchAddress.findUs`; `SanityImage` aims CSS crops at the hotspot;
the masthead scales for long words; the photo grid adapts to 0 to 3 photos; the card tile is
preloaded.

_2026-10-17: Home refined after the audit: one stone system, the path ends at the card._

**Decision.** Recorded in `docs/design-directions/2026-10-17-fbc-auburn/README.md`.
`scripts/lib/stone-mosaic.mjs` seeds its Voronoi stones on a jittered, staggered grid along the path
(no random darts, so no three-sided "guitar pick" cells; one Lloyd pass; corners softened, sides
kept flatter; each row its own width, so the edges go in and out) and colours them in four clear
bands of the mark's six colours (water, green, gold, red, short blends); the wide path
is 960x240 at its own size, absolutely placed in the hero's lead row with its right edge on the
This Sunday card (`home-board.css`), whole stones only, and it lays on scroll into view
(IntersectionObserver, 350ms fallback). The phone path is a 390x96 strip. `tile-sky.svg` and
`tile-green.svg` are gone (flat bands); `tile-deep.svg` is the same grid-seeded stones, sizes
varied, wrapping without a seam.
`MARKERS` became one `MARKER` (three gold steps) and the `marker` prop is gone from SectionLabel,
BoardRule and the Home sections. The card's address row has no pin and adds the state. The
masthead gains the place line from Church facts. `.hb-mosaic` rows are `minmax(250px, auto)` so a
long welcome grows the panel. New field `imageTextSection.signedPhoto` (Home only) draws a round
portrait beside the signature. The footer link grid (`.site-footer__links`) shares the brand row's
columns, with no spacer and no empty Get in touch. Data: `scripts/content/nav-give.mjs` reordered
the menu (About, Watch, Ministries, Give first; Give goes to Contact until a giving link exists;
"Plan your visit" left the list because the header button carries it). Measured at 320, 390, 1024,
1280, 1366 and 1440: no sideways scroll, the path never meets text, a five-sentence welcome fits.

_2026-10-17: board E corrections on Home, and E's grammar on the inner pages._

**Decision.** Five critics reviewed live board E; these are the code fixes they agreed on. Home: on a phone the
This Sunday card now follows the welcome and its buttons, and a one-line fact strip under the red welcome
(`SundayFacts.astro`, derived from Church facts like the header's Sunday note) puts the time and place on
the first screen even with the browser's bars; the phone path follows the card, 24px clear above and below; "Meet
the church" sits beside the button (gap 16px, no side padding); the hero eyebrow is quieter (18px, 0.18em);
the forecast line is 15px and brighter; the Who we are note opens with a curly quote. Site-wide: the header's
"Plan your visit" is the outline button, so the page's own red button is the only red in view; the header
stripe, the desktop eyebrow strip (tagline on a pale band; the footer carries the tagline) and the resting hairline are gone on every page (E pages open on their own hairline); below 960px the
header and footer sit on the same 20px gutter as the page. Inner pages: `ArchHero` hands the short hero to
`BoardPageHead.astro` (label with stepping stones, title, subhead, buttons, a photo or stone icon beside them;
no arch, no second mark); `SectionRenderer` opens each section with `BoardRule.astro` instead of the
gold-stone divider; `src/styles/board.css` (shared with Home's labels) turns the bands white, puts centred
columns and the closing band on the left edge, drops the closing band's mark (the footer carries it), gives
pictures E's 20px frame and hides the faint background path. One stone moment per page: the title is the
mosaic unless the page draws the mark or the baptism picture (About, What we believe). Measured at 320, 375,
768, 1024 and 1440: no sideways scroll, one left edge per page.

_2026-10-17: board E on Home: the lockup hero, the This Sunday card, a generated stone path._

**Decision.** A second design round found the full-height ribbon still weaker than the Gemini comp;
Nathan picked board E (decision in `docs/design-directions/2026-10-17-fbc-auburn/README.md`).
`src/components/home/HomeBoard.astro` walks Home's page layout and draws each block in E's grammar (the
board owns the cadence; unknown blocks fall through to SectionRenderer; the Studio preview uses it too).
The path, tiles and markers are the design round's generators ported to `scripts/lib/stone-mosaic.mjs`
and `npm run gen:stones`, byte-identical to the approved art. Schema: `heroSection.welcome`,
`imageTextSection.signedBy` and `extraImages`, all hidden outside Home. Facts stay derived: the This
Sunday card, This week, the header's Sunday note, the footer's Sundays and a weekday card title
("Wednesdays") all read Church facts. `SundayWeather` gained a `reserve` mode so the forecast can
show inside the card while it is on screen. The header lockup is 84px from 1280px (64px below that and once
the page scrolls) and the footer is ink, site-wide. `StoneRibbon.astro` and `src/scripts/ribbon.ts` are
gone. Measured on the dev build at 320, 375, 768, 1024 and 1440: no sideways scroll, no stone painted
over text; reduced motion and no JS show the path finished. Data: `scripts/content/home-board-e.mjs`
(backup, dry run, apply, `audit:data` clean).

_2026-10-17: the header logo shows with JavaScript off (starter card 108)._

**Decision.** With JS off the header logo was only its alt text: the theme-aware img ships with no `src` so the
inline script can fetch just one variant. `Header.astro` now adds a `<noscript>` copy with the light logo and a scoped
rule that hides the src-less img, which is only src-less when that script never ran. With JS on nothing changes.

_2026-10-17: the bold home pass: a full-height stone ribbon, a white page, photos._

**Decision.** Home looked weaker than a Gemini comp of the same brief: the stone path was timid, there were no photos,
and the page alternated pale bands. `StoneRibbon.astro` (first in `<main>`) narrows the content column on wide
screens, whitens the page and hides the stone dividers; `src/scripts/ribbon.ts` lays two lanes of brick-like stones
along one path, crossing between sections only in the measured gap between the last words of one section and the
first of the next, and a left rail under 64rem. Measured on the built Home: no stone touches a heading, paragraph,
link, button or image at 320, 375, 768, 1024 or 1440, and no sideways scroll. `iconCard` gained an optional photo,
`watchSection` an optional poster (a dark video card linking to the Watch page until YouTube is connected), and the
masthead hero shows `ThisSunday`. CtaLink's href resolver moved to `src/lib/cta-href.ts` so the poster links the
same way. The data change (six stock photos, Home's new block order) is `scripts/content/home-bold-pass.mjs`. The
blank sections seen while jumping down the old Home were the 600ms `[data-reveal]` fade caught mid-way, not a bug.

_2026-10-17: the Studio kit is now the starter's PORTABLE copy; /build-info.json shows the commit._

**Decision.** The kit went back to ncs-astro-sanity-starter as PORTS.md card 106, and this site swapped its copies
for the marked ones (the nine `src/sanity/kit/` files, `src/lib/studio-{kit,checkup,trash}.ts` and tests,
`src/pages/build-info.json.ts`, `docs/agent/studio-kit.md`), so `npm run sync-check` keeps them in step.
`src/sanity/kit.config.ts` stays this site's own file, and its comments carry the church-specific notes the kit doc
used to. The deployed `/build-info.json` always said `"commit": null`: the route read `GITHUB_SHA` inside the
workerd prerender, which cannot see it. `astro.config.mjs` now reads the SHA in Node and passes it as the Vite
define `__NCS_BUILD_COMMIT__`.

_2026-10-17: the background path stays off the words; the built-in contact form is the visit form._

**Decision.** The faint background stones (motion layer) sit above the section grounds so they show on the tinted
bands, which also put them on top of text: on a phone they crossed paragraphs and the "About the church" button.
`layPath()` in `src/scripts/motion.ts` now leaves out any stone whose box (plus 10px) touches a heading, paragraph,
list item, link, button or form field, so the path runs through the gutters and the gaps between blocks. Measured on
the built Home: stones over text went from 17 (1280) and 24 (375) to none touching words. With no questions written in
the Studio, the Contact form now asks the visit questions (`DEFAULT_VISIT_QUESTIONS` in `contact.astro`) instead of the
starter's interior-design questionnaire, so a fresh build or CI matches the live site. Follow-up: a ResizeObserver on
the page body lays the path again when late content (the replay thumbnail, the This week rows) changes its height, so a
stone placed before that content arrived cannot end up on a heading.

_2026-10-17: Contact shows the church's address; content clean-up._

**Decision.** The Contact sidebar's "Studio location" map is replaced by `ChurchAddress` ("Find us": the address from
Site settings > Church facts, its "To confirm" tag and Get directions), and the send button uses the Auburn button
style. In Sanity (backups first): the nine unused starter modules (portfolio, shop, guides and the rest) are switched
off so no footer column or link points at a page this site does not build; the seeded satisfaction-guarantee line and
service areas are cleared; Home's "Find your place" is now the stone-icon cards, followed by the Watch and This week
blocks; What we believe has the baptism drawing band.

_2026-10-17: icon cards, This week and Watch blocks; three Studio pages._

**Decision.** Three FBC Auburn blocks live in `src/sanity/schemaTypes/auburnSections.ts` and are registered through
`pageSectionSchemas`: "Cards with stone icons" (`iconCardsSection`: icon, title, a few sentences, a small note, an
optional link; `IconCards.astro`), "This week" (`thisWeekSection`, around `ThisWeekList`) and "Watch"
(`watchSection`, around `LastSunday`, with an editor-written line for when there is no video). All three are content
blocks, so the cadence gives them the alternating surface. The hero has a stone-icon picker (`icon`, on
`NON_STEGA_FIELDS` already) drawn above an inner page's title; the eight names are `src/lib/stone-icons.ts` and
`StoneIcon.astro` renders one. Studio pages (`page.ts`) now take `PAGE_SECTION_TYPES` (general blocks plus team grid,
FAQ and dynamic list). In Sanity: What we believe, Leadership and Ministries pages (doctrine and people are marked as
the pastor's to write), and Home's "Find your place" became icon cards plus the Watch and This week blocks. Verified:
typegen, check, test:unit, Home at 375 and 1280 with the church-data fixture, no sideways scroll at 320.

_2026-10-17: the stone path and its motion, and Plan your visit with "Walk in with us"._

**Decision.** Ported the studio mockups' v3 motion pass. Two new content blocks in `auburnMotionSections.ts`:
`stepsRailSection` (numbered steps with a stone-icon picker, gold stones laid between them, ending in the mark
building itself) replaces Home's "A Sunday with us" text, and `walkSection` (Walk in with us: a stone-mosaic plan
pinned beside the stops, the route laid leg by leg, ending on /contact/?visit=sunday-11) carries the new Plan your visit
page (`page-plan-your-visit`). The plan is computed at build time (`src/lib/walk-plan.ts`, placeholder geometry
until the church shares a building plan, unit-tested), so it reads without JS. `imageTextSection` gained `art`
(photo, the mark, or the baptism drawing, each with its motion); About now has "The story in our mark". Motion is
CSS scroll-driven animation (`animation-timeline: view()`) with an IntersectionObserver fallback, all behind
`html.motion`, which an inline head script sets only when reduced motion is not asked for. Transforms and opacity
only, the cross never moves. Every built-in "Plan your visit" button now goes to /plan-your-visit/. With no Studio page of that slug (a fresh clone, or CI, which builds without a Sanity project), `[slug].astro` still builds the address from `DEFAULT_PLAN_VISIT_SECTIONS`, and the Home default now carries the rail. Also fixed: the Contact roadmap step numbers drew at 80% of the link colour (4.07:1 on the card, an axe failure); they use the full link colour now. Verified: typegen,
check, test:unit, build, format, Playwright suite (106); light and dark at 375 and 1280 with motion on and off, no sideways
scroll at 320, the walk's state at three stops in Chromium and WebKit.

_2026-10-17: the Studio kit, first part (Home, Site Guide, Checkup, staff view, Trash, tour)._

**Decision.** The editor gets a plain Studio: it opens on **Home** (welcome, This week, Is it live?, Site health,
Recent edits, Visitors placeholder, Ask), with **Site Guide** (search and print over the existing guides) and
**Checkup** (pure rules, one fetch) in the top bar, and Structure and Presentation renamed **Content** and **Live
preview**. A listed set of accounts, or with no list every non-administrator, sees the **staff view**: only those
five tools, no Delete (everyday lists get **Move to Trash**, restorable from a Trash list), no Drafts menu or
Releases link. `/build-info.json` records each build's time for "Is it live?". Everything generic sits in
`src/sanity/kit/` and `src/lib/studio-{kit,checkup,trash}.ts`; the church's settings are one file,
`src/sanity/kit.config.ts`. Two desk fixes came with it: singleton items carry their document id as their pane id
(intent links opened a blank pane before), and every `media.*` type stays out of the desk root (a "Media Folder"
list had leaked in). Verified: typegen, check, lint, test:unit (698 + 53 with main merged), build, format; signed in at `/studio` on
`astro dev`, light and dark, staff and full view, a Trash round trip on a throwaway item (moved, restored, deleted),
console clean. Not built yet: PENDING 1d.

_2026-10-17: the starter's card 104 fixes, taken back (PORTS cards 104 and 105)._

**Decision.** apply-brand now writes the share-image brand into `scripts/og-theme.mjs` and never touches the PORTABLE
`scripts/lib/render-og.mjs`, so a rerun no longer reports DRIFT (the re-check noted in "the reskin, first pass" is no
longer needed). `src/lib/default-sections.test.ts` checks every default block field against the schema and fails on
em-dashes or mis-encoded characters in default copy; it found the leftover services and process defaults still naming
their heading `headline`, the process spacer's `size` and a mis-encoded em-dash, all fixed. Card 105 (a text hero keeps
its buttons) is not taken: the split hero renders as ArchHero here, and the text hero is left as it is until the
interior heroes are designed.

_2026-10-17: church data, held once and derived everywhere._

**Decision.** The church's facts live in Site settings, group "Church facts" (address, service times, phone flag,
founding year, YouTube channel id, Church Trac iCal feed), each provisional fact with a `confirmed` flag; the values from
the church's Facebook page were written to the dataset unconfirmed (backup first). `src/lib/church-facts.ts` derives the
"This Sunday" line, the "This week" rows (service times merged per day plus calendar events, deduplicated), the map
link and the public calendar link; unconfirmed facts show the inline "To confirm" tag (`NotConfirmed.astro`) and stay out
of the JSON-LD. Build-time feeds (`church-feeds.ts`): the YouTube channel feed for the replay and the Church Trac iCal,
both skipped with no setting and null on any failure. The iCal parser and the weather line are ported from First Baptist
Muncie; the weather is a browser fetch from api.weather.gov after load (grid ILN 28,51), and it now skips an
early-morning frost or fog clause ("Widespread Frost then Sunny" reads "sunny"). `deploy.yml` rebuilds every morning and
Sunday afternoon so dates, replay and events move on their own. Seven drop-in components in `src/components/church/`,
shown on `/styleguide/church-data/`; usage in `docs/agent/church-data.md`. Verified: typegen, check, test:unit, build,
format:check; the wall at 375 and 1280 (light; the site is light only), no sideways scroll at 320, the play swap, the live forecast,
the fixture and the no-feed states.

_2026-10-17: text fonts preloaded (Lighthouse CLS)._

**Decision.** Lighthouse CI measured CLS 0.106 on Home against the 0.1 budget: on a cold phone load the hero
was drawn in Georgia and Arial, then rewrapped when Young Serif (about 14% wider than Georgia) and Familjen
Grotesk arrived. Their Latin faces now live at fixed paths in `public/fonts/` (OFL texts beside them), declared
in `src/styles/auburn.css` after the @fontsource faces so they win, and preloaded in `BaseLayout.astro` like
Auburn Stone. Other scripts still load from @fontsource. Measured on a throttled 412px load: CLS 0.039 to
0.002, and only the three preloaded font files are fetched. The `.dark` heading colours went back into
`auburn.css` (labelled test-only) because the shared a11y-dark suite still forces dark mode.

_2026-10-17: light only._

**Decision.** Nathan dropped dark mode for this site. The header and phone-menu theme toggles are gone
(`ThemeToggle.tsx` deleted), and the theme bootstrap in `BaseLayout.astro` now defaults to light and ignores
`prefers-color-scheme`. A stored `dark` still applies, only so the shared dark test suites (`a11y-dark`, the dark
half of `contrast` and `visual`, which seed that key) keep running unchanged; no visitor can store it. The `.dark`
tokens in `globals.css` and the dark heading colours in `auburn.css` stay for the same reason. CLAUDE.md
rule 3 and the visual-verification doc now say light only. The phone menu's button uses the Auburn button style.

_2026-10-17: the reskin, first pass (direction A blended with B and C)._

**Decision.** `brand.config.json` carries the church's palette (deep sky everyday colour, ink text, white and
cool-soft grounds), Young Serif and Familjen Grotesk, a 10px radius and the layout slots inline / split / airy / soft.
The split hero renders as `ArchHero.astro`: words on the left, an arched photo on the right (the stone mark until the
photo session); on Home, `size: tall` makes it the masthead with "Auburn" as a huge colour mosaic. Every H1 is set in
Auburn Stone through `StoneHeading.astro` (preloaded, OFL licence in `public/fonts/`); the stega run is kept after the
letters so click-to-edit still works. `src/styles/auburn.css` is the brand layer: buttons (red primary, outline
secondary), arched pictures, the light closing band with the mark, stone dividers. Church copy went into Home, About,
Contact and FAQ in Sanity (backup taken first) and into the built-in defaults. Three starter bugs surfaced and were fixed
here: the default richText and imageText blocks named their heading `headline` (the components read `heading`, so
the headings never rendered), CtaLink ignored a default button's `href` (every default button went to /contact/), and
the layout gate failed any fork that picks a layout (it now checks the config names real values and that
`src/data/layout.ts` matches). Verified: check, test:unit (639 + 53), build, light and dark at 375 and 1280, no sideways
scroll at 320. The rest of the mockups is queued in PENDING 1c. Share-image colours come from
`scripts/og-theme.mjs` through render-og's `theme` option: apply-brand writes them into the PORTABLE
`scripts/lib/render-og.mjs`, which sync-check reports as DRIFT, so that file was put back to the starter's copy
(re-check it after any apply-brand run until the starter fixes apply-brand).

_2026-10-17: Sanity phase 2, `@sanity/ui` 4 and `@sanity/icons` 5 (PORTS card 103)._

**Decision.** The site follows the starter off the phase-1 pin (`sanity` 6.9.1, `@sanity/ui` 3.5.4) for `sanity` 6.19.0, `@sanity/ui`
4.4.9, `@sanity/icons` 5.2.3, `@sanity/client` 8.9.0 and `@sanity/visual-editing` 6.1.3, so the richer Studio admin is
written once, on current Sanity, instead of against a pin it would have to be ported off. Studio code: `space` to `gap` (47), `Grid columns` to `gridTemplateColumns`, `Badge mode` dropped,
`Menu*` and `useToast` to their subpaths, every icon to `@sanity/icons/<Name>` (scaffold markers carried onto the new
lines), and `react/compiler-runtime` added to `optimizeDeps.include` so the dev Studio hydrates. Verified: one
`@sanity/ui` and one `@sanity/icons` on disk, one `errors.md#` chunk, typegen, check, build, 691 unit tests, 92
Playwright tests, parity 10/10 after recapturing `studio` (the new `@sanity/ui` stylesheet link), and this site's signed-in Studio
plus Presentation in a real browser.

_2026-10-17: date labels do not depend on the build machine's timezone (PORTS card 98)._

**Decision.** Every build-time date label goes through `formatDate()` in `src/lib/format-date.ts` (PORTABLE). Seven
components and pages called `toLocaleDateString` with no `timeZone`, so a local build in US Eastern rendered a Sanity `date`
of 2026-01-15 as "January 14, 2026" while CI (UTC) rendered the 15th. Date-only values now always keep their calendar day;
full datetimes format in UTC, because the starter has no site timezone setting and UTC is what production has always built
with, so live output does not move. Studio preview subtitles stay in the editor's zone. Verified: parity 12/12 with builds under
`TZ=America/New_York` and `TZ=UTC`, `check`, `build:full`, `test:unit`.

_2026-10-17: astro 7.4 with `@astrojs/cloudflare` 14.4.0 (PORTS card 97)._

**Decision.** `astro` ^7.4.0 and `@astrojs/cloudflare` 14.4.0 exact, together (14.4.0 peers `astro ^7.4.0`). `wrangler` stays
~4.129.0; the adapter's newer `@cloudflare/vite-plugin` nests its own wrangler 4.151 for prerender only. Lockfile: 45 version
moves, all in the astro, adapter, vite, rolldown, shiki and workerd subtree, plus 118 nested duplicates collapsed. Rendered HTML
of all 12 parity pages identical apart from Astro's island bootstrap script, which the new minifier writes 3 bytes shorter
(`{...;return}try` becomes `...;else try`). Verified: typegen, build, `astro check`, lint, unit and scripts tests, format,
links, `wrangler deploy --dry-run`, and `wrangler dev` in Chromium at 375 and 1280 in light and dark with `/studio` mounting.
Not verified: a real deploy (see PENDING item 4).

_2026-10-15: GA4 skips automated browsers (PORTS card 96)._

**Decision.** `GoogleAnalytics.astro` gains rule 4: it does nothing when `navigator.webdriver` is true or the user agent matches
`HeadlessChrome|Lighthouse|PTST|GTmetrix|Speed Insights`. FRT's property took 194 test "visitors" in one day of Playwright and
Lighthouse runs against production; card 58's hostname rule cannot stop that because the hostname is the real one. Fails open for
real browsers. Site branches `chore/ga-skip-automated` are pushed without PRs; open them after this merges.

_2026-10-13: the planned major stack upgrade (PORTS card 94)._

**Decision.** `astro` 7.3.8 with `@astrojs/cloudflare` 14.3.4 (14.2.4 imports an export astro 7.3 removed), `wrangler` ~4.129.0
(the adapter peers >=4.125.0; 4.126 and up bundle a miniflare 5 alpha), `@astrojs/react` 7, `@astrojs/mdx` 8, `motion` 14,
`@portabletext/react` 8, `eslint-plugin-astro` 3, `prettier-plugin-astro` 1 (60 `.astro` files reformatted in a separate commit, built
HTML identical), `cloudflare/wrangler-action` v4. `primereact` is deliberately held at 10.x: v11 is a rewrite under a licence-key
licence and nothing renders it. Sanity and react unchanged. Verified: build, `astro check`, lint, unit, the Chromium e2e suite, a
real `wrangler deploy` to a throwaway Worker, `astro dev` cold, `/studio/` mounting in a real browser. Visual baselines were not
touched (the suite runs on Linux CI only).

_2026-10-13: SanityImage's srcset ladder gains 160, 240 and 320 and drops steps below the smallest `sizes` slot (PORTS card 93)._

**Decision.** Measured on presacademy and mas-monograms: the ladder started at 400w, so small slots (presacademy's 112px course thumbnails) downloaded the 400w file, 1.4 to 2x the bytes they needed. The ladder is now `[160, 240, 320, 400, 600, 700, 800, 900, 1200, 1600, 2400]` in `src/lib/imageLadder.ts` (new, pure, with `imageLadder.test.ts`), and `SanityImage.astro` calls `buildLadder(width, sizes)`. When `sizes` is passed and readable, steps below 75% of its smallest slot are dropped. A slot that needs 400px or more picks the same candidate as before (asserted in the test against the old ladder). `SanityImage.astro` is marked "Foundation, edit with care", not `PORTABLE`, so `sync-check` does not gate the site PRs; each site's copy carries its own extras and gets the same three-line change. **Status.** Starter in this PR; presacademy, mas-monograms, reid-design-site, stonesteps-50k and fbcm take it in their own PRs (live before/after bytes on card 93).

_2026-10-13: one text/picture split on every band, and `scripts/measure-columns.mjs` (PORTS card 91)._

**Decision.** Ported from stonesteps-50k PR #31. The starter's text-plus-picture bands each declared their own grid (equal
halves, 1fr/1.2fr, 1fr/1.1fr, a 50/50 hero that ignored the content column), so the seam between words and picture sat in
four places and the split hero's text did not start on the column edge. `globals.css` now has `--split-text: 1.1fr`,
`--split-media: 0.9fr` and `--split-gutter: var(--spacing-l)` on `:root`, `.split` and `.split--media-first`, and the split
hero builds five tracks from the same variables. `ImageText`, `FounderSection`, `StorySection`, `ServiceAreaSection` and the
404 use it, at `lg` rather than `md`, so a tablet stacks instead of showing a half-width picture. Nothing is a pixel value:
the numbers come out of the 82.5rem container, the `px-m` gutter and the spacing scale (text 651, picture 533, seam at 723
at 1280, against Stone Steps' 656, 536 and 720). Stone Steps' rules about centred objects have no counterpart here, because
the starter's pictures are full width and its headings left aligned.

**The instrument.** `scripts/measure-columns.mjs` (and the pure `scripts/lib/column-alignment.mjs`, with its test) reads each
section's heading and each two-column band with `getBoundingClientRect` and reports the column edge and the seam per page. On
the layouts wall at 1280 the seams went from 678, 678 and 640 (spread 38px) to 723 on all three, and the hero text from x=0
to the column edge at 24. `/styleguide/layouts/` gained a `split-bands` region so a no-Sanity build has bands to measure. Five
baselines move, regenerated in CI: `hero-split-1280.png` and the four 1280 shots below it that the taller or shorter hero shifted by a pixel (`hero-editorial`, `cards-standard`, `cards-outline`, `cards-soft`). Four lessons from doing it: the `grid`
fallback (any two-track grid with a picture) is what makes the BEFORE number measurable on a site without `.split`; a band's
first heading can sit in the second column, so the edge rule judges a band by its outer edge; Git Bash rewrites `--paths /`
unless `MSYS_NO_PATHCONV=1`; and `.split` is unlayered, so a `gap-*` utility on the same element silently loses.

_2026-10-09: internal links end in a slash (PORTS card 89)._

**Decision.** `astro.config.mjs` sets `trailingSlash: 'always'`, matching the canonical tags and the sitemap. Before this, every internal link was written `/about`, Cloudflare answered each one with a 307, and Search Console reported "Page with redirect". Hand-written hrefs now carry the slash; links built from Sanity data (nav, footer, CTA blocks, Portable Text link marks, `/journal/<slug>` queries, JSON-LD urls) go through `withTrailingSlash()` in `src/lib/href.ts`. `/api/contact/`, `/api/draft-mode/enable/` and the other SSR URLs use the slash form too. Built-HTML check: 135 of 231 internal hrefs lacked the slash before, 0 after.

_2026-10-04: `scripts/measure-tap-targets.mjs` skips closed `<details>` content (PORTS card 83; closes `docs/PENDING.md` item 13 in the starter)._

**Decision.** Content inside a `<details>` without `open` is not rendered, but Chrome still reports its geometry, so the scan listed it as under 44px and its hit test landed on whatever lay underneath (mas-monograms `/style-gallery/`: 68 false stolen taps from a closed mobile filter panel). The script now checks `details:not([open])` on every ancestor at scan time, nested included, and skips the element unless it is that details' own `<summary>` (always measured). `--include-closed-details` is the opt-out. Hidden, `display: none` and `visibility: hidden` were already skipped and are untouched; sticky-element inflation, inline exemption, the stolen-tap test, flags and output format are unchanged. A fixture before/after (3 under 44px and 6 stolen, then 2 and 0, the 2 being undersized summaries) and the starter's own 8 routes (0 before and after) are on card 83. `scripts/lib/measure-tap-targets.test.mjs` is the new starter-only test (skips without Chromium). The file is `PORTABLE`: presacademy, mas-monograms and nixoncreativestudio resync by overwrite.

_2026-10-04: cards 82 and 83 learned from three more ports (presacademy #61 and #62, mas-monograms #72, nixoncreativestudio #90). Docs only._

**Decision.** Matrix cells for presacademy, mas-monograms and nixoncreativestudio set to `yes` on both cards, each read from its merged PR (all merged 2026-10-04). Card 82 gained the three site shapes (`.tap-44` and `.check-44`, redrawn native controls, `pointer: coarse` real boxes) and the rule for choosing between them; card 83 gained six lessons: the TOTAL is inflated by sticky elements, scan the live site after deploy, closed `<details>` false positives, Git Bash `MSYS_NO_PATHCONV=1` and per-scan server restarts, native controls cannot carry a hit area, and the footer growth that moves `visual` baselines. **Open.** PENDING item 13: teach `measure-tap-targets.mjs` to skip closed `<details>` content (a PORTABLE change, so not in this PR). fbcm has no matrix column; its PR #36 stays recorded as before. No `PORTABLE` file changed.

_2026-10-03: the starter now passes its own 44px tap scan at 390px (PORTS cards 82 and 83; closes `docs/PENDING.md` item 12)._

**Decision.** Card 83's first reading listed 6 footer links under 44px on every route and 16 on `/contact/`. Fixed by shape, not by one trick: footer column links are stacked rows about 28px apart, so a 44px invisible hit area would overlap neighbours; they take real row height (`min-h-[44px] min-w-[44px]`, lists lose `space-y-2`). The bottom-bar links and "View larger map" are standalone and underlined, so they take card 82's `.hit-44` hit area (added to `globals.css`, no layout shift). The contact form's inputs, selects, textareas and Send button took `min-h-[44px]` because they are visible controls. **Measured.** `scripts/measure-tap-targets.mjs` at 390px over `/`, `/services/`, `/contact/`, `/about/`, `/faq/`, `/journal/`, `/privacy/`, `/process/`: 58 under 44px to 0 (3 inline-in-sentence links exempt, 0 stolen taps). **Cost.** The footer is about 16px taller per link on a phone and form controls are 2 to 4px taller. No `PORTABLE` file changed.

_2026-10-03: cards 82 to 85 from the Impeccable audit fixes, and `scripts/measure-tap-targets.mjs` (PORTS cards 82 to 85)._

**Decision.** Four things the audit PRs on reid-design-site (#113), fbcm (#36) and stonesteps-50k (#77) proved became cards, written from their merged diffs: the invisible 44px hit area (82), the 390px tap-target scan (83, the only PORTABLE file, generalised from fbcm's original: default `--paths` is `/`, wording no longer names fbcm's class), the Linux-runner font-swap layout-shift trap (84) and the MapLibre 6.x `setMissingStyleImageResolver` rule (85, guidance only: no site but stonesteps-50k has MapLibre). **Found while checking:** the scan run on this starter's own build lists 6 footer links under 44px on `/`, and 16 targets on `/contact/`; logged as PENDING item 12, not fixed here. The small-text scan the brief mentioned is stonesteps-50k's and is not on its `main`, so it is not in the script.

_2026-10-03: card 81 rolled out, and what it did not fix (PORTS card 81 row note)._

Presacademy and stonesteps-50k resynced the script. Live check beforehand: both sites served the starter's interior-design `llms-full.txt` (stonesteps even listed a "Consultation, $150" price). The resync fixes the site name and URL only; the script still reads the starter's content types, so on a different kind of site it writes a stub. Stonesteps-50k's files were hand-written from its live pages and verified; presacademy's `llms-full.txt` was removed because its content is still seed data. Docs only in this repo.

_2026-10-03: `generate-llms-full` reads site identity from the brand config, `audit-studio` reads shared field consts, promoted from fbcm (PORTS card 81)._

**Decision.** fbcm un-marked its two scripts (PR #31) but left two generic fixes in them. (1) `generate-llms-full.mjs` fell back to the literal 'Studio Starter' and 'https://example.com' when SITE_NAME / PUBLIC_SITE_URL were unset, so a fork with a filled `brand/brand.config.json` still published the starter's name and a dead domain (presacademy, stonesteps-50k and 2ndpreschicago all have exactly that committed in `public/llms-full.txt`). Identity now resolves env, then `brand.config.json`, then today's placeholders, in `scripts/lib/site-identity.mjs`; fbcm's exit-if-missing is NOT promoted (a missing config behaves as before, with one `[warn]` line, exit 0). (2) `audit-studio.mjs` check 3 did not see fields declared as `const eyebrow = defineField(...)` and spread into several types, so it flagged every stored value of them; `scripts/lib/shared-field-consts.mjs` reads them. Both pieces are pure functions with unit tests. Church-specific parts of fbcm's copies (`/post/` links, `travelFees`, contact fields, the structuredInUse rule) stay in fbcm. Site resync order: starter merges first, then site PRs (rule in `.claude/rules/library-of-record.md`).

_2026-10-03: `sync-check` skips `_worktrees/` folders (PORTS card 80)._

**Decision.** The walker skipped `worktrees` (so `.claude/worktrees`) but not `_worktrees`, the studio's own worktree folder, so a local run in any checkout with a live worktree counted every marked file twice (fbcm: `86 same, 0 drifted, 86 missing in starter (172 checked)`) and buried real drift. Added `_worktrees` to `SKIP_DIRS` by exact name and a regression test (`scripts/lib/sync-check-skip-dirs.test.mjs`, run by `npm run test:scripts`). CI never saw it (a fresh checkout has no worktrees). Merging turns every site that enforces `sync-check` against live starter `main` red on `build` until it resyncs the file: presacademy, reid-design-site, mas-monograms, nixoncreativestudio. stonesteps-50k and fbcm only self-check; wcp and 2ndpreschicago are archived.

_2026-10-03: cards 77 to 79 rolled out to the sites, matrix rows 74 to 79 updated._

Presacademy (#57), reid-design-site (#108), mas-monograms (#69) and stonesteps-50k (#73) re-synced the marked `preview-morph`, `preview-stega` and `redirects` copies after the starter merge (mas carries no redirects file); fbcm resynced cards 75 and 76 (#33). Each site PR was held as a draft, red on the sync-check enforce step, until starter #70 merged, then re-run green. Docs only in this repo; no code or behaviour change.

_2026-10-03: redirect destinations keep `?query` and `#fragment`, promoted from fbcm (PORTS card 79)._

**Decision.** `buildRedirectMap` normalized the destination with the source's rules, which drop the query and fragment, so `/visit#accessibility` shipped as `/visit` (25 of fbcm's 42 targets were wrong). Promoted fbcm's `normalizeRedirectTarget` and its ten tests byte for byte; the self-redirect guard now compares paths so `/a -> /a#top` is still caught. Sources are unchanged, so no redirect key moves. Same site-CI caveat as card 77, for presacademy and reid-design-site.

_2026-10-03: `RUN_SOURCE` is exported from `preview-stega.ts` (PORTS card 78)._

**Decision.** fbcm needed the stega-run pattern in a site module and exported the existing private constant rather than copy a regex that must match the decoder exactly. One keyword, no behaviour change, promoted byte for byte. Same site-CI caveat as card 77: presacademy, reid-design-site and mas-monograms mark this file and go red until they re-sync.

_2026-10-03: the preview morph keeps reveal state, promoted from fbcm (PORTS card 77)._

**Decision.** The preview morph synced `class` to the server's HTML, which never has the classes run-once observers add after load (`is-visible`, `is-revealed`, `is-staggered`), so any draft edit re-hid revealed content until a full reload; fbcm hit it on 2026-09-26 and fixed it with a `CLIENT_STATE_CLASSES` keep-list. Promoted byte for byte with its test. **Not backward compatible for site CI:** presacademy, reid-design-site and mas-monograms carry marked copies and enforce sync-check against live starter `main`, so their `build` goes red until each re-syncs (the card's table). Shipped in a separate draft PR for that reason.

_2026-10-03: the visual suite's webServer timeout is configurable (PORTS card 76)._

**Decision.** fbcm's ~390-page build outran the 180 s `webServer` timeout in `playwright.visual.config.ts` (the timeout covers the build too) and fbcm hard-coded 600 s, which made the marked file drift. Promoted as an environment variable instead of a new literal: `PLAYWRIGHT_WEBSERVER_TIMEOUT_MS`, defaulting to 180000 when unset or invalid, so every site that does not set it behaves as before and the file stays byte-identical across the family. fbcm sets the variable in its visual workflow when it re-syncs.

_2026-10-03: the Sanity image disk cache for Playwright, promoted from fbcm (PORTS card 75)._

**Decision.** fbcm's Playwright runs were spending about 13 GB a week of Sanity image bandwidth, so on 2026-09-26 it added `tests/fixtures.ts`, which routes `cdn.sanity.io` images through a disk cache, and pointed its specs at it. Promoted here as a new marked file, with `a11y`, `reflow` and `smoke` switched to `./fixtures`. **Harmless without a cache or a Sanity project:** an empty cache fetches once and keeps; this starter's CI builds from fallbacks, so the route never fires. The smoke spec was merged by hand: the starter's card 58 GA test stays, fbcm's `/blog` and `/post` tests stay out (one site's content). `reduced-motion.spec.ts` was NOT switched: five site repos mark it and check against live starter `main`, so changing it would turn their `build` red. No workflow touched.

_2026-10-03: the scripts tests now run in CI (PORTS card 74 follow-up)._

**Decision.** Card 74 chained `test:scripts` onto `check:full`, but `ci.yml` and `deploy.yml` call `npm run test:unit` directly, so CI and the deploy gate never ran the 5 scripts tests. Fixed without touching a workflow: `test:unit` is now `node --experimental-strip-types --test src/lib/*.test.ts && npm run test:scripts`, and `check:full` drops its own `&& npm run test:scripts` so they do not run twice. The `src/lib` command is unchanged, so the four gate tests run exactly as before; `test:scripts` stays its own script. Job names and triggers are untouched.

_2026-10-03: page-parity `--exclude`, promoted from fbcm (PORTS card 74)._

**Decision.** fbcm added `--exclude` to its copy of the parity harness on 2026-09-20 (generated archive pages multiply baselines without adding coverage) and marked it `PORTABLE`, so it reported drift. Promoted here unchanged and byte-identical, with `scripts/lib/parity-glob.mjs` and its test. **Backward compatible:** no flag and no `PARITY_EXCLUDE` means nothing is excluded and the page list is the same. `package.json` gained `test:scripts` (chained onto the end of `test:unit`, so CI runs it; see the entry above). No site CI turns red: only fbcm and stonesteps-50k carry a marked copy, and both run sync-check against themselves.

_2026-10-03: layout variants, the structure axis of the brand config (PORTS card 72)._

**Decision.** Reskinning was colours, fonts and radius on one fixed structure, so every site looked like the same site. Structure is now a second config axis: `brand.config.json` `layout`, four slots with three values each, the first value of every slot being today's behaviour. Chosen because each fits an existing component without forking a page: `header` inline / centered / minimal (CSS on the existing header markup, plus hook classes), `hero` bleed / split / editorial (one `variant` prop on `Hero.astro`; split puts the existing dark panel beside the image, editorial drops the image), `density` standard / airy / tight (two spacing tokens), `cards` standard / outline / soft (the shared `.card-lift` surface). Left out on purpose: footer variants, a compact hero (density covers the need), per-card-type styles (one surface keeps the page on one grammar, rule 17), anything needing a second page template. **Mechanism:** defaults emit no attribute, so existing sites render pixel-identical (0 differing pixels on `/` and `/about/` at 390 and 1280); variants are unlayered CSS on `html[data-*]`. **Cost:** four hook classes added to `Header.astro` and `MobileNav.tsx`, so rendered HTML differs by class names only (a `parity compare` shows exactly that). **Visual coverage:** `/styleguide/layouts/` plus `tests/visual/layouts.spec.ts`, 24 baselines generated in CI.

_2026-10-03: card 71 rolled out to the family._

Presacademy, stonesteps-50k, reid-design-site and fbcm adopted both pieces (deny rules and the shared conventions import); mas-monograms took only the deny rules; 2ndpreschicago is archived. The PORTS matrix row 71 and the card's Rollout paragraph record it. No code or behaviour change in this repo.

_2026-10-03: tracked `.claude/settings.json` and the shared conventions file (PORTS card 71)._

Added `.claude/settings.json` (deny rules for `git reset --hard` and force pushes, Bash and PowerShell, marked PORTABLE through a `"_portable"` key) and `docs/claude/family-conventions.md` (the Code conventions and Working with Claude text shared by every site repo, PORTABLE, imported from CLAUDE.md with `@docs/claude/family-conventions.md`). CLAUDE.md went from 128 to 115 lines; behaviour is unchanged. `sync-check.mjs` was not edited, because its marker scan is a substring match on the first five lines.

_2026-10-03: staging abandoned; main is the only branch._

Removed `deploy-staging.yml` (and `scripts/worker-name.mjs`, which only it used), took `staging` out of the `ci.yml` and `lighthouse.yml` push filters, and rewrote the OPERATIONS.md Deploy section to the PR-into-`main` flow. Dated PORTS cards that describe the `main` + `staging` model are left as history; the card 30 row and note carry the current convention.

> Running change log, moved out of CLAUDE.md so it does not load on every task.

> **Scope note (2026-08-27).** This file stays **narrative**: what changed here, in
> sequence, in prose. The **machine-checkable** record of what is shared across the site
> family now lives in `PORTS.md` at the repo root: an applied-to matrix (improvement by
> repo), one dated port card per improvement, and `scripts/sync-check.mjs` to prove a
> site's canonical copies have not drifted. Something that needs to be _checked_ belongs
> in PORTS.md; something that needs to be _understood in sequence_ belongs here. Entries
> below may reference a card number.

_2026-09-30 — Reduced motion zeroes transitions; a spec holds it (PORTS card 61)._

The global reduced-motion reset gave transitions 0.01ms. Because `transition-property` defaults to `all`, that gives every element a transition, and WebKit never finishes a 10-microsecond one: in fbcm (its PR #6) 289 sat at progress 0 on the home page, each holding its property at the old value, and its motion test failed on the webkit-iphone project on `main`. Transitions are now 0s, duration and delay; animations stay at 0.01ms. New PORTABLE `tests/reduced-motion.spec.ts` checks every route has nothing running 2.5s after load under `reduce`, on chromium and the WebKit iPhone profile. The starter's own pages passed it before the fix too (they do not trip the change that starts a transition), so the proof of the check is fbcm's.

---

_2026-09-29 — `astro dev` works on Windows again: the Sanity dedupe alias is repaired (PORTS card 60)._

Found in reid-design-site (its PR #48) and folded back here. On Windows `astro dev` exited inside a minute with `[MISSING_EXPORT] ... is not exported by "node_modules/sanity/package.json"`, on the same `@sanity/astro` 3.4.2 and `sanity` 6.9.1 this starter pins. Cause: `@sanity/astro`'s dev-only `sanity:module-dedupe` plugin strips `/package.json` from a resolved path with a regex that only knows forward slashes, so on Windows every `import from 'sanity'` is aliased to a JSON file. `astro build` never loads the plugin, which is why CI and production were always green. New PORTABLE `src/lib/sanity-dedupe-alias.ts` (`fixSanityDedupeAlias()`, plus the testable `repairSanityDedupeAlias()`), wired into `vite.plugins` in `astro.config.mjs`, with `sanity-dedupe-alias.test.ts`. The upstream env off switch was tried and rejected: the server stays up but the Studio will not hydrate. No build output changed (byte-identical `dist/client` before and after, measured in the card).

---

_2026-09-06 — The starter catches up: Sanity phase 1, the family test standard, and two workflows harvested from the retiring church starter._

The starter had become the odd one out. It is structurally the canonical source (57 files carry the `PORTABLE` marker, PORTS.md has 44 cards, every client repo's `scripts/sync-check.mjs` diffs against it), but its stack and its gates were older than the sites it governs.

**A — Sanity phase 1** (PORTS card 10). `sanity` 6.4.0 to 6.9.1, `@sanity/vision` to 6.9.1, `@sanity/ui` 3.3.5 to 3.5.4, `@sanity/client` 7.23.0 to 7.26.2, `@sanity/visual-editing` 5.4.5 to 5.7.3 in both `dependencies` and `overrides` (npm refuses the whole install with EOVERRIDE otherwise), `@sanity/preview-url-secret` 4.0.8 to 4.1.5 (5.7.3 and 6.9.1 both want ^4.1.2, and 4.0.8 would nest a second copy). Stops at 6.9.1 deliberately: 6.9.2 is a PATCH release that crosses to `@sanity/ui` 4, which is a real migration. `@sanity/icons` stays on 3.x hoisted and the `sanity-plugin-utils` 2.0.6 override stays pinned. The same set is already human-verified in a signed-in Studio on presacademy, reid-design-site and mas-monograms. Verified here: exactly one `@sanity/ui` and one `styled-components` on disk and in the lockfile, one `errors.md#` bundle, typegen byte-stable, parity 10/10 after re-capture (the Studio's vendor CSS chunks moved; no page content did).

**B — The family test standard** (new PORTS card 35). The repo had `ci.yml`, `deploy-staging.yml` and `publish-due.yml`, no Playwright, no Lighthouse, and a CI job that ran typegen, build and the unit tests only. It now runs the family's whole gate: `astro check`, eslint, `prettier --check`, unit tests, `check:links`, the four Playwright suites on chromium and a WebKit iPhone profile, and a separate `lighthouse.yml` with an explicit url list and accessibility as a hard gate at 1.0.

Turning gates on for the first time is where the value was. `astro check` reported **222 errors**, and 163 of them were one bug: `sanityFetch(query, {}, null)` let TypeScript infer `T` from the empty fallback, so every page helper resolved to `Promise<null>` and every property read downstream was "does not exist on type 'never'". Two overloads on `sanityFetch` name what an untyped GROQ projection actually returns. The rest: `modules/` was being type checked in place when it is staged by design; nine components each redeclared a narrower image type than the projection returns (one shared `SanityImageObject` now); four hand-authored "U7" projected block types had drifted from the generated ones, which was a TODO the type check closed; a patch-builder interface that made `.setIfMissing(...).commit()` uncompilable; a spacer-divider branch testing for a variant the schema has never offered.

`check:links` found **135 broken internal links across ten pages**, all one cause: the nine opt-in module routes were treated as visible-unless-switched-off, like core sections, so a fresh clone rendered a footer and a nav full of links to routes it never builds. `getSectionVisibility` now has two rules, one per kind of route.

The Playwright suites found three real bugs on their first run: two region landmarks with the same accessible name on `/privacy`; `text-foreground/60` under 4.5:1 in two places; and every `<select>` on `/contact` with no focus indicator at all on Safari and iOS, because a Tailwind `focus:ring` is a box-shadow and WebKit drops box-shadow on native form controls. Chromium showed nothing wrong for that last one, which is the argument for running the sweep on both engines.

The format pass was verified with `npm run parity`, not by eye. A prettier pass can silently eat a meaningful space in an Astro template, and the one apparent text difference turned out to be React's `<!-- -->` separator moving where the parity normalizer collapses whitespace; the real `dist/client` HTML still reads "How did you hear about us? (optional)".

**C — Harvested from `ncs-church-starter`** before it is retired as a second library of record: `sanity-backup.yml` and `uptime.yml`, in the church starter's template stance (gated, schedule commented out, project id and origin read from repo variables) with the fixes the client repos had already earned folded in, encrypt-before-upload and the `--project-id` flag. The church-specific schema types were deliberately not taken; that is a separate decision.

---

_2026-08-28 — The Squarespace-grade editor: Astro 7, Sanity 6.4, embedded single-package Studio, live preview, in-canvas section controls._

The template takes the whole modern stack its descendant presacademy pioneered, so every future site is born with it. Four phases, each gated before the next.

**A — Framework upgrade.** Astro 6.3 to 7.2, `@astrojs/cloudflare` 13.5.5 to **14.2.4 exact** (the last release whose wrangler peer range fits the pin below), `@astrojs/react` 6, `@astrojs/mdx` 7, `wrangler` pinned `~4.110.0` (PORTS card 14), react/react-dom/react-is pinned **exact** 19.2.7 (card 13), and the `overrides: { vite: "^7" }` pin removed (it broke Astro 7's prerender step). `scripts/with-workerd.mjs` is now wired into `npm run build` (card 1), so the Windows prerender crash is handled rather than merely documented. Plus `session: false` in `astro.config.mjs`, `nodejs_compat` in `wrangler.jsonc`, `assets.not_found_handling` removed, and deploy switched to `wrangler deploy -c dist/server/wrangler.json`. Adapter 14 splits the output: `dist/client` is the static site, `dist/server` the SSR bundle.

Parity baselines were re-captured. Every diff across all nine routes was categorized first, and all of them fell into four framework-caused classes with nothing structural left over: the `<meta name="generator">` version string; `<astro-island uid="...">` (a generated identity, same family as the `prefix` the harness already normalizes); inline `<script>` and `<style>` bodies (esbuild and lightningcss changed their output); and whitespace inside text nodes (the Astro 7 compiler trims it). No class, id, aria, href, JSON-LD or text changed anywhere.

**B — Sanity 6.4 pin set and the studio fold.** The nested `studio/` package is **gone**. Schemas, structure and components moved to `src/sanity/`, the configs to the repo root (`sanity.config.ts`, `sanity.cli.ts`): one `package.json`, one `node_modules`. That is the real fix for the dual-module-tree crash that took presacademy's production Studio down on 2026-08-26 (card 10); `resolve.dedupe` is kept anyway as cheap insurance against a fork reintroducing a second resolution root. The Studio is now **embedded at `/studio`** through `@sanity/astro` and rebuilds with every deploy, so there is no hosted Studio to drift and no `studio:deploy` step; `sanity.cli.ts` deliberately omits `studioHost`/`deployment` so a stray `sanity deploy` cannot recreate the split. `buildLegacyTheme` (light-only, which left the Studio's dark mode all-white) gave way to `@sanity/ui`'s `buildTheme`; `apply-brand` now rewrites the Studio's two font stacks instead of a dozen legacy colour variables, and `brand.config.json`'s `studio.themeProps` became `studio.fonts`. `sanity-plugin-iframe-pane` retired in favour of the Presentation tool. CI lost its studio-prefix steps. Verified: exactly one `@sanity/ui` on disk, exactly one `errors.md#` chunk in the build, typegen byte-stable, standalone `npx sanity build .studio-dist` green, and the embedded Studio mounting in a real browser.

One markup change arrived with the refreshed lockfile and is unrelated to the fold: a newer react-aria inside `sonner` adds `data-react-aria-top-layer="true"` to the toaster region. After masking the framework-caused classes above, that attribute was the **only** residual difference on any page, which is what proved the fold itself render-neutral. Baselines re-captured a second time to absorb it.

**C — The preview stack** (cards 10 and 11). `src/lib/cms-preview.ts` (a second, runtime, draft-and-stega Sanity client, with this template's own enum fields seeded into `NON_STEGA_FIELDS`), `src/lib/preview-auth.ts` (a token fingerprint in the preview cookie, not the package's forgeable `'true'`), `/api/draft-mode/enable` and `/disable`, `/preview/live` (an SSE proxy over Sanity's listen API, never a poll), `/preview/[...slug]`, `PreviewLayout.astro` (chrome-less, forced motion end-states, the embedded-frame exit-button fix, and the click interceptor carrying this template's route map), `VisualEditingOverlay.tsx`, plus `src/sanity/resolve.ts` and a `PreviewNavigator` page list wired into `presentationTool`.

Because this template is page-builder-first, the four builder pages and every custom `page` doc preview in **full fidelity** through the same `SectionRenderer` the live page uses. The five bespoke pages (faq, contact, journal, privacy, 404) preview as their editable surface with a note saying so. No page-builder conversion was attempted: that is card 12 and a separate job.

Everything **fails closed** without `SANITY_TOKEN`, and legibly. The preview entry points answer 503 naming the missing pieces rather than throwing a Sanity client error, because a fresh clone hitting `/preview` should read as "not set up yet", not as a bug in the template.

**D — In-canvas section controls** (card 17). `src/lib/preview-edit-attr.ts` plus a preview-only wrapper in `SectionRenderer`: with `editDoc` absent the wrapper is a `<Fragment>` and renders nothing at all, which is why the static build stayed byte-identical and `npm run parity compare` passes 10/10 with the feature installed. The `pageBuilder` arrays gained a shared grouped, searchable insert menu (`SECTION_INSERT_MENU` in `sections.ts`), which is the menu that opens **in the canvas** when an editor inserts a section. The seeded in-Studio guide gained a Preview map row, two how-tos and a tip covering all of it.

---

_2026-05-30 — Forked from the Reid Design build; genericized to the ncs-astro-sanity-starter (core foundation + opt-in module library + bootstrap docs). Future projects start their own history from this entry._

---

_2026-06-12 — Audit-driven hardening + UI component stack + CI (U1-U10)._

- **Structured data genericization.** Replaced client-specific nouns in JSON-LD, OG, and page copy with generic tokens. `businessType` field on `siteSettings` drives the schema.org `@type` value.
- **Robots + RSS endpoints.** `src/pages/robots.txt.ts` generates allow-all + correct sitemap reference at build time; `src/pages/journal/rss.xml.ts` wires `@astrojs/rss` for the journal feed.
- **Accessibility fixes.** Skip-link, aria labels, color contrast, heading hierarchy, and keyboard-nav passes across all section components.
- **Module query fixes.** Co-located query files for all 13 modules audited and corrected; module routes verified against `siteSettings.sectionVisibility` toggles.
- **apply-brand hardening.** `--check` flag (dry-run diff mode), `brand.config.schema.json` validation, `--radius` knob for border-radius token, `workerName`/`domain` field coverage, print footer rewrite. `docs/brand/` is current.
- **CI + lint + 79 tests.** `.github/workflows/ci.yml` mirrors the local gate (`npm run check`): typegen, site build, Studio build, all tests. `npm run check` is the canonical one-command pre-commit gate. New scripts: `lint`, `lint:fix`, `format`. Test suite expanded to 79 tests across 6 files in `src/lib/` (adds `scriptAccent`, `slugify`, `sectionVisibility`, `utils`).
- **UI component stack.** `src/components/starwind/` (Astro-native accordion, dialog, dropdown, tabs primitives). `src/components/primereact/` (PrimeReact escape hatch with `PrimeIsland.tsx` wrapper). Magic UI token audit applied. `docs/agent/component-sources.md` added (shadcn, Radix, Vega, Starwind, Magic UI, PrimeReact sourcing guide + token-remap cheat sheet).
- **Four new page-builder blocks.** `faqSection` (inline FAQ accordion, SELF_CONTAINED, references `faqItem` docs), `logoStripSection` (client/partner logo row or grid, SELF_CONTAINED), `embedSection` (sandboxed iframe/URL embed for Calendly/Tally/etc., SELF_CONTAINED), `teamSection` (inline team member grid, SELF_CONTAINED). Block library grows from 17 to 21 total (11 general + 10 rich).
- **Schema flexibility.** `businessInfo` gains `businessModel` (`'in-person'`/`'remote'`) and `additionalLocations`. `siteSettings` gains `socialLinks` structured array (supersedes legacy flat social fields). `faqCategory` document type added; `faqItem` gains `categoryRef` reference field.
- **Three new modules + virtual-services rename.** `events`, `donations`, `team` modules added (routes: `/events`, `/donate`, `/team`). `e-design` module renamed to `virtual-services` (route: `/virtual-services`). Total modules: 13.

---

_2026-06-12 — Page-builder-first upgrade (A through D)._

**A -- Page-builder core.** `studio/schemaTypes/sections.ts` defines 9 general block types (heroSection, richTextSection, imageTextSection, gallerySection, quoteSection, statSection, ctaBandSection, videoSection, spacerSection), a `SECTION_TYPES` constant as the single source of truth, and `additionalSectionsField` as an append zone any page can import. `src/components/SectionRenderer.astro` maps each block `_type` to a component and owns the alternating-surface cadence (logic extracted to `src/lib/sectionCadence.ts`, unit-tested; blocks carry no color field). A custom `page` document type gives editors free-form pages served by `src/pages/[slug].astro`. Reserved-slug guard lives inside `getStaticPaths` (Astro isolated-scope requirement); shared list at `src/lib/reservedSlugs.ts`, unit-tested. `businessInfo` singleton split out of `siteSettings` (service areas, travel, availability, geo); `getSiteSettings()` merges them back under flat names. GROQ `sectionsProjection()`, `getPage`, `getAllPageSlugs`, and `getNavPages` added to `src/lib/queries.ts`.

**B -- Section-driven core pages.** `studio/schemaTypes/richSections.ts` defines 8 rich section types (founderSection, servicesGridSection, testimonialsSection, storySection, valuesSection, processSection, serviceAreaSection, guaranteeSection) and per-page curated lists. The home, about, services, and process pages now hold a `pageBuilder` array (their old structured fields are hidden + readOnly for rollback); all four routes render via `<SectionRenderer>`. `src/data/defaultSections.ts` holds code-defined default section arrays so a fresh clone with no Sanity project still renders non-blank. The process page graduated from a module into core. `scripts/seed-core.mjs` seeds the `pageBuilder` arrays.

**C -- Modules (lean).** The 9 feature modules (portfolio, shop, e-design, gift-certificates, press, resources, lead-magnets, style-quiz, budget-calculator) ship built and OFF under `modules/`. Enabling is now copy-a-folder: each module's query functions live at `modules/<name>/src/lib/<name>Queries.ts`, so there is no hand-pasting into core `queries.ts`. `siteSettings.sectionVisibility` toggles each. Offering pages (e-design, gift, press, resources) stay fixed-order by choice.

**D -- Brand reskin system.** `brand/brand.config.json` is the single source of truth (identity + palette + fonts + logo paths). `npm run apply-brand` (`scripts/apply-brand.mjs`) deterministically and idempotently rewrites `globals.css` tokens, `src/data/site.ts`, `studio/sanity.config.ts`, OG inputs, and font imports, then regenerates the OG image. The `/reskin` Claude skill (`.claude/skills/reskin/SKILL.md`) orchestrates the full rebrand: interview, font package install, apply-brand, WCAG AA contrast check, visual check via defaultSections, copy retone, and human checklist.

**Verification baseline after this upgrade:** `npm run build`, `npm run typegen`, `npm test` (22 node --test unit tests for sectionCadence + reservedSlugs), `npm --prefix studio run build`. Live Playwright screenshots and actual seed runs require a connected Sanity project.*

---

_2026-08-27: This starter becomes the library of record for the site family._

Six canonical files were installed at their natural paths, each carrying a first-line
`PORTABLE:` marker naming this repo as the library of record: `scripts/with-workerd.mjs`
(Windows workerd wrapper, a no-op until the Astro 7 / adapter 14 upgrade),
`scripts/free-dist.mjs` (releases a stale dev server's handle on `dist/`, genericized so
a copy needs no edit in any repo), `scripts/page-parity.mjs` (rendered-HTML parity
harness, parameterized to auto-detect `dist/client` versus `dist` and to auto-discover
its routes), `scripts/lib/sanity-lib.mjs` (seed/patch plumbing: dry-run-by-default apply
gate, Portable Text builders, idempotent asset uploader, reconciled onto the existing
`scripts/lib/loadEnv.mjs` rather than carrying a second env parser), `src/lib/contrast.ts`
(WCAG contrast math), and the new `scripts/sync-check.mjs` (the drift check itself).

`src/lib/theme-tokens.test.ts` applies contrast.ts to this repo's own `@theme` palette,
so a reskin that pushes body text under 4.5:1 fails `npm test` instead of shipping.
`.github/workflows/ci.yml` gained the stale-types guard: CI regenerates the Sanity types
and fails if the committed `src/lib/sanity.types.ts` differs. New npm scripts: `parity`,
`sync-check`, `free-dist`. Parity baselines for the nine built routes are committed in
`scripts/.parity/`, proven by a build, capture, rebuild, compare cycle at 9/9 PASS.

`PORTS.md` was created with fifteen port cards and the applied-to matrix. See the
[Library of record](../../.claude/rules/library-of-record.md) rules file (split out of CLAUDE.md) for the working rules, above
all the docs-in-sync clause: an improvement that generalizes gets a card in the same
commit that generalizes it.
