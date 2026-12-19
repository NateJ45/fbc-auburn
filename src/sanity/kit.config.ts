// Safe to edit by hand
// =============================================================================
// The Studio kit's settings for First Baptist Church of Auburn
// =============================================================================
// The ONE site-specific file for the kit in src/sanity/kit/ (which names no
// site and can go back to the starter unchanged). Everything the editor reads
// in Home, the Checkup and the tour that is about THIS church lives here.
// Detail: docs/agent/studio-kit.md.
//
// The repo is public: no email addresses or other private contacts here. The
// help address comes from PUBLIC_STUDIO_HELP_EMAIL at build time (unset means
// the Ask card shows its words without an email button).
// =============================================================================

import type { KitConfig } from './kit/types';
import { genericRules, unconfirmedRule, plural, type CheckupRule } from '../lib/studio-checkup';
import { qualityRules } from '../lib/studio-checkup-quality';
import { addressRules } from '../lib/studio-checkup-addresses';
import { RESERVED_SLUGS } from '../lib/reservedSlugs';
import { CHURCH_TIME_ZONE } from '../lib/church-calendar';
import { exampleTextRule, llmsRules } from '../lib/studio-prepublish';
import { TOURS, WELCOME, WHATS_NEW } from './studio-tours';
import { guides, GUIDE_CATEGORIES, GUIDE_FOR_FIELD, GUIDES_FOR_TYPE } from './guides/content';
import { makeGuideView } from './components/GuideView';
import { envVal } from './urls';
import type { PageRules } from '../lib/page-guardrails';
import { brandIcon } from './brandIcons';
import { ClockIcon } from '@sanity/icons/Clock';
import { DownloadIcon } from '@sanity/icons/Download';
import { EnvelopeIcon } from '@sanity/icons/Envelope';
import { ComposeIcon } from '@sanity/icons/Compose';
import { MicrophoneIcon } from '@sanity/icons/Microphone';
import { BellIcon } from '@sanity/icons/Bell';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { LinkIcon } from '@sanity/icons/Link';
import { collectionRules } from './collectionCheckup';
import { comingSunday, lastSunday } from '../lib/studio-kit';
import { TIME_CHANGE_KINDS } from './schemaTypes/churchFacts';
import {
  buildEvent,
  buildNewsletter,
  buildNotice,
  buildPost,
  buildSermon,
  PASTOR_QUERY,
} from '../lib/quick-updates';
import { churchToday } from '../lib/sermons';
import { runPageCheck } from './actions/checkPage';
import { PAGE_BUILDER_TYPES } from './pageBuilderConfig';
import { slugify } from '../lib/slugify';
import { OWN_NEWSLETTER, OWN_NEWSLETTER_JOBS } from './ownNewsletter';
import { boardConfig } from '../config/board';

const PUBLISHED = '!(_id in path("drafts.**"))';

/**
 * Page types with a Google description (seoDescription). Not journalEntry: a
 * post's excerpt is its description when the SEO box is empty.
 */
const SEO_TYPES = [
  'homePage',
  'aboutPage',
  'faqPage',
  'contactPage',
  'journalPage',
  'privacyPage',
  'page',
  'sermonsPage',
];

/** Site rule: a notice still switched on after its end date. */
const expiredNotices: CheckupRule = {
  id: 'expired-notices',
  run: ({ published, now }) => {
    const old = published.filter(
      (d) =>
        d._type === 'announcement' &&
        d.enabled === true &&
        typeof d.endDate === 'string' &&
        Date.parse(d.endDate) < now,
    );
    if (!old.length) return null;
    return {
      severity: 'Worth a look',
      label: `${plural(old.length, 'notice')} past its end date and still switched on`,
      detail:
        'The website stops showing a notice after its end date, so nothing is wrong, but switching it off keeps the list tidy.',
      target: { pane: 'content;announcement' },
      targetLabel: 'Open the notices',
    };
  },
};

export const kitConfig: KitConfig = {
  // The Report tool's parts and words (card 218).
  board: boardConfig,
  siteName: 'the church website',

  helper: {
    name: 'Nathan',
    email: envVal('PUBLIC_STUDIO_HELP_EMAIL'),
  },

  // Who gets the staff view (the simple Studio, no permanent delete), PORTS.md
  // card 175: by ROLE, anyone whose Sanity role is not Administrator (a Helper
  // invited from the People tool, Sanity's Editor role); PLUS the ids listed
  // here (administrators who should see the simple view too, the pastor), by
  // Sanity user id; PLUS any account marked "Simple view" in the Studio (the
  // People tool; no deploy needed). The list ADDS to the role rule.
  staff: [],

  // The Report is left off so only administrators see it; add 'report' here
  // when the client should have it (PORTS.md card 218).
  staffTools: [
    'home',
    'quick-update',
    'structure',
    'presentation',
    // Everyone signed in sees the Inbox and Contacts, prayer requests included (Nathan, 2026-12-13).
    'inbox',
    'contacts',
    // The serving rota (2026-12-13): everyone signed in can fill a Sunday.
    'rota',
    // The old screens are doorways into the Inbox now (src/sanity/inbox/index.tsx); kept so links land.
    'messages',
    'requests',
    'rsvps',
    'site-guide',
    'checkup',
  ],
  toolOrder: [
    'home',
    'report',
    'quick-update',
    'structure',
    'presentation',
    'inbox',
    'contacts',
    'rota',
    'messages',
    'requests',
    'rsvps',
    'site-guide',
    'checkup',
    'media',
    'accounts',
  ],
  toolTitles: { structure: 'Content', presentation: 'Live preview' },

  // Desk items only a developer needs (ids from src/sanity/structure.ts).
  // None yet: the guides send the editor to Redirects, Our church at a glance
  // is his, and Saved sections feed Live preview. Add an id here when a
  // list appears that only a developer should see.
  staffHiddenPanes: [],

  trashTypes: {
    // One name per thing, matching the desk (FBC Auburn, 2026-10-18).
    announcement: 'Notice',
    popup: 'Popup',
    faqItem: 'Question',
    faqCategory: 'Question group',
    journalEntry: 'Post',
    journalCategory: 'Post category',
    sermon: 'Sermon',
    sermonSeries: 'Sermon series',
    person: 'Person',
    personGroup: 'People group',
    download: 'Download',
  },

  weekStartsOn: 1,
  // The Sunday checklist (card 111, 2026-10-18). Sermon, bulletin, news and notices tick
  // themselves from the content; "Checkup" ticks itself when nothing needs doing; the
  // events job is ticked by hand (the website cannot judge whether the dates are right), on a
  // small document per week, so the list starts fresh every Monday.
  thisWeekTitle: 'Sunday checklist',
  thisWeek: [
    // The collections (2026-10-18). The week starts on Monday, so "this week" for Sunday's
    // sermon and bulletin reaches back to the Saturday before it.
    {
      id: 'sermon',
      title: "Add Sunday's sermon",
      detail: 'The title, the passage and the video link. The home page names it for a week.',
      query: `count(*[_type == "sermon" && ${PUBLISHED} && dateTime(date + "T00:00:00Z") >= dateTime($weekStart) - 60*60*24*2])`,
      target: { create: 'sermon' },
      targetLabel: 'Add the sermon',
    },
    {
      id: 'bulletin',
      title: "Put up this week's bulletin",
      detail: 'Upload the PDF under Downloads. It shows at /bulletin/ straight away.',
      query: `count(*[_type == "download" && category == "bulletin" && ${PUBLISHED} && dateTime(date + "T00:00:00Z") >= dateTime($weekStart) - 60*60*24*2])`,
      target: { create: 'download' },
      targetLabel: 'Upload the bulletin',
    },
    {
      id: 'news',
      title: "Post this week's news",
      detail:
        'A short post about Sunday, an event or a prayer need keeps the website looking cared for.',
      query: `count(*[_type == "journalEntry" && ${PUBLISHED} && publishedAt >= $weekStart])`,
      target: { create: 'journalEntry' },
      targetLabel: 'Write a post',
    },
    {
      id: 'notices',
      title: 'Take down notices that have ended',
      detail: 'Switch off any notice banner whose date has passed.',
      query: `count(*[_type == "announcement" && ${PUBLISHED} && enabled == true && defined(endDate) && endDate < $now]) == 0`,
      target: { pane: 'content;announcement' },
      targetLabel: 'Open the notices',
    },
    {
      id: 'events',
      title: "Check this week's events",
      detail:
        'Open Events and check the dates, times and places for the week ahead. Tick this once they are right.',
      manual: true,
    },
    {
      id: 'checkup',
      title: 'Checkup is clear',
      detail: 'Nothing in the Checkup marked "Needs doing".',
      check: 'checkup',
      target: { tool: 'checkup' },
      targetLabel: 'Open the Checkup',
    },
  ],

  // Quick update (card 111): the jobs the pastor does from his phone each week. Each form
  // publishes straight away, so the builders in src/lib/quick-updates.ts return whole,
  // valid documents (tested in quick-updates.test.ts).
  // "Post a photo" on Quick update (card 125): a photo from a phone into a
  // gallery on any page, or into a new News and notes post. Always a DRAFT; the
  // editor presses Publish.
  postPhoto: {
    galleryTypes: [...PAGE_BUILDER_TYPES],
    note: "Photos of children need a parent's permission first, and never add a child's name.",
    post: {
      label: 'A new News and notes post',
      type: 'journalEntry',
      build: ({ title, alt, caption, image, now }) => ({
        _type: 'journalEntry',
        title,
        slug: { _type: 'slug', current: slugify(title) },
        excerpt: (caption || alt).slice(0, 220),
        coverImage: image,
        publishedAt: now.toISOString(),
        body: [
          {
            _type: 'block',
            _key: 'photo-intro',
            style: 'normal',
            markDefs: [],
            children: [
              { _type: 'span', _key: 'photo-intro-text', text: caption || alt, marks: [] },
            ],
          },
        ],
      }),
    },
  },

  quickUpdate: [
    {
      id: 'notice',
      title: 'Put up a notice',
      detail: 'A short line across the top of every page, until the day you pick.',
      icon: BellIcon,
      meaning: 'notice',
      fields: [
        {
          name: 'message',
          title: 'The notice',
          kind: 'text',
          required: true,
          max: 160,
          description: 'One or two short sentences, like "Fall festival this Saturday at 4 pm."',
        },
        {
          name: 'lastDay',
          title: 'Last day to show it',
          kind: 'date',
          required: true,
          initial: (now) => comingSunday(now),
        },
        {
          name: 'link',
          title: 'A link for more',
          kind: 'url',
          description: 'A full web address starting with https://',
        },
      ],
      build: (v) =>
        buildNotice({ message: v.message, lastDay: v.lastDay, link: v.link || undefined }),
      doneMessage:
        'The notice will be on the website in a few minutes, and it takes itself down after the day you picked.',
    },
    {
      id: 'sermon',
      title: "Add Sunday's sermon link",
      detail: 'The title and the video link. The rest can wait.',
      icon: MicrophoneIcon,
      meaning: 'scripture',
      fields: [
        { name: 'title', title: 'Sermon title', kind: 'string', required: true, max: 120 },
        {
          name: 'videoUrl',
          title: 'Video link',
          kind: 'url',
          required: true,
          description: 'Copy the link from YouTube or Facebook.',
        },
        {
          name: 'date',
          title: 'Date preached',
          kind: 'date',
          required: true,
          initial: (now) => lastSunday(now),
        },
        {
          name: 'passage',
          title: 'Bible passage',
          kind: 'string',
          description: 'Like "John 3:1-21".',
        },
      ],
      build: async (v, { client }) => {
        const pastorId = await client.fetch<string | null>(PASTOR_QUERY).catch(() => null);
        return buildSermon(
          { title: v.title, date: v.date, videoUrl: v.videoUrl, passage: v.passage },
          pastorId,
        );
      },
      doneMessage:
        'The sermon will be on the website in a few minutes. Open it in the full editor to add a summary or the audio.',
    },
    {
      id: 'this-week',
      title: 'Cancel or change something this week',
      detail: 'A notice in red that takes itself down after Sunday.',
      icon: CalendarIcon,
      meaning: 'times',
      fields: [
        {
          name: 'message',
          title: 'What is changing',
          kind: 'text',
          required: true,
          max: 160,
          description: 'Like "No Wednesday Bible study this week. See you Sunday."',
        },
      ],
      build: (v, { now }) =>
        buildNotice({ message: v.message, lastDay: comingSunday(now) }, 'urgent'),
      doneMessage:
        'The notice will be on the website in a few minutes and comes down by itself after Sunday.',
    },
    // A different Sunday (2026-10-26, docs/agent/church-data.md): one dated change to the times,
    // added to Site settings > Church facts > A different Sunday. Every place that shows the
    // times shows it that day, and the usual times come back by themselves the day after.
    {
      id: 'sunday-times',
      title: "Change this Sunday's times",
      detail: 'A different time, something cancelled, or an extra service. Back to normal after.',
      icon: ClockIcon,
      meaning: 'times',
      job: {
        kind: 'append',
        doc: 'siteSettings',
        array: 'timeChanges',
        itemType: 'timeChange',
        at: 'end',
      },
      fields: [
        {
          name: 'date',
          title: 'Which day',
          kind: 'date',
          required: true,
          initial: (now) => comingSunday(now),
        },
        {
          name: 'change',
          title: 'What is different',
          kind: 'select',
          required: true,
          options: TIME_CHANGE_KINDS.map((k) => ({ title: k.title, value: k.value })),
        },
        {
          name: 'service',
          title: 'Which gathering',
          kind: 'select',
          description: 'Leave it for an extra service.',
          options: [
            { title: 'Worship', value: 'Worship' },
            { title: 'Sunday School', value: 'Sunday School' },
            { title: 'Everything that day (to cancel)', value: 'all' },
          ],
        },
        {
          name: 'time',
          title: 'The time that day',
          kind: 'string',
          max: 20,
          description: 'Like "10:30 am" or "6 pm". Leave it empty when something is cancelled.',
        },
        {
          name: 'label',
          title: 'Name of the extra service',
          kind: 'string',
          max: 80,
          description: 'Only for an extra service, like "Christmas Eve candlelight".',
        },
        {
          name: 'note',
          title: 'A short note (optional)',
          kind: 'string',
          max: 120,
          description: 'Like "Weather: no Sunday School today".',
        },
      ],
      submitLabel: 'Put it on the website',
      doneTitle: 'The change is saved',
      doneMessage:
        'It will be on the website in about two minutes, and the usual times come back by themselves the day after. To check it or take it off, open Site settings, Church facts, A different Sunday.',
    },
    // 2026-10-19 (Studio complete, docs/agent/studio-plan.md): the rest of the weekly jobs
    // that fit a phone. The bulletin needs a file box, which forms do not have yet, so it is
    // on Home's big buttons and the Sunday checklist instead.
    // 2026-12-12: an event document (schemaTypes/event.ts), not a notice, now that the church
    // calendar lives in the Studio. It shows on Events, This week and
    // its own page; repeats, sign-ups and a picture are added under Events afterward.
    // scaffold: events
    {
      id: 'event',
      title: 'Add an event',
      detail: 'It goes on the Events page and This week, with a page of its own.',
      icon: CalendarIcon,
      meaning: 'event',
      fields: [
        {
          name: 'name',
          title: 'What is happening',
          kind: 'string',
          required: true,
          max: 80,
          description: 'Like "Fall festival" or "Ladies Bible study".',
        },
        { name: 'start', title: 'When it starts', kind: 'datetime', required: true },
        {
          name: 'place',
          title: 'Where (optional)',
          kind: 'string',
          max: 200,
          description: 'Like "Fellowship Hall". Leave it empty for the church.',
        },
        {
          name: 'about',
          title: 'A line or two about it (optional)',
          kind: 'text',
          max: 300,
          description: 'Who it is for and what to bring.',
        },
      ],
      build: async (v, { client }) => {
        const first = buildEvent({ name: v.name, start: v.start, place: v.place, about: v.about });
        const taken = await client
          .fetch<number>('count(*[_type == "event" && slug.current == $s])', {
            s: first.slug.current,
          })
          .catch(() => 0);
        return taken
          ? buildEvent({ name: v.name, start: v.start, place: v.place, about: v.about }, true)
          : first;
      },
      doneMessage:
        'It will be on the website in a few minutes. To make it repeat, take sign-ups or add a picture, open it under Events.',
    },
    // scaffold:end
    {
      id: 'post',
      title: 'Write a short news post',
      detail: 'A few lines for News and notes: a thank-you, a report, good news.',
      icon: ComposeIcon,
      meaning: 'post',
      fields: [
        { name: 'title', title: 'Headline', kind: 'string', required: true, max: 100 },
        {
          name: 'text',
          title: 'The post',
          kind: 'text',
          required: true,
          max: 2000,
          description:
            'Leave an empty line between paragraphs. Only share a prayer need here if the person asked for it to be public.',
        },
      ],
      build: (v, { now }) => buildPost({ title: v.title, text: v.text }, now),
      doneMessage:
        'The post will be on the website in a few minutes. Open it in the full editor to add a photo.',
    },
    {
      id: 'newsletter',
      title: "Start this week's newsletter",
      detail: 'The subject and a few opening words. The sermon and events fill themselves in.',
      icon: EnvelopeIcon,
      meaning: 'message',
      fields: [
        {
          name: 'subject',
          title: 'Subject line',
          kind: 'string',
          required: true,
          max: 120,
          description: 'What people see in their inbox, like "This week at Auburn: fall festival".',
        },
        {
          name: 'intro',
          title: 'Opening words',
          kind: 'text',
          max: 1200,
          description: 'A few friendly lines. You can change them before you send it.',
        },
      ],
      submitLabel: 'Save the issue',
      build: (v, { now }) =>
        buildNewsletter({ subject: v.subject, intro: v.intro }, churchToday(now)),
      doneMessage:
        'Saved, and not sent yet. Open it in the full editor, press "Send a test to me", read it, then send it to everyone.',
    },
    // Card 137 jobs (2026-10-19, Auburn's Phase A plan).
    // The bulletin is a new Download each week, so it is a create job with a file box
    // (an upload job needs one existing document to put the file into). The kind is fixed
    // to Bulletin and the date starts as the coming Sunday; the pastor still presses
    // nothing else: it publishes, and /bulletin/ shows the newest.
    {
      id: 'bulletin',
      title: "Put up this week's bulletin",
      detail: 'Pick the PDF and the Sunday it is for. It shows at /bulletin/.',
      icon: DownloadIcon,
      meaning: 'download',
      job: { kind: 'create', type: 'download', defaults: { category: 'bulletin' } },
      fields: [
        {
          name: 'title',
          title: 'Title',
          kind: 'string',
          required: true,
          max: 120,
          description: 'Like "Bulletin for October 25".',
        },
        {
          name: 'date',
          title: 'The Sunday it is for',
          kind: 'date',
          required: true,
          initial: (now) => comingSunday(now),
        },
        {
          name: 'file',
          title: 'The PDF',
          kind: 'file',
          required: true,
          accept: 'application/pdf',
          description:
            'Anything uploaded is public, so leave out private phone numbers and prayer requests.',
        },
      ],
      submitLabel: 'Put it up',
      doneTitle: 'The bulletin is up',
      doneMessage:
        'It will be at /bulletin/ in a few minutes. The address always opens the newest one.',
    },
    // Link tiles: they open their own screens and keep those screens' safeguards.
    // "Make a short link" (2026-10-26) opens a new short link rather than a short form:
    // the full form has the page picker, the clash warnings as he types, and the QR
    // code button, none of which a Quick update form can offer.
    {
      id: 'short-link',
      title: 'Make a short link',
      detail: 'A short address like /vbs for a bulletin, a flyer or a QR code.',
      icon: LinkIcon,
      meaning: 'link',
      job: { kind: 'link', target: { create: 'shortLink' } },
    },
    {
      id: 'messages',
      title: 'Messages',
      detail: 'What people sent through the website forms, in the Inbox.',
      icon: EnvelopeIcon,
      meaning: 'message',
      job: { kind: 'link', target: { tool: 'messages' } },
    },
    {
      id: 'rsvps',
      title: 'RSVPs',
      detail: 'Who has said they are coming to an event, in the Inbox.',
      icon: CalendarIcon,
      meaning: 'event',
      job: { kind: 'link', target: { tool: 'rsvps' } },
    },
    // Opens the Newsletter list, newest issue first. Sending stays on the issue itself, test first.
    {
      id: 'send-newsletter',
      title: 'Send the newsletter',
      detail: "Open this week's issue. Send yourself a test before it goes to everyone.",
      icon: EnvelopeIcon,
      meaning: 'message',
      job: { kind: 'link', target: { pane: 'content;newsletter' } },
    },
  ],

  checkup: {
    rules: [
      ...genericRules({
        seoTypes: SEO_TYPES,
        // podcastArtwork: Apple never reads a description. People's photos and sermon
        // pictures now need one (alt text everywhere, 2026-10-18), so the Checkup asks.
        altExemptFields: ['logo', 'favicon', 'icon', 'logoImage', 'seoImage', 'podcastArtwork'],
      }),
      // Seeded copy marks unconfirmed facts "to be confirmed" (service times,
      // the founding year, the verse), so the pastor can see what is left.
      unconfirmedRule(),
      // Card 245: redirects and short links the build had to leave out, and untidy addresses.
      // A route for every type with a page of its own (src/pages), no trailing slash.
      ...addressRules({
        reserved: RESERVED_SLUGS,
        routes: {
          page: (slug) => `/${slug}`,
          privatePage: (slug) => `/private/${slug}`,
          journalEntry: (slug) => `/journal/${slug}`, // scaffold: journal
          newsletter: (slug) => `/newsletter/${slug}`,
          event: (slug) => `/events/${slug}`,
          sermon: (slug) => `/sermons/${slug}`,
          sermonSeries: (slug) => `/sermons/series/${slug}`,
        },
        timeZone: CHURCH_TIME_ZONE,
      }),
      // Card 123: words still starting "Example:" from a page template, and the
      // files for AI assistants (/llms.txt, /llms-full.txt) being stale.
      exampleTextRule(),
      ...llmsRules({ pageTypes: ['page'] }),
      expiredNotices,
      // Sermons with nothing to watch or hear, people without a photo (2026-10-18).
      ...collectionRules,
      // Links, headings, long Google text, pages nobody can reach, private
      // pages (PORTS.md card 122). fixedPaths are this site's built routes;
      // routes maps each slugged type to its address.
      ...qualityRules({
        seoTypes: SEO_TYPES,
        fixedPaths: [
          '/',
          '/about/', // scaffold: about
          '/journal/', // scaffold: journal
          '/contact/',
          '/privacy/',
          '/give/',
          '/bulletin/',
          '/sermons/',
          '/sermons/podcast.xml',
          '/sunday.ics',
        ],
        routes: {
          page: (slug) => `/${slug}/`,
          privatePage: (slug) => `/private/${slug}/`,
          journalEntry: (slug) => `/journal/${slug}/`, // scaffold: journal
          sermon: (slug) => `/sermons/${slug}/`,
          sermonSeries: (slug) => `/sermons/series/${slug}/`,
        },
      }),
    ],
    ignoreTypes: ['sectionPreset', 'studioGuide', 'redirect'],
  },

  guide: {
    guides,
    categories: GUIDE_CATEGORIES,
    // "Start here" on the guide's first page (card 242).
    start: ['start-here', 'find-your-way', 'your-week', 'edit-a-page', 'studio-on-your-phone'],
    view: makeGuideView,
    // "Help for this page" (card 110): which guides each document type shows.
    forType: GUIDES_FOR_TYPE,
    // The quiet "How to" chip after a field's description (card 134): which
    // guide section explains which field, by name or schema type.
    forField: GUIDE_FOR_FIELD,
  },

  // Home's "Your pages" card (card 115): every page the pastor can change, in
  // the menu's own words, one click each. The five built pages are custom pages
  // (type 'page', ids from the seed); "Other pages you built" lists any new
  // custom page by name without touching this file. Give and This week's bulletin
  // are Studio pages since 2026-10-26 (scripts/content/builder-pages.mjs), and the
  // old Questions page is not listed (it forwards to Plan your visit). Desk ids are
  // load-bearing (structure.ts).
  pages: [
    {
      title: 'Main pages',
      links: [
        { title: 'Home', target: { doc: 'homePage' } },
        { title: 'About', target: { doc: 'aboutPage' } },
        { title: 'Plan your visit', target: { doc: 'page-plan-your-visit', type: 'page' } },
        { title: 'What we believe', target: { doc: 'page-what-we-believe', type: 'page' } },
        { title: 'Ministries', target: { doc: 'page-ministries', type: 'page' } },
        { title: 'Leadership', target: { doc: 'page-leadership', type: 'page' } },
        { title: 'Watch', target: { doc: 'page-watch', type: 'page' } },
        { title: 'Sermons', target: { doc: 'sermonsPage' } },
        { title: "This week's bulletin", target: { doc: 'page-bulletin', type: 'page' } },
        { title: 'News and notes', target: { doc: 'journalPage' } }, // scaffold: journal
        { title: 'Give', target: { doc: 'page-give', type: 'page' } },
        { title: 'Contact', target: { doc: 'contactPage' } },
        { title: 'Privacy policy', target: { doc: 'privacyPage' } },
      ],
    },
    { title: 'Other pages you built', listType: 'page' },
    // Password pages (card 122), listed by name like the pages above.
    { title: 'Private pages', listType: 'privatePage' },
    {
      title: 'Sermons, people and more',
      links: [
        { title: 'Sermons', target: { pane: 'sermons;sermon' } },
        { title: 'Sermon series', target: { pane: 'sermons;sermonSeries' } },
        { title: 'People', target: { pane: 'people;person' } },
        { title: 'Downloads and bulletins', target: { pane: 'downloads;download' } },
        { title: 'News and notes', target: { pane: 'journal;journalEntry' } },
        { title: 'Notices', target: { pane: 'content;announcement' } },
        { title: 'Popups', target: { pane: 'content;popup' } },
        { title: 'Questions and answers', target: { pane: 'content;faqItem' } },
      ],
    },
    {
      title: 'Site-wide',
      links: [
        {
          title: 'Church facts',
          detail: 'Service times, address, phone',
          target: { doc: 'siteSettings', field: 'churchAddress' },
        },
        { title: 'Menus', target: { doc: 'siteSettings', field: 'navItems' } },
        { title: 'Footer', target: { doc: 'siteSettings', field: 'footerColumns' } },
        { title: 'Site settings', target: { doc: 'siteSettings' } },
      ],
    },
  ],

  // Home's banner (card 118, 2026-10-18): the navy welcome at the top of Home, dressed in the
  // church's own brand. The full-colour mark on a light disc (it carries the story colours the
  // white mark loses), the stone path from the water to the red cross along the foot
  // (npm run gen:stones writes it) and the editor's name in gold. The Auburn Stone brick lettering
  // was dropped on 2026-10-26 (old logo work); titles set in the plain display face.
  homeBanner: {
    mark: '/studio-banner/mark.svg',
    motif: '/studio-banner/stone-path.svg',
    motifNarrow: '/studio-banner/stone-path-phone.svg',
    accent: '#B5503A',
  },

  // Home's big buttons (card 110): the pastor's most common jobs, as intent
  // links. Keep it to four. FBC Auburn (2026-10-19): Sunday's sermon, the
  // service times, a new page and the bulletin.
  quickActions: [
    // 2026-10-18: a sermon in the archive replaced "Name last Sunday's message" (the Watch
    // section's hand-typed entry, which still works). The date fills in as the Sunday just gone
    // and the preacher as the pastor (sermons.ts initialValue).
    {
      title: "Add Sunday's sermon",
      detail:
        'The title, the passage and the video link. The date and preacher fill themselves in.',
      target: { create: 'sermon' },
      icon: MicrophoneIcon,
    },
    {
      title: 'Change the service times',
      detail: 'Church facts. Every page that shows a time reads it from here.',
      target: { doc: 'siteSettings', field: 'serviceTimes' },
      icon: ClockIcon,
    },
    {
      title: 'Add a page',
      detail:
        'Press + and pick from about 40 ready-made pages: Plan a visit, Kids, VBS, Easter and more.',
      target: { pane: 'pages;page' },
      // A pane target has no document type to take art from, so name the brick art outright.
      icon: brandIcon('pages'),
    },
    // 2026-10-19: the bulletin replaced "Edit the menus" (a monthly job at most; the menus
    // are still one click away in "Your pages", Site-wide). The same job is also a Quick
    // update tile (id 'bulletin', a create job with a file box); this button opens the full
    // editor instead, with the new download started as a bulletin dated today.
    {
      title: "Put up this week's bulletin",
      detail: 'Upload the PDF. It shows at /bulletin/ a few minutes after you publish.',
      target: { create: 'download' },
      icon: DownloadIcon,
    },
  ],

  // The page check inside "Help for this page" (card 110): the same three
  // checks as the "Check this page..." action, on the page-builder types.
  pageCheck: { types: [...PAGE_BUILDER_TYPES], run: (doc, client) => runPageCheck(client, doc) },

  // Card 137: the spotlight tours, the welcome and What's new live in
  // studio-tours.ts (plain data, unit-tested; Auburn's own tours, mapped from the
  // Phase A plan on 2026-10-19). tourSteps stays as the fallback.
  tours: TOURS,
  welcome: WELCOME,
  whatsNew: WHATS_NEW,

  tourSteps: [
    {
      title: 'This is Home',
      short: 'Home',
      meaning: 'home',
      body: 'Home opens first every time. It shows what to do this week, whether your last change is on the website yet, and anything that needs fixing.',
    },
    {
      title: 'Content is where you edit',
      short: 'Content',
      meaning: 'pages',
      body: 'Choose Content in the menu on the left to change the words and pictures on any page, add a news post or put up a notice.',
    },
    {
      title: 'Live preview shows the real page',
      short: 'Preview',
      meaning: 'preview',
      body: 'Live preview shows the website as visitors will see it, with your unpublished changes in place. Click any words on it to edit them right there.',
    },
    {
      title: 'Nothing is public until you press Publish',
      short: 'Publish',
      meaning: 'publishing',
      body: 'Your changes are private until you press Publish. After that the website updates itself in a few minutes. Changed your mind? Use Undo, or move a thing to the Trash and bring it back later.',
    },
    {
      title: 'Help is always one click away',
      short: 'Help',
      meaning: 'guide',
      body: 'Site Guide, at the foot of the menu on the left, has step-by-step help for every job, and you can print any of it. Stuck? Home has a card for asking Nathan.',
    },
  ],

  liveSlowAfterMinutes: 15,

  // No homeRail: Auburn draws its own calm Home (src/sanity/home/AuburnHome.tsx, swapped in
  // by auburnShell), which folds the old rail cards into "Your website" and "Needs you".
  // Detail: docs/agent/studio-home-cards.md.

  features: {
    home: true,
    guide: true,
    checkup: true,
    tour: true,
    trash: true,
    // Off since 2026-12-12: src/sanity/editor/actionWrappers.tsx says it instead
    // ("Updating the website..." then "Live"), and sends the same PUBLISHED_EVENT.
    publishNote: false,
    // Card 115: Cloudflare Web Analytics through /api/studio/visitors/ (it
    // replaced the 2026-10-17 GA4 plan: cookieless, free, no service account).
    // The route says "not set up yet" until the Worker has CF_ANALYTICS_TOKEN,
    // CF_ACCOUNT_ID and CF_WEB_ANALYTICS_SITE_TAG (OPERATIONS.md, "Visitor numbers").
    visitors: true,
    // The email backbone (card 127): the Newsletter card and RSVP counts. Each
    // says "not set up yet" until the Worker has the settings (OPERATIONS.md, "Email").
    mail: true,
    // Home's Newsletter card alone (starter card 163): off while the website's own newsletter is off.
    newsletter: OWN_NEWSLETTER,
    // Card 110: the status line under the top bar, and the help panel.
    navbarStatus: true,
    helpPanel: true,
    // Card 123: "Before you publish", the Checkup for the open document.
    publishPanel: true,
    // Card 176: the People tool, for administrators (docs/agent/studio-people.md).
    people: true,
    // The Report tool (card 218): on when the build has PUBLIC_BOARD_REPORT=true
    // (deploy.yml passes the repository variable). Its parts are src/config/board.ts.
    // Off until the church's Google Analytics property exists (docs/agent/analytics.md).
    report: envVal('PUBLIC_BOARD_REPORT') === 'true',
  },

  // The People tool (starter card 176). Free for good (Nathan, 2026-10-26):
  // Helper stays greyed out even while a Growth trial lists the Editor role, so
  // nobody is invited into a role that turns read-only when the trial ends.
  // Helpers are invited as Administrators and given the Simple view (card 175).
  // Set 'auto' only if the church moves to a paid plan.
  people: {
    plan: 'free',
    roles: {
      helper: {
        description:
          'Can edit pages, sermons and notices, and ask an administrator to publish them. Sees the simple view of the Studio and cannot delete anything for good.',
      },
    },
    lead: 'Invite a deacon, a secretary or a volunteer. Sanity, the company that runs this editor, emails them a link to join. Everyone you add to the Studio can see contacts and prayer requests.',
  },
};

// The website's own newsletter job and tile are left out while Auburn's own newsletter is off
// (ownNewsletter.ts). Filtered here rather than in the list, so each job keeps its typing.
kitConfig.quickUpdate = kitConfig.quickUpdate?.filter(
  (job) => OWN_NEWSLETTER || !OWN_NEWSLETTER_JOBS.has(job.id),
);

/**
 * The site's own page-builder rules (the authoring kit, PORTS.md card 109).
 * Each one shows as a yellow WARNING beside a page's sections, never an error,
 * so nothing here can stop Publish or break content that is already live. The
 * built-in warnings (empty sections, leftover template example text, a synced
 * section with nothing picked) apply everywhere whatever this says. Logic and
 * tests: src/lib/page-guardrails.ts.
 *
 * The starter's defaults suit a custom page: open with a hero, one hero only,
 * and a nudge past twenty sections. A fork tunes these, or empties them.
 */
export const pageRules: PageRules = {
  // Document types the rules below apply to ('page' is a Custom page). The
  // built-in pages often open with something else on purpose, so they are off.
  appliesTo: ['page'],
  mustStartWith: ['heroSection'],
  atMostOnce: ['heroSection'],
  maxSections: 20,
};
