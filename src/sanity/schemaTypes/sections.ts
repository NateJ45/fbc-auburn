// Foundation, edit with care
// The page-builder block library. Each block is a reusable section that editors
// can add, reorder, and remove on any page. Every block renders through a
// site component in src/components/sections/, so anything built here matches
// the rest of the site automatically.
//
// The SectionRenderer (src/components/SectionRenderer.astro) owns the alternating
// background cadence and dividers, so reordering can never break the rhythm.
// That is why no block has a "background color" field: the renderer decides.
//
// SECTION_TYPES (exported at the bottom) is the single source of truth for which
// blocks a page-builder array accepts. Use it everywhere a pageBuilder array is
// defined so every builder offers the same library.

import {
  defineType,
  defineField,
  defineArrayMember,
  type ArrayOptions,
  type ValidationContext,
} from 'sanity';
import { BlockElementIcon } from '@sanity/icons/BlockElement';
import { ImageIcon } from '@sanity/icons/Image';
import { ImagesIcon } from '@sanity/icons/Images';
import { BulbOutlineIcon } from '@sanity/icons/BulbOutline';
import { StarIcon } from '@sanity/icons/Star';
import { ComponentIcon } from '@sanity/icons/Component';
import { RemoveIcon } from '@sanity/icons/Remove';
import { PlayIcon } from '@sanity/icons/Play';
import { ThLargeIcon } from '@sanity/icons/ThLarge';
import { EarthGlobeIcon } from '@sanity/icons/EarthGlobe';
import { CodeBlockIcon } from '@sanity/icons/CodeBlock';
import { CodeTextInput } from '../components/CodeTextInput';
import { codeWarningMessage } from '../../lib/custom-code';
import { END_SCENES } from '../../lib/end-scene';
import { makeEmbedPasteInput } from '../components/EmbedPasteInput';
import {
  describePlan,
  planEmbed,
  plansOwnSize,
  type EmbedInput,
  type EmbedWords,
} from '../../lib/embed-providers';
import { site } from '../../data/site';
import {
  FAST_START_MESSAGE,
  HERO_VIDEO_ACCEPT,
  checkFastStart,
  heroVideoProblem,
} from '../../lib/hero-video';
import { SyncIcon } from '@sanity/icons/Sync';
import {
  columnsField,
  headingAccentField,
  hideWhenRich,
  scriptAccentField,
  lookField,
  richTwin,
} from './_appearanceFields';
import {
  IMAGE_TEXT_LAYOUT_FALLBACK,
  IMAGE_TEXT_LAYOUT_OPTIONS,
  sideOptions,
} from '../../lib/layout-variants';
import {
  findYourPlaceSection,
  iconCardsSection,
  letterSection,
  stoneIconField,
  thisWeekSection,
  watchSection,
} from './auburnSections';
// FBC Auburn collections (2026-10-18): latest sermon, series grid, people, downloads.
import { collectionSectionSchemas } from './collectionSections';
import { auburnSectionSchemas } from './auburnMotionSections';
import { CHURCH_INSERT_GROUPS, churchSectionSchemas } from './churchSections';
// FBC Auburn: the event and holiday page blocks (builderSections.ts, 2026-10-26)
import { BUILDER_INSERT_GROUPS, builderSectionSchemas } from './builderSections';
import { imageMember, imageWithAlt } from './_imageWithAlt';
import { sectionThumbnailPath } from '../../lib/section-picker';

// The hero video checks, shared by the main clip and the phone copy (2026-10-25/26): an error for a
// type the hero cannot play, a warning over the size budget, and a warning when an .mp4 is not
// saved for fast start (reads the first 64 KB of the upload). Rules in src/lib/hero-video.ts.
const heroVideoCheck =
  (kind: 'main' | 'phone') =>
  async (value: { asset?: { _ref?: string } } | undefined, context: ValidationContext) => {
    const ref = value?.asset?._ref;
    if (!ref) return true;
    const asset = await context
      .getClient({ apiVersion: '2024-01-01' })
      .fetch<{ url?: string; mimeType?: string; size?: number } | null>(
        '*[_id == $id][0]{ url, mimeType, size }',
        { id: ref },
      );
    const problem = heroVideoProblem(asset, kind);
    if (problem?.level === 'error') return problem.message;
    const slowStart =
      asset?.url && asset.mimeType === 'video/mp4'
        ? (await checkFastStart(asset.url)) === false
        : false;
    const warnings = [problem?.message, slowStart ? FAST_START_MESSAGE : undefined].filter(Boolean);
    return warnings.length ? { message: warnings.join(' '), level: 'warning' as const } : true;
  };

// Short rich-text body: paragraphs, bold/italic, links, simple headings/lists.
const proseBody = (name = 'body', title = 'Text') =>
  defineField({
    name,
    title,
    type: 'array',
    of: [
      defineArrayMember({
        type: 'block',
        styles: [
          { title: 'Normal', value: 'normal' },
          { title: 'Heading', value: 'h2' },
          { title: 'Subheading', value: 'h3' },
          { title: 'Quote', value: 'blockquote' },
        ],
        lists: [
          { title: 'Bullet', value: 'bullet' },
          { title: 'Numbered', value: 'number' },
        ],
        marks: {
          decorators: [
            { title: 'Bold', value: 'strong' },
            { title: 'Italic', value: 'em' },
          ],
          annotations: [
            {
              name: 'link',
              type: 'object',
              title: 'Link',
              fields: [
                defineField({
                  name: 'href',
                  title: 'URL',
                  type: 'url',
                  validation: (R) => R.uri({ allowRelative: true }),
                }),
              ],
            },
          ],
        },
      }),
    ],
  });

// ── 1. Hero ──────────────────────────────────────────────────────────────────
/** What the hero's "hide this box" rules look at: the page it is on and its own choice. */
type HeroContext = { document?: { _type?: string }; parent?: { scene?: string } };
/** Home with the drawn church chosen: the photo is put away. */
const duskOnHome = ({ document, parent }: HeroContext) =>
  document?._type === 'homePage' && parent?.scene === 'dusk';
/** The two film boxes: Home only, and not while the drawn church is chosen. */
const noFilmHere = (at: HeroContext) => at.document?._type !== 'homePage' || duskOnHome(at);

export const heroSection = defineType({
  name: 'heroSection',
  title: 'Opening banner (big page opener)',
  type: 'object',
  icon: ComponentIcon,
  fields: [
    // FBC Auburn: the big stone icon above an inner page's title (ArchHero.astro).
    stoneIconField(
      'Stone icon above the title (optional)',
      'Inner pages show one large stone icon above the title. A page with Find your place groups draws the church there instead, with a window for each group: leave this and the photo empty to keep it.',
    ),
    defineField({ name: 'eyebrow', title: 'Small line above the heading', type: 'string' }),
    defineField({
      name: 'headline',
      title: 'Heading',
      type: 'string',
      validation: (R) => R.required(),
    }),
    // FBC Auburn (2026-10-26): hidden; ArchHero and PageHeroPhoto never draw it.
    scriptAccentField('headline', false),
    // FBC Auburn (2026-10-24): two-tone page titles, words of the heading in auburn.
    headingAccentField(),
    // FBC Auburn (2026-10-24): the Sunday times band under an inner page head (TimesBand.astro).
    defineField({
      name: 'showTimes',
      title: 'Show the Sunday times band',
      type: 'boolean',
      description:
        'Inner pages only. A band under the heading with the Sunday times and the address, taken from Church facts.',
      initialValue: false,
    }),
    // FBC Auburn Home (board E, 2026-10-17): the big red welcome line under the lockup. On Home
    // the eyebrow and headline draw the church's name as the lockup, so the welcome is its own field.
    defineField({
      name: 'welcome',
      title: 'Welcome line (Home only)',
      type: 'string',
      description: 'The big red line under the church name, for example "Come as you are."',
      hidden: ({ document }: { document?: { _type?: string } }) => document?._type !== 'homePage',
    }),
    defineField({ name: 'subhead', title: 'Line under the heading', type: 'text', rows: 2 }),
    // FBC Auburn Home (2027-01-02): a photo or film, or the drawn church (ChurchAtDusk.astro). The photo
    // and both films stay saved while the drawing is chosen; they are only put away here.
    defineField({
      name: 'scene',
      title: 'What is behind the welcome? (Home only)',
      type: 'string',
      description:
        'A photo or a film uses what you put in the boxes below. The church at dusk is a drawing of your building with its lights on: each lit window is one of the groups on your Ministries page, and the light from the open door falls across the welcome. Your photo and films stay saved, so you can change back at any time.',
      initialValue: 'photo',
      options: {
        list: [
          { title: 'A photo or a film', value: 'photo' },
          { title: 'The church at dusk, lights on', value: 'dusk' },
        ],
        layout: 'radio',
      },
      hidden: ({ document }: { document?: { _type?: string } }) => document?._type !== 'homePage',
    }),
    imageWithAlt({
      name: 'backgroundImage',
      title: 'Background photo (optional)',
      hidden: duskOnHome,
    }),
    // FBC Auburn (2026-10-26): an inner page's opener can take Home's photo treatment (the photo
    // behind white words, PhotoHero.astro). Home always draws it, so the choice is hidden there.
    defineField({
      name: 'heroStyle',
      title: 'Style',
      type: 'string',
      description:
        'Arch is the standard page opening: the title beside the photo. Photo behind the words puts the background photo across the whole opening with the title over it in white, good for an event or holiday page. It needs a background photo; without one the page shows the arch.',
      initialValue: 'arch',
      options: {
        list: [
          { title: 'Arch (standard)', value: 'arch' },
          { title: 'Photo behind the words', value: 'photo' },
        ],
        layout: 'radio',
      },
      hidden: ({ document }: { document?: { _type?: string } }) => document?._type === 'homePage',
    }),
    // FBC Auburn Home (2026-10-25, PENDING 1zt): a short silent clip behind the welcome words
    // (HomeHero.astro). The background photo above is its poster and what shows when the clip does
    // not play (reduced motion, Save-Data, a slow connection, print). Rules: src/lib/hero-video.ts.
    // The phone copy below it (2026-10-26) plays under 768px: Sanity does not transcode files.
    defineField({
      name: 'backgroundVideo',
      title: 'Background video (Home only, optional)',
      type: 'file',
      description:
        'A short clip of church life that plays silently behind the welcome words. Best: 15 to 30 seconds, landscape (phone held sideways), steady, no sound, an .mp4 under 3 MB (720p is plenty), exported with "Fast start" or "Web optimized" turned on so it starts playing straight away. Keep the background photo too: it shows first, and it is all some visitors see. Add the phone video below as well, so phones get a small copy.',
      options: { accept: HERO_VIDEO_ACCEPT },
      hidden: noFilmHere,
      validation: (R) => R.custom(heroVideoCheck('main')),
    }),
    defineField({
      name: 'backgroundVideoPhone',
      title: 'Phone video (Home only, optional)',
      type: 'file',
      description:
        'A small copy of the same clip for phones, so a visitor on a phone signal is not waiting on the big file. Export the clip again at 640 pixels wide (in HandBrake, CapCut or your editor, set the width or resolution to 640), no sound, 15 to 20 seconds, with "Fast start" or "Web optimized" turned on. It should come out under 1 MB, usually a few hundred KB. Phones play the main video if this is empty.',
      options: { accept: HERO_VIDEO_ACCEPT },
      hidden: noFilmHere,
      validation: (R) => R.custom(heroVideoCheck('phone')),
    }),
    defineField({ name: 'primaryCta', title: 'Main button', type: 'ctaBlock' }),
    defineField({ name: 'secondaryCta', title: 'Second button (optional)', type: 'ctaBlock' }),
    defineField({
      name: 'size',
      title: 'Height',
      type: 'string',
      initialValue: 'short',
      options: {
        list: [
          { title: 'Tall', value: 'tall' },
          { title: 'Short', value: 'short' },
        ],
        layout: 'radio',
      },
    }),
  ],
  preview: {
    select: { title: 'headline', media: 'backgroundImage' },
    prepare: ({ title, media }) => ({
      title: title || 'Opening banner',
      subtitle: 'Opening banner',
      media,
    }),
  },
});

// ── 2. Rich text ───────────────────────────────────────────────────────────--
export const richTextSection = defineType({
  name: 'richTextSection',
  title: 'Text block',
  type: 'object',
  icon: BlockElementIcon,
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Small line above the heading (optional)',
      type: 'string',
    }),
    defineField({ name: 'heading', title: 'Heading (optional)', type: 'string' }),
    // FBC Auburn (2026-10-26): shows only on a block that already holds a word.
    scriptAccentField('heading', true),
    headingAccentField(),
    proseBody('body', 'Text'),
    defineField({
      name: 'width',
      title: 'Width',
      type: 'string',
      initialValue: 'normal',
      options: {
        list: [
          { title: 'Normal', value: 'normal' },
          { title: 'Narrow (easier reading)', value: 'narrow' },
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'align',
      title: 'Alignment',
      type: 'string',
      initialValue: 'left',
      options: {
        list: [
          { title: 'Left', value: 'left' },
          { title: 'Centered', value: 'center' },
        ],
        layout: 'radio',
      },
    }),
    lookField('richTextSection'),
  ],
  preview: {
    select: { title: 'heading', body: 'body' },
    prepare: ({ title }) => ({ title: title || 'Text block', subtitle: 'Text' }),
  },
});

// ── 3. Image + text ──────────────────────────────────────────────────────────
// A few words under a photo (2027-01-02). A visitor saw boxes on folding tables and could not tell it
// was the food pantry.
const photoCaption = defineField({
  name: 'caption',
  title: 'Caption (optional)',
  type: 'string',
  description:
    'A few words under the photo for someone who was not there, like "The food pantry, which runs all year." Keep it under about 90 letters. The Panel layout shows no caption.',
  validation: (R) =>
    R.max(110).warning('Keep the caption under about 90 letters, so it stays short on a phone.'),
});

export const imageTextSection = defineType({
  name: 'imageTextSection',
  title: 'Image + text (side by side)',
  type: 'object',
  icon: ImageIcon,
  fields: [
    // FBC Auburn (2026-10-17): the picture can be one of the church's own drawings instead of a
    // photo, each with its scroll motion (src/styles/motion.css). Logic-driving, so 'art' is in
    // NON_STEGA_FIELDS (src/lib/cms-preview.ts, rule 8b).
    defineField({
      name: 'art',
      title: 'Picture',
      type: 'string',
      initialValue: 'photo',
      options: {
        list: [
          { title: 'A photo (a soft arch until there is one)', value: 'photo' },
          // 2027-01-01: the times come from Church facts, so they are never typed here.
          { title: 'The church opened up, with the week’s times in its rooms', value: 'rooms' },
          {
            title: 'The church opened up, with the ramp in front and the level door at the back',
            value: 'way-in',
          },
          { title: 'The church mark (the brick print)', value: 'mark' },
          { title: 'The baptism drawing (old stone art, to be redrawn)', value: 'baptism' },
          // 2026-10-23: the pen-and-pencil sketch of the building, as a full-width band.
          { title: 'The building drawing (a wide band)', value: 'building' },
          // 2026-10-25 (the site audit): the church mark is kept for one moment (About); a band
          // that needs no picture says so, instead of borrowing the mark as filler.
          { title: 'No picture (the words alone)', value: 'none' },
        ],
        layout: 'radio',
      },
    }),
    imageWithAlt({
      name: 'image',
      title: 'Image',
      fields: [photoCaption],
      hidden: ({ parent }: { parent?: { art?: string } }) =>
        Boolean(parent?.art && parent.art !== 'photo'),
    }),
    // The two lines under the drawing of the ways in (2027-01-02, ChurchWayIn.astro).
    defineField({
      name: 'wayFront',
      title: 'Words under the ramp',
      type: 'string',
      description:
        'What the ramp leads to, like "In front: up the ramp to worship". About 50 letters.',
      hidden: ({ parent }: { parent?: { art?: string } }) => parent?.art !== 'way-in',
      validation: (R) => R.max(70),
    }),
    defineField({
      name: 'wayBack',
      title: 'Words under the door at the back',
      type: 'string',
      description:
        'What the level door leads to, like "At the back: no steps to the restroom". About 50 letters.',
      hidden: ({ parent }: { parent?: { art?: string } }) => parent?.art !== 'way-in',
      validation: (R) => R.max(70),
    }),
    defineField({
      name: 'imageSide',
      title: 'Which side is the image on?',
      type: 'string',
      initialValue: 'left',
      // Wording only. The stored values and the default are unchanged; the
      // labels come from the shared registry so both halves of a media pair
      // read the same way. See src/lib/layout-variants.ts.
      options: { list: sideOptions('Image'), layout: 'radio' },
    }),
    // The inner-page rhythm pass (2026-11-21): the photo edge to edge beside a navy panel.
    // Logic-driving, so 'layout' is in NON_STEGA_FIELDS (rule 8b). Unset means side by side.
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      initialValue: IMAGE_TEXT_LAYOUT_FALLBACK,
      description:
        'Panel suits a short paragraph and one button. On a phone the photo sits above the panel.',
      options: { list: IMAGE_TEXT_LAYOUT_OPTIONS, layout: 'radio' },
      hidden: ({ parent }: { parent?: { art?: string } }) =>
        Boolean(parent?.art && !['photo', 'way-in'].includes(parent.art)),
    }),
    defineField({
      name: 'eyebrow',
      title: 'Small line above the heading (optional)',
      type: 'string',
    }),
    defineField({ name: 'heading', title: 'Heading', type: 'string' }),
    proseBody('body', 'Text'),
    // FBC Auburn Home (board E, 2026-10-17): "Who we are" is a photo mosaic. The main image is the
    // big one; these two sit under the text panel. The text reads as a signed note.
    defineField({
      name: 'signedBy',
      title: 'Signed by (Home only)',
      type: 'string',
      description: 'Who the text is from, for example "Jacob Wysong, Senior Pastor".',
      hidden: ({ document }: { document?: { _type?: string } }) => document?._type !== 'homePage',
    }),
    // Home audit (2026-10-17): visitors want to see the pastor; a small round portrait beside the
    // signature turns the note into a letter from a person. Optional: no photo, no circle.
    imageWithAlt({
      name: 'signedPhoto',
      title: 'Photo of who signed it (Home only)',
      description:
        'A head-and-shoulders photo, square, at least 600px. It shows as a small circle beside the signature.',
      hidden: ({ document }: { document?: { _type?: string } }) => document?._type !== 'homePage',
    }),
    defineField({
      name: 'extraImages',
      title: 'Two more photos (Home only)',
      type: 'array',
      of: [imageMember({ fields: [photoCaption] })],
      validation: (R) => R.max(2),
      hidden: ({ document }: { document?: { _type?: string } }) => document?._type !== 'homePage',
    }),
    defineField({ name: 'cta', title: 'Button (optional)', type: 'ctaBlock' }),
    lookField('imageTextSection'),
  ],
  preview: {
    select: { title: 'heading', media: 'image' },
    prepare: ({ title, media }) => ({
      title: title || 'Image + text',
      subtitle: 'Image + text',
      media,
    }),
  },
});

// ── 4. Gallery ───────────────────────────────────────────────────────────────
export const gallerySection = defineType({
  name: 'gallerySection',
  title: 'Photo gallery (grid)',
  type: 'object',
  icon: ImagesIcon,
  fields: [
    defineField({ name: 'heading', title: 'Heading (optional)', type: 'string' }),
    defineField({
      name: 'images',
      title: 'Photos',
      type: 'array',
      validation: (R) => R.min(1),
      of: [
        imageMember({
          fields: [defineField({ name: 'caption', title: 'Caption (optional)', type: 'string' })],
        }),
      ],
    }),
    columnsField('gallerySection'),
    lookField('gallerySection'),
  ],
  preview: {
    select: { images: 'images', heading: 'heading' },
    prepare: ({ images, heading }) => ({
      title: heading || 'Photo gallery',
      subtitle: `Gallery${Array.isArray(images) ? ` (${images.length})` : ''}`,
      media: Array.isArray(images) && images[0] ? images[0] : ImagesIcon,
    }),
  },
});

// ── 5. Quote ─────────────────────────────────────────────────────────────────
export const quoteSection = defineType({
  name: 'quoteSection',
  title: "Quote (a verse or someone's words)",
  type: 'object',
  icon: StarIcon,
  fields: [
    // 2026-12-12 (content-led design): a heading, the words before and after, and one line set
    // larger, so the same block draws the signed quote, the verse band and the gospel band.
    defineField({
      name: 'heading',
      title: 'Small heading above (optional)',
      type: 'string',
      description: 'Like "The gospel, first" or "Our commitment".',
    }),
    defineField({
      name: 'intro',
      title: 'Words before the quote (optional)',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'quote',
      title: 'Quote',
      type: 'text',
      rows: 6,
      description: 'Press Enter for a new line. Each line is set on its own.',
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'highlight',
      title: 'Line to set larger (optional)',
      type: 'string',
      description: 'Copy one whole line from the quote above. It is set larger than the rest.',
    }),
    defineField({
      name: 'after',
      title: 'Words under the quote (optional)',
      type: 'text',
      rows: 3,
    }),
    defineField({ name: 'attribution', title: 'Who said it', type: 'string' }),
    defineField({
      name: 'detail',
      title: 'Their detail (optional)',
      type: 'string',
      description:
        'A few words about who said it. Example: "Church member since 1998" or "John 3:16".',
    }),
    // 2027-01-02: somewhere to go next, for example the pastor's own page.
    defineField({ name: 'cta', title: 'Button (optional)', type: 'ctaBlock' }),
    lookField('quoteSection'),
  ],
  preview: {
    select: { title: 'quote', subtitle: 'attribution' },
    prepare: ({ title, subtitle }) => ({
      title: title ? `"${title.slice(0, 50)}"` : 'Quote',
      subtitle: subtitle || 'Quote',
    }),
  },
});

// ── 6. Stat row ──────────────────────────────────────────────────────────────
export const statSection = defineType({
  name: 'statSection',
  title: 'Numbers row (stats)',
  type: 'object',
  icon: ThLargeIcon,
  fields: [
    defineField({ name: 'heading', title: 'Heading (optional)', type: 'string' }),
    defineField({
      name: 'stats',
      title: 'Numbers',
      type: 'array',
      validation: (R) => R.max(4),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'statItem',
          fields: [
            defineField({
              name: 'number',
              title: 'Number',
              type: 'number',
              validation: (R) => R.required(),
            }),
            defineField({
              name: 'suffix',
              title: 'Suffix (optional)',
              type: 'string',
              description: 'Optional suffix after the number. Examples: "+", "%", "years".',
            }),
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              validation: (R) => R.required(),
            }),
          ],
          // The title is DERIVED, never selected straight from `number`.
          // Sanity lowercases a preview title to index it, so a title that is a
          // number throws "toLowerCase is not a function" and the whole array
          // field renders as a red Unhandled Runtime Error. Found by
          // `npm run audit:studio` check 2.
          preview: {
            select: { number: 'number', suffix: 'suffix', label: 'label' },
            prepare: ({ number, suffix, label }) => ({
              title: `${number ?? ''}${suffix ?? ''}` || 'Number',
              subtitle: label,
            }),
          },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: 'Numbers row' }) },
});

// ── 7. CTA band ──────────────────────────────────────────────────────────────
export const ctaBandSection = defineType({
  name: 'ctaBandSection',
  title: 'Invitation band',
  type: 'object',
  icon: BulbOutlineIcon,
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Small line above the heading (optional)',
      type: 'string',
    }),
    defineField({
      name: 'headline',
      title: 'Heading',
      type: 'string',
      validation: (R) => R.required(),
    }),
    // FBC Auburn (2026-10-26): shows only on a block that already holds a word.
    scriptAccentField('headline', true),
    headingAccentField(),
    defineField({
      name: 'subhead',
      title: 'Line under the heading',
      type: 'text',
      rows: 2,
      hidden: hideWhenRich('subheadRich'),
    }),
    richTwin('subheadRich', 'Line under the heading'),
    defineField({ name: 'cta', title: 'Button', type: 'ctaBlock' }),
    defineField({
      name: 'drawing',
      title: 'Drawing beside the words',
      type: 'string',
      description:
        'It stands on the edge of the footer. With nothing picked, a button that goes to Contact gets the coffee, and any other gets the church door.',
      options: { list: [...END_SCENES], layout: 'radio' },
      // A background photo takes the drawing's place.
      hidden: ({ parent }) => !!parent?.backgroundImage?.asset,
    }),
    imageWithAlt({ name: 'backgroundImage', title: 'Background photo (optional)' }),
  ],
  preview: {
    select: { title: 'headline', media: 'backgroundImage' },
    prepare: ({ title, media }) => ({
      title: title || 'Invitation',
      subtitle: 'Invitation band',
      media,
    }),
  },
});

// ── 8. Video ─────────────────────────────────────────────────────────────────
export const videoSection = defineType({
  name: 'videoSection',
  title: 'Video',
  type: 'object',
  icon: PlayIcon,
  fields: [
    defineField({
      name: 'url',
      title: 'Video link (YouTube or Vimeo)',
      type: 'url',
      validation: (R) => R.required().uri({ scheme: ['http', 'https'] }),
      description: 'Paste the share link from YouTube or Vimeo.',
    }),
    defineField({ name: 'heading', title: 'Heading (optional)', type: 'string' }),
    defineField({ name: 'caption', title: 'Caption (optional)', type: 'string' }),
    lookField('videoSection'),
  ],
  preview: {
    select: { title: 'heading', url: 'url' },
    prepare: ({ title, url }) => ({ title: title || 'Video', subtitle: url || 'Video' }),
  },
});

// ── 9. Spacer / divider ──────────────────────────────────────────────────────
export const spacerSection = defineType({
  name: 'spacerSection',
  title: 'Spacer / divider',
  type: 'object',
  icon: RemoveIcon,
  fields: [
    defineField({
      name: 'variant',
      title: 'Style',
      type: 'string',
      initialValue: 'ornament',
      options: {
        list: [
          { title: 'Accent ornament', value: 'ornament' },
          { title: 'Plain line', value: 'line' },
          { title: 'Just space (invisible)', value: 'space' },
        ],
        layout: 'radio',
      },
    }),
  ],
  preview: { prepare: () => ({ title: 'Spacer / divider' }) },
});

// ── 10. Logo strip ──────────────────────────────────────────────────────────
// A row or grid of client/partner logos. SELF_CONTAINED — manages its own surface.
export const logoStripSection = defineType({
  name: 'logoStripSection',
  title: 'Logo strip (trusted by / as seen in)',
  type: 'object',
  icon: EarthGlobeIcon,
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Small line above the heading (optional)',
      type: 'string',
      description: 'Examples: "Trusted by" or "As seen in".',
    }),
    defineField({ name: 'headline', title: 'Heading (optional)', type: 'string' }),
    defineField({
      name: 'logos',
      title: 'Logos',
      type: 'array',
      validation: (R) => R.min(2).max(12),
      description: 'Add between 2 and 12 logos. Each needs an alt text for screen readers.',
      of: [imageMember({ altRequired: false })],
    }),
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      initialValue: 'row',
      options: {
        list: [
          { title: 'Row (single line, scrollable on small screens)', value: 'row' },
          { title: 'Grid (wraps across rows)', value: 'grid' },
        ],
        layout: 'radio',
      },
    }),
  ],
  preview: {
    select: { logos: 'logos', eyebrow: 'eyebrow', headline: 'headline' },
    prepare: ({ logos, eyebrow, headline }) => ({
      title: headline || eyebrow || 'Logo strip',
      subtitle: `Logo strip${Array.isArray(logos) ? ` (${logos.length})` : ''}`,
      media: Array.isArray(logos) && logos[0] ? logos[0] : EarthGlobeIcon,
    }),
  },
});

// ── 11. Custom code or embed (PORTS.md card 121) ─────────────────────────────
// A provider's page by URL (sandboxed iframe, unchanged), or pasted code. Pasted
// code runs in ITS OWN BOX by default (CustomCodeFrame: srcdoc iframe, no
// allow-same-origin), so it cannot read the site's cookies or storage, where the
// embedded Studio keeps an editor's session. "Runs directly on the page" is the
// opt-out for trusted provider snippets, and the Checkup lists every page using
// it. Field NAMES are unchanged (rule 1): embedUrl, embedCode, heightHint.
// SELF_CONTAINED: manages its own surface. Trust model: docs/agent/custom-code.md.
// Paste-and-go (2026-10-26, starter card 172): EmbedPasteInput puts one paste box
// above the fields and fills them in; src/lib/embed-providers.ts recognizes the
// service, sizes it, and keeps unknown script code off the page. Nothing new is
// stored (rule 15). EMBED_WORDS is this site's wording for the Studio sentence.
const EMBED_WORDS: EmbedWords = {
  approver: 'Nathan at the studio',
  examples: 'YouTube, Google Maps, Spotify or Tithe.ly',
};
const embedPlanFor = (parent: unknown) =>
  planEmbed((parent ?? {}) as EmbedInput, site.embeds.approvedScriptOrigins);
export const embedSection = defineType({
  name: 'embedSection',
  title: 'Custom code or embed',
  type: 'object',
  icon: CodeBlockIcon,
  components: {
    input: makeEmbedPasteInput({
      words: EMBED_WORDS,
      approvedOrigins: site.embeds.approvedScriptOrigins,
    }),
  },
  description:
    'Show a form, map, calendar, giving page or small widget from another website, or paste code you were given (by a service such as Tithe.ly, or by an AI). Check it in Preview before you publish.',
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Small line above the heading (optional)',
      type: 'string',
    }),
    defineField({ name: 'headline', title: 'Heading (optional)', type: 'string' }),
    defineField({
      name: 'subhead',
      title: 'Line under the heading (optional)',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'embedUrl',
      title: 'Web address to show',
      type: 'url',
      description:
        'For services that embed from a web address, such as Google Forms or a giving page. Paste the full address. Use this OR the code box below, not both.',
      validation: (R) => [
        R.uri({ scheme: ['http', 'https'] }),
        // A link the block cannot show (a Maps share link, a Facebook page) says
        // what to paste instead. The website would show nothing for it.
        R.custom((value, context) => {
          if (!value) return true;
          const plan = embedPlanFor(context.parent);
          return plan.kind === 'problem' ? describePlan(plan, EMBED_WORDS) : true;
        }),
      ],
    }),
    defineField({
      name: 'embedCode',
      title: 'Custom code',
      type: 'text',
      rows: 12,
      components: { input: CodeTextInput },
      description:
        'Paste HTML, with any CSS and JavaScript inside it. It runs in its own box on the page, so it cannot change the rest of the website or see anything private. The box grows to fit what is inside.',
      validation: (R) => [
        R.custom((value, context) => {
          const parent = context.parent as { embedUrl?: string } | undefined;
          if (value && parent?.embedUrl) {
            return 'Fill in either the web address or the custom code, not both.';
          }
          return true;
        }),
        R.custom((value, context) => {
          const parent = context.parent as { runsOnPage?: boolean } | undefined;
          return codeWarningMessage(value, parent?.runsOnPage === true);
        }).warning(),
        // The guard rail: script code from a service the website does not know
        // stays in its own box even with the switch on. Say so, in plain words.
        R.custom((value, context) => {
          if (!value) return true;
          const plan = embedPlanFor(context.parent);
          return plan.kind === 'box' && plan.blocked ? describePlan(plan, EMBED_WORDS) : true;
        }).warning(),
      ],
    }),
    defineField({
      name: 'runsOnPage',
      title: 'Runs directly on the page',
      type: 'boolean',
      initialValue: false,
      hidden: ({ parent }) => !(parent as { embedCode?: string } | undefined)?.embedCode,
      description:
        'Leave this off. Turn it on only for code from a provider you trust that will not work in its own box, such as some giving or booking widgets. When on, the code can do anything the website can, including reading what a signed-in editor is doing. The Checkup lists every page where this is on.',
    }),
    defineField({
      name: 'heightHint',
      title: 'Height',
      type: 'string',
      initialValue: 'medium',
      // A known service (a video, a map, a podcast) is sized for him.
      hidden: ({ parent }) => plansOwnSize(embedPlanFor(parent)),
      description:
        'For a web address, how tall the box is. Custom code sizes itself; this is only the space it holds while it loads.',
      options: {
        list: [
          { title: 'Short (around 400px)', value: 'short' },
          { title: 'Medium (around 640px)', value: 'medium' },
          { title: 'Tall (around 900px)', value: 'tall' },
        ],
        layout: 'radio',
      },
    }),
  ],
  preview: {
    select: { title: 'headline', eyebrow: 'eyebrow', url: 'embedUrl', onPage: 'runsOnPage' },
    prepare: ({ title, eyebrow, url, onPage }) => ({
      title: title || eyebrow || 'Custom code or embed',
      subtitle: url
        ? `Web address: ${String(url).slice(0, 50)}`
        : onPage
          ? 'Custom code (runs directly on the page)'
          : 'Custom code (in its own box)',
    }),
  },
});

// ── Synced section (the authoring kit, PORTS.md card 109) ────────────────────
// "Edit once, everywhere." A synced section holds no words of its own: it points
// at a saved section (a `sectionPreset` document), and the page shows whatever
// that saved section holds today. Change the saved section, publish it, and every
// page using it changes on the next rebuild. A plain copy (the "Add a copy"
// button in the pattern picker) is the opposite: it never changes again.
//
// Rendering: the GROQ projection resolves the reference into a `sections`
// array (src/lib/queries.ts) and SectionRenderer expands it in place
// (expandSyncedSections in src/lib/authoring.ts), so the alternating-surface
// cadence runs across the expanded list exactly as if the sections were typed in.
// Like every block, it carries no colour or surface field (rule 9).
//
// Deliberately NOT in pageSectionSchemas, so a saved section can never hold a
// synced section: that is what makes a loop (A shows B shows A) impossible.
export const syncedSection = defineType({
  name: 'syncedSection',
  title: 'Synced section',
  type: 'object',
  icon: SyncIcon,
  description:
    'Shows a saved section. Edit the saved section once and every page using it changes.',
  fields: [
    defineField({
      name: 'preset',
      title: 'Saved section to show',
      type: 'reference',
      to: [{ type: 'sectionPreset' }],
      description:
        'Pick a saved section. To change what it says, open the saved section itself (Pages, then Saved sections) and publish it: every page that uses it updates together.',
    }),
  ],
  preview: {
    select: { title: 'preset.title', sections: 'preset.section' },
    prepare: ({ title, sections }) => {
      const count = Array.isArray(sections) ? sections.length : 0;
      return {
        title: title ? `Synced: ${title}` : 'Synced: nothing picked yet',
        subtitle: title
          ? `${count === 1 ? '1 section' : `${count} sections`}. Edit the saved section to change every page using it.`
          : 'Pick a saved section to show here.',
      };
    },
  },
});

// ── Exports ──────────────────────────────────────────────────────────────────

// All section schema objects, to register in the schema index.
export const pageSectionSchemas = [
  heroSection,
  richTextSection,
  imageTextSection,
  gallerySection,
  quoteSection,
  statSection,
  ctaBandSection,
  videoSection,
  spacerSection,
  logoStripSection,
  embedSection,
  iconCardsSection, // FBC Auburn
  findYourPlaceSection, // FBC Auburn: the Ministries hub (2026-10-24)
  letterSection, // FBC Auburn: a letter from the pastor (2026-10-24)
  thisWeekSection, // FBC Auburn
  watchSection, // FBC Auburn
  // FBC Auburn: the stepping-stone rail and the Walk in with us plan (auburnMotionSections.ts)
  ...auburnSectionSchemas,
  // FBC Auburn: blocks fed by the sermons, people and downloads lists (collectionSections.ts)
  ...collectionSectionSchemas,
  // FBC Auburn: the general church section library (churchSections.ts, 2026-10-18)
  ...churchSectionSchemas,
  // FBC Auburn: event details, a schedule and cards with photos (builderSections.ts, 2026-10-26)
  ...builderSectionSchemas,
];

// The general blocks on their own. A saved section accepts these (plus the rich
// blocks) but NOT a synced section; see syncedSection above.
//
// FBC Auburn (2026-10-18): the logo strip ("trusted by / as seen in") is a
// business block. It stays registered (old data would still open; none exists)
// but no builder offers it.
const RETIRED_LIBRARY = new Set(['logoStripSection']);
export const LIBRARY_SECTION_TYPES = pageSectionSchemas
  .filter((s) => !RETIRED_LIBRARY.has(s.name))
  .map((s) => ({ type: s.name }));

// The list a pageBuilder array uses for `of`. Single source of truth so every
// builder offers the same blocks: the general library plus the synced section.
export const SECTION_TYPES = [...LIBRARY_SECTION_TYPES, { type: syncedSection.name }];

/**
 * Where the insert menu's grid view finds a picture of each block type (the
 * authoring kit, card 109). The pictures are shot from /styleguide/sections/ by
 * `npm run thumbnails` into public/section-thumbnails/ and served by the site
 * itself, which is the Studio's own origin. A type without a picture (a block a
 * fork added and has not shot yet) falls back to its icon, so nothing breaks.
 * The Add a section dialog and the card rows use the same pictures (2026-12-12).
 */
export const sectionThumbnailUrl = sectionThumbnailPath;

// =============================================================================
// The grouped, searchable insert menu (2026-08-28, PORTS.md card 17)
// =============================================================================
// Every pageBuilder array shares one insert-menu configuration, so "add a
// section" reads the same everywhere: a search box, and blocks sorted into four
// plain-language groups instead of one long alphabetical list.
//
// This matters most OUTSIDE the Studio form. With the preview stack installed,
// the Presentation overlay opens this same menu IN THE CANVAS when an editor
// uses a section's insert-before/insert-after control, so the grouping is what
// an editor sees while looking at the page.
//
// `filter: true` turns on the search box. Groups list type names; a group whose
// types are all absent from a given array simply does not appear, which is what
// lets one config serve the curated per-page lists in richSections.ts. Any type
// not named in a group falls under "All".
/**
 * Merge the church library's menu groups (churchSections.ts) into a list: a group
 * that already exists gains the types, a new group is added at the end.
 */
function withChurchGroups<G extends { name: string; title: string; of: string[] }>(
  groups: G[],
): G[] {
  const out = groups.map((g) => ({ ...g, of: [...g.of] }));
  for (const extra of [...CHURCH_INSERT_GROUPS, ...BUILDER_INSERT_GROUPS]) {
    const found = out.find((g) => g.name === extra.name);
    if (found) found.of.push(...extra.of);
    else out.push({ ...extra } as G);
  }
  return out;
}

export const SECTION_INSERT_MENU: ArrayOptions['insertMenu'] = {
  filter: true,
  // Grid first, so the picker opens on pictures; the list view stays one click
  // away and keeps the search box (the authoring kit, card 109).
  views: [{ name: 'grid', previewImageUrl: sectionThumbnailUrl }, { name: 'list' }],
  groups: withChurchGroups([
    {
      name: 'basics',
      title: 'Basics',
      of: [
        'heroSection',
        'richTextSection',
        'imageTextSection',
        'iconCardsSection',
        'findYourPlaceSection',
        'letterSection',
        'spacerSection',
      ],
    },
    {
      name: 'visit',
      title: 'Your first visit',
      of: ['stepsRailSection', 'walkSection'],
    },
    {
      name: 'proof',
      title: 'Voices and numbers',
      of: ['quoteSection', 'statSection'],
    },
    {
      // The authoring kit (card 109). A saved section can also be dropped in as
      // a COPY from Saved sections in the Add a section dialog (PageBuilderInput).
      name: 'saved',
      title: 'Saved and synced',
      of: ['syncedSection'],
    },
    {
      name: 'media',
      title: 'Media',
      of: [
        'watchSection',
        'latestSermonSection',
        'sermonSeriesSection',
        'sermonArchiveSection', // 2026-10-26
        'podcastSection', // 2026-10-26
        'gallerySection',
        'videoSection',
        'embedSection',
      ],
    },
    {
      // FBC Auburn (2026-10-18): the starter's story, founder, service-area,
      // guarantee and logo-strip blocks are offered nowhere (see RETIRED_RICH
      // in richSections.ts and RETIRED_LIBRARY below).
      name: 'church',
      title: 'About the church',
      of: [
        'faqSection', // scaffold: faq
        'peopleSection',
        'downloadsSection',
        // Every main page a page builder (2026-10-26); the last two only on their own page.
        'bulletinSection',
        'journalPostsSection',
        'contactFormSection',
        'privacyPolicySection',
        'thisWeekSection',
        'dynamicListSection',
        'ctaBandSection',
      ],
    },
  ]),
};

/**
 * The `options` block every pageBuilder array should carry.
 *
 * `modal` (the section editor, 2026-12-12): a section opens in a wide dialog
 * (about 960px; Sanity's container width 2) instead of a narrow one, full screen
 * on a phone (src/sanity/sectionEditor/sectionEditor.css.ts). Presentation only.
 *
 * The Studio editing plan, phase 1 (docs/agent/studio-editing-plan.md, 2026-12-12):
 *   - disableActions: Sanity's own "Add item" button and its "Add item before /
 *     after" row menu items are off. Sections are added from the Add a section
 *     dialog instead (PageBuilderInput: the button under the list and the "+ Add
 *     a section here" lines), so EVERY array carrying these options must use
 *     PageBuilderInput (pageBuilderAuthoring, or sectionPreset's own). Duplicate
 *     and remove stay on. "Copy" is off (2026-12-12): there was no Paste beside it in
 *     the same menu, so it only confused, and Duplicate does the job. Move up and
 *     Move down are buttons beside each row (SectionListItem.tsx), since Sanity's
 *     row menu cannot be extended.
 *   - collapseItemsAfter: false shows the whole list, not "Show all 9 items".
 *   - insertMenu stays: the live preview's in-canvas insert control still opens
 *     Sanity's grouped menu from it.
 */
export const sectionArrayOptions: ArrayOptions = {
  insertMenu: SECTION_INSERT_MENU,
  modal: { type: 'dialog', width: 2 },
  disableActions: ['add', 'addBefore', 'addAfter', 'copy'],
  collapseItemsAfter: false,
};

// Reusable "extra sections" field for pages that keep their own structure but
// want an append zone for library blocks. The consuming schema must declare an
// `extra` field group. SectionRenderer renders the array; self-contained blocks
// manage their own surface so no extra page context is needed.
export const additionalSectionsField = defineField({
  name: 'additionalSections',
  title: 'Extra sections',
  type: 'array',
  group: 'extra',
  description:
    'Optional. Add blocks from the library to the bottom of this page (a banner, a gallery, a call to action). Leave empty to keep the page exactly as it is.',
  of: SECTION_TYPES,
  options: sectionArrayOptions,
});
