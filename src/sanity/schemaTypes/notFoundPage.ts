// The page for a link that leads nowhere (src/pages/404.astro): its words, what the church's sign says,
// and the last two links. The values here match the page's own fallbacks.

import { defineType, defineField } from 'sanity';
import { imageWithAlt } from './_imageWithAlt';
import { SIGN_LOST, fitsSign } from '../../lib/church-sign';

export const notFoundPage = defineType({
  name: 'notFoundPage',
  title: 'Page not found',
  type: 'document',
  options: { canvasApp: { exclude: true } },
  groups: [
    { name: 'seo', title: 'Google and sharing' },
    { name: 'content', title: 'Words and sign' },
    { name: 'ctas', title: 'Links' },
  ],
  fields: [
    defineField({
      name: 'seoTitle',
      title: 'Google title',
      type: 'string',
      group: 'seo',
      initialValue: 'Page not found',
      description:
        'Browser tab and Google result title. Aim for 50 to 60 characters. Start with the church name or Hamilton.',
      validation: (Rule) =>
        Rule.max(60).warning(
          'Titles longer than about 60 characters get cut off in Google search results.',
        ),
    }),
    defineField({
      name: 'seoDescription',
      title: 'Google description',
      type: 'text',
      rows: 2,
      group: 'seo',
      initialValue: 'That page wandered off. Head back to the homepage or get in touch.',
      description:
        'The sentence under the title in Google results. Aim for 150 to 160 characters. Write it for a person, not a search engine.',
      validation: (Rule) =>
        Rule.max(160).warning(
          'Descriptions longer than about 160 characters get cut off in Google search results.',
        ),
    }),

    defineField({
      name: 'eyebrow',
      title: 'Small line above the heading',
      type: 'string',
      group: 'content',
      initialValue: 'Off the path',
    }),
    defineField({
      name: 'headline',
      title: 'Heading',
      type: 'string',
      group: 'content',
      initialValue: 'We could not find that page',
      description: 'Say plainly that the page is not there.',
    }),
    defineField({
      name: 'body',
      title: 'Main text',
      type: 'text',
      rows: 3,
      group: 'content',
      initialValue:
        "This page has wandered off, or the link was mistyped. Let's get you back on the path.",
      description: 'One or two short sentences. The search box comes right after them.',
    }),
    // The drawing beside the words (ChurchSign.astro). Words that do not fit are refused here.
    defineField({
      name: 'signWords',
      title: 'What the church sign says',
      type: 'string',
      group: 'content',
      placeholder: SIGN_LOST,
      description:
        'The drawing of your sign by the road, beside the words. Two rows of 13 letters; type / where the second row should start. On a computer the sign also answers whatever somebody points at.',
      validation: (R) => R.custom(fitsSign),
    }),
    // Not on the page: the sign has the photo's place, and two links are enough. Hidden, not deleted.
    imageWithAlt({
      name: 'heroImage',
      title: 'Photo',
      group: 'content',
      hidden: true,
      fields: [defineField({ name: 'caption', title: 'Caption (optional)', type: 'string' })],
    }),

    defineField({
      name: 'primaryCtaLabel',
      title: 'Third way back: text',
      type: 'string',
      group: 'ctas',
      initialValue: 'Back to the home page',
      description: 'Plan your visit and Sermons always come first. This is the row under them.',
    }),
    defineField({
      name: 'primaryCtaHref',
      title: 'Third way back: where it goes',
      type: 'string',
      group: 'ctas',
      initialValue: '/',
      description: 'A page on this site like "/" or "/contact/". Full web addresses work too.',
    }),
    defineField({
      name: 'secondaryCtaLabel',
      title: 'Quiet link at the end: text',
      type: 'string',
      group: 'ctas',
      initialValue: 'Ask a question',
    }),
    defineField({
      name: 'secondaryCtaHref',
      title: 'Quiet link at the end: where it goes',
      type: 'string',
      group: 'ctas',
      initialValue: '/contact/?topic=question',
    }),
    defineField({
      name: 'tertiaryCtaLabel',
      title: 'Third button: text',
      type: 'string',
      group: 'ctas',
      hidden: true,
    }),
    defineField({
      name: 'tertiaryCtaHref',
      title: 'Third button: where it goes',
      type: 'string',
      group: 'ctas',
      hidden: true,
    }),
  ],
  preview: { prepare: () => ({ title: 'Page not found' }) },
});
