// scaffold-file: events
// Foundation, edit with care
// =============================================================================
// event - one thing happening at the church (2026-12-12, docs/agent/events.md)
// =============================================================================
// The church calendar lives here: the pastor
// types an event once and the build draws it everywhere events show (the Events
// page, Home's This week, the Upcoming events section, the calendar file) and
// gives it a page of its own at /events/<slug>/.
//
// THE SHAPE FOLLOWS THE CALENDAR THE SITE ALREADY DRAWS. src/lib/sanity-events.ts
// turns each document into the same CalendarEvent the iCal reader makes
// (src/lib/church-calendar.ts), so repeats, skipped dates, runs of weeks and
// "today's has finished" all come from the proven code.
//
// REPEATS ARE INPUTS, NOT ANSWERS (rule 15). "The second Tuesday" is worked out
// from the start date, never typed; the editor only says how it repeats.
//
// SIGN-UPS reuse the RSVP block: "A form on this site" holds one rsvpSection in
// an array named `section`, which /api/rsvp/ (PORTABLE) already reads on any
// document by id, so replies need no new endpoint. They are stored in the
// site's database, never in Sanity (the dataset is public).
// =============================================================================

import { defineArrayMember, defineField, defineType } from 'sanity';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { imageWithAlt } from './_imageWithAlt';
import { addressRule } from '../addressRule';
import { isSample } from '../../lib/sample-content';

/** The repeat choices (values are read by src/lib/sanity-events.ts). */
export const EVENT_REPEATS = [
  { title: 'Does not repeat', value: 'none' },
  { title: 'Every week', value: 'weekly' },
  { title: 'Every month on the same date (like the 15th)', value: 'monthlyDate' },
  {
    title: 'Every month on the same weekday (like the second Tuesday)',
    value: 'monthlyWeekday',
  },
  { title: 'Every month on the last of that weekday (like the last Friday)', value: 'monthlyLast' },
] as const;

const WEEKDAYS = [
  { title: 'Sunday', value: 'sun' },
  { title: 'Monday', value: 'mon' },
  { title: 'Tuesday', value: 'tue' },
  { title: 'Wednesday', value: 'wed' },
  { title: 'Thursday', value: 'thu' },
  { title: 'Friday', value: 'fri' },
  { title: 'Saturday', value: 'sat' },
];

type EventParent = {
  allDay?: boolean;
  repeats?: string;
  signup?: string;
  start?: string;
};
const repeatsOf = (p: unknown) => (p as EventParent | undefined)?.repeats ?? 'none';

export const event = defineType({
  name: 'event',
  title: 'Event',
  type: 'document',
  icon: CalendarIcon,
  groups: [
    { name: 'main', title: 'The event', default: true },
    { name: 'repeat', title: 'Repeats' },
    { name: 'signup', title: 'Sign-up' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'What is happening',
      type: 'string',
      group: 'main',
      description: 'As people know it, like "Fall festival" or "Ladies Bible study".',
      validation: (R) => R.required().max(80),
    }),
    defineField({
      name: 'slug',
      title: 'Web address ending',
      type: 'slug',
      group: 'main',
      description:
        'Press Generate. The event lives at /events/ followed by this. Leave it alone once published, so shared links keep working.',
      options: { source: 'title', maxLength: 80 },
      validation: addressRule(),
    }),
    defineField({
      name: 'allDay',
      title: 'All day',
      type: 'boolean',
      group: 'main',
      description: 'On for something with no set time, like a yard sale weekend.',
      initialValue: false,
    }),
    defineField({
      name: 'start',
      title: 'Starts',
      type: 'datetime',
      group: 'main',
      description: 'For an all-day event only the day counts.',
      options: { timeStep: 15 },
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'end',
      title: 'Ends (optional)',
      type: 'datetime',
      group: 'main',
      description:
        'Leave empty if you are not sure. For a repeating event, the end of the first one.',
      options: { timeStep: 15 },
      hidden: ({ parent }) => !!(parent as EventParent | undefined)?.allDay,
      validation: (R) =>
        R.custom((end, ctx) => {
          const start = (ctx.parent as EventParent | undefined)?.start;
          if (!end || !start) return true;
          return new Date(end as string) > new Date(start)
            ? true
            : 'The end has to be after the start.';
        }),
    }),
    defineField({
      name: 'days',
      title: 'How many days',
      type: 'number',
      group: 'main',
      description: '1 for a single day, 3 for Friday to Sunday.',
      initialValue: 1,
      hidden: ({ parent }) => !(parent as EventParent | undefined)?.allDay,
      validation: (R) => R.integer().min(1).max(14),
    }),
    defineField({
      name: 'location',
      title: 'Where (optional)',
      type: 'string',
      group: 'main',
      description:
        'Like "Fellowship Hall" or a full address somewhere else. Leave empty for the church; the website fills in its address.',
      validation: (R) => R.max(200),
    }),
    defineField({
      name: 'summary',
      title: 'A line or two about it',
      type: 'text',
      rows: 3,
      group: 'main',
      description:
        'Shown in the events list and at the top of its page. Who it is for and what to bring.',
      validation: (R) => R.max(300),
    }),
    imageWithAlt({
      name: 'image',
      title: 'Picture (optional)',
      group: 'main',
      description: 'A wide picture for its page, about 1600 by 900.',
      altRequired: false,
    }),
    defineField({
      name: 'body',
      title: 'More about it (optional)',
      type: 'array',
      group: 'main',
      description: 'Anything else people should know, shown on its page.',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{ title: 'Normal', value: 'normal' }],
          lists: [{ title: 'Bullets', value: 'bullet' }],
        }),
      ],
    }),
    defineField({
      name: 'cancelled',
      title: 'Cancelled',
      type: 'boolean',
      group: 'main',
      description:
        'On to say it is not happening. It stays in the list marked "Cancelled" so nobody turns up.',
      initialValue: false,
    }),

    // ── Repeats ─────────────────────────────────────────────────────────────
    defineField({
      name: 'repeats',
      title: 'Repeats',
      type: 'string',
      group: 'repeat',
      description:
        'Worked out from the start: a first-Tuesday start with "same weekday" repeats on first Tuesdays.',
      options: { list: [...EVENT_REPEATS], layout: 'radio' },
      initialValue: 'none',
    }),
    defineField({
      name: 'weekdays',
      title: 'On these days',
      type: 'array',
      group: 'repeat',
      description: 'Leave empty to repeat on the weekday it starts.',
      of: [defineArrayMember({ type: 'string' })],
      options: { list: WEEKDAYS, layout: 'grid' },
      hidden: ({ parent }) => repeatsOf(parent) !== 'weekly',
    }),
    defineField({
      name: 'every',
      title: 'How often',
      type: 'number',
      group: 'repeat',
      description: '1 for every week (or month), 2 for every other.',
      initialValue: 1,
      hidden: ({ parent }) => repeatsOf(parent) === 'none',
      validation: (R) => R.integer().min(1).max(12),
    }),
    defineField({
      name: 'endsOn',
      title: 'Last date (optional)',
      type: 'date',
      group: 'repeat',
      description: 'Leave empty to keep repeating.',
      hidden: ({ parent }) => repeatsOf(parent) === 'none',
    }),
    defineField({
      name: 'skipDates',
      title: 'Skip these dates (optional)',
      type: 'array',
      group: 'repeat',
      description: 'Days it does not meet, like a holiday week.',
      of: [defineArrayMember({ type: 'date' })],
      hidden: ({ parent }) => repeatsOf(parent) === 'none',
    }),

    // ── Sign-up ─────────────────────────────────────────────────────────────
    defineField({
      name: 'signup',
      title: 'Sign-up',
      type: 'string',
      group: 'signup',
      options: {
        list: [
          { title: 'No sign-up', value: 'none' },
          { title: 'A form on this site (replies under RSVPs)', value: 'form' },
          { title: 'A link somewhere else (like SignUpGenius)', value: 'link' },
        ],
        layout: 'radio',
      },
      initialValue: 'none',
    }),
    defineField({
      // Named `section` on purpose: /api/rsvp/ finds the block with
      // `section[_key == $key]` on this document (see the header).
      name: 'section',
      title: 'The sign-up form',
      type: 'array',
      group: 'signup',
      description:
        'Add one form. Copy the event name into it: it goes in the confirmation email people get.',
      of: [defineArrayMember({ type: 'rsvpSection' })],
      hidden: ({ parent }) => (parent as EventParent | undefined)?.signup !== 'form',
      validation: (R) => R.max(1),
    }),
    defineField({
      name: 'signupUrl',
      title: 'Sign-up link',
      type: 'url',
      group: 'signup',
      description: 'The full address, starting https://',
      hidden: ({ parent }) => (parent as EventParent | undefined)?.signup !== 'link',
      validation: (R) => R.uri({ scheme: ['https'] }),
    }),
  ],
  orderings: [
    { title: 'Soonest first', name: 'startAsc', by: [{ field: 'start', direction: 'asc' }] },
    { title: 'Latest first', name: 'startDesc', by: [{ field: 'start', direction: 'desc' }] },
  ],
  preview: {
    select: {
      title: 'title',
      start: 'start',
      allDay: 'allDay',
      repeats: 'repeats',
      cancelled: 'cancelled',
      media: 'image',
      id: '_id',
    },
    prepare: ({ title, start, allDay, repeats, cancelled, media, id }) => {
      const when = start
        ? new Date(start).toLocaleString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            ...(allDay ? {} : { hour: 'numeric', minute: '2-digit' }),
          })
        : 'No date yet';
      const repeat = repeats && repeats !== 'none' ? 'repeats' : '';
      return {
        title: title || 'Untitled event',
        subtitle: [isSample(id) ? 'Sample' : '', cancelled ? 'Cancelled' : '', when, repeat]
          .filter(Boolean)
          .join(' · '),
        media,
      };
    },
  },
});
