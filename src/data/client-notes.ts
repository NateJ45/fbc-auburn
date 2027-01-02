// Safe to edit by hand
// The client review layer's settings and notes (PORTS.md card 195; First Baptist Auburn is where it
// started, 2026-10-23, as the "For Jacob" pill). What we need from Pastor Jacob, page by page, for
// the pre-launch preview. Shown by src/components/ClientNotes.astro as the "For Jacob" pill while
// CLIENT_NOTES_ACTIVE is true. Turn CLIENT_NOTES_ON off at launch (and the yellow highlighting of
// "[Jacob: ...]" placeholders goes with it). It also goes quiet by itself once src/data/site.ts
// holds the real domain, and src/lib/client-notes.test.ts fails until the switch is turned off.
//
// Keys are page paths with a trailing slash ("/" for Home). Keep each note to one thing he can
// act on: a title, then a sentence on what we want and why. Photos are not listed here: the shot
// list (src/data/shot-list.ts) adds one note per "Photo needed" box on the page.
//
// Since 2026-12-06 the pill and the highlights are hidden by default (the clean view), so anyone
// opening the preview sees the site as a visitor would. Send Jacob a link ending ?notes=1 to see
// them; the choice lasts for that browser tab.

import { clientNotesActive } from '../lib/client-notes.ts';
import { publicPath } from '../lib/page-path.ts';
import { site } from './site.ts';

/** THE SWITCH. On while the church is reviewing the pre-launch site (workers.dev). */
export const CLIENT_NOTES_ON = true;

/** What the pill calls the person it is for: "For Jacob". */
export const CLIENT_NAME = 'Jacob';

/** The words that mark wording to fill in: "[Jacob: ...]", "[Placeholder: ...]", "[Photo: ...]". */
export const MARKERS: readonly string[] = ['Client', 'Placeholder', 'Photo', 'Jacob'];

/** Whether the layer draws right now: the switch is on and the site is on a pre-launch address. */
export const CLIENT_NOTES_ACTIVE = clientNotesActive(CLIENT_NOTES_ON, site.url);

export interface ClientNote {
  title: string;
  detail?: string;
}

// Since 2026-11-19 (scripts/content/finished-copy.mjs) the pages hold finished copy, written from
// the church's own Facebook posts and, for belief and usual practice, the Baptist Faith and
// Message. The notes below are now what is left to approve or confirm, page by page. Since
// 2027-01-01 a question for him is written HERE, never in square brackets in a page's own words:
// those brackets were public (src/lib/unfinished.ts cuts them, and the build stops on one).
const NOTES: Record<string, ClientNote[]> = {
  '/': [
    {
      title: 'The pages are written now: please read and approve.',
      detail:
        'We filled every page from your own Facebook posts (your times, the Wednesday meal, Easter, the movie nights, the coat giveaway, the Christmas gifts and program) and, for beliefs, from the Baptist Faith and Message. Read it as a visitor would and tell us anything that is not true of Auburn.',
    },
    {
      title: 'Your welcome and your hello.',
      detail:
        'The line under "Come as you are." uses your Facebook bio ("everyone is family and loves the Lord"). The note signed by you, near the bottom, is written in your voice and mentions Kassie. Change any word you would not say.',
    },
    {
      title: 'The verse in the footer.',
      detail:
        'Home ends with Hebrews 13:8, "Jesus Christ is the same yesterday and today and forever.", the verse on your Facebook page, in the Legacy Standard Bible wording. Keep it?',
    },
    {
      title: 'Your TikTok in the footer.',
      detail:
        'The footer links to the auburn.pastor TikTok, labeled "Pastor Jacob on TikTok" so visitors read it as yours, not the church speaking. Does the church want it in the footer on every page, or would you rather it came out (or a church YouTube channel took its place)?',
    },
    {
      title: 'The times are confirmed from your posts and sign.',
      detail:
        'Sunday School 9:45 and worship 11:00; on Wednesday, dinner at 6:00, adult Bible study at 6:30 and children and youth at 6:00. If any of that changes, update it once in Site settings > Church facts and the whole site follows.',
    },
  ],
  '/about/': [
    {
      title: 'A year with us.',
      detail:
        'The blank-years timeline is now the church year as your posts show it: Easter, summer movie nights and haircuts, the fall coat giveaway and bonfire, Christmas, and every week. If you would rather tell the church’s history with dates, send us the years and we will add them.',
    },
    {
      title: 'When did the church begin?',
      detail:
        'Site settings has 1959 as the founding year, not confirmed. Is that right? Nothing on the page depends on it yet.',
    },
    {
      title: 'Which name should the site use?',
      detail:
        'The building says First Baptist Church of Auburn and the road sign says Auburn Baptist Church. The site uses the first and mentions the sign by name on Plan your visit. Is that right?',
    },
  ],
  '/what-we-believe/': [
    {
      title: 'Please approve this page before launch.',
      detail:
        'Every belief here is written out in full now, in plain words from the Baptist Faith and Message 2000, with the King James verses your posts quote, and the gospel at the top is in the words of your own sermon clips. It reads as settled, so it must not go live until you have read it and said yes, or changed it.',
    },
    {
      title: 'The Baptist Faith and Message as written?',
      detail:
        'The page says the church affirms it as its full statement of faith and links to it. The SBC page notes a later change to Article VI, on the office of pastor. Confirm you are happy with its current wording, or send the church’s own statement instead.',
    },
    {
      title: 'The end times.',
      detail:
        'The "Jesus will return" card keeps to what the Baptist Faith and Message says: Jesus will return in person, and he will judge everyone rightly. Your sermon clips teach a pre-tribulation rapture. Would you like the page to say so?',
    },
    {
      title: 'Your association.',
      detail:
        'The page says the church works with sister churches in Ohio and gives through the Cooperative Program. Is that right, and would you like the association named, or any missionaries the church supports?',
    },
    {
      title: 'The pictures beside each belief.',
      detail:
        'Each topic has a small brick picture: a crown for God, the cross, a dove, a cracked heart for sin, a broken chain for salvation, the cup and bread over water, the church, and light through the clouds. Tell us if any of them says the wrong thing.',
    },
  ],
  '/leadership/': [
    {
      title: 'About you.',
      detail:
        'Written from your posts: you and Kassie, several years here, another job through the week, preaching passage by passage, and Kassie leading the women’s Bible study and teaching the kids. Correct anything, or add how you came to Auburn.',
    },
    {
      title: 'Pastor Rick, by name.',
      detail:
        'How we are led names Dr. Richard Rhodus (Pastor Rick) as preaching and leading the Wednesday study, as your posts do. Is he happy to be named here?',
    },
    {
      title: 'Deacons and ministry leaders, with their permission.',
      detail:
        'Names and roles of anyone you would like introduced, and only once each of them has said yes.',
    },
    {
      title: 'A 30-second hello video?',
      detail:
        'Filmed on a phone, saying hello, it would sit beside your photo. The ask came off the page; send one any time and it goes in.',
    },
    {
      title: 'An email for you and the office, and office hours.',
      detail:
        'Put them in Site settings and they show in the contact card on this page and on Need the pastor?.',
    },
  ],
  '/plan-your-visit/': [
    {
      title: 'Is the front door at the top of the ramp the one guests use?',
      detail:
        'The sketch at the top of the walk pins it as the place to start. If guests come in another way, tell us which.',
    },
    {
      title: 'Dropping off and picking up children.',
      detail:
        'Where do parents bring a child at 9:45 and after worship, how do they get the child back, and who may collect them? Parents look for this first. There is a box for it in "Children, by time of day"; until it is filled in, the page says nothing about it.',
    },
    {
      title: 'The rooms, and who teaches.',
      detail:
        'Which room downstairs is for children at 9:45 and after worship, who teaches them at 9:45, and may a parent stay? Is Kids after worship every Sunday, and how long is it? Which room is the Wednesday Bible study in?',
    },
    {
      title: 'How far is the church after the light by the BP?',
      detail:
        'Your directions say 3.5 miles. Measured on the map, 4241 Hamilton-Scipio Road is about 2.4 miles after that light. Which should the page say?',
    },
    {
      title: 'What worship is like: three to check.',
      detail:
        'We kept to what your posts show, and wrote three things the usual Southern Baptist way: a time to respond at the close of the service, the Lord’s Supper open to anyone who has trusted Jesus (your posts show it at Easter and Christmas), and someone baptized as a baby being invited to be baptized as a believer. Tell us if any is not how Auburn does it.',
    },
    {
      title: 'Getting in with a walker or a wheelchair.',
      detail:
        'Is the basement door unlocked on Sunday mornings, and from what time? How many steps go down inside, and does the restroom have room for a walker or a wheelchair?',
    },
  ],
  '/ministries/': [
    {
      title: 'Is there a music team or choir?',
      detail: 'Two cards ask. If there is not, they come out.',
    },
    {
      title: 'One person to ask for each ministry.',
      detail:
        'Every card has an "Ask about ..." link to the contact form, with the ministry named in the message. Tell us who should get each one (a first name is enough), so it reaches the right person.',
    },
    {
      title: 'Ms. Kassie, by name.',
      detail:
        'The Kids card names Ms. Kassie as your posts do. Happy for her to be named? (Matthew 25 Ministries is now thanked by name for the Wednesday dinner, as you wrote.)',
    },
  ],
  '/sermons/': [
    {
      title: 'Do you want a Sermons page?',
      detail:
        'It lists each Sunday’s message with the passage and a video or audio link, and can be a podcast too. The example in the editor is hidden from visitors: until the first real one is added, the page says how to watch live.',
    },
    {
      title: 'Where would the recordings come from?',
      detail:
        'A Facebook or YouTube link, an audio file, or both. Whoever posts them would add each one in the editor.',
    },
    {
      title: 'Facebook live, and YouTube?',
      detail:
        'The Watch band points to your Facebook page for the live stream. If you have or want a YouTube channel, the latest message can show here automatically.',
    },
    {
      title: 'An audio recording, for the podcast.',
      detail:
        'The podcast fills itself from any sermon with an MP3 attached. If you can record Sunday’s message, people can listen in the car.',
    },
  ],
  '/events/': [
    {
      title: 'Put the big days in the website editor early.',
      detail:
        'The Christmas program, Easter, the movie nights, the coat giveaway and the bonfire. Added a month or two ahead, they show under "Coming up" here and on Home, and the church looks as busy as it is.',
    },
  ],
  '/give/': [
    {
      title: 'Giving by mail.',
      detail:
        'The page says to make checks out to First Baptist Church of Auburn and mail them to the church. Is that the right name and address?',
    },
    {
      title: 'How gifts are cared for: two facts.',
      detail:
        'Who counts the offering and whether givers get a statement each January, and whether the church votes on a yearly budget. The Cooperative Program line assumes the church gives through it: is that right?',
    },
  ],
  '/next-steps/': [
    {
      title: 'Joining the church.',
      detail:
        'Written the usual Southern Baptist way: talk with you about how they came to faith and their baptism, then a vote of the members. Is that how it works here, and is there a class?',
    },
    {
      title: 'Coffee with the pastor.',
      detail:
        'The page and the Ministries card now say "call or text the church, and Pastor Jacob will be glad to sit down with you". Happy to offer that?',
    },
  ],
  '/contact/': [
    {
      title: 'The church’s WhatsApp link.',
      detail:
        'You listed WhatsApp as one of the church’s accounts, with Facebook and TikTok. Do you want it on the website? If so, send us the link: a group invite (it starts https://chat.whatsapp.com/) or a number link (https://wa.me/ and the number). It then shows as a WhatsApp button beside Facebook here, in the footer and in the phone menu. You can add it yourself too: Site settings > Social and footer > Social links, paste the link.',
    },
    {
      title: 'The church email address.',
      detail:
        'Where messages from the contact form should go, and the address to show on the site.',
    },
    {
      title: 'The church phone.',
      detail:
        'The site shows (513) 863-3500, the number on your Facebook page, and says "Call or text". If it cannot take texts, untick "This number takes texts" in Site settings > Church facts.',
    },
  ],
  '/pastoral-care/': [
    {
      title: 'Need the pastor?: check the promises.',
      detail:
        'Hospital and home visits, the Lord’s Supper at home, funerals, weddings and help with a bill are written as offers. Take out any the church cannot keep.',
    },
    {
      title: 'Office hours and email.',
      detail: 'If there are any, they go in Site settings and show in the card on this page.',
    },
  ],
  '/journal/': [
    {
      title: 'A first real post.',
      detail:
        'The example is now the Children’s Christmas Program on December 2, from your Facebook invitation. Short posts like it keep the site alive: who would write them, and how often?',
    },
  ],
  '/bulletin/': [
    {
      title: 'Do you want a Bulletin page?',
      detail:
        'Each week’s bulletin or newsletter as a PDF people can download. It is empty until the first file is added.',
    },
    {
      title: 'Send us a recent bulletin.',
      detail: 'One past PDF is enough to show you how it looks.',
    },
    {
      title: 'When is it posted, and by whom?',
      detail:
        'Until the new one is up, the page keeps last week’s and says when the next goes up. Tell us the day (say, "by Saturday evening") and who uploads it.',
    },
  ],
  '/privacy/': [
    {
      title: 'Read this over.',
      detail:
        'It says what the site collects (very little) and why. Tell us if the church has its own policy it should match.',
    },
    {
      title: 'Who can people ask about their data?',
      detail: 'The page sends them to the contact form. Is the church happy to answer those?',
    },
  ],
};

/** The notes for a page path (with or without a trailing slash). */
export function notesFor(pathname: string): ClientNote[] {
  return NOTES[publicPath(pathname)] ?? [];
}

/** Every page with notes, for the one-page list we send Jacob. */
export function allNotes(): [string, ClientNote[]][] {
  return Object.entries(NOTES);
}
