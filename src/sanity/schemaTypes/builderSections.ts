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
// scaffold: porch-pages
import { HeartIcon } from '@sanity/icons/Heart';
import { EnvelopeIcon } from '@sanity/icons/Envelope';
import { HomeIcon } from '@sanity/icons/Home';
import { INVITE_WORDS, WELCOME_WORDS } from '../../lib/invite';
import { PRAYER_LIGHTS_OPTIONS, SPINE_SERVICE_OPTIONS } from '../../lib/porch';
import { BookIcon } from '@sanity/icons/Book';
import { PlayIcon } from '@sanity/icons/Play';
import { ArrowRightIcon } from '@sanity/icons/ArrowRight';
import { stoneIconField } from './auburnSections';
import { linkHrefField } from './auburnMotionSections';
import { UsersIcon as LeadersIcon } from '@sanity/icons/Users';
import { HelpCircleIcon } from '@sanity/icons/HelpCircle';
import { DocumentTextIcon } from '@sanity/icons/DocumentText';
import { SHOWCASE_LONG, SHOWCASE_MAX } from '../../lib/showcase';
import {
  GALLERY_MAX,
  GROW_LINE_MAX,
  PANEL_BUTTON_DEFAULT,
  PANEL_BUTTON_MAX,
  STACK_MAX,
  STACK_TEXT_MAX,
  STACK_TITLE_MAX,
  ANSWERS_MAX,
  CHILD_GATHERINGS,
  CHILD_TIMES_MAX,
  ANSWER_DETAIL_MAX,
  ANSWER_MAX,
  ANSWER_QUESTION_MAX,
  TRAVEL_MAX,
  TRAVEL_MINUTES_MAX,
  TRAVEL_MODES,
  TRAVEL_PLACE_MAX,
  travelUnit,
} from '../../lib/details-blocks';
// scaffold:end
import { imageWithAlt } from './_imageWithAlt';
import { clipField } from './_videoFields';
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
        'A wide photo, at least 2000px across. People, the building or the sanctuary all work. Keep the bottom left fairly calm: the line sits there. Not a photo of a sign: words over words are hard to read. Use “Image + text” for that one.',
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

// scaffold: porch-pages
// ── Letters from the porch (2026-12-13) ──────────────────────────────────────
// Three page blocks from the inner-page design Nathan chose ("A, Letters from the porch", with a
// little of B's interactivity; docs/design-directions/2026-12-13-inner-pages/). Each opens its page
// (it draws the page's main title when it is the first section) and draws its own ground, so none
// takes a look and all three sit outside the cadence (SELF_CONTAINED_TYPES). The logic is in
// src/lib/porch.ts. `lightsWith` and `service` drive the drawing, so both are in NON_STEGA_FIELDS.

// Prayer: a dark half that speaks (a verse and a line from the pastor) beside a paper note that
// listens (the church's prayer form, its boxes drawn as ruled lines, signed off at the bottom), then
// "What happens to your request", whose steps light up as the boxes on the note are ticked.
const prayerStep = defineArrayMember({
  name: 'prayerStep',
  title: 'Step',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'What happens',
      type: 'string',
      description: 'A few words, like "He prays for it".',
      validation: (R) => R.required().max(40),
    }),
    defineField({
      name: 'body',
      title: 'A short line under it (optional)',
      type: 'string',
      validation: (R) => R.max(120),
    }),
    defineField({
      name: 'lightsWith',
      title: 'When does this step show as happening?',
      type: 'string',
      initialValue: 'always',
      description:
        'A step tied to a tick box on the note stays faint until the visitor ticks that box. Boxes are counted in the order the form asks them.',
      options: { list: [...PRAYER_LIGHTS_OPTIONS], layout: 'radio' },
    }),
  ],
  preview: {
    select: { title: 'title', lights: 'lightsWith' },
    prepare: ({ title, lights }) => ({
      title: title || 'A step',
      subtitle:
        PRAYER_LIGHTS_OPTIONS.find((o) => o.value === lights)?.title ??
        PRAYER_LIGHTS_OPTIONS[0].title,
    }),
  },
});

export const prayerNoteSection = defineType({
  name: 'prayerNoteSection',
  title: 'Prayer note (a letter to the pastor)',
  type: 'object',
  icon: HeartIcon,
  description:
    'A dark half with a verse and a line from the pastor, beside the prayer form drawn as a handwritten note. Underneath, what happens to a request, lighting up as boxes are ticked.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "Tell us what to pray for."',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'verse',
      title: 'Bible verse (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(200),
    }),
    defineField({
      name: 'verseRef',
      title: 'Where the verse is from',
      type: 'string',
      description: 'Like "1 Peter 5:7".',
      validation: (R) => R.max(40),
    }),
    defineField({
      name: 'person',
      title: 'Who reads the requests',
      type: 'reference',
      to: [{ type: 'person' }],
      description: 'Their photo (or initials) and name sit beside the line below.',
    }),
    defineField({
      name: 'fromLine',
      title: 'A line from them',
      type: 'string',
      description: 'Like "Pastor Jacob reads every request and prays for each one."',
      validation: (R) => R.max(160),
    }),
    defineField({
      name: 'form',
      title: 'The form',
      type: 'reference',
      to: [{ type: 'form' }],
      description: 'The prayer form. Its questions become the lines and boxes on the note.',
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'greeting',
      title: 'How the note starts',
      type: 'string',
      description: 'Like "Dear Pastor Jacob,".',
      validation: (R) => R.max(40),
    }),
    defineField({
      name: 'stepsHeading',
      title: 'Heading over the steps (optional)',
      type: 'string',
      description: 'Like "What happens to your request". Left empty, the steps are not shown.',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'steps',
      title: 'What happens, step by step',
      type: 'array',
      of: [prayerStep],
      validation: (R) => R.max(5),
    }),
    defineField({
      name: 'link',
      title: 'A link beside "Would you rather talk?" (optional)',
      type: 'ctaBlock',
      description:
        'Shown after the call and text buttons, which come from Church facts. Like "Need the pastor?"',
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Prayer note', subtitle: 'Prayer note' }),
  },
});

// Contact: a large portrait of the pastor beside three big doors (call, text, write) from Church
// facts, with the live time in Auburn and when he usually answers.
export const contactPorchSection = defineType({
  name: 'contactPorchSection',
  title: 'Contact: a portrait and three ways in',
  type: 'object',
  icon: EnvelopeIcon,
  description:
    'A tall photo of the pastor beside three big buttons: call the church, text the pastor, write to us. The numbers come from Church facts, and the live time in Auburn shows.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "A real person reads every message."',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(200),
    }),
    defineField({
      name: 'person',
      title: 'Who is in the photo',
      type: 'reference',
      to: [{ type: 'person' }],
      description:
        'Their name and role sit on the photo. Their photo is used unless one is set below.',
    }),
    imageWithAlt({
      name: 'image',
      title: 'A different photo (optional)',
      description:
        'A tall photo, like the pastor on the church steps. Left empty, the person’s own photo is used.',
    }),
    defineField({
      name: 'answerLine',
      title: 'When messages get an answer',
      type: 'string',
      description:
        'Shown beside the time in Auburn. Like "Most messages get an answer within a day."',
      validation: (R) => R.max(80),
    }),
  ],
  preview: {
    select: { title: 'heading', media: 'image' },
    prepare: ({ title, media }) => ({
      title: title || 'Contact',
      subtitle: 'Portrait and three ways in',
      media,
    }),
  },
});

// Plan your visit: a Sunday morning told down a spine of bricks, the times on one side and a photo
// or a small brick drawing on the other. Each stop lights as it reaches the middle of the screen,
// and a small clock follows along, turning to that stop's time.
const spineStop = defineArrayMember({
  name: 'spineStop',
  title: 'Stop',
  type: 'object',
  fields: [
    defineField({
      name: 'service',
      title: 'Is this one of the Sunday gatherings?',
      type: 'string',
      description:
        'Pick one and its time comes from Church facts, so it stays right if the time changes.',
      options: { list: [...SPINE_SERVICE_OPTIONS], layout: 'radio' },
    }),
    timeField(
      'time',
      'Time (when it is not a gathering)',
      'Like the time to park. Ignored when a gathering is picked above.',
    ),
    defineField({
      name: 'title',
      title: 'What happens',
      type: 'string',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'body',
      title: 'A sentence or two',
      type: 'text',
      rows: 3,
      validation: (R) => R.max(240),
    }),
    imageWithAlt({
      name: 'image',
      title: 'Photo (optional)',
      description: 'Left empty, a small brick drawing that fits the words stands in.',
    }),
  ],
  preview: {
    select: { title: 'title', time: 'time', service: 'service', media: 'image' },
    prepare: ({ title, time, service, media }) => ({
      title: title || 'A stop',
      subtitle: service
        ? `At ${SPINE_SERVICE_OPTIONS.find((o) => o.value === service)?.title ?? service} time`
        : time || 'No time',
      media,
    }),
  },
});

export const sundaySpineSection = defineType({
  name: 'sundaySpineSection',
  title: 'A Sunday morning, step by step',
  type: 'object',
  icon: ClockIcon,
  description:
    'The morning told down a line of bricks: times on one side, photos or brick drawings on the other. Each stop lights up as it is read, and a small clock turns to its time.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "A Sunday morning at Auburn".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(200),
    }),
    defineField({
      name: 'stops',
      title: 'The stops',
      type: 'array',
      of: [spineStop],
      validation: (R) => R.min(2).max(8),
    }),
  ],
  preview: {
    select: { title: 'heading', stops: 'stops' },
    prepare: ({ title, stops }) => ({
      title: title || 'A Sunday morning',
      subtitle: `Step by step, ${Array.isArray(stops) ? stops.length : 0} stops`,
    }),
  },
});

// ── Letters from the porch, group 2 (2026-12-13): Give, Watch, Next steps ─────
// Same family as the three above: each opens its page (h1 when first), draws its own ground (no
// look, SELF_CONTAINED_TYPES), and keeps its logic in src/lib/porch.ts.

// Give: where a gift goes, as a paper ledger. Words only: there are no amounts or percentages
// anywhere in it, because the church has published no figures and none may be invented.
const ledgerRow = defineArrayMember({
  name: 'ledgerRow',
  title: 'Ledger line',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Where it goes',
      type: 'string',
      description: 'A few words, like "Missions beyond Auburn".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'note',
      title: 'A short line under it (optional)',
      type: 'string',
      description: 'Words only, never an amount or a percentage.',
      validation: (R) => R.max(160),
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'note' } },
});

export const givingLedgerSection = defineType({
  name: 'givingLedgerSection',
  title: 'Give: where a gift goes',
  type: 'object',
  icon: BookIcon,
  description:
    'The heading, a few words, the Give online button and a verse beside a paper ledger of where a gift goes, written in words (no amounts). The button comes from the giving link in Church facts.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "Give".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 3,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'verse',
      title: 'Bible verse (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(200),
    }),
    defineField({
      name: 'verseRef',
      title: 'Where the verse is from',
      type: 'string',
      description: 'Like "2 Corinthians 9:7".',
      validation: (R) => R.max(40),
    }),
    defineField({
      name: 'ledgerTitle',
      title: 'Title on the ledger',
      type: 'string',
      initialValue: 'Where a gift goes',
      validation: (R) => R.max(40),
    }),
    defineField({
      name: 'rows',
      title: 'The ledger lines',
      type: 'array',
      of: [ledgerRow],
      validation: (R) => R.min(2).max(7),
    }),
    defineField({
      name: 'footnote',
      title: 'A line at the foot of the ledger (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
  ],
  preview: {
    select: { title: 'heading', rows: 'rows' },
    prepare: ({ title, rows }) => ({
      title: title || 'Give',
      subtitle: `Where a gift goes, ${Array.isArray(rows) ? rows.length : 0} lines`,
    }),
  },
});

// Watch: a floating dark panel, like a small cinema. The live pill counts down to worship (its time
// from Church facts) and the newest message plays big inside it (the Watch block's own feeds).
export const watchCinemaSection = defineType({
  name: 'watchCinemaSection',
  title: 'Watch: the cinema panel',
  type: 'object',
  icon: PlayIcon,
  description:
    'A dark panel with the heading, when to watch on Sunday with a countdown and the links to Facebook and TikTok, and the latest message, big. The times and links come from Church facts.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "Watch".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(200),
    }),
    defineField({
      name: 'fallback',
      title: 'When there is no video yet',
      type: 'string',
      description: 'Shown in place of the message, like "Messages will appear here soon."',
      validation: (R) => R.max(160),
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Watch', subtitle: 'The cinema panel' }),
  },
});

// Next steps: one path of bricks to the church, a numbered stop per step, with a "Where are you?"
// chooser above it. A step with a "where" line gets a chip; tapping the chip lights that step. (The
// names in the data still say "stone": that is how the block was drawn until 2027-01-02.)
const pathStone = defineArrayMember({
  name: 'pathStone',
  title: 'Step',
  type: 'object',
  fields: [
    stoneIconField('Brick picture'),
    defineField({
      name: 'title',
      title: 'The step',
      type: 'string',
      description: 'Like "Be baptized".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'body',
      title: 'A few sentences',
      type: 'text',
      rows: 4,
      validation: (R) => R.max(600),
    }),
    defineField({ name: 'linkLabel', title: 'Link text (optional)', type: 'string' }),
    linkHrefField(
      'linkHref',
      'Link address (optional)',
      'A page on this site, such as /contact/?topic=question, or a full https:// address.',
    ),
    defineField({
      name: 'whereLabel',
      title: 'Where someone is, for the chooser (optional)',
      type: 'string',
      description:
        'Like "I have trusted Jesus". It becomes a button above the path that lights this step. Left empty, this step has no button.',
      validation: (R) => R.max(60),
    }),
  ],
  preview: {
    select: { title: 'title', where: 'whereLabel' },
    prepare: ({ title, where }) => ({
      title: title || 'A step',
      subtitle: where ? `Chooser: ${where}` : 'No chooser button',
    }),
  },
});

export const stonePathSection = defineType({
  name: 'stonePathSection',
  title: 'Next steps: a brick path to the church',
  type: 'object',
  icon: ArrowRightIcon,
  description:
    'A brick path with one numbered stop per step, ending at the church. Above it a "Where are you?" chooser: tapping an answer lights the step that fits.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "Next steps".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'chooserLabel',
      title: 'The chooser’s question',
      type: 'string',
      initialValue: 'Where are you?',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'stones',
      title: 'The steps, in order',
      type: 'array',
      of: [pathStone],
      validation: (R) => R.min(2).max(7),
    }),
    defineField({
      name: 'endHeading',
      title: 'A line at the end of the path (optional)',
      type: 'string',
      description: 'Like "You belong here." It stands beside the church, where the path ends.',
      validation: (R) => R.max(60),
    }),
  ],
  preview: {
    select: { title: 'heading', stones: 'stones' },
    prepare: ({ title, stones }) => ({
      title: title || 'Next steps',
      subtitle: `A path of ${Array.isArray(stones) ? stones.length : 0} steps`,
    }),
  },
});

// ── Letters from the porch, group 3 (2026-12-13): Leadership, Pastoral care, Events, Bulletin ──
// Same family again: each opens its page (h1 when first), draws its own ground, logic in porch.ts.

// Leadership: a letter from the pastor, signed, then everyone who serves (2026-12-13; portraits of one
// size, and names set well until there are any, since 2027-01-02).
export const leaderLetterSection = defineType({
  name: 'leaderLetterSection',
  title: 'Leadership: a letter and the people',
  type: 'object',
  icon: LeadersIcon,
  description:
    'A letter from the pastor with his portrait beside it, then everyone who serves: a portrait, their name, their role and the note from their person card. Whoever has no photo yet is a name in a list under the portraits. Add a photo to their person card and they move up.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "Leadership".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'person',
      title: 'Who the letter is from',
      type: 'reference',
      to: [{ type: 'person' }],
      description:
        'Their name, role and note stand beside the letter, under a large portrait once their person card has a photo. They are not listed again among the people below.',
    }),
    defineField({
      name: 'letter',
      title: 'The letter',
      type: 'text',
      rows: 10,
      description: 'Leave an empty line between paragraphs.',
      validation: (R) => R.max(1600),
    }),
    defineField({
      name: 'signOff',
      title: 'Sign-off (optional)',
      type: 'string',
      description: 'Like "Grateful to serve with you,". The name comes from the person above.',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'postscript',
      title: 'A P.S. (optional)',
      type: 'string',
      validation: (R) => R.max(200),
    }),
    defineField({ name: 'psLinkLabel', title: 'Link in the P.S. (optional)', type: 'string' }),
    linkHrefField(
      'psLinkHref',
      'P.S. link address',
      'A page on this site or a full https:// address.',
    ),
    defineField({ name: 'askLabel', title: 'Button under the letter (optional)', type: 'string' }),
    linkHrefField(
      'askHref',
      'Button address',
      'Like /contact/?topic=question&about=For%20Pastor%20Jacob.',
    ),
    defineField({
      name: 'peopleHeading',
      title: 'Heading over the people',
      type: 'string',
      initialValue: 'Meet the people who serve',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'people',
      title: 'The people',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'person' }] }],
      description:
        'In the order they should appear. Those with a photo come first, in this order, and the others follow as names. Everything shown comes from their person card: change it there and it changes here. A long note shows its first sentence and opens when tapped.',
      validation: (R) => R.max(16),
    }),
  ],
  preview: {
    select: { title: 'heading', people: 'people' },
    prepare: ({ title, people }) => ({
      title: title || 'Leadership',
      subtitle: `A letter and ${Array.isArray(people) ? people.length : 0} people`,
    }),
  },
});

// Pastoral care: a quiet card for the middle of the night (the pastor's number from Church facts),
// then "What has happened?": one row per situation, each opening what to do and who to call.
const careAnswer = defineArrayMember({
  name: 'careAnswer',
  title: 'Answer',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'What has happened',
      type: 'string',
      description: 'The row someone taps, like "Someone is in the hospital".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'title',
      title: 'Heading of the answer (optional)',
      type: 'string',
      description: 'Left empty, the row’s words are used.',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'body',
      title: 'What to do',
      type: 'text',
      rows: 3,
      description: 'The pastor’s call and text buttons sit under it, from Church facts.',
      validation: (R) => R.required().max(400),
    }),
  ],
  preview: { select: { title: 'label', subtitle: 'body' } },
});

export const careChooserSection = defineType({
  name: 'careChooserSection',
  title: 'Pastoral care: what has happened?',
  type: 'object',
  icon: HelpCircleIcon,
  description:
    'A quiet card with the pastor’s number for the middle of the night, then "What has happened?": tap a row to see what to do and who to call. The number comes from Church facts.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "Need the pastor?".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'nightHeading',
      title: 'The quiet card’s heading',
      type: 'string',
      initialValue: 'If it is the middle of the night',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'nightBody',
      title: 'The quiet card’s words',
      type: 'text',
      rows: 3,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'chooserLabel',
      title: 'The chooser’s question',
      type: 'string',
      initialValue: 'What has happened?',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'answers',
      title: 'The answers',
      type: 'array',
      of: [careAnswer],
      validation: (R) => R.min(2).max(8),
    }),
  ],
  preview: {
    select: { title: 'heading', answers: 'answers' },
    prepare: ({ title, answers }) => ({
      title: title || 'Pastoral care',
      subtitle: `What has happened?, ${Array.isArray(answers) ? answers.length : 0} answers`,
    }),
  },
});

// Events: a noticeboard. The events themselves come from Events in the Studio (loadChurchEvents),
// never typed here: this block holds only its words.
export const noticeboardSection = defineType({
  name: 'noticeboardSection',
  title: 'Events: the noticeboard',
  type: 'object',
  icon: CalendarIcon,
  description:
    'The coming weeks’ events as a ruled board with a week strip above it: tap a day and its events pin up. The events come from Events in the Studio.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "Events".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'emptyText',
      title: 'When nothing is on the calendar',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Events', subtitle: 'The noticeboard' }),
  },
});

// Bulletin: the newest bulletin as a folded paper, three panels: the front (this week's file), the
// order of service (today's line lit on a Sunday morning) and the earlier bulletins.
const orderLine = defineArrayMember({
  name: 'orderLine',
  title: 'Line',
  type: 'object',
  fields: [
    defineField({
      name: 'service',
      title: 'Does this line start one of the Sunday gatherings?',
      type: 'string',
      description: 'Pick one and its time comes from Church facts.',
      options: { list: [...SPINE_SERVICE_OPTIONS], layout: 'radio' },
    }),
    timeField('time', 'Time (optional)', 'Ignored when a gathering is picked above.'),
    defineField({
      name: 'title',
      title: 'What happens',
      type: 'string',
      description: 'Like "Hymn" or "The message".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'detail',
      title: 'Detail (optional)',
      type: 'string',
      description: 'Like a hymn’s name or the passage.',
      validation: (R) => R.max(160),
    }),
  ],
  preview: {
    select: { title: 'title', time: 'time', service: 'service', detail: 'detail' },
    prepare: ({ title, time, service, detail }) => ({
      title: title || 'A line',
      subtitle: [service ? `At ${service}` : time, detail].filter(Boolean).join(', '),
    }),
  },
});

export const bulletinFoldSection = defineType({
  name: 'bulletinFoldSection',
  title: 'Bulletin: the folded bulletin',
  type: 'object',
  icon: DocumentTextIcon,
  description:
    'The newest bulletin from the Downloads list as a folded paper: the front with the file, the order of service (the line happening now lights up on a Sunday morning) and the earlier ones.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "This week’s bulletin".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'orderHeading',
      title: 'Heading of the order of service',
      type: 'string',
      initialValue: 'Order of service',
      validation: (R) => R.max(40),
    }),
    defineField({
      name: 'order',
      title: 'The order of service (optional)',
      type: 'array',
      of: [orderLine],
      description: 'Left empty, the middle panel says the order is in the bulletin file.',
      validation: (R) => R.max(16),
    }),
    defineField({
      name: 'postedWhen',
      title: 'When a new bulletin goes up (optional)',
      type: 'string',
      description: 'A few words, like "by Saturday evening".',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'earlierHeading',
      title: 'Heading over the earlier bulletins',
      type: 'string',
      initialValue: 'Earlier bulletins',
      validation: (R) => R.max(40),
    }),
  ],
  preview: {
    select: { title: 'heading', order: 'order' },
    prepare: ({ title, order }) => ({
      title: title || 'This week’s bulletin',
      subtitle: `Folded bulletin, ${Array.isArray(order) ? order.length : 0} lines of service`,
    }),
  },
});

// ── Group 4 (2026-12-13): About, What we believe, Ministries, Sermons, News and notes, Christmas
// and the Plan your visit hero. Each opens its page; the lists (sermons, notes, events) come from
// their own documents, so these blocks hold only their words.

// About: a photo, then the church's years as a band, the lit year's story beside it.
const yearMark = defineArrayMember({
  name: 'yearMark',
  title: 'Year',
  type: 'object',
  fields: [
    defineField({
      name: 'year',
      title: 'Year',
      type: 'string',
      description:
        'Like "1959". The brick drawing goes by this: a year it has no picture for keeps the one before.',
      validation: (R) => R.required().max(12),
    }),
    defineField({
      name: 'title',
      title: 'What happened, in a few words',
      type: 'string',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'text',
      title: 'The story (optional)',
      type: 'text',
      rows: 4,
      validation: (R) => [
        R.max(1200),
        R.max(680).warning(
          'Over 680 letters there is no room for it beside the drawing, so the whole history reads as a plain list. Two years with a shorter story each work better.',
        ),
      ],
    }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'year' },
  },
});

export const yearsBandSection = defineType({
  name: 'yearsBandSection',
  title: 'About: our history in brick',
  type: 'object',
  icon: ClockIcon,
  description:
    'The church’s years with one brick drawing that is built as people read: the first home, the rented building, the acre, the church, the hall, the ten acres. On a phone the finished drawing shows once, with the years as a list. The drawing is made for this church’s own story; the words are yours to change.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "How our church was built".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'years',
      title: 'The years',
      type: 'array',
      description: 'Oldest first.',
      of: [yearMark],
      validation: (R) => R.max(16),
    }),
    defineField({
      name: 'closing',
      title: 'Today: the closing words (optional)',
      type: 'text',
      rows: 4,
      description:
        'Shown last, under "Today", beside the church as it stands now. Left empty, the history ends on its last year.',
      validation: (R) => [
        R.max(1200),
        R.max(680).warning(
          'Over 680 letters there is no room for it beside the drawing, so the whole history reads as a plain list.',
        ),
      ],
    }),
  ],
  preview: {
    select: { title: 'heading', years: 'years' },
    prepare: ({ title, years }) => ({
      title: title || 'Our history',
      subtitle: `History in brick, ${Array.isArray(years) ? years.length : 0} years`,
    }),
  },
});

// What we believe: the reading column. The page's section index (rail and chips) is the marker
// that follows the reader; this block only opens the column.
export const gospelColumnSection = defineType({
  name: 'gospelColumnSection',
  title: 'What we believe: the reading column',
  type: 'object',
  icon: BookIcon,
  description:
    'Opens a page meant to be read: the title, then a short statement in a narrow column with the line that matters most set large. The page’s own section index follows the reader down.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "What we believe".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
    stoneIconField(),
    defineField({
      name: 'columnHeading',
      title: 'Heading over the statement (optional)',
      type: 'string',
      description: 'Like "The gospel, first".',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'highlight',
      title: 'The line that matters most (optional)',
      type: 'string',
      description: 'Set large at the top of the column.',
      validation: (R) => R.max(160),
    }),
    defineField({
      name: 'quote',
      title: 'The statement',
      type: 'text',
      rows: 6,
      description: 'One line per thought; each new line starts a new line on the page.',
      validation: (R) => R.max(1200),
    }),
    defineField({
      name: 'attribution',
      title: 'Who said it (optional)',
      type: 'string',
      description: 'Like "Pastor Jacob".',
      validation: (R) => R.max(60),
    }),
  ],
  preview: {
    select: { title: 'heading', subtitle: 'columnHeading' },
    prepare: ({ title, subtitle }) => ({
      title: title || 'What we believe',
      subtitle: subtitle ? `Reading column: ${subtitle}` : 'Reading column',
    }),
  },
});

// Ministries: pill tabs by age or stage, each opening a short panel of ministries below.
const stageLink = defineArrayMember({
  name: 'stageLink',
  title: 'Ministry',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Name',
      type: 'string',
      validation: (R) => R.required().max(60),
    }),
    linkHrefField('href', 'Where it goes', 'Like "/ministries/#fyp-kids" or "/plan-your-visit/".'),
  ],
  preview: { select: { title: 'label', subtitle: 'href' } },
});
const stageTab = defineArrayMember({
  name: 'stageTab',
  title: 'Stage',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Tab name',
      type: 'string',
      description: 'Like "Kids and youth".',
      validation: (R) => R.required().max(30),
    }),
    defineField({
      name: 'line',
      title: 'A line about it (optional)',
      type: 'string',
      validation: (R) => R.max(160),
    }),
    defineField({
      name: 'links',
      title: 'Its ministries',
      type: 'array',
      of: [stageLink],
      validation: (R) => R.max(8),
    }),
  ],
  preview: { select: { title: 'label', subtitle: 'line' } },
});

export const stageTabsSection = defineType({
  name: 'stageTabsSection',
  title: 'Ministries: tabs by age or stage',
  type: 'object',
  icon: LeadersIcon,
  description:
    'Opens a ministries page: the title, then a row of tabs ("New here", "Kids and youth"...) that each show their ministries below. Without tabs every stage shows.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "Find your place".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
    stoneIconField(),
    defineField({
      name: 'stages',
      title: 'The tabs',
      type: 'array',
      of: [stageTab],
      validation: (R) => R.max(7),
    }),
  ],
  preview: {
    select: { title: 'heading', stages: 'stages' },
    prepare: ({ title, stages }) => ({
      title: title || 'Find your place',
      subtitle: `Tabs by stage, ${Array.isArray(stages) ? stages.length : 0} tabs`,
    }),
  },
});

// Sermons: the newest sermon large, then pills by series over a two-column list. The sermons come
// from Sermons in the Studio.
export const sermonShelfSection = defineType({
  name: 'sermonShelfSection',
  title: 'Sermons: the newest, then every sermon',
  type: 'object',
  icon: PlayIcon,
  description:
    'The newest sermon set large, then every other sermon in two columns with a pill for each series. The sermons come from Sermons in the Studio.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "Every sermon".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'listHeading',
      title: 'Heading over the list',
      type: 'string',
      initialValue: 'Earlier sermons',
      validation: (R) => R.max(40),
    }),
    defineField({
      name: 'emptyText',
      title: 'Before the first sermon is posted',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Every sermon', subtitle: 'Sermon shelf' }),
  },
});

// News and notes: the newest note beside its photo, then ruled rows. The notes come from News and
// notes in the Studio.
export const notesLedgerSection = defineType({
  name: 'notesLedgerSection',
  title: 'News and notes: the newest, then ruled rows',
  type: 'object',
  icon: DocumentTextIcon,
  description:
    'Opens the News and notes page: the newest note beside its photo, then every other note as a ruled row with its date. The notes come from News and notes in the Studio.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "News and notes".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'olderHeading',
      title: 'Heading over the rows',
      type: 'string',
      initialValue: 'Earlier notes',
      validation: (R) => R.max(40),
    }),
    defineField({
      name: 'emptyText',
      title: 'Before the first note is posted',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'showNewsletter',
      title: 'Show the newsletter sign-up under the notes',
      type: 'boolean',
      description: 'Only when the newsletter is switched on in Site settings.',
      initialValue: true,
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'News and notes', subtitle: 'Notes ledger' }),
  },
});

// Christmas: a cream card per service with a handwritten date, photos on alternating sides. The
// services come from Events where they exist; the typed ones fill the days Events does not cover.
const christmasService = defineArrayMember({
  name: 'christmasService',
  title: 'Service',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Name',
      type: 'string',
      description: 'Like "Candlelight service".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
      validation: (R) => R.required(),
    }),
    timeField('time', 'Time (optional)'),
    defineField({
      name: 'note',
      title: 'A line about it (optional)',
      type: 'string',
      validation: (R) => R.max(160),
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'date' } },
});

export const christmasCardsSection = defineType({
  name: 'christmasCardsSection',
  title: 'Christmas: a card for each service',
  type: 'object',
  icon: CalendarIcon,
  description:
    'Opens a Christmas page: the title and a photo, then a cream card for each service with its date written by hand. Services in Events show on their own; add one here only if it is not in Events.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "Christmas at Auburn".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'headingAccent',
      title: 'A word in the heading to set in script (optional)',
      type: 'string',
      description: 'Must match a word in the heading exactly, like "Christmas".',
      validation: (R) => R.max(30),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
    imageWithAlt({ name: 'image', title: 'Photo (optional)' }),
    defineField({ name: 'primaryCta', title: 'Main button (optional)', type: 'ctaBlock' }),
    defineField({
      name: 'servicesHeading',
      title: 'Heading over the services',
      type: 'string',
      description: 'Like "Christmas week at Auburn".',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'servicesIntro',
      title: 'A sentence under it (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'services',
      title: 'Services not in Events (optional)',
      type: 'array',
      of: [christmasService],
      validation: (R) => R.max(8),
    }),
    defineField({
      name: 'images',
      title: 'Photos for the cards (optional)',
      type: 'array',
      description: 'They take turns down the cards, left then right.',
      of: [imageWithAlt({ name: 'photo', title: 'Photo' })],
      validation: (R) => R.max(6),
    }),
    defineField({
      name: 'emptyText',
      title: 'When no service is on the calendar yet',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(240),
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Christmas', subtitle: 'Christmas cards' }),
  },
});

// Plan your visit: a large serif word over a warm photo that widens to the page's edges as it
// scrolls up.
export const wideningHeroSection = defineType({
  name: 'wideningHeroSection',
  title: 'Plan your visit: the widening photo',
  type: 'object',
  icon: ExpandIcon,
  description:
    'Opens a page with a large title over a warm photo that widens to the edges as the page scrolls. Keeps the two buttons and the Sunday times.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Short, like "Plan your visit". It is set very large.',
      validation: (R) => R.required().max(40),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 3,
      validation: (R) => R.max(280),
    }),
    imageWithAlt({ name: 'image', title: 'Photo' }),
    defineField({ name: 'primaryCta', title: 'Main button (optional)', type: 'ctaBlock' }),
    defineField({ name: 'secondaryCta', title: 'Second button (optional)', type: 'ctaBlock' }),
    defineField({
      name: 'showTimes',
      title: 'Show the Sunday times under it',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  preview: {
    select: { title: 'heading', media: 'image' },
    prepare: ({ title, media }) => ({
      title: title || 'Plan your visit',
      subtitle: 'Widening photo',
      media,
    }),
  },
});

// The big statement (2026-12-13): one of the church's own lines set large on the page's ground,
// inking in word by word as the reader scrolls (src/lib/showcase.ts). Any page, any place; not a
// page opener. No colour field (rule 9) and no dropdowns: the size steps down for a long line on
// its own (rule 13). Draws its own ground, so it sits outside the cadence (SELF_CONTAINED_TYPES).
export const textShowcaseSection = defineType({
  name: 'textShowcaseSection',
  title: 'Big statement (one line set large)',
  type: 'object',
  icon: BlockquoteIcon,
  description:
    'One sentence from the page set very large, like the church’s mission. The words ink in as visitors scroll past. Use one or two on a page, between longer sections.',
  fields: [
    smallLineField(),
    defineField({
      name: 'statement',
      title: 'The statement',
      type: 'text',
      rows: 3,
      description: `A sentence or two in the church’s own words, up to ${SHOWCASE_MAX} characters. Over ${SHOWCASE_LONG} it is set a size smaller.`,
      validation: (R) => R.required().max(SHOWCASE_MAX),
    }),
  ],
  preview: {
    select: { title: 'statement' },
    prepare: ({ title }) => ({
      title: title || 'Big statement',
      subtitle: 'Big statement',
    }),
  },
});

// ── Six blocks scouted from Details (2026-12-14), logic in src/lib/details-blocks.ts ──────────────
// None has a colour field (rule 9) and every number, quote and photo is typed by the church; a block
// with nothing it can draw draws nothing (withoutEmptyDetails in SectionRenderer).

// A small photo between two lines that opens to the full width as the page scrolls.
export const photoGrowSection = defineType({
  name: 'photoGrowSection',
  title: 'Photo that opens wide (between two lines)',
  type: 'object',
  icon: ExpandIcon,
  description:
    'A small rounded photo that grows to the full width of the page as visitors scroll. Put a short line above and below it, like "We are neighbors." and "We are learners." On a phone the photo simply sits in place. Use one on a page, with a wide photo of the sanctuary, the congregation or the building.',
  fields: [
    defineField({
      name: 'before',
      title: 'Line above the photo (optional)',
      type: 'string',
      description: 'A short line set large. Up to 80 characters.',
      validation: (R) => R.max(GROW_LINE_MAX),
    }),
    imageWithAlt({
      name: 'image',
      title: 'Photo',
      description:
        'A wide photo, at least 2400px across. Without a photo this block shows nothing on the site.',
      validation: (R: { required: () => unknown }) => R.required(),
    }),
    defineField({
      name: 'after',
      title: 'Line below the photo (optional)',
      type: 'string',
      description: 'A short line set large. Up to 80 characters.',
      validation: (R) => R.max(GROW_LINE_MAX),
    }),
  ],
  preview: {
    select: { title: 'before', media: 'image' },
    prepare: ({ title, media }) => ({
      title: title || 'Photo that opens wide',
      subtitle: 'Photo that opens wide',
      media,
    }),
  },
});

// What to know before Sunday (2027-01-01): a first-time family's questions, answered in view. Typed
// once on Plan your visit; the same block elsewhere, left empty, shows those (src/lib/queries.ts).
const visitAnswer = defineArrayMember({
  name: 'visitAnswer',
  title: 'Answer',
  type: 'object',
  fields: [
    defineField({
      name: 'question',
      title: 'The question',
      type: 'string',
      description: 'As a visitor would ask it, like "What do I wear?"',
      validation: (R) => R.required().max(ANSWER_QUESTION_MAX),
    }),
    defineField({
      name: 'answer',
      title: 'The short answer',
      type: 'string',
      description: 'A few words, set large, like "Whatever you like."',
      validation: (R) => R.required().max(ANSWER_MAX),
    }),
    defineField({
      name: 'detail',
      title: 'One more line (optional)',
      type: 'text',
      rows: 2,
      description: 'A sentence or two in small type under the answer.',
      validation: (R) => R.max(ANSWER_DETAIL_MAX),
    }),
  ],
  preview: { select: { title: 'question', subtitle: 'answer' } },
});

export const visitAnswersSection = defineType({
  name: 'visitAnswersSection',
  title: 'What to know before Sunday (quick answers)',
  type: 'object',
  icon: HelpCircleIcon,
  description:
    'The few things a family checks before a first visit, each with a short answer in large type. Write the answers on Plan your visit. On any other page, leave them empty and this block shows the ones from Plan your visit, so you only change them in one place.',
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "What to know before Sunday".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(200),
    }),
    defineField({
      name: 'rows',
      title: 'The answers',
      type: 'array',
      description: `Up to ${ANSWERS_MAX}. Put the one about children first. Leave empty to show the answers from Plan your visit.`,
      of: [visitAnswer],
      validation: (R) => R.max(ANSWERS_MAX),
    }),
    defineField({
      name: 'showTimes',
      title: 'Add the Sunday times',
      type: 'boolean',
      description:
        'Adds "When is it?" as the second answer, with the times and address from Church facts.',
      initialValue: true,
    }),
    defineField({ name: 'cta', title: 'Button (optional)', type: 'ctaBlock' }),
  ],
  preview: {
    select: { title: 'heading', rows: 'rows' },
    prepare: ({ title, rows }) => ({
      title: title || 'What to know before Sunday',
      subtitle:
        Array.isArray(rows) && rows.length
          ? `${rows.length} quick answers`
          : 'Quick answers, from Plan your visit',
    }),
  },
});

// Where your kids will be (2027-01-01): one place that says where the children are, hour by hour.
const childrenTime = defineArrayMember({
  name: 'childrenTime',
  title: 'Time',
  type: 'object',
  fields: [
    defineField({
      name: 'gathering',
      title: 'Is this one of the weekly gatherings?',
      type: 'string',
      description:
        'Pick one and its day and time come from Church facts, so they stay right if the time changes.',
      options: { list: [...CHILD_GATHERINGS], layout: 'radio' },
    }),
    defineField({
      name: 'when',
      title: 'When (if it is not a gathering)',
      type: 'string',
      description: 'A few words, like "After worship". It goes under the day of the row above it.',
      validation: (R) => R.max(24),
    }),
    defineField({
      name: 'title',
      title: 'What happens',
      type: 'string',
      description: 'Like "Life Groups, for every age".',
      validation: (R) => R.required().max(50),
    }),
    imageWithAlt({
      name: 'photo',
      title: 'Photo',
      description:
        'What a parent would see at this time. No child’s face without a signed form: rooms, hands, backs and tables. Until yours is in, the page shows a stand-in with a small label.',
    }),
    clipField('photo'),
    // Which floor a small drawing lit, until photographs took its place (2027-01-02). Out of sight, and
    // still declared so the Studio does not report the answers saved under it as unknown.
    defineField({ name: 'floor', title: 'Floor (not shown)', type: 'string', hidden: true }),
    defineField({
      name: 'where',
      title: 'Where, in words',
      type: 'string',
      description: 'Like "Downstairs, on the lower level". Name the room if there is one.',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'who',
      title: 'Who is with them, or who to ask',
      type: 'string',
      description: 'Like "With Donette Young and Kassaundra Wysong".',
      validation: (R) => R.max(90),
    }),
    defineField({
      name: 'body',
      title: 'One more line (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(200),
    }),
    defineField({
      name: 'linkLabel',
      title: 'Link text (optional)',
      type: 'string',
      description:
        'Something a parent can press, like "Need a ride? Ask Donette about the van". It needs an address below.',
      validation: (R) => R.max(60),
    }),
    linkHrefField(
      'linkHref',
      'Link address (optional)',
      'A page on this site, such as /contact/?topic=question&about=For%20Donette (the words after "about=" are filled in on the form), or a full https:// address.',
    ),
  ],
  preview: {
    select: {
      title: 'title',
      gathering: 'gathering',
      when: 'when',
      where: 'where',
      media: 'photo',
    },
    prepare: ({ title, gathering, when, where, media }) => ({
      media,
      title: title || 'Time',
      subtitle: [CHILD_GATHERINGS.find((g) => g.value === gathering)?.title ?? when, where]
        .filter(Boolean)
        .join(' · '),
    }),
  },
});

export const childrenTimesSection = defineType({
  name: 'childrenTimesSection',
  title: 'Children, by time of day',
  type: 'object',
  icon: UsersIcon,
  description:
    'For parents: where the children are at each time and who is with them, each with a photo or a short video. Times come from Church facts.',
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Like "Where your kids will be".',
      validation: (R) => R.required().max(60),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence or two under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(260),
    }),
    defineField({
      name: 'rows',
      title: 'The times',
      type: 'array',
      description: `Up to ${CHILD_TIMES_MAX}, in the order they happen.`,
      of: [childrenTime],
      validation: (R) => R.max(CHILD_TIMES_MAX),
    }),
    defineField({
      name: 'promise',
      title: 'How children are kept safe (optional)',
      type: 'text',
      rows: 2,
      description: 'One sentence, exactly true. Like who is background-checked.',
      validation: (R) => R.max(200),
    }),
    defineField({
      name: 'handover',
      title: 'Dropping off and picking up (optional)',
      type: 'text',
      rows: 3,
      description:
        'Where parents bring a child, how they get the child back, and who may collect them. Parents look for this first. Left empty, the page says nothing about it.',
      validation: (R) => R.max(260),
    }),
    defineField({ name: 'cta', title: 'Button (optional)', type: 'ctaBlock' }),
  ],
  preview: {
    select: { title: 'heading', rows: 'rows' },
    prepare: ({ title, rows }) => ({
      title: title || 'Children, by time of day',
      subtitle: `Children, by time of day${Array.isArray(rows) && rows.length ? `, ${rows.length} times` : ''}`,
    }),
  },
});

// "From Hamilton: 12 min" cards, each a link to directions.
export const travelTimeSection = defineType({
  name: 'travelTimeSection',
  title: 'Travel times (From Hamilton: 12 min)',
  type: 'object',
  icon: ClockIcon,
  description:
    'A row of cards, each with a number of minutes and a place people drive or walk from. Tapping a card opens directions to the church from that place. Add the minutes only after someone has checked them on a map; with none added this block shows nothing.',
  fields: [
    smallLineField(),
    headingField(),
    introField(),
    defineField({
      name: 'items',
      title: 'Places',
      type: 'array',
      description: `Up to ${TRAVEL_MAX}. A card with no place or no minutes is left out.`,
      validation: (R) => R.max(TRAVEL_MAX),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'travelStop',
          title: 'Place',
          fields: [
            defineField({
              name: 'place',
              title: 'Where from',
              type: 'string',
              description:
                'A town, a neighborhood or a landmark, like "Fairfield" or "downtown Hamilton". It is also the starting point of the directions, so type it the way a map would.',
              validation: (R) => R.required().max(TRAVEL_PLACE_MAX),
            }),
            defineField({
              name: 'minutes',
              title: 'Minutes',
              type: 'number',
              description: 'Whole minutes, checked on a map for a Sunday morning.',
              validation: (R) => R.required().integer().min(1).max(TRAVEL_MINUTES_MAX),
            }),
            defineField({
              name: 'mode',
              title: 'Driving or walking',
              type: 'string',
              initialValue: 'drive',
              options: { list: TRAVEL_MODES, layout: 'radio' },
            }),
          ],
          preview: {
            select: { title: 'place', minutes: 'minutes', mode: 'mode' },
            prepare: ({ title, minutes, mode }) => ({
              title: title || 'Place',
              subtitle: minutes ? `${minutes} ${travelUnit(mode)}` : 'No minutes yet',
            }),
          },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Travel times', subtitle: 'Travel times' }),
  },
});

// Ministry cards that stack as the page scrolls.
export const stackedCardsSection = defineType({
  name: 'stackedCardsSection',
  title: 'Stacked cards (ministries, one on top of the next)',
  type: 'object',
  icon: ImagesIcon,
  description:
    'Tall cards that stack up as visitors scroll, each sliding over the one before it. A good fit for the ministries, one idea per card. On a phone they simply follow one another. Keep each card to a few lines so it fits on one screen.',
  fields: [
    smallLineField(),
    headingField(),
    introField(),
    defineField({
      name: 'cards',
      title: 'Cards',
      type: 'array',
      description: `Up to ${STACK_MAX}. A card with no title is left out.`,
      validation: (R) => R.max(STACK_MAX),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'stackCard',
          title: 'Card',
          fields: [
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              validation: (R) => R.required().max(STACK_TITLE_MAX),
            }),
            defineField({
              name: 'text',
              title: 'A few lines (optional)',
              type: 'text',
              rows: 3,
              description: `Up to ${STACK_TEXT_MAX} characters.`,
              validation: (R) => R.max(STACK_TEXT_MAX),
            }),
            imageWithAlt({
              name: 'image',
              title: 'Photo (optional)',
              description:
                'A landscape photo. Photos of children or youth only with a parent’s yes.',
            }),
            defineField({
              name: 'link',
              title: 'Link (optional)',
              type: 'ctaBlock',
              description: 'Shown as a small text link on the card, not as a button.',
            }),
          ],
          preview: {
            select: { title: 'title', media: 'image' },
            prepare: ({ title, media }) => ({ title: title || 'Card', media }),
          },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Stacked cards', subtitle: 'Stacked cards' }),
  },
});

// Notes from the pew: a tilted photo over a quote card, one voice at a time.
export const pewNotesSection = defineType({
  name: 'pewNotesSection',
  title: 'Notes from the pew (photo and quote cards)',
  type: 'object',
  icon: BlockquoteIcon,
  description:
    'Short notes from members, each a quote card with a first name and, if they are happy to, a slightly tilted photo laid over it. Visitors swipe or tap to the next one. Add a note only with the person’s yes; with nothing typed in, this block shows nothing on the site.',
  fields: [
    smallLineField(),
    headingField(),
    defineField({
      name: 'items',
      title: 'Notes',
      type: 'array',
      description: `Up to ${MEMBER_STORIES_MAX}. A note with no words or no first name is left out.`,
      validation: (R) => R.max(MEMBER_STORIES_MAX),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'pewNote',
          title: 'Note',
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
              description: 'A portrait, natural light. Taller than wide works best.',
            }),
          ],
          preview: {
            select: { title: 'name', subtitle: 'quote', media: 'photo' },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Notes from the pew', subtitle: 'Notes' }),
  },
});

// A strip of photos that tilts along an arc as it scrolls; each opens in the photo viewer.
export const circleGallerySection = defineType({
  name: 'circleGallerySection',
  title: 'Photo strip that curves (Life together)',
  type: 'object',
  icon: ImagesIcon,
  description:
    'A row of photos that tilts along a gentle curve as visitors scroll or swipe sideways. Tapping a photo opens it large. Good for fellowship meals, children, worship and service days. With no photos this block shows nothing on the site.',
  fields: [
    smallLineField(),
    headingField(),
    introField(),
    defineField({
      name: 'images',
      title: 'Photos',
      type: 'array',
      description: `Up to ${GALLERY_MAX}; about 12 feels full. A mix of wide and tall is fine. Every photo needs a short description for people who cannot see it.`,
      of: [imageWithAlt({ name: 'photo', title: 'Photo' })],
      validation: (R) => R.max(GALLERY_MAX),
    }),
  ],
  preview: {
    select: { title: 'heading', media: 'images.0' },
    prepare: ({ title, media }) => ({
      title: title || 'Photo strip',
      subtitle: 'Photo strip that curves',
      media,
    }),
  },
});

// A button that slides a contact form in from the side (the porch modal system).
export const contactPanelSection = defineType({
  name: 'contactPanelSection',
  title: 'Contact panel (a button that slides a form in)',
  type: 'object',
  icon: EnvelopeIcon,
  description:
    'A button that slides a contact form in from the side of the page (up from the bottom on a phone), so visitors never leave what they were reading. Without JavaScript the button simply goes to the Contact page. The form is one you made under Forms.',
  fields: [
    smallLineField(),
    defineField({
      name: 'heading',
      title: 'Heading above the button (optional)',
      type: 'string',
      validation: (R) => R.max(80),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence under the heading (optional)',
      type: 'text',
      rows: 2,
      validation: (R) => R.max(200),
    }),
    defineField({
      name: 'buttonLabel',
      title: 'Button words',
      type: 'string',
      description: `Reads "${PANEL_BUTTON_DEFAULT}" if you leave it empty.`,
      validation: (R) => R.max(PANEL_BUTTON_MAX),
    }),
    defineField({
      name: 'panelTitle',
      title: 'Title inside the panel (optional)',
      type: 'string',
      description: 'Reads the form’s own title if you leave it empty.',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'form',
      title: 'The form',
      type: 'reference',
      to: [{ type: 'form' }],
      description: 'The form that slides in. Without one this block shows nothing on the site.',
      validation: (R) => R.required(),
    }),
  ],
  preview: {
    select: { title: 'heading', subtitle: 'buttonLabel' },
    prepare: ({ title, subtitle }) => ({
      title: title || 'Contact panel',
      subtitle: subtitle || 'Contact panel',
    }),
  },
});

// An invitation (2027-01-02). Two halves of one thing: a member makes a card at /invite/ and sends it
// from their own phone; the friend opens /come/. The days, times and address are Church facts, so
// neither block has a field for them (src/lib/invite-days.ts). Words left empty fall back to
// INVITE_WORDS and WELCOME_WORDS there.
export const inviteMakerSection = defineType({
  name: 'inviteMakerSection',
  title: 'Invite a friend: make a card and send it',
  type: 'object',
  icon: EnvelopeIcon,
  description:
    'A member picks what for (this Sunday, Wednesday night or a coming event), adds their first name if they like, and sends the card from their own phone. The days, times and address come from Church facts, and events from Events.',
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      initialValue: INVITE_WORDS.heading,
      validation: (R) => R.required().max(40),
    }),
    defineField({
      name: 'intro',
      title: 'A sentence under the heading (optional)',
      type: 'text',
      rows: 2,
      initialValue: INVITE_WORDS.intro,
      validation: (R) => R.max(160),
    }),
    defineField({
      name: 'sundayCard',
      title: 'This Sunday: the big words on the card',
      type: 'string',
      description:
        'Short, the way a person would say it. If the coming Sunday is called off, "this Sunday" changes to the next date by itself.',
      initialValue: INVITE_WORDS.sundayCard,
      validation: (R) => R.max(40),
    }),
    defineField({
      name: 'sundayWords',
      title: 'This Sunday: the message',
      type: 'text',
      rows: 3,
      description:
        'What the text message starts with. The person can change it before sending. The day, time, address and link are added under it.',
      initialValue: INVITE_WORDS.sundayWords,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'wednesdayCard',
      title: 'Wednesday night: the big words on the card',
      type: 'string',
      initialValue: INVITE_WORDS.wednesdayCard,
      validation: (R) => R.max(40),
    }),
    defineField({
      name: 'wednesdayWords',
      title: 'Wednesday night: the message',
      type: 'text',
      rows: 3,
      initialValue: INVITE_WORDS.wednesdayWords,
      validation: (R) => R.max(240),
    }),
    defineField({
      name: 'eventCard',
      title: 'An event: the small line above its name on the card',
      type: 'string',
      description: 'The event’s own name is set large under it.',
      initialValue: INVITE_WORDS.eventCard,
      validation: (R) => R.max(30),
    }),
    defineField({
      name: 'eventWords',
      title: 'An event: the message',
      type: 'text',
      rows: 3,
      initialValue: INVITE_WORDS.eventWords,
      validation: (R) => R.max(240),
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({
      title: title || INVITE_WORDS.heading,
      subtitle: 'Makes a card to send',
    }),
  },
});

export const inviteWelcomeSection = defineType({
  name: 'inviteWelcomeSection',
  title: 'You’re invited: what the friend opens',
  type: 'object',
  icon: HomeIcon,
  description:
    'The page behind the link in an invitation. It greets the friend with the name of the person who sent it, then says when, where, which door and what to expect. The day, time and address come from Church facts, and the answers from "What to know before Sunday" on Plan your visit.',
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading when the invitation has no name',
      type: 'string',
      initialValue: WELCOME_WORDS.heading,
      validation: (R) => R.required().max(40),
    }),
    defineField({
      name: 'sundayLine',
      title: 'This Sunday: the words after the name',
      type: 'string',
      description: 'They follow the sender’s name: "Ruth would love to see you this Sunday."',
      initialValue: WELCOME_WORDS.sundayLine,
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'wednesdayLine',
      title: 'Wednesday night: the words after the name',
      type: 'string',
      initialValue: WELCOME_WORDS.wednesdayLine,
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'wednesdayDoor',
      title: 'Wednesday night: which door to use (optional)',
      type: 'string',
      description:
        'A friend coming on a Wednesday sees this on their page, like "The side door by the kitchen." Left empty, the page says nothing about it.',
      validation: (R) => R.max(120),
    }),
    defineField({ name: 'primaryCta', title: 'Main button', type: 'ctaBlock' }),
    defineField({ name: 'secondaryCta', title: 'Second link (optional)', type: 'ctaBlock' }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({
      title: title || WELCOME_WORDS.heading,
      subtitle: 'What an invited friend opens',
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
  // scaffold: porch-pages
  prayerNoteSection,
  contactPorchSection,
  sundaySpineSection,
  givingLedgerSection,
  watchCinemaSection,
  stonePathSection,
  leaderLetterSection,
  careChooserSection,
  noticeboardSection,
  bulletinFoldSection,
  yearsBandSection,
  gospelColumnSection,
  stageTabsSection,
  sermonShelfSection,
  notesLedgerSection,
  christmasCardsSection,
  wideningHeroSection,
  textShowcaseSection,
  photoGrowSection,
  visitAnswersSection,
  childrenTimesSection,
  travelTimeSection,
  stackedCardsSection,
  pewNotesSection,
  circleGallerySection,
  contactPanelSection,
  inviteMakerSection,
  inviteWelcomeSection,
  // scaffold:end
];

/**
 * Where these blocks sit in the "+ Add" menu. sections.ts merges these into its groups by name,
 * like CHURCH_INSERT_GROUPS: the event blocks and the candlelight band join "Dates and notices"
 * beside the countdown and the notice, and the photo cards join Basics beside the stone-icon cards.
 */
export const BUILDER_INSERT_GROUPS: { name: string; title: string; of: string[] }[] = [
  { name: 'basics', title: 'Basics', of: ['photoCardsSection'] },
  { name: 'visit', title: 'Your first visit', of: ['plannerSection'] }, // scaffold: planner
  // scaffold: porch-pages
  {
    name: 'porch',
    title: 'Page openers',
    of: [
      'prayerNoteSection',
      'contactPorchSection',
      'sundaySpineSection',
      'givingLedgerSection',
      'watchCinemaSection',
      'stonePathSection',
      'leaderLetterSection',
      'careChooserSection',
      'noticeboardSection',
      'bulletinFoldSection',
      'yearsBandSection',
      'gospelColumnSection',
      'stageTabsSection',
      'sermonShelfSection',
      'notesLedgerSection',
      'christmasCardsSection',
      'wideningHeroSection',
      'inviteMakerSection',
      'inviteWelcomeSection',
    ],
  },
  // The big statement sits beside the Quote, under Voices and numbers.
  { name: 'proof', title: 'Voices and numbers', of: ['textShowcaseSection', 'pewNotesSection'] },
  // Six blocks from Details (2026-12-14): the wide photo, the travel times and the photo strip join
  // Media and Your first visit; the stacked cards and the contact panel join Basics.
  { name: 'basics', title: 'Basics', of: ['stackedCardsSection', 'contactPanelSection'] },
  {
    name: 'visit',
    title: 'Your first visit',
    of: ['visitAnswersSection', 'childrenTimesSection', 'travelTimeSection'],
  },
  { name: 'media', title: 'Media', of: ['photoGrowSection', 'circleGallerySection'] },
  // scaffold:end
  { name: 'media', title: 'Media', of: ['photoBreakSection', 'memberStoriesSection'] },
  {
    name: 'dates',
    title: 'Dates and notices',
    of: ['eventDetailsSection', 'scheduleSection', 'candlelightSection'],
  },
];
