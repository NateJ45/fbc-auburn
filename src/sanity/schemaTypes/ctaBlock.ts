// Reusable object type: a CTA button + link.
// Embedded by page singletons wherever a primary/secondary CTA appears.

import { defineType, defineField } from 'sanity';
import { linkRule, LINK_TOKEN_HINT } from './_linkRule';

// A button is in use once any part of it is filled in. Only then are its words and its link
// type required: an optional button left empty must never block Publish (2026-10-26, found
// building a Christmas page: a fresh Event details block could not be published).
const inUse = (p: Record<string, unknown> | undefined): boolean =>
  !!(
    p &&
    (p.label || p.linkType || p.internalLink || p.externalUrl || p.emailAddress || p.phoneNumber)
  );

export const ctaBlock = defineType({
  name: 'ctaBlock',
  title: 'Button',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Button text',
      type: 'string',
      validation: (Rule) =>
        Rule.max(40).custom((value, ctx) =>
          inUse(ctx.parent as Record<string, unknown>) && !value
            ? 'Add the button words, or clear the button to leave it off.'
            : true,
        ),
    }),
    defineField({
      name: 'linkType',
      title: 'Link type',
      type: 'string',
      options: {
        list: [
          { title: 'A page on this site', value: 'internal' },
          { title: 'A web address', value: 'external' },
          { title: 'Email', value: 'email' },
          { title: 'Phone', value: 'phone' },
        ],
        layout: 'radio',
      },
      validation: (Rule) =>
        Rule.custom((value, ctx) =>
          inUse(ctx.parent as Record<string, unknown>) && !value
            ? 'Pick where the button goes.'
            : true,
        ),
    }),
    defineField({
      name: 'internalLink',
      title: 'Page to link to',
      type: 'reference',
      to: [
        { type: 'homePage' },
        { type: 'aboutPage' }, // scaffold: about
        { type: 'faqPage' }, // scaffold: faq
        { type: 'contactPage' },
        { type: 'journalPage' }, // scaffold: journal
        { type: 'journalEntry' }, // scaffold: journal
        // The sermon archive (2026-10-18): the list page and one sermon.
        { type: 'sermonsPage' },
        { type: 'sermon' },
        { type: 'page' },
      ],
      hidden: ({ parent }) => parent?.linkType !== 'internal',
    }),
    defineField({
      name: 'externalUrl',
      title: 'Web address',
      type: 'url',
      // Church systems placeholders such as {giving} (2026-10-24, docs/agent/church-trac.md).
      description: LINK_TOKEN_HINT,
      validation: linkRule(),
      hidden: ({ parent }) => parent?.linkType !== 'external',
    }),
    defineField({
      name: 'emailAddress',
      title: 'Email address',
      type: 'string',
      validation: (Rule) =>
        Rule.custom((value, ctx: any) => {
          if (ctx.parent?.linkType !== 'email') return true;
          if (!value) return 'Email is required';
          return /.+@.+\..+/.test(value) ? true : 'Must be a valid email';
        }),
      hidden: ({ parent }) => parent?.linkType !== 'email',
    }),
    defineField({
      name: 'phoneNumber',
      title: 'Phone number',
      type: 'string',
      hidden: ({ parent }) => parent?.linkType !== 'phone',
    }),
    defineField({
      name: 'openInNewTab',
      title: 'Open in new tab',
      type: 'boolean',
      description:
        'Leave this off. Another website opens in a new tab by itself, and our own pages should not: on a phone that takes the back button away.',
      // No initialValue: one would create a half-filled button on every new block.
    }),
  ],
  preview: {
    select: { label: 'label', linkType: 'linkType' },
    prepare: ({ label, linkType }) => ({ title: label || '(no label)', subtitle: linkType }),
  },
});
