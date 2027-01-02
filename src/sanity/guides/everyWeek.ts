// Safe to edit by hand. How to write a guide: docs/agent/studio-guides.md
// Site Guide, "Every week": the pastor's regular jobs.

import type { Guide } from './content.ts';
import {
  CHECKED,
  bullets,
  checklist,
  fold,
  h,
  note,
  p,
  path,
  related,
  shot,
  steps,
  table,
} from './write.ts';

const category = 'Every week' as const;

export const everyWeekGuides: Guide[] = [
  {
    slug: 'your-week',
    category,
    title: 'Your week on the website',
    icon: 'clock',
    lead: 'Four or five small jobs. Most of them take a couple of minutes on a phone.',
    diy: 'self',
    checked: CHECKED,
    body: [
      checklist(
        "**After Sunday:** [add Sunday's sermon](guide:add-sermon). The title and the video link are enough.",
        "**Midweek:** [put up this week's bulletin](guide:bulletin).",
        '**Midweek:** check the dates and times of the coming events under `Events`.',
        '**Any day:** read what has come into the [Inbox](guide:inbox).',
        '**When there is news:** [a short post](guide:news-post), or [a photo](guide:post-a-photo).',
        '**When something changes:** [a notice](guide:put-up-a-notice) or [a different time](guide:a-different-sunday).',
      ),
      p('`This Sunday` keeps count of what is ready. [How it works](guide:sunday-checklist).'),
      fold(
        'Missed a week?',
        p(
          'Nothing breaks. The home page stops naming an old sermon after eight days, and notices with a last day take themselves down.',
        ),
      ),
      related('sunday-checklist', 'quick-update'),
    ],
  },

  {
    slug: 'sunday-checklist',
    category,
    title: 'Get this Sunday ready',
    icon: 'check',
    lead: 'One screen shows what is ready for the coming Sunday and publishes it together.',
    diy: 'self',
    checked: CHECKED,
    body: [
      path(['This Sunday'], { tool: 'sunday' }),
      steps(
        {
          text: 'Open `This Sunday` from the menu or from Home.',
          see: "the date, that day's gatherings, a wall with a brick for each job, and a row for each job under it. A solid brick is done.",
        },
        'Work down the rows that say `To do` or `Started`. The button on each opens the right thing, with the date filled in.',
        'Under `Publish everything for Sunday`, tick what is ready and press the button.',
      ),
      table(
        ['Row', 'Ready when'],
        ['Sermon', 'A sermon dated that Sunday has a title and a passage, and is published'],
        ['Bulletin', 'A bulletin for that Sunday has its PDF, and is published'],
        ['Notices and events', 'Nothing is needed. Read them to check they are right'],
        ['Times', 'The usual times, or a change under `A different Sunday`'],
        ['Live link', 'The website knows where people can watch'],
      ),
      h('Start the sermon from the livestream'),
      p(
        "`New sermon from the livestream` lists the newest videos on the church's YouTube channel, once the channel is in `Church facts`. Pick one and press `Make a sermon draft`: the title and the video link are filled in.",
      ),
      fold(
        'One of them did not publish',
        p(
          'It still needs something, or points at something that is not published. Open it and press `Publish` there to see what it needs.',
        ),
      ),
      related('your-week', 'add-sermon', 'bulletin'),
    ],
  },

  {
    slug: 'add-sermon',
    category,
    title: "Add Sunday's sermon",
    icon: 'play',
    lead: 'Fill in one form. The Sermons page, the home page and the podcast all follow.',
    diy: 'self',
    checked: CHECKED,
    takes: 'About 5 minutes',
    ready: [
      'The title and the Bible passage',
      'The link to the video',
      'The recording, if you have one',
    ],
    body: [
      path(['Home', "Add Sunday's sermon"], { create: 'sermon' }),
      steps(
        {
          text: "On Home, press `Add Sunday's sermon`.",
          see: "the date of last Sunday and the pastor's name already filled in.",
        },
        'Type the `Sermon title` and the `Bible passage`, like **John 3:1-21**.',
        'Beside `Web address ending`, press `Generate`.',
        'Open the `Video, audio and notes` tab and paste the link in `Video link`.',
        'Press `Publish`.',
      ),
      p('In a hurry on your phone? `Quick update` has a shorter form with just the basics.'),
      h('Copying the video link'),
      bullets(
        '**YouTube:** press `Share` under the video, then `Copy`. On a phone it is `Copy link`.',
        '**Facebook:** open the video itself, not the post. Open the three dots and choose `Copy link`.',
        '**TikTok:** a live video is only yours to see once it ends. Post it as a video first, then press the arrow beside it and `Copy link`.',
        'On YouTube and Facebook, a live stream keeps the same link once it is over.',
      ),
      p(
        'A YouTube video plays right on the sermon’s page. The other two open on their own site, and Facebook asks people to log in first.',
      ),
      h('The other boxes'),
      table(
        ['Box', 'What it does'],
        ['`Visiting preacher`', 'A name that is not on the people list. Clear `Preacher` first'],
        ['`Sermon series`', 'Files it with the rest of the series'],
        ['`Length in minutes`', 'Shows in the list of sermons'],
        ['`Audio recording`', 'A sound file. It plays on the page and goes into the podcast'],
        ['`Notes or outline`', 'A PDF or Word file people can open'],
      ),
      note(
        'positive',
        'The shelf fills in by itself',
        'The Sermons page shows the 66 books of the Bible as bricks. When you type the passage and publish, its book turns solid.',
      ),
      note(
        'positive',
        'The home page looks after itself',
        'It names the newest sermon for eight days after the date it was preached, then steps aside.',
      ),
      related('sermon-series', 'sunday-checklist', 'podcast'),
    ],
  },

  {
    slug: 'sermon-series',
    category,
    title: 'Start a new sermon series',
    icon: 'blocks',
    lead: 'A name, a picture and a sentence. The website works out the dates.',
    diy: 'self',
    checked: CHECKED,
    takes: 'About 5 minutes',
    ready: ['A wide picture, about 1600 by 900'],
    body: [
      path(['Content', 'Sermons', 'Series'], { pane: 'sermons;sermonSeries' }),
      steps(
        'Open `Content`, then `Sermons`, and choose `Series` under the title.',
        'Press `New series` and type the `Series title`.',
        'Beside `Web address ending`, press `Generate`.',
        'Add the `Series picture`. Sermons without a picture of their own use it.',
        'Write a sentence in `What the series is about`.',
        'Press `Publish`.',
      ),
      p('From now on, pick it in `Sermon series` on each sermon.'),
      p(
        'Going through one book? Pick it in `Book of the Bible`. Leave that empty for a series on a subject.',
      ),
      related('add-sermon', 'sections-media'),
    ],
  },

  {
    slug: 'bulletin',
    category,
    title: "Put up this week's bulletin",
    icon: 'document',
    lead: 'Upload the PDF. It always shows at /bulletin/, so that address never changes.',
    diy: 'self',
    checked: CHECKED,
    takes: 'About 2 minutes',
    ready: ['The bulletin as a PDF, with no private phone numbers or prayer needs in it'],
    body: [
      path(['Quick update', "Put up this week's bulletin"], { tool: 'quick-update' }),
      steps(
        "Open `Quick update` and press `Put up this week's bulletin`.",
        'Check the `Title`, and that `The Sunday it is for` is right.',
        'Add `The PDF`.',
        {
          text: 'Press `Put it up`.',
          see: 'the newest bulletin at /bulletin/ a few minutes later.',
        },
      ),
      note(
        'caution',
        'Uploaded files are public',
        'Anyone can open them. Take out phone numbers, addresses and prayer requests that are not meant for everyone.',
      ),
      h('From your phone'),
      steps(
        'Open the email the PDF came in and save it to your phone: `Save to Files` on an iPhone, `Download` on Android.',
        'Follow the steps above. When you tap the box for the PDF, choose `Browse` or `Files` and pick it.',
      ),
      h('Forms, newsletters and policies'),
      steps(
        'Open `Content`, then `Downloads`, and press `Upload a file`.',
        'Type a `Title`, pick the `Kind` and add the `File`.',
        'For something with an end date, fill in `Take it down after`.',
        'Press `Publish`.',
      ),
      p('To list them on a page, add a `Downloads` section.'),
      related('qr-codes', 'sunday-checklist'),
    ],
  },

  {
    slug: 'put-up-a-notice',
    category,
    title: 'Put up a notice',
    icon: 'notice',
    lead: 'A short line across the top of every page, until the day you pick.',
    diy: 'self',
    checked: CHECKED,
    takes: 'About 2 minutes',
    body: [
      path(['Quick update', 'Put up a notice'], { tool: 'quick-update' }),
      steps(
        'Open `Quick update` and press `Put up a notice`.',
        'Type `The notice` in one or two short sentences, like **Fall festival this Saturday at 4 pm.**',
        'Check `Last day to show it`. It starts as the coming Sunday.',
        'Press `Put it on the website`.',
      ),
      p(
        'Something called off? Use `Cancel or change something this week` instead. [How](guide:snow-sunday).',
      ),
      h('Change it, or take it down early'),
      steps(
        'Open `Content`, then `Questions and notices`.',
        'Click the notice.',
        'Change the `Message` or the `Hide after` day. To take it down now, turn off `Switched on`.',
        'Press `Publish`.',
      ),
      note(
        'tip',
        'One at a time is best',
        'Two notices stack up at the top of every page. Keep the one that matters most.',
      ),
      related('snow-sunday', 'put-up-a-popup', 'tell-about-an-event'),
    ],
  },

  {
    slug: 'snow-sunday',
    category,
    title: 'Cancel something for snow, or any reason',
    icon: 'clock',
    lead: 'Two quick jobs: a red notice, and the times for that day.',
    diy: 'self',
    checked: CHECKED,
    takes: 'About 5 minutes',
    body: [
      h('Tell people'),
      steps(
        'Open `Quick update` and press `Cancel or change something this week`.',
        'Fill in `What is changing`, like **No services this Sunday because of the snow. Stay safe.**',
        {
          text: 'Press `Put it on the website`.',
          see: 'a red notice on every page. It comes down by itself after Sunday.',
        },
      ),
      h('Change the times'),
      p(
        "A notice does not change the service times. Press `Change this Sunday's times` in `Quick update` and mark what is off. [The full steps](guide:a-different-sunday).",
      ),
      h('A notice on one page only'),
      steps(
        'Open the page, press `Add a section` and choose `Notice with dates`.',
        'Type the `Message`. Under `How important is it?`, pick `Urgent` for weather or a cancellation.',
        'Set `Show until`. That day is included.',
        'Press `Move up` until it is at the top, then `Publish`.',
      ),
      related('a-different-sunday', 'put-up-a-notice'),
    ],
  },

  {
    slug: 'tell-about-an-event',
    category,
    title: 'Add an event',
    icon: 'event',
    lead: 'Type it once under Events and it shows everywhere events show.',
    diy: 'self',
    checked: CHECKED,
    takes: 'About 3 minutes',
    ready: ['The day and the time', 'A line about who it is for'],
    body: [
      path(['Content', 'Events'], { pane: 'events' }),
      steps(
        'Press `New event` on Home. On your phone, `Add an event` in `Quick update` is a shorter form.',
        'Fill in `What is happening`, like **Fall festival**. Press `Generate` beside `Web address ending`.',
        'Set when it `Starts`. For something with no set time, turn on `All day`.',
        'Write `A line or two about it`.',
        {
          text: 'Press `Publish`.',
          see: 'the event on the Events page, in This week and on a page of its own.',
        },
      ),
      p('Leave `Where` empty if it is at the church. The website fills in the address.'),
      h('Make it repeat'),
      steps(
        'Open the `Repeats` tab and pick how, like `Every week`.',
        'Add a `Last date` if it ends, and `Skip these dates` for holiday weeks.',
      ),
      h('Take sign-ups'),
      steps(
        'Open the `Sign-up` tab.',
        'Pick `A form on this site`, then add `The sign-up form` and copy the event name into it.',
        'Fill in `How many places` if there is a limit. Everyone in a family counts.',
        'Press `Publish`. Replies arrive in the [Inbox](guide:inbox#Who is coming to an event).',
      ),
      p(
        'The form closes when the event starts, or at the time in `Stop taking replies at`. It never takes payments. For a paid event, say where to pay in the line under its heading.',
      ),
      h('Call it off'),
      p(
        'Turn on `Cancelled` and publish. It stays in the list marked as cancelled, so nobody turns up.',
      ),
      related('put-up-a-notice', 'calendar', 'inbox'),
    ],
  },

  {
    slug: 'calendar',
    category,
    title: 'See the whole month',
    icon: 'event',
    lead: 'Events, sermons, notices and changed Sundays, on one calendar.',
    diy: 'self',
    checked: CHECKED,
    body: [
      path(['Calendar'], { tool: 'calendar' }),
      steps(
        'Open `Calendar` in the menu. Use the arrows to change the month, and `Today` to come back.',
        'Click anything to open it.',
        'Click a day, then `Add an event on this day`, to start one there.',
      ),
      h('Move something to another day'),
      steps(
        {
          text: 'On a computer, drag it to the new day.',
          see: 'a note with the new date. Press `Undo` in it to put it back.',
        },
        'Open it and press `Publish`. The website shows the old date until you do.',
      ),
      p('On a phone, open it and change the date there. Do that for an event that repeats, too.'),
      p(
        'This is your view of the dates. Visitors see the Events page, which reads the same events.',
      ),
      related('tell-about-an-event'),
    ],
  },

  {
    slug: 'news-post',
    category,
    title: 'Write a news post',
    icon: 'post',
    lead: 'A thank-you, a report from Sunday or good news, under News and notes.',
    diy: 'self',
    checked: CHECKED,
    body: [
      h('A few lines from your phone'),
      steps(
        'Open `Quick update` and press `Write a short news post`.',
        'Type the `Headline` and `The post`. Leave an empty line between paragraphs.',
        'Press `Put it on the website`.',
      ),
      p(
        'To add a photo, press `Open it in the full editor` afterwards, or start from [Post a photo](guide:post-a-photo).',
      ),
      h('A longer post, at a desk'),
      steps(
        'Open `Content`, then `News and notes`, and press `New post`.',
        'Type the `Title` and press `Generate` beside `Web address ending`.',
        "Write one or two sentences in `Excerpt`. They show on the post's card and in Google.",
        'Add a `Cover image` if you have one.',
        'Open the `Content` tab and write the post in `Body`.',
        'Press `Publish`.',
      ),
      note(
        'caution',
        'Ask before you share a prayer need',
        'Only post one if the person asked for it to be shared, and in their words. Anything published can stay in Google for a while after you take it down.',
      ),
      fold(
        'Keep one post at the top',
        p('Turn on `Featured` on that post. It comes first whatever its date.'),
      ),
      fold(
        'Sort posts into categories',
        p(
          'Choose `Categories` under the title of `News and notes` to add or rename one. On a post, pick them in `Categories`; the first shows on its card.',
        ),
      ),
      related('post-a-photo', 'writing-help'),
    ],
  },

  {
    slug: 'quick-update',
    category,
    title: 'Use Quick update',
    icon: 'bolt',
    lead: 'The small jobs, one short form each. Made for a phone.',
    diy: 'self',
    checked: CHECKED,
    body: [
      path(['Quick update'], { tool: 'quick-update' }),
      steps('Open `Quick update` from Home or the menu.', 'Pick a job and fill in the boxes.', {
        text: 'Press the button at the end, usually `Put it on the website`.',
        see: '"Done. It is published." The website follows in a few minutes.',
      }),
      p(
        'These jobs publish straight away. Two do not: a photo is saved as a draft first, and a short link opens its own form.',
      ),
      shot('quick-update'),
      table(
        ['Job', 'What it makes'],
        ['`Post a photo`', 'A photo in a gallery or a new post, as a draft to check'],
        ['`Put up a notice`', 'A line across the top of every page'],
        ["`Add Sunday's sermon link`", 'The sermon, with its title and video'],
        ['`Cancel or change something this week`', 'A red notice that comes down after Sunday'],
        ["`Change this Sunday's times`", 'New times for one day, then back to normal'],
        ['`Add an event`', 'An event with a page of its own'],
        ['`Write a short news post`', 'A headline and a few lines'],
        ["`Put up this week's bulletin`", 'The PDF, at /bulletin/'],
        ['`Make a short link`', 'An address like /vbs'],
      ),
      p(
        'To add more later, open it from `Content`. `Messages` and `RSVPs` are here too; they open the Inbox.',
      ),
      related('your-week', 'phone-editing'),
    ],
  },
];
