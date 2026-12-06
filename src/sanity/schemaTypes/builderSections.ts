// Safe to edit by hand
// =============================================================================
// FBC Auburn's event and holiday page blocks (2026-10-26)
// =============================================================================
// Three blocks so the pastor can build an event or holiday page himself, the way a Squarespace
// page is put together: Event details (dates, times, place, a sign-up button and an automatic
// "Add to my calendar"), a Schedule (times and what happens, by day) and Cards with photos.
// A fourth, Candlelight (2026-11-09), is a band of candles with a "Lights down" switch for
// Christmas Eve; it draws its own band, so it has no look (src/lib/candlelight.ts).
//
// Spread into pageSectionSchemas (sections.ts), so every page builder offers them, and grouped in
// the "+ Add" menu by BUILDER_INSERT_GROUPS below. Drawn by src/components/builder-blocks/
// (BuilderBlock.astro picks the component); each has a fixture on /styleguide/sections/ and a
// picture in public/section-thumbnails/ (authoring.test.ts checks both). Logic, unit-tested:
// src/lib/builder-blocks.ts.
//
// THE RULES THESE FOLLOW:
//   - Rule 9: no colour field. Each block's only appearance field is `look`, through lookField(),
//     resolved by the cadence (src/lib/section-looks.ts); section-fields.test.ts reads this file.
//   - Rule 15: nothing computable is typed. The church's address comes from Church facts when
//     the place is left empty; the calendar file, the directions link, the day names and which
//     dates have passed are worked out at build time.
//   - Rule 8b: the time dropdowns (`startTime`, `endTime`) are in NON_STEGA_FIELDS.
//   - Words: plain American English for a pastor. No "CTA", "eyebrow" or "slug", no em-dashes.
// =============================================================================

import { defineArrayMember, defineField, defineType } from 'sanity';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { ClockIcon } from '@sanity/icons/Clock';
import { ImagesIcon } from '@sanity/icons/Images';
import { MoonIcon } from '@sanity/icons/Moon';
import { ExpandIcon } from '@sanity/icons/Expand';
import { UsersIcon } from '@sanity/icons/Users'; // scaffold: planner
import { BlockquoteIcon } from '@sanity/icons/Blockquote';
import { imageWithAlt } from './_imageWithAlt';
import { lookField } from './_appearanceFields';
import { TIME_OPTIONS } from '../../lib/builder-blocks';
import {
  CANDLE_DEFAULT,
  CANDLE_MAX,
  CANDLE_MIN,
  CANDLE_OPTIONS,
  CANDLELIGHT_HEADING,
} from '../../lib/candlelight';
import {
  MEMBER_STORIES_HEADING,
  MEMBER_STORIES_MAX,
  MEMBER_STORY_QUOTE_MAX,
} from '../../lib/member-stories';
// scaffold: planner
import {
  PLANNER_CARD_TITLE,
  PLANNER_HEADING,
  PLANNER_MAX_ROWS,
  PLANNER_WHO_OPTIONS,
} from '../../lib/planner';
// scaffold:end

const timeField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: 'string',
    description,
    options: { list: TIME_OPTIONS },
  });

const smallLineField = () =>
  defineField({
    name: 'eyebrow',
    title: 'Small line above the title (optional)',
    type: 'string',
    description: 'A few words in small capitals, like "Christmas at Auburn".',
    validation: (R) => R.max(40),
  });

const headingField = () =>
  defineField({ name: 'heading', title: 'Heading (optional)', type: 'string' });

const introField = () =>
  defineField({
    name: 'intro',
    title: 'A sentence or two under the heading (optional)',
    type: 'text',
    rows: 2,
  });

// ── Event details ────────────────────────────────────────────────────────────
export const eventDetailsSection = defineType({
  name: 'eventDetailsSection',
  title: 'Event details (date, time, place)',
  type: 'object',
  icon: CalendarIcon,
  description:
    'The when and where of one event, with an "Add to my calendar" link and directions made for you. Each date drops off the day after it happens, and the block disappears once every date has passed.',
  fields: [
    smallLineField(),
    defineField({
      name: 'title',
      title: 'Name of the event',
      type: 'string',
      description: 'Like "Christmas Eve at Auburn" or "Vacation Bible School".',
      validation: (R) => R.required().max(80),
    }),
    defineField({
      name: 'occurrences',
      title: 'Dates and times',
      type: 'array',
      description:
        'One line per date. Two services on the same night? Add the date twice, each with its own time and a label.',
      validation: (R) => R.required().min(1).max(12),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'eventDate',
          title: 'Date',
          fields: [
            defineField({
              name: 'date',
              title: 'Date',
              type: 'date',
              validation: (R) => R.required(),
            }),
            timeField('startTime', 'Starts at (optional)', 'Leave empty for an all-day event.'),
            timeField(
              'endTime',
              'Ends at (optional)',
              'Used for the calendar link. Without it the calendar holds an hour.',
            ),
            defineField({
              name: 'label',
              title: 'Label (optional)',
              type: 'string',
              description: 'Like "Candlelight service" or "Children’s program".',
              validation: (R) => R.max(60),
            }),
          ],
          preview: {
            select: { date: 'date', start: 'startTime', label: 'label' },
            prepare: ({ date, start, label }) => ({
              title: [date, start].filter(Boolean).join(' at ') || 'Date',
              subtitle: label,
            }),
          },
        }),
      ],
    }),
    defineField({
      name: 'place',
      title: 'Where (optional)',
      type: 'text',
      rows: 2,
      description:
        'Leave empty when it is at the church: the address comes from Church facts. Otherwise the place and its street address, like "Hamilton Park, 123 Main Street, Hamilton, OH". Directions are worked out from it.',
    }),
    defineField({
      name: 'note',
      title: 'A few words about it (optional)',
      type: 'text',
      rows: 3,
      description: 'What it is, who it is for, what to bring. Two or three sentences read best.',
    }),
    imageWithAlt({
      name: 'image',
      title: 'Photo (optional)',
      description: 'Shown beside the details on a computer, above them on a phone.',
    }),
    defineField({
      name: 'button',
      title: 'Main button (optional)',
      type: 'ctaBlock',
      description:
        'Sign up, RSVP or a link for more. "Add to my calendar" and "Directions" are added for you.',
    }),
    defineField({
      name: 'showCalendar',
      title: 'Show "Add to my calendar"',
      type: 'boolean',
      initialValue: true,
    }),
    lookField('eventDetailsSection'),
  ],
  preview: {
    select: { title: 'title', occ: 'occurrences', media: 'image' },
    prepare: ({ title, occ, media }) => ({
      title: title || 'Event details',
      subtitle: `Event details${Array.isArray(occ) && occ[0]?.date ? `, ${occ[0].date}` : ''}`,
      media,
    }),
  },
});

// ── Schedule ─────────────────────────────────────────────────────────────────
export const scheduleSection = defineType({
  name: 'scheduleSection',
  title: 'Schedule (times and what happens)',
  type: 'object',
  icon: ClockIcon,
  description:
    'A list of times and what happens at each, grouped by day if you like: "Christmas Eve: 4:00 children’s pageant, 5:30 candlelight service". For the church’s history, use the timeline instead.',
  fields: [
    headingField(),
    introField(),
    defineField({
      name: 'days',
      title: 'Days',
      type: 'array',
      description:
        'One day is plenty for a single evening (leave its name empty). Add more for a weekend or a week, like VBS.',
      validation: (R) => R.required().min(1).max(6),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'scheduleDay',
          title: 'Day',
          fields: [
            defineField({
              name: 'title',
              title: 'Name of the day (optional)',
              type: 'string',
              description: 'Like "Christmas Eve" or "Monday, June 15".',
              validation: (R) => R.max(50),
            }),
            defineField({
              name: 'items',
              title: 'What happens',
              type: 'array',
              validation: (R) => R.required().min(1).max(20),
              of: [
                defineArrayMember({
                  type: 'object',
                  name: 'scheduleItem',
                  title: 'Time',
                  fields: [
                    timeField(
                      'startTime',
                      'Time (optional)',
                      'Leave empty for something with no set time.',
                    ),
                    defineField({
                      name: 'title',
                      title: 'What happens',
                      type: 'string',
                      description: 'Like "Children’s pageant".',
                      validation: (R) => R.required().max(80),
                    }),
                    defineField({
                      name: 'note',
                      title: 'Short note (optional)',
                      type: 'string',
                      description: 'Like "In the fellowship hall" or "Nursery provided".',
                      validation: (R) => R.max(140),
                    }),
                  ],
                  preview: {
                    select: { title: 'title', time: 'startTime', note: 'note' },
                    prepare: ({ title, time, note }) => ({
                      title: [time, title].filter(Boolean).join('  ') || 'Time',
                      subtitle: note,
                    }),
                  },
                }),
              ],
            }),
          ],
          preview: {
            select: { title: 'title', items: 'items' },
            prepare: ({ title, items }) => ({
              title: title || 'Day',
              subtitle: `${Array.isArray(items) ? items.length : 0} times`,
            }),
          },
        }),
      ],
    }),
    lookField('scheduleSection'),
  ],
  preview: {
    select: { title: 'heading', days: 'days' },
    prepare: ({ title, days }) => ({
      title: title || 'Schedule',
      subtitle: `Schedule${Array.isArray(days) && days.length > 1 ? `, ${days.length} days` : ''}`,
    }),
  },
});

// ── Cards with photos ────────────────────────────────────────────────────────
export const photoCardsSection = defineType({
  name: 'photoCardsSection',
  title: 'Cards with photos',
  type: 'object',
  icon: ImagesIcon,
  description:
    'Two to six cards, each a photo, a title and a few words, with an optional link. They line up on their own: two or three across on a computer, one under another on a phone.',
  fields: [
    headingField(),
    introField(),
    defineField({
      name: 'cards',
      title: 'Cards',
      type: 'array',
      validation: (R) => R.required().min(2).max(6),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'photoCard',
          title: 'Card',
          fields: [
            imageWithAlt({
              name: 'image',
              title: 'Photo',
              validation: (R: { required: () => unknown }) => R.required(),
            }),
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              validation: (R) => R.required().max(60),
            }),
            defineField({
              name: 'body',
              title: 'A few words (optional)',
              type: 'text',
              rows: 3,
              validation: (R) => R.max(240),
            }),
            defineField({
              name: 'link',
              title: 'Link (optional)',
              type: 'ctaBlock',
              description:
                'With a link the whole card can be tapped. The button words show under the text.',
            }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'body', media: 'image' },
            prepare: ({ title, subtitle, media }) => ({ title: title || 'Card', subtitle, media }),
          },
        }),
      ],
    }),
    lookField('photoCardsSection'),
  ],
  preview: {
    select: { title: 'heading', cards: 'cards' },
    prepare: ({ title, cards }) => ({
      title: title || 'Cards with photos',
      subtitle: `Cards with photos${Array.isArray(cards) ? ` (${cards.length})` : ''}`,
    }),
  },
});

// ── Candlelight (2026-11-09) ─────────────────────────────────────────────────
// A short band with a row of candles and a "Lights down" switch, for Christmas Eve. It draws its
// own band (cream, and deep navy with the lights down), so it takes no look and sits outside the
// cadence (SELF_CONTAINED_TYPES in sectionCadence.ts). No colour field (rule 9): the two states
// are fixed in src/lib/candlelight.ts and measured to AA. `candles` is a number dropdown, which
// stega never encodes; it is in NON_STEGA_FIELDS anyway (rule 8b), since it picks the drawing.
export const candlelightSection = defineType({
  name: 'candlelightSection',
  title: 'Candlelight (a row of candles)',
  type: 'object',
  icon: MoonIcon,
  description:
    'A short band with a row of candles. Visitors can press "Lights down" to dim the band and watch the candles light one by one. Made for Christmas Eve.',
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      initialValue: CANDLELIGHT_HEADING,
      description: `Left empty, it reads "${CANDLELIGHT_HEADING}".`,
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'text',
      title: 'A line under the heading (optional)',
      type: 'text',
      rows: 2,
      description: 'Like "At the end of the service we pass the light from candle to candle."',
      validation: (R) => R.max(200),
    }),
    defineField({
      name: 'candles',
      title: 'How many candles',
      type: 'number',
      initialValue: CANDLE_DEFAULT,
      options: { list: CANDLE_OPTIONS, layout: 'radio', direction: 'horizontal' },
      validation: (R) => R.integer().min(CANDLE_MIN).max(CANDLE_MAX),
    }),
  ],
  preview: {
    select: { title: 'heading', candles: 'candles' },
    prepare: ({ title, candles }) => ({
      title: title || CANDLELIGHT_HEADING,
      subtitle: `Candlelight, ${typeof candles === 'number' ? candles : CANDLE_DEFAULT} candles`,
    }),
  },
});

// ── Photo break (2026-11-21) ─────────────────────────────────────────────────
// A full-width photograph between two long text bands, with one short line over it in Young
// Serif (white, on a navy shade). The inner-page rhythm pass: the inner pages were one cream band
// after another with almost no pictures. It draws its own band (the photo), so it takes no look
// and sits outside the cadence (SELF_CONTAINED_TYPES). No colour field (rule 9): the shade is fixed
// in builder-blocks.css. The motion (inset frame to full bleed as it scrolls in) is CSS only:
// docs/agent/animation.md, "Photo break".
export const PHOTO_BREAK_LINE_MAX = 80;
export const photoBreakSection = defineType({
  name: 'photoBreakSection',
  title: 'Photo break (a wide photo with a line)',
  type: 'object',
  icon: ExpandIcon,
  description:
    'A wide photo across the whole page, with one short line over it. Put one between two long text sections so the page can breathe.',
  fields: [
    imageWithAlt({
      name: 'image',
      title: 'Photo',
      description:
        'A wide photo, at least 2000px across. People, the building or the sanctuary all work. Keep the bottom left fairly calm: the line sits there.',
      validation: (R: { required: () => unknown }) => R.required(),
    }),
    defineField({
      name: 'line',
      title: 'A short line over the photo (optional)',
      type: 'string',
      description:
        'A few words from the page, like "Come as you are." Leave it empty for the photo alone.',
      validation: (R) => R.max(PHOTO_BREAK_LINE_MAX),
    }),
    defineField({
      name: 'link',
      title: 'Link under the line (optional)',
      type: 'ctaBlock',
      description: 'Shown as a small white link under the line, not as a button.',
    }),
  ],
  preview: {
    select: { title: 'line', media: 'image' },
    prepare: ({ title, media }) => ({
      title: title || 'Photo break',
      subtitle: 'Photo break',
      media,
    }),
  },
});

// ── Why I stayed (2026-12-06) ────────────────────────────────────────────────
// Short quotes from members, each with a first name and, if they like, a photo (UX upgrade PR E;
// Mobbin: Going and HoneyBook). It draws NOTHING until it has a story with words and a name, so it
// can sit on Home and About before the quotes arrive (src/lib/member-stories.ts). It draws its own
// band, so it takes no look and sits outside the cadence (SELF_CONTAINED_TYPES). No colour field
// (rule 9). Nobody's words go in here without their yes.
export const memberStoriesSection = defineType({
  name: 'memberStoriesSection',
  title: 'Why I stayed (quotes from members)',
  type: 'object',
  icon: BlockquoteIcon,
  description:
    "A few sentences from members about why they stay, each with a first name and, if they are happy to, a photo. Add this only with each person's yes. With nothing typed in, it shows nothing on the site, so it is safe to leave on a page while you collect them.",
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading (optional)',
      type: 'string',
      description: `Reads "${MEMBER_STORIES_HEADING}" if you leave it empty.`,
      validation: (R) => R.max(60),
    }),
    introField(),
    defineField({
      name: 'items',
      title: 'Stories',
      type: 'array',
      description: `Up to ${MEMBER_STORIES_MAX}. A story with no words or no first name is left out.`,
      validation: (R) => R.max(MEMBER_STORIES_MAX),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'memberStory',
          title: 'Story',
          fields: [
            defineField({
              name: 'quote',
              title: 'Their words',
              type: 'text',
              rows: 4,
              description:
                'A sentence or two, in their own words. Use only what they said or approved.',
              validation: (R) => R.required().max(MEMBER_STORY_QUOTE_MAX),
            }),
            defineField({
              name: 'name',
              title: 'First name',
              type: 'string',
              description: 'First name only, unless they asked for more.',
              validation: (R) => R.required().max(40),
            }),
            imageWithAlt({
              name: 'photo',
              title: 'Photo (optional)',
              description:
                'A close photo of their face works best. Leave empty if they would rather not.',
            }),
          ],
          preview: {
            select: { title: 'name', subtitle: 'quote', media: 'photo' },
            prepare: ({ title, subtitle, media }) => ({
              title: title || 'Story',
              subtitle,
              media,
            }),
          },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: 'heading', items: 'items' },
    prepare: ({ title, items }) => ({
      title: title || MEMBER_STORIES_HEADING,
      subtitle: `Why I stayed${Array.isArray(items) && items.length ? ` (${items.length})` : ', waiting for stories'}`,
    }),
  },
});

// scaffold: planner
// ── Plan your Sunday (2026-12-02) ────────────────────────────────────────────
// The Auburn classic planner: a visitor taps who is coming (grown-ups, a baby, kids, a teenager)
// and a card shows their Sunday morning in time order. The pastor types the rows; the chip labels,
// which chips show (only groups with a row), the order and the "For you and your kids" line are
// worked out (src/lib/planner.ts, rule 13). It draws its own cream band with a white card, so it
// takes no look and sits outside the cadence (SELF_CONTAINED_TYPES). `who` and `startTime` are
// dropdowns that drive the drawing, so both are in NON_STEGA_FIELDS (rule 8b).
const plannerRow = defineArrayMember({
  name: 'plannerRow',
  title: 'Step',
  type: 'object',
  fields: [
    timeField('startTime', 'Time', 'Pick from the list. Steps are shown in time order.'),
    defineField({
      name: 'title',
      title: 'What happens',
      type: 'string',
      description: 'Like "Adult Sunday School" or "Worship".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'note',
      title: 'A short note (optional)',
      type: 'string',
      description: 'One line under it, like "About an hour. Sit anywhere."',
      validation: (R) => R.max(140),
    }),
    defineField({
      name: 'who',
      title: 'Who is this step for',
      type: 'string',
      initialValue: 'everyone',
      description:
        'Everyone steps always show. A Baby, Kids or Teen step shows when the visitor taps that button, and the button only appears once a step is for that group.',
      options: { list: PLANNER_WHO_OPTIONS, layout: 'radio', direction: 'horizontal' },
    }),
  ],
  preview: {
    select: { time: 'startTime', title: 'title', who: 'who' },
    prepare: ({ time, title, who }) => ({
      title: [time, title].filter(Boolean).join('  ') || 'A step',
      subtitle: who && who !== 'everyone' ? `For: ${who}` : 'For everyone',
    }),
  },
});

export const plannerSection = defineType({
  name: 'plannerSection',
  title: 'Plan your Sunday (who is coming)',
  type: 'object',
  icon: UsersIcon,
  description:
    'Visitors tap who is coming (grown-ups, a baby, kids, a teenager) and see their Sunday morning, step by step, in time order.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      initialValue: PLANNER_HEADING,
      description: `Left empty, it reads "${PLANNER_HEADING}".`,
      validation: (R) => R.max(80),
    }),
    defineField({
      name: 'intro',
      title: 'A line under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(200),
    }),
    imageWithAlt({
      name: 'image',
      title: 'Photo beside it (optional)',
      description:
        'A tall photo of people on a Sunday morning. Left empty, the planner fills the width.',
    }),
    defineField({
      name: 'rows',
      title: 'The steps',
      type: 'array',
      of: [plannerRow],
      description: `Up to ${PLANNER_MAX_ROWS}. The card's title is "${PLANNER_CARD_TITLE}".`,
      validation: (R) => R.min(1).max(PLANNER_MAX_ROWS),
    }),
    defineField({
      name: 'button',
      title: 'Button under the card (optional)',
      type: 'ctaBlock',
      description:
        'No longer shown on the site: the planner now ends in its own "Tell us you are coming" button.',
      // Retired by UX PR C (2026-12-06): the summary's button replaced it. Hidden, never removed
      // (rule 1: removing the field would strand its data and show the "Remove field" trap).
      hidden: true,
    }),
  ],
  preview: {
    select: { title: 'heading', rows: 'rows' },
    prepare: ({ title, rows }) => ({
      title: title || PLANNER_HEADING,
      subtitle: `Plan your Sunday, ${Array.isArray(rows) ? rows.length : 0} steps`,
    }),
  },
});
// scaffold:end

export const builderSectionSchemas = [
  eventDetailsSection,
  scheduleSection,
  photoCardsSection,
  candlelightSection,
  photoBreakSection,
  memberStoriesSection,
  plannerSection, // scaffold: planner
];

/**
 * Where these blocks sit in the "+ Add" menu. sections.ts merges these into its groups by name,
 * like CHURCH_INSERT_GROUPS: the event blocks and the candlelight band join "Dates and notices"
 * beside the countdown and the notice, and the photo cards join Basics beside the stone-icon cards.
 */
export const BUILDER_INSERT_GROUPS: { name: string; title: string; of: string[] }[] = [
  { name: 'basics', title: 'Basics', of: ['photoCardsSection'] },
  { name: 'visit', title: 'Your first visit', of: ['plannerSection'] }, // scaffold: planner
  { name: 'media', title: 'Media', of: ['photoBreakSection', 'memberStoriesSection'] },
  {
    name: 'dates',
    title: 'Dates and notices',
    of: ['eventDetailsSection', 'scheduleSection', 'candlelightSection'],
  },
];
