// Foundation, edit with care
// Custom page — the document an editor creates to build a new page from the
// section block library, without touching code.
//
// Routed by src/pages/[slug].astro at /<slug>. Built-in route names are
// reserved so a custom page can never collide with a real page. NOT a singleton
// (editors make as many as they like), so it is deliberately kept out of the
// SINGLETON_TYPES sets in sanity.config.ts and structure.ts.
//
// The reserved-slug list is IMPORTED from src/lib/reservedSlugs.ts, not copied.
// It used to be a second hand-kept copy with a "keep in sync" comment over it,
// which is exactly the shape of thing that goes stale: the two lists guard one
// invariant from two sides (the Studio shows a validation error, the Astro
// route filters getStaticPaths) and there is no gate that would notice them
// disagreeing. There is one list now, and it carries the scaffold markers, so
// removing a capability takes its slug out of both consumers at once.

import { defineType, defineField } from 'sanity';
import { DocumentsIcon } from '@sanity/icons/Documents';
import { sectionArrayOptions } from './sections';
import { PAGE_SECTION_TYPES } from './richSections';
import { PUBLISH_AT_GROUP, publishAtField } from './_publishAt';
import { seoFields } from './_seoFields';
import { RESERVED_SLUGS } from '../../lib/reservedSlugs';
import { pageBuilderAuthoring } from '../pageBuilderAuthoring';
import { imageWithAlt } from './_imageWithAlt';

export const page = defineType({
  name: 'page',
  title: 'Custom page',
  type: 'document',
  icon: DocumentsIcon,
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'menu', title: 'Menu placement' },
    { name: 'seo', title: 'Google and sharing' },
    PUBLISH_AT_GROUP,
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Page title',
      type: 'string',
      group: 'content',
      description:
        'The name of this page (used for the menu link and the browser tab unless you set a Google title).',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      group: 'content',
      description:
        'The end of the address, like "youth-group" for the page at /youth-group/. Click Generate to make one from the title.',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) =>
        Rule.required().custom((slug) => {
          const v = slug?.current;
          if (!v) return 'Add a web address (click Generate).';
          if (RESERVED_SLUGS.has(v))
            return `"${v}" is already used by a built-in page. Pick a different address.`;
          if (!/^[a-z0-9-]+$/.test(v)) return 'Use only lowercase letters, numbers, and dashes.';
          return true;
        }),
    }),
    defineField({
      name: 'pageBuilder',
      title: 'Sections',
      type: 'array',
      group: 'content',
      description: 'Build the page by adding sections. Drag to reorder. Add as many as you like.',
      of: PAGE_SECTION_TYPES,
      // Grouped + searchable insert menu, in the form AND in the preview canvas.
      options: sectionArrayOptions,
      // The authoring kit (card 109): the Add a section dialog, plus gentle warnings.
      ...pageBuilderAuthoring,
    }),

    // ── Menu placement ────────────────────────────────────────────────────────
    defineField({
      name: 'addToMainNav',
      title: 'Show in the top menu',
      type: 'boolean',
      group: 'menu',
      initialValue: false,
      description:
        'Off by default, so you can build and preview privately. Turn on and the page joins the end of the menu. To put it somewhere particular instead, add it in Site settings > Menus.',
      // Hidden pages never reach a menu (getNavPages, card 122); say so here.
      validation: (Rule) =>
        Rule.custom((on, ctx) =>
          on === true && (ctx.document as { hideFromSearch?: boolean })?.hideFromSearch === true
            ? 'This page is hidden from Google and the menus (Google and sharing), so it will not show in the menu.'
            : true,
        ).warning(),
    }),
    defineField({
      name: 'navGroup',
      title: 'Where in the top menu',
      type: 'string',
      group: 'menu',
      initialValue: 'top',
      // FBC Auburn (2026-10-18): this site has no Services or Resources groups; a ticked page
      // simply joins the end of the menu (src/lib/page-switches.ts). Kept, hidden, for old data.
      hidden: true,
      options: {
        list: [
          { title: 'Its own menu item', value: 'top' },
          { title: 'Under "Services"', value: 'services' },
          { title: 'Under "Resources"', value: 'resources' },
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'navLabel',
      title: 'Menu label (optional)',
      type: 'string',
      group: 'menu',
      hidden: ({ parent }) => !parent?.addToMainNav,
      description:
        'Shorter text for the menu, if the page title is long. Leave blank to use the title.',
    }),
    defineField({
      name: 'addToFooter',
      title: 'Show in the footer',
      type: 'boolean',
      group: 'menu',
      initialValue: false,
      description:
        'Turn on and the page joins the last row of footer links. To put it in a particular row, add it in Site settings > Menus > Footer link columns.',
      validation: (Rule) =>
        Rule.custom((on, ctx) =>
          on === true && (ctx.document as { hideFromSearch?: boolean })?.hideFromSearch === true
            ? 'This page is hidden from Google and the menus (Google and sharing), so it will not show in the footer.'
            : true,
        ).warning(),
    }),

    // ── Archived ──────────────────────────────────────────────────────────────
    // A real "put it away", not a delete. The document stays exactly as it is,
    // and every live-site query skips it (`archived != true`, so a page made
    // before this field existed stays visible). Nothing reference-blocks it, and
    // Restore brings the page back unchanged. Set from the publish menu
    // (components/pageActions.tsx) or a navigator row, so it is deliberately
    // NOT in a field group an editor browses past.
    defineField({
      name: 'archived',
      title: 'Archived',
      type: 'boolean',
      group: 'menu',
      description:
        'Archived pages come off the site but are kept here so they can be restored. Publish after changing this.',
    }),

    // ── Google and sharing ──────────────────────────────────────────────────────
    // The whole group, in one order, from the shared helper. The three fields
    // this page already had are passed back in by REFERENCE so their names and
    // wording never change; the helper adds the live snippet preview and the
    // "keep this page out of Google" switch. See ./_seoFields.ts.
    ...seoFields({
      group: 'seo',
      reuse: {
        title: defineField({
          name: 'seoTitle',
          title: 'Google title',
          type: 'string',
          group: 'seo',
          description:
            'Browser tab and search result title. Aim for 50 to 60 characters. Leave blank to use the page title.',
          validation: (Rule) =>
            Rule.max(60).warning(
              'Titles longer than about 60 characters get cut off in search results.',
            ),
        }),
        description: defineField({
          name: 'seoDescription',
          title: 'Google description',
          type: 'text',
          rows: 3,
          group: 'seo',
          description:
            'The sentence under the title in search results. Aim for 150 to 160 characters.',
          validation: (Rule) =>
            Rule.max(160).warning(
              'Descriptions longer than about 160 characters get cut off in search results.',
            ),
        }),
        image: imageWithAlt({
          name: 'seoImage',
          title: 'Social share image',
          group: 'seo',
          description:
            'Optional. Shown when this page is shared. Use a wide image, about 1200 by 630 pixels. Leave blank to use the site default.',
          altRequired: false,
        }),
      },
    }),

    // ── Publishing ────────────────────────────────────────────────────────────
    // Free-tier scheduled publishing; see ./_publishAt.ts.
    publishAtField(),
  ],
  preview: {
    select: {
      title: 'title',
      slug: 'slug.current',
      inNav: 'addToMainNav',
      archived: 'archived',
      hidden: 'hideFromSearch',
    },
    prepare: ({ title, slug, inNav, archived, hidden }) => ({
      title: title || 'Untitled page',
      subtitle: archived
        ? `Archived  ·  /${slug ?? '...'}`
        : hidden
          ? `/${slug ?? '...'}  ·  hidden from Google and menus`
          : `/${slug ?? '...'}${inNav ? '  ·  in menu' : ''}`,
    }),
  },
});
