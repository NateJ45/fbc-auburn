// Safe to edit by hand
// What the review page (/review/) asks Pastor Jacob: the pages to look at, the questions only he can
// answer, the photos that matter most, and where his answers go (2027-01-01). This file is the
// site's own; the page that draws it is shared code (src/lib/review.ts, src/components/review/), so
// the next site needs only its own copy of this file.
//
// PUBLIC: this file and the page are both readable by anybody. Nothing private, no prices, nothing
// that reads as a complaint. Plain words, one thing per question, the quickest way to answer first.
// Belief is his word for word: the page asks him to approve it and never offers other wording.
//
// The questions are also the "For Jacob" notes: `pages` says where each one shows
// (src/data/client-notes.ts). Answered? Put the answer on the site, then delete the question here.
// Nice to have, but not needed for launch? It lives in docs/PENDING.md ("Nice to have from Jacob").
//
// An `id` is what his phone saves an answer under, so never reuse one for a different question.

import type { ReviewContent } from '../lib/review.ts';

export const REVIEW: ReviewContent = {
  greeting: 'Pastor Jacob',
  signature: 'Jacob',
  siteLabel: 'First Baptist Church of Auburn',
  subject: 'Auburn website',
  to: { name: 'Nathan', email: 'nathan@nixoncreativestudio.com' },
  minutes: 'ten',

  pages: [
    {
      title: 'Start with these',
      pages: [
        {
          path: '/',
          name: 'Home',
          line: 'What a newcomer sees first: the welcome, the times and the way in.',
        },
        {
          path: '/plan-your-visit/',
          name: 'Plan your visit',
          line: 'What a family wants to know before their first Sunday.',
        },
        {
          path: '/what-we-believe/',
          name: 'What we believe',
          line: 'Your own words. Please check them word for word.',
          good: 'I approve it',
          said: 'approved, word for word',
        },
        {
          path: '/leadership/',
          name: 'Leadership',
          line: 'Your story, and the people who lead the church.',
        },
        { path: '/about/', name: 'About', line: 'The church’s story, from 1957 to now.' },
      ],
    },
    {
      title: 'Then these',
      pages: [
        {
          path: '/ministries/',
          name: 'Ministries',
          line: 'Something for every age, Sundays and Wednesdays.',
        },
        {
          path: '/next-steps/',
          name: 'Next steps',
          line: 'Knowing Jesus, baptism, membership and serving.',
        },
        {
          path: '/pastoral-care/',
          name: 'Need the pastor?',
          line: 'Hospital visits, funerals, weddings and help with food.',
        },
        { path: '/prayer/', name: 'Prayer', line: 'Where people send you a prayer request.' },
        {
          path: '/contact/',
          name: 'Contact',
          line: 'How to call, text, write to or find the church.',
        },
        { path: '/give/', name: 'Give', line: 'Why we give, and the ways to do it.' },
        {
          path: '/invite/',
          name: 'Invite a friend',
          line: 'A card your people send to a friend from their own phone.',
        },
      ],
    },
    {
      title: 'Quick ones',
      pages: [
        {
          path: '/sermons/',
          name: 'Sermons',
          line: 'How to watch on Sunday, and past messages once the first one goes up.',
        },
        {
          path: '/events/',
          name: 'Events',
          line: 'What is coming up. The ones there now are samples.',
        },
        {
          path: '/journal/',
          name: 'News and notes',
          line: 'Short posts from the church. The ones there now are samples.',
        },
        {
          path: '/bulletin/',
          name: 'Bulletin',
          line: 'Each week’s bulletin. Empty until the first one goes up.',
        },
        {
          path: '/privacy/',
          name: 'Privacy',
          line: 'What the website keeps about people, which is very little.',
        },
      ],
    },
  ],

  questions: [
    {
      id: 'logo',
      pages: ['/'],
      label: 'The logo',
      ask: 'Is this the logo you want?',
      why: 'It goes on the website now, and on a sign or a shirt whenever you like.',
      picture: 'logo',
      options: [
        { value: 'yes', label: 'Yes, that is the one' },
        { value: 'change', label: 'Change something', box: 'What would you change?' },
      ],
    },
    {
      id: 'children-945',
      pages: ['/plan-your-visit/', '/ministries/'],
      label: 'Children at 9:45',
      ask: 'At 9:45, where do children go, and who is with them?',
      why: 'It is the first thing a parent wants to know. The room and a first name is plenty.',
      box: 'The room, and who is there',
    },
    {
      id: 'children-worship',
      pages: ['/plan-your-visit/', '/ministries/'],
      label: 'Little ones during worship',
      ask: 'When a helper looks after little ones during worship, where are they?',
      why: 'And how do drop-off and pick-up work, then and at 9:45?',
      box: 'The room, drop-off and pick-up',
    },
    {
      id: 'stairs',
      pages: ['/plan-your-visit/'],
      label: 'Steps down to the restroom',
      ask: 'How many steps are there inside, down to the restroom?',
      why: 'Somebody with a cane or a stroller will be glad to know before they come.',
      box: 'About how many',
      short: 'number',
    },
    {
      id: 'basement-door',
      pages: ['/plan-your-visit/'],
      label: 'The basement door on Sundays',
      ask: 'Is the basement door around the back unlocked on Sunday mornings?',
      why: 'The site sends anyone who cannot take the stairs to that door.',
      options: [
        { value: 'yes', label: 'Yes, it is unlocked' },
        {
          value: 'ask',
          label: 'No, somebody opens it',
          box: 'Who should they call or ask?',
        },
      ],
    },
    {
      // The directions on Plan your visit are his own words, so they stay at 3.5 until he says.
      id: 'miles',
      pages: ['/plan-your-visit/'],
      label: 'Miles from the light by the BP',
      ask: 'Is it 3.5 miles from the light by the BP, or about 2.4?',
      why: 'Your directions say 3.5, the map about 2.4. You drive it every week.',
      options: [
        { value: 'his', label: '3.5 is right' },
        { value: 'map', label: 'It is about 2.4' },
        { value: 'other', label: 'Something else', box: 'How far is it?' },
      ],
    },
    {
      // Two facts in one question, on purpose: the email to him says fifteen. The door comes first
      // because a Wednesday invitation leaves it out until he says (docs/PENDING.md, 1zz9).
      id: 'wednesday-door',
      pages: ['/ministries/'],
      label: 'Wednesday night, the door and the room',
      ask: 'Which door do people use on a Wednesday night, and which room is Bible study in?',
      why: 'So that a newcomer can walk straight in.',
      options: [
        {
          value: 'front',
          label: 'The front doors, up the ramp',
          box: 'Which room is Bible study in?',
        },
        {
          value: 'basement',
          label: 'The basement door, around the back',
          box: 'Which room is Bible study in?',
        },
        { value: 'other', label: 'Another door', box: 'Which door, and which room?' },
      ],
    },
    {
      id: 'leaders',
      pages: ['/leadership/'],
      label: 'The people named on Leadership',
      ask: 'Is everyone on the Leadership page happy to be named there?',
      why: 'Seven people are on it besides you, each with what they do.',
      see: { path: '/leadership/', label: 'See who is there' },
      options: [
        { value: 'yes', label: 'Yes, everyone' },
        { value: 'some', label: 'Leave somebody out', box: 'Who should come off for now?' },
      ],
    },
    {
      id: 'events',
      pages: ['/events/', '/'],
      label: 'What is coming up',
      ask: 'What is coming up at church?',
      why: 'Up to five things, each with the day, the time and the place. They replace the samples on Home and Events.',
      box: 'One on each line',
    },
    {
      id: 'sermon',
      pages: ['/sermons/'],
      label: 'The first sermon',
      ask: 'Which sermon should go up first?',
      why: 'The Sermons page is waiting for its first one. Paste a link to the video, or tell me the date and the passage.',
      box: 'A link, or the date and the passage',
    },
    {
      id: 'bulletin',
      pages: ['/bulletin/'],
      label: 'A recent bulletin',
      ask: 'Do you have a bulletin I can put up?',
      why: 'Any recent one will do. It also shows me the order of service.',
      options: [
        { value: 'yes', label: 'Yes, I will attach it to my email' },
        { value: 'no', label: 'Not right now' },
      ],
    },
    {
      id: 'checks',
      pages: ['/give/'],
      label: 'Checks by mail',
      ask: 'Is this right for checks that come by mail?',
      why: 'Made out to First Baptist Church of Auburn, and mailed to the church’s street address.',
      options: [
        { value: 'yes', label: 'Yes, that is right' },
        {
          value: 'change',
          label: 'Change something',
          box: 'Who to make it out to, or where to send it',
        },
      ],
    },
    {
      id: 'funds',
      pages: ['/give/'],
      label: 'Giving funds',
      ask: 'Should people be able to choose what their online gift goes to?',
      why: 'Right now every online gift goes to one general fund.',
      options: [
        { value: 'general', label: 'No, one general fund is fine' },
        { value: 'more', label: 'Yes, add others', box: 'Which ones? Missions, the building?' },
      ],
    },
    {
      id: 'fees',
      pages: ['/give/'],
      label: 'The card fee on online gifts',
      ask: 'When somebody gives online, should “cover the fees” already be ticked?',
      why: 'It is ticked for everyone now, so people give a little more than they typed unless they untick it.',
      options: [
        { value: 'ticked', label: 'Yes, leave it ticked' },
        { value: 'unticked', label: 'No, let each person choose' },
      ],
    },
    {
      id: 'facebook',
      pages: ['/sermons/', '/'],
      label: 'The church’s Facebook Page',
      ask: 'Can you let everybody see the church’s Facebook Page?',
      why: 'Only people logged in can watch there. It is usually a country or age limit, in the Page’s settings under “Followers and public content”.',
      options: [
        { value: 'done', label: 'Done, I took the limit off' },
        { value: 'none', label: 'I looked, and there is no limit' },
        { value: 'help', label: 'I would like some help with it' },
      ],
    },
  ],

  photos: [
    {
      id: 'portraits',
      title: 'You and each leader, head and shoulders',
      use: 'Home and Leadership',
      how: 'By a window or outside the front door. Phone upright.',
      example: 'pastor-portrait',
    },
    {
      id: 'worship',
      title: 'Sunday worship, from the back',
      use: 'Home, close to the top',
      how: 'The whole room singing. Phone sideways.',
      example: 'worship-wide',
    },
    {
      id: 'after',
      title: 'People talking after the service',
      use: 'Home and Ministries',
      how: 'Coffee, a handshake, a laugh in the aisle.',
      example: 'after-service',
    },
    {
      id: 'door',
      title: 'The front door on a Sunday morning',
      use: 'Home and Plan your visit',
      how: 'Door open, somebody there to say hello.',
      example: 'front-door',
    },
    {
      id: 'room',
      title: 'The children’s room, ready for Sunday',
      use: 'Plan your visit and Ministries',
      how: 'Just the room. No children’s faces without a signed form.',
      example: 'nursery',
    },
    {
      id: 'study',
      title: 'A Bible study around the table',
      use: 'Home and Ministries',
      how: 'From the side. Hands and open Bibles are enough.',
      example: 'bible-study',
    },
    {
      id: 'family',
      title: 'The church family together',
      use: 'About',
      how: 'On the front steps after a service. Phone sideways.',
      example: 'church-family',
    },
    {
      id: 'pantry',
      title: 'The food pantry at work',
      use: 'Ministries',
      how: 'People packing or handing out food, if they are happy to be shown.',
      example: 'food-pantry',
    },
    {
      id: 'baptism',
      title: 'A baptism',
      use: 'What we believe',
      how: 'With the family’s yes. The empty baptistry works too.',
      example: 'baptism',
    },
    {
      id: 'clips',
      title: 'A few short videos of church life',
      use: 'They play behind the welcome on Home',
      how: 'Five to ten seconds each, held still and sideways. No sound needed.',
      example: 'preaching',
    },
  ],
};
