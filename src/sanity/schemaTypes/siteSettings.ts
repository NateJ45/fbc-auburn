// Site-wide singleton. Header, footer, contact info and the church's facts.
// One instance only; singleton enforcement happens in sanity.config.ts.

import { defineType, defineField, defineArrayMember } from 'sanity';
import { LinkIcon } from '@sanity/icons/Link';
import { ChevronDownIcon } from '@sanity/icons/ChevronDown';
import { ListIcon } from '@sanity/icons/List';
import { CodeTextInput } from '../components/CodeTextInput';
import { codeWarningMessage } from '../../lib/custom-code';
import {
  MAX_SOCIAL_LINKS,
  resolveSocialLink,
  socialLabel,
  socialUrlWarning,
} from '../../lib/social-links';
import { churchFactsFields } from './churchFacts';
import { formSettingsFields } from './form';
import { imageWithAlt } from './_imageWithAlt';
import { IconImageInput, LogoImageInput } from '../components/BrandImageInput';
import { checkIcon, checkLogo } from '../../lib/brand-uploads';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  // Configuration, not prose — don't surface in Canvas's AI-assisted writing UI.
  options: { canvasApp: { exclude: true } },
  groups: [
    { name: 'church', title: 'Church facts' },
    { name: 'identity', title: 'Name and contact' },
    { name: 'navigation', title: 'Menus' },
    { name: 'visibility', title: 'Parts of the site' },
    { name: 'social', title: 'Social and footer' },
    { name: 'newsletter', title: 'Newsletter' },
    { name: 'forms', title: 'Forms' },
    // PORTS.md card 121: site-wide extra code, rendered by BaseLayout only.
    { name: 'code', title: 'Code on every page' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Site title',
      type: 'string',
      description: 'Used in the browser tab and search results.',
      initialValue: 'First Baptist Church of Auburn',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'tagline',
      title: 'Tagline',
      type: 'string',
      description: 'A short line about the church, shown in the menu.',
      validation: (Rule) => Rule.required().max(140),
    }),
    defineField({
      name: 'email',
      title: 'Public email',
      type: 'string',
      description: 'Public email address shown on the Contact page.',
      validation: (Rule) => Rule.required().regex(/.+@.+\..+/, { name: 'email', invert: false }),
    }),
    defineField({
      name: 'phone',
      title: 'Phone (optional)',
      type: 'string',
      description: 'Public phone number, if you want one shown. Leave blank to hide.',
    }),
    // ── Navigation ────────────────────────────────────────────────────────────
    // Optional editor-managed nav menus. When empty the header and footer render
    // their built-in defaults (see Header.astro and Footer.astro). As soon as
    // you add items here they REPLACE the corresponding built-in menu, so include
    // every link you want to appear.
    //
    // ADDITIVE and fallback-first: the code paths that read these fields always
    // check for non-empty before consuming them. A fresh clone or a site that
    // has never touched these fields behaves byte-identically to before.
    defineField({
      name: 'navItems',
      title: 'Top menu links (optional)',
      type: 'array',
      group: 'navigation',
      description:
        'Every page in the Menu, in order. On a wide screen the header shows the first five; the Menu button shows them all. Drag to reorder. Leave empty to use the built-in default menu. Once you add items here, they replace the whole menu, so include every link you want.',
      validation: (Rule) => Rule.max(10),
      of: [
        // The shared link object (./navLink.ts). Existing menu items already
        // carry _type "navLink", so they keep working unchanged and simply gain
        // the page picker.
        defineArrayMember({ type: 'navLink' }),
        defineArrayMember({
          type: 'object',
          name: 'navGroup',
          title: 'Dropdown',
          icon: ChevronDownIcon,
          fields: [
            defineField({
              name: 'label',
              title: 'Menu label',
              type: 'string',
              description: 'The dropdown heading, e.g. "About".',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'intro',
              title: 'Line under the heading',
              type: 'string',
              description:
                'Not shown at the moment: the menu on a computer is just the links since December 2026. Kept so the line is not lost. Optional.',
              validation: (Rule) => Rule.max(80).warning('Keep it to one short line.'),
            }),
            defineField({
              name: 'links',
              title: 'Menu links',
              type: 'array',
              of: [
                // FBC Auburn (2026-10-18): the same link as the top level, with a page picker, so a
                // renamed page never breaks a dropdown link (it used to be a typed address; no saved
                // data used that type).
                defineArrayMember({ type: 'navLink' }),
              ],
              validation: (Rule) => Rule.required().min(1),
            }),
          ],
          preview: {
            select: { title: 'label', links: 'links' },
            prepare: ({ title, links }) => ({
              title: title ?? '(no label)',
              subtitle: `Dropdown: ${Array.isArray(links) ? links.length : 0} link(s)`,
            }),
          },
        }),
      ],
    }),
    defineField({
      name: 'footerColumns',
      title: 'Footer link columns (optional)',
      type: 'array',
      group: 'navigation',
      description:
        'The rows of links in the footer, each with a small title (for example Visit, Belong). Leave empty to use the built-in default. Pick pages from the list so a renamed page never breaks a link. A "Get in touch" row (email, phone, socials) appears by itself once those are filled in. Four rows is the most that fits.',
      validation: (Rule) => Rule.max(4),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'footerColumn',
          title: 'Column',
          icon: ListIcon,
          fields: [
            defineField({
              name: 'title',
              title: 'Column heading',
              type: 'string',
              description: 'The small heading above the links, e.g. "Visit".',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'links',
              title: 'Links',
              type: 'array',
              of: [
                // Shared link object first, so "Add item" reaches for it.
                defineArrayMember({ type: 'navLink' }),
                // The original hand-typed link, kept so columns written before
                // the picker existed stay editable in place.
                defineArrayMember({
                  type: 'object',
                  name: 'footerLink',
                  title: 'Link (typed address)',
                  icon: LinkIcon,
                  fields: [
                    defineField({
                      name: 'label',
                      title: 'Label',
                      type: 'string',
                      validation: (Rule) => Rule.required(),
                    }),
                    defineField({
                      name: 'href',
                      title: 'Address',
                      type: 'string',
                      description: 'A page on this site like /contact, or a full URL.',
                      validation: (Rule) => Rule.required(),
                    }),
                  ],
                  preview: { select: { title: 'label', subtitle: 'href' } },
                }),
              ],
              validation: (Rule) => Rule.required().min(1).max(8),
            }),
          ],
          preview: {
            select: { title: 'title', links: 'links' },
            prepare: ({ title, links }) => ({
              title: title ?? '(no heading)',
              subtitle: `Column: ${Array.isArray(links) ? links.length : 0} link(s)`,
            }),
          },
        }),
      ],
    }),

    // The button at the right of the header (and at the top of the phone menu).
    // Everything is optional: an empty label keeps the built-in
    // "Plan your visit" pointing at the Plan your visit page, and turning it off removes the
    // button everywhere.
    defineField({
      name: 'menuPhoto',
      title: 'Menu photo',
      type: 'image',
      group: 'navigation',
      description:
        'Not shown at the moment: the menu on a computer has no Plan your visit card since December 2026. Kept so the photo is not lost.',
      options: { hotspot: true },
    }),
    defineField({
      name: 'headerCta',
      title: 'Header button',
      type: 'object',
      group: 'navigation',
      description:
        'The one button at the right of the header. Leave the boxes blank to keep the built-in "Plan your visit" button.',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: 'show',
          title: 'Show the header button',
          type: 'boolean',
          description: 'Turn off to remove the button from the header and the phone menu.',
          initialValue: true,
        }),
        defineField({
          name: 'label',
          title: 'Button text',
          type: 'string',
          description: 'Leave blank for "Plan your visit".',
        }),
        defineField({
          name: 'link',
          title: 'Where the button goes',
          type: 'navLink',
          description: 'Leave blank to keep pointing at the Plan your visit page.',
        }),
      ],
      preview: {
        select: { show: 'show', label: 'label' },
        prepare: ({ show, label }) => ({
          title: label || 'Plan your visit',
          subtitle: show === false ? 'Hidden' : 'Header button',
        }),
      },
    }),

    // Small on/off switches for the bits of contact detail the chrome carries.
    // All are ON unless explicitly turned off, so an untouched site is
    // unchanged (the site reads a blank value as "yes").
    defineField({
      name: 'showEmail',
      title: 'Show the email address in the menu',
      type: 'boolean',
      group: 'navigation',
      description:
        'The "Get in touch" email at the foot of the phone menu. On unless you turn it off.',
      initialValue: true,
    }),
    defineField({
      name: 'showSocials',
      title: 'Show social buttons in the menu',
      type: 'boolean',
      group: 'navigation',
      description:
        'The Instagram and Facebook buttons in the thin strip above the header and at the foot of the phone menu. On unless you turn it off.',
      initialValue: true,
    }),
    defineField({
      name: 'showFooterSocials',
      title: 'Show social buttons in the footer',
      type: 'boolean',
      group: 'navigation',
      description:
        'The social buttons in the footer "Get in touch" column. On unless you turn it off.',
      initialValue: true,
    }),

    // The small print row along the very bottom of the footer.
    defineField({
      name: 'legalNav',
      title: 'Footer small-print links',
      type: 'array',
      group: 'navigation',
      description:
        'The little links beside the copyright line at the very bottom, e.g. Privacy policy. Leave empty to keep the built-in privacy link.',
      validation: (Rule) => Rule.max(6),
      of: [defineArrayMember({ type: 'navLink' })],
    }),

    // The logo and icon from the Studio (2026-10-26, docs/agent/studio-brand.md, "Logo and icon
    // from the Studio"). Left blank, the brand kit's files keep rendering. The logo replaces the
    // lockup at the top of every page and in the phone menu (Header.astro, MobileNav.astro); the
    // icon becomes the favicon set, the footer mark and the share cards' mark
    // (scripts/build-brand-icons.mjs, scripts/build-og-cards.mjs). Size rules:
    // src/lib/brand-uploads.ts. The preview under each is BrandImageInput.
    imageWithAlt({
      name: 'logo',
      title: 'Logo (optional)',
      group: 'identity',
      description:
        "Leave this empty unless the church's logo has changed: the brand kit's logo is already on the website and is the recommended one. An upload replaces it at the top of every page and in the phone menu. Use a wide logo (the cross with the name beside it), at least 560 pixels wide, with the spare space trimmed off. An SVG file is best. The website switches over a few minutes after you publish.",
      altRequired: false,
      options: { accept: 'image/svg+xml,image/png,image/webp,image/jpeg' },
      components: { input: LogoImageInput },
      validation: (Rule: any) => [
        Rule.custom((v: any) => checkLogo(v).error ?? true),
        Rule.custom((v: any) => checkLogo(v).warning ?? true).warning(),
      ],
    }),
    defineField({
      name: 'siteIcon',
      title: 'Square icon (optional)',
      type: 'image',
      group: 'identity',
      description:
        "Leave this empty unless the church's icon has changed: the brand kit's cross is already the website's icon and is the recommended one. An upload becomes the little picture in the browser tab, the icon on a phone's home screen, the mark in the footer and on the pictures shown when a page is shared. It must be square, at least 512 by 512 pixels (or an SVG), with its own background color rather than see-through, and simple enough to read when it is tiny.",
      options: { accept: 'image/svg+xml,image/png,image/webp,image/jpeg' },
      components: { input: IconImageInput },
      validation: (Rule) => Rule.custom((v) => checkIcon(v as never).error ?? true),
    }),

    defineField({
      name: 'availabilityStatus',
      title: 'Availability status',
      type: 'string',
      description:
        'Short status next to the green dot on the Contact page. Examples: "Accepting new clients" / "Booking for Fall 2026" / "Currently booked, accepting waitlist".',
      // NOT required: see the note on homePage.heroHeadline. This field moved
      // to the businessInfo singleton, which is where the requirement lives now.
      validation: (Rule) => Rule.max(80),
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: 'serviceAreas',
      title: 'Service areas',
      type: 'array',
      description:
        'Cities and neighborhoods you serve, in display order. Put your primary market first.',
      of: [defineArrayMember({ type: 'string' })],
      // NOT required: moved to businessInfo. A hidden required field blocks
      // publishing with an error the editor cannot see or act on.
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: 'travelFees',
      title: 'Travel fee tiers',
      type: 'array',
      description: 'Drive-time tiers and the travel fee for each. Always quoted upfront.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'travelFeeTier',
          fields: [
            defineField({
              name: 'distanceLabel',
              title: 'Distance label',
              type: 'string',
              description: 'Like "45 to 75 minutes".',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'fee',
              title: 'Fee',
              type: 'string',
              description: 'Like "$50" or "None".',
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: { title: 'distanceLabel', subtitle: 'fee' },
          },
        }),
      ],
      // NOT required: moved to businessInfo. A hidden required field blocks
      // publishing with an error the editor cannot see or act on.
      hidden: true,
      readOnly: true,
    }),
    // LEGACY — superseded by socialLinks array below.
    // Kept hidden + readOnly so existing data continues to validate.
    // Do not delete; use socialLinks for new and updated entries.
    defineField({
      name: 'socialInstagram',
      title: 'Instagram URL (legacy)',
      type: 'url',
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: 'socialFacebook',
      title: 'Facebook URL (legacy)',
      type: 'url',
      hidden: true,
      readOnly: true,
    }),

    // Social links (editor-managed, 2026-10-26): one row per account, in order. The editor pastes
    // a link; the icon and the button's name are read from its address (src/lib/social-links.ts),
    // so a new account needs no code change. The old Platform dropdown is kept, hidden, because
    // existing rows carry it (rule 1); it only stands in for an address the site does not know.
    defineField({
      name: 'socialLinks',
      title: 'Social links',
      type: 'array',
      group: 'social',
      description:
        "Paste the link to any of the church's pages (Facebook, YouTube, WhatsApp and more); the icon is picked for you. They show in this order in the footer, the phone menu and on Contact.",
      validation: (Rule) =>
        Rule.max(MAX_SOCIAL_LINKS).error(
          `Up to ${MAX_SOCIAL_LINKS} links fit in a row. Take one out before adding another.`,
        ),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'socialLink',
          title: 'Social link',
          fields: [
            defineField({
              name: 'url',
              title: 'Link',
              type: 'url',
              description:
                "The address of the church's page, starting https://. For WhatsApp, a group invite (https://chat.whatsapp.com/...) or a number link (https://wa.me/...).",
              validation: (Rule) => [
                Rule.required().uri({ scheme: ['https'] }),
                Rule.custom((url) => socialUrlWarning(url as string | undefined) ?? true).warning(),
              ],
            }),
            defineField({
              name: 'label',
              title: 'Label (optional)',
              type: 'string',
              description:
                'What a screen reader says for the button, like "Pastor Jacob on TikTok". Leave empty to use the site’s name (Facebook, YouTube and so on).',
            }),
            // Retired 2026-10-26: the icon now comes from the link. Hidden, not removed, because
            // existing rows hold a value (rule 1). Still read for an address the site does not know.
            defineField({
              name: 'platform',
              title: 'Platform (no longer needed)',
              type: 'string',
              hidden: true,
              options: {
                list: [
                  { title: 'Instagram', value: 'Instagram' },
                  { title: 'Facebook', value: 'Facebook' },
                  { title: 'LinkedIn', value: 'LinkedIn' },
                  { title: 'YouTube', value: 'YouTube' },
                  { title: 'TikTok', value: 'TikTok' },
                  { title: 'WhatsApp', value: 'WhatsApp' },
                  { title: 'X (Twitter)', value: 'X' },
                  { title: 'Other', value: 'Other' },
                ],
                layout: 'dropdown',
              },
            }),
          ],
          preview: {
            select: { platform: 'platform', url: 'url', label: 'label' },
            prepare: ({ platform, url, label }) => {
              const link = resolveSocialLink({ platform, url, label });
              return {
                title: link ? socialLabel(link) : 'Social link (paste a link)',
                subtitle: link ? (url ?? '') : url ? `Will not show: ${url}` : '',
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'businessType',
      title: 'Kind of organization (for Google)',
      type: 'string',
      // FBC Auburn (2026-10-18): fixed to Church and hidden. An empty value
      // also means Church (src/lib/schemas.ts), so nothing here needs an edit.
      hidden: true,
      description: 'What Google is told this site belongs to. Always Church for this site.',
      options: {
        list: [
          // FBC Auburn (2026-10-17): a church is a schema.org Church (a PlaceOfWorship); empty
          // means Church too (src/lib/schemas.ts).
          { title: 'Church', value: 'Church' },
          { title: 'Local Business (generic)', value: 'LocalBusiness' },
          { title: 'Professional Service', value: 'ProfessionalService' },
          { title: 'Home and Construction Business', value: 'HomeAndConstructionBusiness' },
          { title: 'Legal Service', value: 'LegalService' },
          { title: 'Medical Business', value: 'MedicalBusiness' },
          { title: 'Health and Beauty Business', value: 'HealthAndBeautyBusiness' },
          { title: 'Food Establishment', value: 'FoodEstablishment' },
          { title: 'Store', value: 'Store' },
          { title: 'Real Estate Agent', value: 'RealEstateAgent' },
          { title: 'Travel Agency', value: 'TravelAgency' },
          { title: 'Educational Organization', value: 'EducationalOrganization' },
          { title: 'NGO', value: 'NGO' },
        ],
        layout: 'dropdown',
      },
      initialValue: 'Church',
    }),
    imageWithAlt({
      name: 'seoImage',
      title: 'Default social share image',
      description:
        "You can leave this empty. Every page already makes its own share picture (the church's card with the page title on it), and a page with its own share image in its SEO section uses that instead. This picture is only used for the few pages the website cannot make a card for, like password pages. Use a wide image, about 1200 by 630 pixels.",
      altRequired: false,
    }),
    // FBC Auburn (2026-10-18): the footer's own words, so the pastor can change them himself.
    // Each falls back to the built-in wording when left empty.
    // Hidden since 2026-10-24: the compact footer has no big heading or line under it. Kept in the
    // schema (not removed) so the Studio never offers "Remove field" on the stored value (rule 1).
    defineField({
      name: 'footerInvite',
      title: 'Footer: the line under the big heading',
      type: 'string',
      group: 'social',
      hidden: true,
      description:
        'One short sentence under "A close-knit church with the door open." (the tagline above). Leave empty for "Come along on a Sunday, or ask us anything first."',
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: 'footerSecondaryCta',
      title: 'Footer: the second button',
      type: 'ctaBlock',
      group: 'social',
      description:
        'The outline button beside "Plan your visit". Leave the label empty for "Ask a question", which goes to the Contact page.',
    }),
    defineField({
      name: 'footerVerse',
      title: 'Footer: the verse',
      type: 'object',
      group: 'social',
      description:
        'One verse across the top of the footer on Home, in big type. It slides along as people scroll down to the footer. Leave empty for Hebrews 13:8 (LSB), the verse on the church’s Facebook page.',
      options: { collapsible: false },
      fields: [
        defineField({
          name: 'text',
          title: 'The verse',
          type: 'string',
          description: 'The words only, without quotation marks. One verse reads best.',
          validation: (Rule) => Rule.max(160),
        }),
        defineField({
          name: 'reference',
          title: 'Where it is from',
          type: 'string',
          description: 'For example "Hebrews 13:8" or "Hebrews 13:8 (LSB)".',
          validation: (Rule) => Rule.max(40),
        }),
      ],
    }),
    defineField({
      name: 'footerAbout',
      title: 'Footer: the line in the bottom bar',
      type: 'string',
      group: 'social',
      description:
        'A few words after the copyright line. Leave empty for "A Southern Baptist church in Ross Township, Ohio, serving Millville, Ross and Hamilton".',
      validation: (Rule) => Rule.max(90),
    }),
    defineField({
      name: 'footerCredit',
      title: 'Footer credit',
      type: 'string',
      description: 'Optional credit line in the footer (e.g., "Site by Nixon Creative Studio").',
    }),
    defineField({
      name: 'footerCreditUrl',
      title: 'Footer credit URL',
      type: 'url',
      description:
        'Optional. When set, the footer credit becomes a link to this URL (opens in a new tab).',
    }),

    // ── Newsletter ──────────────────────────────────────────────────────────
    defineField({
      name: 'newsletter',
      title: 'Newsletter signup',
      type: 'object',
      description:
        'The email signup box. Nathan connects it to an email service (MailerLite, Buttondown or Mailchimp) once; after that you only change the words here.',
      fields: [
        defineField({
          name: 'enabled',
          title: 'Enable newsletter signup',
          type: 'boolean',
          description: 'When off, the newsletter block does not render anywhere on the site.',
          initialValue: false,
        }),
        defineField({
          name: 'providerLabel',
          title: 'Provider label',
          type: 'string',
          description:
            'Internal label only. Example: "MailerLite" or "Buttondown". Not shown to visitors.',
        }),
        defineField({
          name: 'formActionUrl',
          title: 'Form action URL',
          type: 'url',
          description: "The embedded-form POST endpoint from your email provider's dashboard.",
        }),
        defineField({
          name: 'audienceId',
          title: 'Audience / list ID',
          type: 'string',
          description:
            'Your provider list or audience ID. Used when the provider needs it in the POST body.',
        }),
        defineField({
          name: 'heading',
          title: 'Heading',
          type: 'string',
          description: 'Headline above the signup form. Example: "News from the church."',
        }),
        defineField({
          name: 'blurb',
          title: 'Blurb',
          type: 'text',
          rows: 3,
          description: 'One or two sentences under the heading explaining what subscribers get.',
        }),
        defineField({
          name: 'buttonLabel',
          title: 'Button label',
          type: 'string',
          description: 'Text on the subscribe button.',
          initialValue: 'Subscribe',
        }),
        defineField({
          name: 'successMessage',
          title: 'Success message',
          type: 'text',
          rows: 2,
          description:
            'Message shown after a successful signup. Example: "You\'re in. Check your inbox."',
        }),
        defineField({
          name: 'consentNote',
          title: 'Consent note',
          type: 'text',
          rows: 2,
          description:
            'Small-print consent line near the submit button. Link to /privacy included automatically.',
        }),
      ],
    }),

    // ── Reviews ──────────────────────────────────────────────────────────────
    defineField({
      name: 'googleBusinessUrl',
      title: 'Google Business Profile URL',
      type: 'url',
      // FBC Auburn (2026-10-18): no reviews section on a church site; hidden, never set.
      hidden: true,
      description:
        'Link to the Google Business listing. When set, a "Read more on Google" link appears under quotes.',
    }),
    defineField({
      name: 'reviewsNote',
      title: 'Reviews note',
      type: 'string',
      hidden: true,
      description: 'Optional small-print line near the reviews section.',
    }),

    // ── Section visibility ────────────────────────────────────────────────────
    // Controls which optional sections appear on the live site.
    // IMPORTANT: an unset field (undefined/null) counts as VISIBLE — only an
    // explicit `false` hides a section. This means the existing live site is
    // completely unaffected until an editor intentionally turns something off.
    //
    // 2026-09-18: most of the toggles below name a module that now lives in
    // `archive/modules/` (portfolio, shop, virtual-services, gift
    // certificates, press, guides/lead-magnets, style quiz, budget calculator).
    // They are KEPT rather than removed, for two reasons: `getSectionVisibility`
    // treats a module route as hidden-unless-enabled, so an off switch for a
    // route nothing builds costs nothing, and a module coming back out of the
    // archive needs its switch to still be here. `showJournal` and
    // `showResources` are the live ones: journal is core, resources is one of
    // the two modules still staged in `modules/`.
    // 2026-10-30 (PORTS.md card 208): `showEDesign` was RETIRED. Its archived
    // module (virtual-services) brings its own `showVirtualServices` switch, so
    // nothing anywhere read it. Old values come out with
    // `scripts/retire-fields.mjs` (rule 16), never "Remove field".
    defineField({
      name: 'sectionVisibility',
      title: 'Parts of the site',
      type: 'object',
      group: 'visibility',
      description:
        'Turn a part of the site on or off. A switch you have never touched counts as on.',
      fields: [
        defineField({
          name: 'showPortfolio',
          title: 'Portfolio',
          type: 'boolean',
          initialValue: true,
          // Not a part of this church's site; kept so a module brought back
          // from archive/ still has its switch.
          hidden: true,
          description:
            'When off, this section disappears from the menu, footer, homepage, and its own page (which redirects home). Your drafts stay safe. Turn it back on when ready.',
        }),
        defineField({
          name: 'showJournal',
          title: 'News and notes',
          type: 'boolean',
          initialValue: true,
          description:
            'When off, this section disappears from the menu, footer, homepage, and its own page (which redirects home). Your drafts stay safe. Turn it back on when ready.',
        }),
        defineField({
          name: 'showShop',
          title: 'Shop',
          type: 'boolean',
          initialValue: true,
          // Not a part of this church's site; kept so a module brought back
          // from archive/ still has its switch.
          hidden: true,
          description:
            'When off, this section disappears from the menu, footer, homepage, and its own page (which redirects home). Your drafts stay safe. Turn it back on when ready.',
        }),
        defineField({
          name: 'showGiftCertificates',
          title: 'Gift Certificates',
          type: 'boolean',
          initialValue: true,
          // Not a part of this church's site; kept so a module brought back
          // from archive/ still has its switch.
          hidden: true,
          description:
            'When off, this section disappears from the menu, footer, homepage, and its own page (which redirects home). Your drafts stay safe. Turn it back on when ready.',
        }),
        defineField({
          name: 'showPress',
          title: 'Press',
          type: 'boolean',
          initialValue: true,
          // Not a part of this church's site; kept so a module brought back
          // from archive/ still has its switch.
          hidden: true,
          description:
            'When off, this section disappears from the menu, footer, homepage, and its own page (which redirects home). Your drafts stay safe. Turn it back on when ready.',
        }),
        defineField({
          name: 'showResources',
          title: 'Resources hub',
          type: 'boolean',
          initialValue: true,
          // Not a part of this church's site; kept so a module brought back
          // from archive/ still has its switch.
          hidden: true,
          description:
            'When off, this section disappears from the menu, footer, homepage, and its own page (which redirects home). Your drafts stay safe. Turn it back on when ready.',
        }),
        defineField({
          name: 'showGuides',
          title: 'Guides',
          type: 'boolean',
          initialValue: true,
          // Not a part of this church's site; kept so a module brought back
          // from archive/ still has its switch.
          hidden: true,
          description:
            'When off, this section disappears from the menu, footer, homepage, and its own page (which redirects home). Your drafts stay safe. Turn it back on when ready.',
        }),
        defineField({
          name: 'showStyleQuiz',
          title: 'Style Quiz',
          type: 'boolean',
          initialValue: true,
          // Not a part of this church's site; kept so a module brought back
          // from archive/ still has its switch.
          hidden: true,
          description:
            'When off, this section disappears from the menu, footer, homepage, and its own page (which redirects home). Your drafts stay safe. Turn it back on when ready.',
        }),
        defineField({
          name: 'showBudgetCalculator',
          title: 'Budget Calculator',
          type: 'boolean',
          initialValue: true,
          // Not a part of this church's site; kept so a module brought back
          // from archive/ still has its switch.
          hidden: true,
          description:
            'When off, this section disappears from the menu, footer, homepage, and its own page (which redirects home). Your drafts stay safe. Turn it back on when ready.',
        }),
      ],
    }),

    // ── Satisfaction guarantee ────────────────────────────────────────────────
    defineField({
      name: 'satisfactionGuarantee',
      title: 'Satisfaction guarantee line',
      type: 'text',
      rows: 2,
      // FBC Auburn (2026-10-18): a business leftover; hidden, never set.
      hidden: true,
      description:
        'In-scope satisfaction guarantee shown near CTAs on the Services and Contact pages. Leave blank to hide.',
    }),
    // Church facts (address, service times, YouTube, calendar): ./churchFacts.ts.
    ...churchFactsFields,
    // Forms (the form builder): who a form can go to, as names and codes only (./form.ts).
    ...formSettingsFields,

    // ── Code on every page (PORTS.md card 121) ────────────────────────────────
    // Rendered by BaseLayout on public pages only, never on /studio or
    // /preview (isSiteCodeRoute in src/lib/custom-code.ts). Not part of
    // SITE_SETTINGS_PROJECTION, so the preview never even fetches it.
    defineField({
      name: 'headCode',
      title: 'Code for the page head',
      type: 'text',
      rows: 8,
      group: 'code',
      components: { input: CodeTextInput },
      description:
        'Goes at the end of <head> on every page: a verification tag, an analytics or chat script. It runs directly on every page of the website, not in a box, so it can do anything the website can. Only paste code from a provider you trust (an analytics or chat service, say). It never runs in the Studio or the preview. The Checkup lists it while it is here.',
      validation: (Rule) => Rule.custom((value) => codeWarningMessage(value, true)).warning(),
    }),
    defineField({
      name: 'bodyEndCode',
      title: 'Code for the end of every page',
      type: 'text',
      rows: 8,
      group: 'code',
      components: { input: CodeTextInput },
      description:
        'Goes just before </body> on every page. It runs directly on every page of the website, not in a box, so it can do anything the website can. Only paste code from a provider you trust (an analytics or chat service, say). It never runs in the Studio or the preview. The Checkup lists it while it is here.',
      validation: (Rule) => Rule.custom((value) => codeWarningMessage(value, true)).warning(),
    }),
  ],
  preview: {
    prepare: () => ({ title: 'Site settings' }),
  },
});
