# Content data and Sanity integration

> Static identity in site.ts, everything editable in Sanity, Studio config, queries, and the typed-client flow.

## Content data and Sanity integration

The starter has two parallel content sources:

### `src/data/site.ts` — static identity (rare edits)

Hardcoded constants that don't change between deploys: domain name, GitHub repo URL, Web3Forms access key reference, Calendly URL template, brand asset paths, the `localStorage` key prefix for the theme system. A developer edits these in code when something structural shifts.

```ts
export const site = {
  name: 'Studio Starter',
  studio: 'Studio Starter',
  domain: 'example.com',
  storageKeyPrefix: 'studio-starter',
  // ... etc
} as const;
```

Replace all placeholder values in `site.ts` before launch. The domain feeds the canonical URL, OG tags, and the sitemap reference in the generated `robots.txt` (rendered at build time by `src/pages/robots.txt.ts`).

### Sanity — all editable content

All publicly-visible content lives in Sanity, not in code or markdown files. Sanity gives non-technical editors a real CMS UI without requiring code changes for routine copy updates.

**Core schema set (always present in the starter):**

**Settings and globals:**

- `siteSettings` (singleton) -- email, phone, footer tagline, newsletter settings, section visibility flags, `businessType` (schema.org LocalBusiness subtype; drives the JSON-LD `@type` field -- defaults to `LocalBusiness` if unset), and `socialLinks` (rows of a pasted link and an optional label; the platform and icon are read from the link, `src/lib/social-links.ts`, and the old platform dropdown is hidden; supersedes legacy flat social-URL fields). Most user-visible identity text comes from here. Phone surfaces site-wide as a tap-to-call link and feeds the LocalBusiness JSON-LD schema.
- `businessInfo` (singleton) -- service areas, travel fee tiers, availability status, studio city/state, geo coordinates, `businessModel` (`'in-person'` or `'remote'`; controls which location/travel fields show in the Studio), and `additionalLocations` (array for multi-location businesses). Split from `siteSettings` so identity fields stay in one place and operational business facts in another. `getSiteSettings()` merges both documents and returns them under a single flat interface -- no component changes needed. **On this site (2026-10-18) it is not in the desk and no document exists**: a church has no service areas or travel fees, and Church facts on Site settings hold the address.

**Page builder schemas:**

- `sections.ts` -- the 11 general block types (`heroSection`, `richTextSection`, `imageTextSection`, `gallerySection`, `quoteSection`, `statSection`, `ctaBandSection`, `videoSection`, `spacerSection`, `logoStripSection`, `embedSection`: "Custom code or embed", see `docs/agent/custom-code.md`), plus `SECTION_TYPES` (the `of` array for any `pageBuilder` field) and `additionalSectionsField` (the append zone).
- `richSections.ts` -- 10 rich section types (`founderSection`, `servicesGridSection`, `testimonialsSection`, `storySection`, `valuesSection`, `processSection`, `serviceAreaSection`, `guaranteeSection`, `faqSection`, `teamSection`), plus per-page curated lists (`HOME_SECTION_TYPES`, `ABOUT_SECTION_TYPES`, `SERVICES_SECTION_TYPES`, `PROCESS_SECTION_TYPES`).
- `page.ts` -- the custom page document type. Multi-instance, non-singleton. Has `title`, `slug` (with reserved-slug validation), `pageBuilder` (using `SECTION_TYPES`), nav placement fields (`addToMainNav`, `navGroup`, `navLabel`, `addToFooter`), and SEO fields. Routed by `src/pages/[slug].astro`.

**Core page singletons (section-driven):**

- `homePage`, `aboutPage`, `servicesPage`, `processPage` — each has a `pageBuilder` array field using its page-specific section type list, plus SEO fields. Renders from `src/data/defaultSections.ts` when `pageBuilder` is empty.
- FBC Auburn (2026-10-26, every main page a page builder): `contactPage`, `privacyPage`, `journalPage` and `sermonsPage` are section-driven too (`CONTACT_SECTION_TYPES`, `PRIVACY_SECTION_TYPES`, `ABOUT_SECTION_TYPES`), each with a `DEFAULT_*_SECTIONS` fallback. Their old banner, closing-band and Extra sections fields are hidden fossils (rule 1); the Contact form settings (`formFields` and "What happens next") and the podcast fields stay live. Give and This week's bulletin are `page` documents (`page-give`, `page-bulletin`). The blocks and the migration (`scripts/content/builder-pages.mjs`): `docs/agent/page-architecture.md`.
- `faqPage` (orphaned: `/faq/` forwards to `/plan-your-visit/#questions`; registered, never deleted, shown nowhere in the Studio), `notFoundPage` — these keep their own structured fields.
- `studioGuide` — the starter's old in-Studio handbook singleton. Registered but not in the desk (a document still exists); the handbook is the Site Guide, from `src/sanity/guides/content.ts`. `studioNotes` was removed on 2026-10-18 and its one document retired with `scripts/content/retire-studio-notes.mjs`.

**Reusable collections:**

- `service` — service offerings displayed on the Services page and optionally on the home page. Optional `featuredImage` renders a visual on each pricing card; `ServiceCard.astro` falls back gracefully when absent.
- `testimonial` — quotes with attribution, source, date. Optional `photo` (circular avatar) and `relatedProject` reference (when set, both `TestimonialCard.astro` and `FeaturedTestimonial.astro` render a link to the related case study).
- `processStep` — individual process step documents, auto-populated by `processSection`.
- `faqCategory` — FAQ category documents. `faqItem` has a `categoryRef` field (reference to `faqCategory`) that supersedes the legacy hardcoded `category` string; the frontend coalesces `categoryRef.title` with the legacy field for backwards compatibility.
- `faqItem` — FAQ questions. Each has a `categoryRef` (reference to `faqCategory`; preferred) and a legacy `category` string field for existing items. Displayed on the FAQ page grouped by category.
- `philosophyPoint` — value statements, auto-populated by `valuesSection`. Visible numbers (01/02/03) are assigned by render position, not by a stored order field.
- `ctaBlock` — reusable object type (label + linkType + target) embedded in other schemas. Whether the link opens a new tab is never read from `linkType`: `newTab()` in `src/lib/new-tab.ts` says yes only for another website or a ticked "Open in new tab".

All `*Page` singletons have `seoTitle` and `seoDescription` fields.

**Module schemas** for opt-in surfaces (portfolio, shop, quiz, calculator, etc.) are documented under `docs/modules/`. Module query files are co-located at `modules/<name>/src/lib/<name>Queries.ts` — copy this file alongside the other module files when enabling a module. Do not add module schemas to the core `src/sanity/schemaTypes/` without enabling the corresponding module.

**`definePageSingleton` factory (`src/sanity/schemaTypes/_pageSingleton.ts`):**
A reusable helper that builds a standard page-singleton document type. All page singletons share the same outer shape (hero fields, a `pageBuilder` array, SEO fields), and this factory produces that shape without repeating it. The function signature is:

```ts
definePageSingleton(name, title, defaults?, extra?)
// Example:
export const teamPage = definePageSingleton(
  'teamPage',
  'Team',
  { heroEyebrow: 'Our team', heroHeadline: 'The people behind the work' },
);
```

After creating a new singleton with the factory, register it in three places:

1. `src/sanity/schemaTypes/index.ts` (add to the `schemaTypes` array)
2. `src/sanity/structure.ts` (add to `SINGLETON_TYPES` and add a `singletonWithPreview` list item under Pages)
3. Run `npm run typegen`, commit the regenerated types, and deploy the site (the embedded Studio ships with it)

**Do NOT retroactively refactor existing singletons** onto this factory. Each existing singleton has hand-authored field variations (extra groups, page-specific fields). The factory is for new singletons only.

### Two query traps that a green build hides (PORTS.md cards 65 and 66)

`sanityFetch` returns its fallback on ANY error, and also when no project is configured, so a broken query renders an empty section and the build stays green; the first hour after a real project is attached is the only time these surface, as `fetch error` lines inside a successful build. **Read the build log for `fetch error` the first time you build against a configured project.** Two shapes to know: (1) a GROQ subscript range needs INTEGER endpoints, so `[0...limit]` with `limit` a field is a parse error (and a `$param` cannot vary per array item); `dynamicListSection` slices at the schema's max (`[0...12]`, the `limit` field's `max(12)`) and `DynamicList.astro` trims to the block's own `limit`, so raising the schema max means raising the literal in `queries.ts` too. Verify a slice against the live API in ten seconds: `curl -s -G "https://<projectId>.api.sanity.io/v2026-05-01/data/query/production" --data-urlencode 'query=*[_type=="journalEntry"][0...12]{_id}'`. (2) Content that is not the client's own words carries a `confirmed` flag and a visible badge (`.claude/rules/sanity-schema.md`, "Schema conventions").

### GROQ helpers and custom-page queries

All GROQ queries live in `src/lib/queries.ts`. Key helpers:

**`sectionsProjection(field)`** — a reusable GROQ fragment that resolves nested images and `ctaBlock` references inside section arrays. The `field` parameter defaults to `'pageBuilder'` but also accepts `'additionalSections'`. Any query that fetches a `pageBuilder` or `additionalSections` field wraps it with this helper:

```groq
// Inline example
pageBuilder[]{
  ...,
  _type == "heroSection" => { ..., backgroundImage{ ..., asset-> }, primaryCta{ ..., internalLink->{ _type, "slug": slug.current } } },
  // ... and so on for all block types with nested refs
}
```

Rich section types that auto-populate from collections (`servicesGridSection`, `testimonialsSection`, `valuesSection`, `processSection`, `serviceAreaSection`, `guaranteeSection`) resolve those collections inside `sectionsProjection()` at query time — no separate queries needed.

**Custom page queries:**

- `getPage(slug)` — fetches one published `page` document by slug, with its `pageBuilder` array fully resolved via `sectionsProjection()`.
- `getAllPageSlugs()` — returns an array of slug strings for all published `page` documents. Used by `getStaticPaths` in `[slug].astro`.
- `getNavPages()` — returns pages with `addToMainNav == true` or `addToFooter == true`. Used by `Header.astro` and `Footer.astro` to inject custom pages alongside the built-in nav links.

**Module queries are co-located.** Each module's GROQ functions live in `modules/<name>/src/lib/<name>Queries.ts`. Copy this file into `src/lib/` when enabling the module; do not hand-paste query functions into core `queries.ts`.

### The deploy rule (read this first)

**Never click "Remove field" in the Studio.** It deletes that field's data across every document and cannot be undone without a dataset restore. It appears when the Studio's schema is older than the data. The Studio is embedded at `/studio` and ships with the site build, so deploying the site publishes the schema. There is no separate Studio deploy (and `npx sanity deploy` must NOT be run: it would create a standalone Studio that silently falls behind). Correct sequence: edit schema, `npm run typegen`, commit, deploy.

### Env-driven config and the graceful-empty build

The Sanity client is configured entirely from environment variables:

```
PUBLIC_SANITY_PROJECT_ID=your-project-id
PUBLIC_SANITY_DATASET=production
```

`src/lib/sanity.ts` exports `sanityFetch(query, params, fallback)`. When `PUBLIC_SANITY_PROJECT_ID` is absent or set to the placeholder value `"your-project-id"`, `sanityFetch` returns the fallback without any network call. This means `npm run build` succeeds on a fresh clone with no Sanity project configured -- pages render empty-state content. Configure the env vars when you have a real Sanity project; until then the build is safe to run.

```ts
// src/lib/sanity.ts (abbreviated)
export async function sanityFetch<T>(
  query: string,
  params: Record<string, unknown> = {},
  fallback: T,
): Promise<T> {
  if (isSanityUnconfigured()) return fallback;
  return client.fetch<T>(query, params);
}
```

The `isSanityUnconfigured` guard and the fallback pattern are load-bearing. Do not remove them.

### Typed client and committed types

The Sanity client is at `src/lib/sanity.ts`. It exports both `client` (the typed CDN client for queries) and `urlFor()` (for building image URLs from asset references).

`npm run typegen` runs `sanity typegen generate` against the schemas in `src/sanity/schemaTypes/` and writes `src/lib/sanity.types.ts`. That file is committed to the repo so collaborators get full type safety without needing to run typegen themselves. Run `npm run typegen` locally after any schema change before testing.

All GROQ queries live in `src/lib/queries.ts`. Each page has a typed query function that pulls the singleton plus any auto-populated collections it needs.

### Section visibility rule

`siteSettings` has a `sectionVisibility` object field. `src/lib/sectionVisibility.ts` exports `getSectionVisibility(raw)`, which converts the raw Sanity object into a flat boolean map. The critical rule: `value !== false`. Undefined, null, or true all produce true (visible). Only an explicit false produces false (hidden). This rule is what makes a freshly-configured project safe to deploy before all optional sections have content.

### Studio configuration notes

**All-fields default.** The `default: true` property is removed from every schema field group definition. Without it, Studio opens documents on the "All fields" tab instead of a single group, so editors see everything without needing to know which group a field lives in.

**Studio branding (PORTS.md card 110).** `sanity.config.ts` (repo root) sets the workspace `title` from `brand.config.json` `name` and the workspace `icon` to `StudioIcon` (`src/sanity/components/StudioIdentity.tsx`), which draws `public/favicon.svg`; the same file replaces Sanity's mark in the Studio's browser tab. The old `studio.components.logo` is deprecated in Sanity 6 and was never drawn (the login screen said "My Studio"), so do not bring it back. The theme is @sanity/ui's own `buildTheme` with the brand font stacks (rewritten by `npm run apply-brand`) and the brand colours from `src/sanity/studioTheme.ts`: the accent replaces Sanity's blue (buttons, links, focus, the selected row) and the site's two backgrounds replace white and black; status colours stay Sanity's. The contrast guard is `src/lib/studio-theme.ts`, tested against the real `buildTheme` in `studio-theme.test.ts`. A brand whose web primary is wrong for UI chrome sets `studio.accent` in `brand.config.json`.

**SEO length warnings.** `.warning()` validations on `seoTitle` (warns around 60 characters) and `seoDescription` (warns around 160 characters) across all page singletons and `journalEntry`. Editors see an amber warning if the text is getting too long for Google to show in full. A warning, not an error, so it does not block publishing.

**Vision/GROQ plugin gating.** The `visionTool()` plugin (the in-Studio GROQ query runner) is conditionally registered only when `process.env.NODE_ENV !== 'production'`. The Vision tab appears in local dev Studio but does not clutter the hosted editor.

### Auto-populated lists

Several pages pull their content from collections automatically:

- Services on the Services page: all `service` documents in `displayOrder`.
- Services in the homepage grid: `service` documents where `showOnHomepage` is true.
- FAQs on the FAQ page: grouped by `category`, in the order defined in `faqPage.categoryOrder`.
- Philosophy points on About: all `philosophyPoint` documents in `orderRank` (drag order).

This means adding a service in Sanity with `showOnHomepage: true` makes it appear on both the Services page and the home page without touching any other document.

### Canvas (AI-assisted writing)

[Sanity Canvas](https://www.sanity.io/docs/canvas) is a separate workspace from Studio -- an AI-assisted free-form drafting tool that creates drafts in the production dataset. Editors use it for longer content; drafts flow into Studio for review and publish.

Two schema-level controls govern what Canvas sees:

**Excluded from Canvas entirely** (`options.canvasApp.exclude: true`):

- All page singletons -- marketing copy is structural; edit fields directly in Studio.
- `siteSettings` -- configuration, not prose.
- `studioGuide` -- the starter's old Studio handbook (not shown).
- `testimonial` -- verbatim quotes; AI must not "improve" them.
- `philosophyPoint` -- short, locked structural content.
- `journalCategory` -- taxonomy, not content.

**Available in Canvas with per-field voice hints** (`options.canvasApp.purpose`):

- `journalEntry` -- title, excerpt, body, seoTitle, seoDescription
- `service` -- shortDescription, bestFor, longDescription
- `faqItem` -- question, answer

The `purpose` strings carry compressed voice guidance for each field. These are NOT a hard guardrail -- editors should still apply the project voice in review.

**Deploying Canvas annotation changes:** deploy the site. Canvas reads the deployed Studio schema, and the Studio ships with the site build, so `npm run deploy` is the whole step.

**Activating Canvas** for the project (one-time): the toggle lives in [manage.sanity.io](https://manage.sanity.io) under the project's Canvas section.

## Pages as first-class objects (PORTS.md cards 21 and 22)

The `page` document type carries three verbs and one extra field beyond its content:

- **Duplicate** and **Archive / Restore** live in the publish menu
  (`src/sanity/components/pageActions.tsx`), backed by plain functions in
  `src/sanity/pageOps.ts`. Duplicate makes a DRAFT copy at a free web address with every
  nested array `_key` regenerated; the stock Sanity `duplicate` action is filtered out for
  `page` because it copies the slug and produces two documents at one address.
- **`archived`** is a boolean, not a delete. Every live-site query tests `archived != true`
  (never `== false`, so a page made before the field existed stays visible): the route list
  in `getAllPageSlugs`, the nav-link projection plus `navHref`, and the sitemap read in
  `astro.config.mjs`. Archive and Restore both need a **Publish** afterwards, because the
  site is rebuilt from published content. Archiving patches both the draft and the
  published twin, and only the twins that actually exist (a patch against a missing id
  fails the whole transaction).
- The **`redirect`** document type (Pages -> Redirects) holds old-address forwards. They
  are read at build time and emitted as real 301/302s by the Cloudflare adapter, and one is
  filed automatically whenever a published page's web address changes
  (`src/sanity/components/slugRedirect.tsx`, which wraps the stock Publish action and never
  blocks it). See `docs/agent/seo.md`.

Page SINGLETONS deliberately get none of this: one-per-site means duplicating or archiving
one would leave the site with a route and no document.

## The authoring kit: templates, the picture picker, patterns, synced sections, guardrails (PORTS.md card 109)

What a WordPress block-editor handover gives a client, built on the page builder that is already here. Five parts:

1. **Page templates.** `src/sanity/pageTemplates.ts` (the site's OWN file, not PORTABLE) lists the starting points
   offered when a Custom page is made: 39 here in seven groups, Visitors to Blank, each shown in the menu as "Group: Title"
   (the starter ships Simple, Landing, Questions, Blank). The builders are in `templateBlocks.ts`; the church-year
   patterns (Easter, Christmas, a snow notice, the mission offerings) are in `sectionPatterns.ts`, which the seasonal
   templates reuse and `scripts/content/seed-section-patterns.mjs` copies into the dataset as draft saved sections.
   `sanity.config.ts` registers each as an initial value template on `page` (`value` is a function, so every new page
   gets fresh `_key`s from `freshKeys()` in `src/lib/authoring.ts`) and `newDocumentOptions` hides the stock `page`
   template, which stays registered so intents that name it keep working. Every example line starts `Example:`.
   `src/lib/authoring.test.ts` fails if a template uses a block a custom page does not accept, leaves an array member
   without a `_key`, repeats keys between two pages, or forgets the marker.

   **Seasonal templates on the event blocks (2026-10-26).** "Seasonal: Event page" (id `page-event`, was "Event
   (any)") is the generic one: a photo opening (`hero({ photo: true })`, heroStyle "Photo behind the words"; the
   arch shows until a photo is added), Event details, a Schedule, Cards with photos, the map and an invitation
   band. VBS, Easter, Christmas, Homecoming, Revival week, Trunk-or-treat and Thanksgiving use the same blocks
   where they fit (countdowns, forms, the live stream and verses kept). Builders: `eventDetails`/`eventDate`,
   `schedule`/`scheduleDay`/`slot`, `photoCards`/`photoCard`. A template never fills in a date (the Studio asks
   for it, and an undated line shows nothing), an Event details line carries no time (picked with the date), and
   a schedule time sits on a row whose title starts `Example:`; photos are left for the editor. The authoring test
   also checks these blocks' lengths and counts and that every time is on the Studio's quarter-hour list.
   Patterns: "Easter services" and "Christmas services" now open with Event details and a Schedule; "Advent
   Sundays" and "Christmas Eve candlelight" are new (14 in all). The seeder never overwrites, so a pattern
   rewritten in code goes to the dataset through `scripts/content/refresh-section-patterns.mjs` (dry by default;
   it replaces a draft only when it is unpublished and still matches a snapshot of the old pattern, and backs it
   up first).

2. **The picture picker: Add a section (2026-12-12, the Studio editing plan phase 1,
   `docs/agent/studio-editing-plan.md`).** Sections are added from one dialog,
   `components/sectionPicker/AddSectionDialog.tsx`, opened by **Add a section** under the list and by a **+ Add a
   section here** line above every row (so a section goes straight into the middle of a page). Categories down the
   left (Suggested for this page, Saved sections, then the groups of `SECTION_INSERT_MENU`, then anything not in a
   group), pictures in two or three columns with a plain name and a one-line "use it for", search in plain words with
   synonyms ("map" finds Map and directions, "money" finds Ways to give), arrows to move, Enter to add, Esc to close; a
   full-screen sheet with one column and the categories in a dropdown on a phone. The words, the synonyms, the
   per-page suggestions and where a section lands are pure functions in `src/lib/section-picker.ts` (tested in
   `section-picker.test.ts`, which also fails if a grouped type has no catalog entry). Sanity's own **Add item**
   and its add-before and add-after menu items are off (`disableActions` in `sectionArrayOptions`), so EVERY array
   carrying those options must use `PageBuilderInput` (`pageBuilderAuthoring` does; `sectionPreset` sets it itself).
   A new section goes in through Sanity's own `onInsert`, keyed to its neighbour, so it gets the same initialValue,
   key and "opens for editing" as Sanity's menu gave it. `SECTION_INSERT_MENU` stays: the live preview's in-canvas
   insert control still opens Sanity's grouped menu from it. The rows of the list are cards
   (`sectionPicker/SectionListItem.tsx`, an item component registered by the `auburnSectionList` plugin that only
   touches a list `PageBuilderInput` drew): the picture, the section's own heading, its kind and number, and its first
   problem in words (a bare "Required" names its field: "Goal amount is missing"); Sanity's drag handle and "..." menu
   (duplicate, remove) are its own, untouched. "Copy" is off there (`disableActions` has `copy`: no Paste sat beside it).
   **Move up and Move down** are buttons beside each row (Sanity's row menu cannot be extended); they call the
   array's own `onItemMove`, the same patch a drag makes, and are off on the first and last rows. The "section 3 of 9"
   on a card is read from the list's live keys (`rowPosition`), never from the index Sanity last handed the row. In
   the Add a section dialog, Enter in the search box adds the top result (a second Enter is no longer needed), and a
   saved section shows its first section's picture with a "+N more" badge. The dialog is min(1120px, 94vw) by
   min(86vh, 860px) on a computer (as wide as the editing area allows: the Studio's sidebar stays visible), a full
   screen under 720px. The whole
   list shows (`collapseItemsAfter: false`). The pictures (`/section-thumbnails/<type>.webp`, 960 by 640, about 1 MB
   in all) are shot by `npm run thumbnails` (`scripts/shoot-section-thumbnails.mjs`, build first) from
   `/styleguide/sections/`, a fixed-data wall of every block rendered by the real `SectionRenderer`, with the example
   church photos from `public/shot-examples/` in place of the fixtures' fake images, so the pictures are in the site's
   brand. Re-run it after a reskin. A type with no picture falls back to its icon. The authoring test fails if a block
   in `sections.ts` or `richSections.ts` has no fixture on the wall or no picture.
3. **Patterns.** A `sectionPreset` (Saved section) can hold up to 12 sections now (it was capped at one; one-section
   presets stay valid). Every `pageBuilder` field spreads `pageBuilderAuthoring` (`src/sanity/pageBuilderAuthoring.ts`),
   whose input (`components/PageBuilderInput.tsx`) offers saved sections as the **Saved sections** category of the Add a
   section dialog (the separate "Insert a saved section" button went on 2026-12-12): **Add a copy**
   (deep copy, fresh keys, the page's own from then on) or **Add synced**, at the spot the dialog was opened for. A preset holding a block the list does not
   accept is shown greyed out with the reason. The Presentation navigator's Saved sections panel adds every section of
   a pattern, in order. The "Save a section as preset..." action still saves one section; make a pattern by opening the
   saved section and adding more.
4. **Synced sections.** `syncedSection` (in `sections.ts`, in `SECTION_TYPES`, NOT in `pageSectionSchemas` or
   `LIBRARY_SECTION_TYPES`) holds one reference to a `sectionPreset`. `sectionsProjection()` in `src/lib/queries.ts`
   resolves it into `sections` through the same per-type arms (`SECTION_ARMS`), and `SectionRenderer` swaps it for
   those sections before the cadence runs (`expandSyncedSections()`), so the surfaces alternate as if they were typed
   in (rule 9: the block has no colour field and the section-fields gate scans it). Expanded sections carry
   `_editKey`, the synced block's own key, so the preview's in-canvas controls act on the synced block. A saved section
   cannot hold a synced section, so no loop can be built. Publishing a preset triggers the normal rebuild webhook, which
   is how "edit once, everywhere" reaches the live site. Studio preview: "Synced: <name>". Not a scaffold capability:
   it belongs to no removable feature, so it carries no markers.
5. **Guardrails.** `pageBuilderAuthoring.validation` returns WARNINGS only (never errors, so nothing can stop a Publish
   that worked before): an empty section, `Example:` text left in, a synced section with nothing picked, and the
   site's `pageRules` from `kit.config.ts` (`appliesTo`, `mustStartWith`, `atMostOnce`, `maxSections`; the starter
   applies "open with a hero, one hero, nudge past 20" to custom pages only). Logic and tests:
   `src/lib/page-guardrails.ts`. Self-filling sections (`selfFillingSections` in `pageBuilderConfig.ts`, which now
   includes `syncedSection`) are never called empty.

The Site Guide has a guide for each: "Start a page from a template", "Reuse a section on other pages", "Keep a section
the same on every page" (`src/sanity/guides/content.ts`).

## The section editor (2026-12-12, phase 2 of the Studio editing plan)

Opening a section of a page gives a wide editor instead of a narrow dialog squeezed into the document pane. Code:
`src/sanity/sectionEditor/` (registered in `sanity.config.ts`), the pure rules in `src/lib/section-editor.ts`, gated by
`src/lib/section-editor.test.ts`. Every part is presentation: no field is added, renamed or removed, so no stored
document changes and `npm run typegen` writes the same `sanity.types.ts`. Nothing new drives logic, so
`NON_STEGA_FIELDS` (rule 8b) is unchanged. (The one exception since 2026-12-12 is "Hide this section", below: it is a real field, added to every section type.)

- **Wide and steady.** Sanity draws the dialog inside the document pane, so Sanity's own `modal.width` cannot make it
  wider than that pane (about 570px on the live Studio). The stylesheet (`sectionEditor.css.ts`, part 4) therefore
  ignores it: the dialog layer is fixed over the editing area (the whole window until `useWideDialog` measures the
  `PaneLayout`, so it never depends on the script having run), and the card inside is always
  `min(960px, 94vw)` by `min(86vh, 900px)`, whatever tab is open, so it cannot grow, shrink or move when the tab
  changes. Sanity's own header stays, the section header and tab bar are sticky (`.ase-sticky`), and only the fields
  scroll. At 600px wide and under it is full screen. In the live preview it does not cover the window: there the right panel widens and the editor fills that panel, so the page stays in view beside it (`src/sanity/preview/preview.css.ts`, part 5; next section, "The live preview").
  `useWideDialog` lives in `useWideDialog.ts` and the Add a section dialog uses it too.
- **The header** (`SectionHeader.tsx`): the section type's thumbnail (`sectionThumbnailUrl`), the section's own
  heading (`sectionDisplayName`), its plain type name (the bracketed hint dropped), "Section 3 of 9", previous and
  next arrows (Sanity's own `onPathOpen` on the sibling's path), and **See it on the page**: an edit intent with
  `mode=presentation`, the section's path and the page's preview path (`presentationIntentHref`,
  `previewPathFor` with `SINGLETON_PREVIEW_PATHS`), so the Presentation tool opens at that page with the section
  focused and its overlay scrolls to it. Shown only for a page or singleton's top-level sections; inside the
  Presentation tool it becomes **Show it in the preview** (focuses the section there).
- **Tabs: Words, Pictures, Look, More.** `withSectionEditor(types)` (a schema pass in `sanity.config.ts`) gives each
  section type `groups` and each field its `group` from `FIELD_GROUPS` (by field name, buttons and the lists of cards
  or steps count as Words) and `TYPE_FIELD_GROUPS` (the few per-type exceptions). A section whose fields all land in one
  tab gets no tabs. It opens on Words, or on `TYPE_DEFAULT_GROUP` (a gallery or photo opens on Pictures). **A new
  field on any section fails `section-editor.test.ts` until it is placed in a tab**; an unplaced field would show
  under More, never vanish.
- **The tab bar** (`GroupTabs.tsx`) replaces Sanity's group chips on every section editor AND on every document's own
  form that has groups (the page form's Content / Menu placement / Google and sharing tabs, sermons, posts): one line
  of words that scrolls sideways on a phone, "All fields" last, and a count on a tab with problems (red to fix, amber to
  check, from `useValidationStatus`); choosing that tab jumps to the first problem. It calls Sanity's own
  `onFieldGroupSelect`; Sanity's chips stay in the DOM, hidden by CSS for that form only.
- **Picture cards** (`PictureChoiceInput.tsx`, drawings in `choicePictures.tsx`): the visual choices listed in
  `PICTURE_CHOICE_FIELDS` (opening banner style and height, text width and alignment, image + text picture, side and
  layout, spacer style, embed height, button row layout, every "How many across") show small wireframe cards in the
  brand palette instead of radio text. Each writes exactly the value the radio wrote (strings, or numbers for
  columns); the test checks every listed field has an option list and none is a colour (rule 9). A field that
  already has its own input (`look` keeps `SectionLookInput`) is left alone.
- **Visible field borders** (`sectionEditor.css.ts`, part 7): text boxes, text areas and drop-downs inside any form field
  get a darker resting border (brand muted ink mixed 72% with the page; about 3.4 : 1 against the field's surroundings,
  it was 1.1 : 1), only for the resting state, so Sanity's focus ring, red invalid border and disabled look are unchanged.
- **Quieter fields** (`sectionEditor.css.ts`): in the section editor a field's "..." menu and comment button show on
  hover or focus only, and a photo field shows a compact preview with its description beside it on a wide screen.

Checking it: the kit harness (`/kit-harness/studio/`) reads the dataset only from a CORS-allowed origin (port 4321 or
3333; another port gets "Couldn't reach the Sanity servers"). Its pretend sign-in cannot open the Presentation tool
(it crashes asking for a token), so "See it on the page" is checked by the address it lands on, and the scroll by
signing in for real.

## Hide this section (2026-12-12)

An editor can hide a section from visitors and keep everything in it (a Christmas notice in January). **Content
model:** one optional boolean, `hidden` ("Hide this section"), on EVERY page-builder section type (65 of 65 in
`sanity.types.ts`). It is added in one place, `withHiddenField()` in `src/sanity/schemaTypes/_hiddenField.ts`, which
`schemaTypes/index.ts` runs the whole type list through: any object type whose name ends in `Section` gets it, so a new
section type needs nothing. Additive only: no initial value, no migration, no dataset write. **Absent means shown;
only an explicit `true` hides** (`isHidden()` in `src/lib/section-hidden.ts`). The section editor files it in the More
tab (`FIELD_GROUPS.more`). Showing a section again UNSETS the field, so the menus never store `false` (the plain
switch in the More tab can, which is harmless).

- **Public site.** `SectionRenderer` drops hidden sections BEFORE the cadence, so a hidden section leaves no band, no
  rule, no step in the alternating colours and no "On this page" entry, and "first" decisions (the red button, the lead
  photo, the first Questions block, the quiet title) ignore it. `HomeBoard` drops them before it plans Home's rows.
  A hidden synced section hides what it shows (`inheritHidden`). The hero eyebrow lookups on the builder pages skip
  hidden sections. The search index and share cards read
  the built pages, so they follow for free. A page whose every section is hidden builds (an empty list).
- **Live preview (`/preview/**`).** A hidden section still renders, in place, dimmed, under a small "Hidden from
  visitors" label (`data-section-hidden`, styled in `PreviewLayout.astro`). The visible sections keep exactly the
  colours they have live (hidden ones are classified alone). On Home a hidden section is drawn by the general
  renderer, so a hidden Home hero looks like a plain banner there. `hidden` is a boolean (no stega), and is listed in
  `NON_STEGA_FIELDS` with the other logic-driving fields. No change to the refresh loop.
- **Studio.** In the page form's Sections list a hidden row is muted with a "Hidden" tag, and an eye button beside the
  row says "Hide from visitors" / "Show to visitors" (`HideButton` in `SectionListItem.tsx`; Sanity's own row menu cannot
  be extended). It writes through the array's own `onChange` (`set` / `unset` of `[{_key}, 'hidden']`). In the live
  preview's outline the row "..." menu has the same item and the row has the same tag (`setSectionHidden`, tested).
- **Tests.** `section-hidden.test.ts` (the rule, the empty page, the cadence, synced sections),
  `preview-outline.test.ts` (the patches and the row tag), and the `section-editor` gate (every field in one tab).

## The live preview: page outline, toolbar, phone view (2026-12-12)

Phase 3 of the Studio editing plan (`docs/agent/studio-editing-plan.md`). Studio side only: nothing here runs inside the
preview frame, writes through the frame, or touches the refresh loop (`.claude/rules/preview-stack.md`). Files in
`src/sanity/preview/`; the pure parts in `src/lib/preview-outline.ts` (tested in `preview-outline.test.ts`).

- **This page / All pages.** The left panel (`PreviewNavigator.tsx`, Foundation) has a two-way switch at the top.
  **This page** is `PageOutline.tsx`: the open page's sections as card rows (the phase 1 thumbnail, the section's own
  heading, "Opening banner, 1 of 9"). Clicking a row sets Presentation's own `path` param through the tool's router
  (`itemPath()`), so the right panel opens that section in the wide editor and the preview scrolls to it, the same as a
  click on the section in the preview. Rows move by drag (HTML drag and drop, a drop line in the gap), by the handle and
  the arrow keys, or by Move up / Move down in the row's "..." menu, which also has Change it, Duplicate, Add a section
  below and Remove (with an inline "Remove it / Keep it" confirm). A "+ Add" in every gap and "Add a section" at the end
  open phase 1's `AddSectionDialog` for that gap, fed from the page's own array schema (types, insert menu groups,
  suggestions, saved sections). **All pages** is the old list, unchanged (status dots, share links, live links, New page,
  Saved sections, Site settings). Clicking a page built from sections there switches to This page. The choice is kept
  in `localStorage` (`auburn.preview.navigatorTab`); with none, a page with sections opens on This page.
- **How the outline writes.** `useEditState` reads the page (draft over published) and every change is a patch on the
  draft through `useDocumentOperation(id, type).patch`, the same operation the form's array input uses, so Sanity
  makes the draft from the published copy when there is none and the form updates at once. The patches are keyed by
  `_key`, never by index (`moveToSlot`, `moveBy`, `insertAtSlot`, `removeSection`, `duplicateSection`, which gives the
  copy fresh keys at every depth with `freshKeys`). A new section gets its starting content from
  `useResolveInitialValueForType`, as Sanity's own menu would. **Hide** (2026-12-12): the "..." menu has "Hide from
  visitors" / "Show to visitors" (`setSectionHidden` in `preview-outline.ts`), and a hidden row is muted with a
  "Hidden" tag. See "Hide this section" below.
- **The toolbar** (`PreviewToolbar.tsx`, Presentation's `unstable_header`): the side panel toggle, a **Page: Home**
  switcher (a menu of main and custom pages; it sends `PREVIEW_GO_EVENT` so the page list's bounce-aware navigation
  does the move, or calls Presentation's navigate when the list is hidden), **Desktop / Phone** (Sanity's
  `setViewport`), **Edit mode** as a labelled switch (Sanity's `toggleOverlay`; the on/off state is read from
  Presentation's machine, `context.visualEditingOverlaysEnabled`), Reload (exactly Sanity's own handler: `onRefresh`,
  then a frame reload as the fallback) and **Open on the website** (the page's live address in a new tab, or "Not on
  the website yet"). Sanity's address box and share-access menu are not offered (the switcher and each page's share
  link cover them). On a narrow preview the controls move to a second line before any word is dropped (CSS container
  queries); at phone size the page and Open words go.
- **The phone view** is a real 390 by 844 phone (the iframe's own width, so the site's phone layout shows) in a simple
  10px ink frame with round corners, centred on a soft wash, scrolling inside the frame. The toolbar marks the preview
  panel with `data-auburn-viewport`; `preview.css.ts` section 4 overrides Sanity's 375 by 650 frame.
- **The section editor opens wide here too.** While a section editor is open in the right panel
  (`body:has(#presentation-narrow-panel-content [data-section-editor])`, 900px and up), that panel takes
  `clamp(560px, 52%, 780px)` and the left panel folds away (hidden, not unmounted, so `LiveDraftBridge` keeps running).
  At 1440 that is a 612px editor beside a 564px preview; at 1280, 560 beside 456. Closing the section puts both back.
- **What was left out:** section tools inside the preview itself (move, duplicate, remove, add below on the section you
  point at) and a hover label naming the section. The overlay mounts custom components only on a node the schema
  resolves to a field (`src/components/preview/overlay/index.ts`, fact 4), so a section-wide toolbar needs a
  preview-only element with a `data-sanity` per section type, and the hover label is drawn by `@sanity/visual-editing`
  itself. Neither could be proved in a real browser without a signed-in Studio, so they did not ship; the outline does
  the same jobs.
- **Restyling Sanity's panels** relies on the ids Sanity gives them (`presentation-narrow-panel-preview`, `-content`,
  `-navigator`, sanity 6.19). If a release renames them, the phone frame and the widening simply stop and the tool looks
  as Sanity draws it.

## Event and holiday page blocks (2026-10-26)

So Pastor Jacob can build a Christmas Eve, Easter or VBS page himself, Squarespace-style. Schema:
`src/sanity/schemaTypes/builderSections.ts` (spread into `pageSectionSchemas`; menu groups in
`BUILDER_INSERT_GROUPS`, merged by name with the church library's). Drawn by `src/components/builder-blocks/`
(`BuilderBlock.astro` dispatches, one branch in `SectionRenderer`), styles `src/styles/builder-blocks.css`,
logic and tests `src/lib/builder-blocks.ts` / `.test.ts`, projected types `src/lib/builderBlocks.types.ts`,
wall checks `tests/builder-blocks.spec.ts`.

- **Event details (date, time, place)**, `eventDetailsSection`, under "Dates and notices". Small line, name, one to
  twelve dates (date, start and end picked from a quarter-hour list, an optional label like "Candlelight service"),
  where (empty means the church's address from Church facts, with the To confirm tag while unconfirmed), a few words,
  an optional photo (the gable over the brick slab, like ImageText), a main button, and "Add to my calendar" (on by
  default). The details sit on the This Sunday card's navy (`.cb-deep`): a day numeral over its month per date (a
  second time on the same day sits under the first), the place, the button, then "Add to my calendar" and
  "Directions". Past dates drop off at the morning rebuild and the block disappears once all have passed (the
  notice's expiry). The calendar file is built at build time with `buildIcs` (`src/lib/ics.ts`), every date to
  come in the church's zone (an hour long without an end time, all day without a start), and handed over as a
  `data:text/calendar` link with a `download` name, so no `.ics` route is published (a password page's event
  would otherwise leak into a public file). An unconfirmed church address stays out of the file. Emits schema.org
  Events through `calendarEventsJsonLd`. Its button is the page's red one when nothing earlier has it (`drawsRed`),
  else a white outline on the navy.
- **Schedule (times and what happens)**, `scheduleSection`, under "Dates and notices". Optional heading and intro,
  one to six days (an optional name), each with up to twenty rows: a time from the same list (optional), what
  happens, a short note. Times in Young Serif in ONE column for the whole section, as wide as the longest time in any day (`--sched-time-chars` in `ch`, then subgrid), so every title starts on one edge; two or three days side by
  side from 64rem. Not the timeline.
- **Cards with photos**, `photoCardsSection`, under Basics. Two to six cards, each a required photo (with its
  description, card 111), a title, a few words and an optional link (the whole card becomes the link, the button
  words show as the inline action link). Plain `.shape-step` frames at 4:3 with `.shape-zoom` (the stepped corner
  is retired from card photos, `docs/agent/shapes.md`). Columns from the count: two or four make pairs, three,
  five and six rows of three; one a row on a phone, two from 40rem.
- **Candlelight (a row of candles)**, `candlelightSection` (2026-11-09), under "Dates and notices". A heading
  (starts as, and falls back to, "Light a candle"), an optional line, and how many candles (5 to 9, default 7, a
  number radio; in `NON_STEGA_FIELDS` anyway). Drawn by `CandlelightBlock.astro`: a cream band (`--muted`'s
  `#F4EFE7`) with the candles flat in SVG (cream wax with a navy edge, a gold `#E8A93A` flame over a light auburn
  core, heights fixed by `candleHeights()`), and one "Lights down" switch, a real `<button aria-pressed>`. Down,
  the band (only the band; rule 3 stands) eases to the ink navy `#16263D` and the flames light left to right 120ms
  apart (`LIGHT_STEP_MS`) with a small scale and opacity flicker; up again, cream and the flames go out. Reduced
  motion: all at once, no flicker. No JavaScript: lit candles on cream, the switch stays `hidden` (the script sets
  `data-cl-ready`). It draws its own band, so it has no look and is in `SELF_CONTAINED_TYPES`. Colours live in
  `src/lib/candlelight.ts`; `candlelight.test.ts` measures both states to AA and pins the `--cl-*` hexes in
  `builder-blocks.css` to them. In the "Christmas Eve candlelight" saved section between the schedule and the verse.
- **Big statement (one line set large)**, `textShowcaseSection` (2026-12-13), under Voices and numbers
  (capability `porch-pages`). An optional small line (40 characters) and a required statement (200 at
  most; over 100 it is set a size down, worked out at build, rule 13). No colour field, no dropdowns.
  Drawn by `TextShowcaseBlock.astro` (styles in `porch.css`, logic and tests in `src/lib/showcase.ts`):
  the words are split at build, a screen reader gets the line once from a visually hidden copy, and a
  small script sets each word's opacity from the scroll (0.5 to 1). Its line is a `<p>`, so it is in
  `NOT_INDEXED` (`page-index.ts`) and `SELF_CONTAINED_TYPES`. Use the page's own words only;
  `scripts/content/text-showcase.mjs` places About's and Plan your visit's (dry by default).
- **Children, by time of day**, `childrenTimesSection` (2027-01-01), under Your first visit: where the children are at
  each time and who is with them. A row picks one of the weekly gatherings, and its day and time come from Church
  facts; a row with no gathering ("After worship") goes under the day of the row above. Each row takes a **Photo** and
  a **Short video** that plays silently over it (2027-01-02, `PhotoSlot.astro`; the shots are in `shot-list.ts`, in the
  order of the rows). Until the church's own are in, a stand-in with its small label; after launch a row without a
  photo is its words alone. No child's face without a signed form. The old `floor` answer stays declared, hidden.
  "Dropping off and picking up" shows nothing until it is filled in, and the page's notes for the pastor ask for it.
  A row can end in a link ("Need a ride? Ask Donette about the van"): a name alone gave a parent no way to ask. Its
  address is the contact form with `&about=For%20<name>, <what>`, so the message says who it is for. Never a
  volunteer's own number. Drawn by `ChildrenTimesBlock.astro`, logic in `details-blocks.ts` (`childrenDays`), styles `.porch-kids` in
  `porch.css`. Up to 6 rows. On Plan your visit it keeps the key `pyv-kids`, so `/plan-your-visit/#kids` lands on it.
- **What to know before Sunday (quick answers)**, `visitAnswersSection` (2027-01-01), under Your first visit: the
  five things a family asks the night before, each a short question, its answer in a few words and an optional
  sentence. Up to 8 rows are typed on Plan your visit; the block anywhere else with no rows of its own shows that
  page's rows, so the answers live in one place (`queries.ts`). "When is it?" is never typed: with "Show the Sunday
  times" on, that row comes from Church facts (times, street, how long worship runs, a changed Sunday, directions).
  Drawn by `VisitAnswersBlock.astro`, logic in `src/lib/details-blocks.ts` (`visitAnswerRows`), styles `.porch-answers`
  in `porch.css`: the heading and the one button stay beside the rows from 64rem, and a brick is laid on each rule as
  it scrolls in (CSS only, off under reduced motion). On Home it follows the hero directly (`SectionRenderer`'s
  `openRule`).
- **Six blocks from Details (2026-12-14)**, all capability `porch-pages`, no colour field, logic and tests in
  `src/lib/details-blocks.ts` (the church types every minute, quote, name and photo; a block with nothing it can
  draw draws nothing and SectionRenderer drops it before the cadence, `withoutEmptyDetails`). Styles in
  `porch.css` (tokens only). All sit in `SELF_CONTAINED_TYPES`. Scroll-driven motion is gated on
  `@supports (animation-timeline: view())`, `(min-width: 64rem) and (not (pointer: coarse))` and
  `prefers-reduced-motion: no-preference`; phones get the calm version. Tests: `tests/details-blocks.spec.ts`.
  - **Photo that opens wide**, `photoGrowSection`, under Media: a photo (with its description) between two
    optional lines (80 characters each). From 64rem the picture grows from a narrow rounded window to the full
    width as it scrolls (clip-path, no layout shift); elsewhere it just sits there. Not in the page index.
  - **Travel times (From Hamilton: 12 min)**, `travelTimeSection`, under Your first visit: up to 6 `travelStop`
    (place, whole minutes 1 to 240, drive or walk). Each card links to the map's directions from that place to the
    church's address in Church facts (`directionsUrl`, rule 13). The minutes are the church's to check on a map.
    `mode` is already in `NON_STEGA_FIELDS`.
  - **Stacked cards**, `stackedCardsSection`, under Basics: up to 8 `stackCard` (title, up to 280 characters,
    optional photo and link). From 64rem each card is `position: sticky` a step lower than the last, so the next
    slides over it; each is kept under one screen.
  - **Notes from the pew**, `pewNotesSection`, under Voices and numbers: up to 6 `pewNote` (quote, first name,
    optional portrait), the same rules as Why I stayed (`drawableStories`). A tilted photo overlaps a quote card;
    a scroll-snap strip with two arrow buttons (`src/scripts/strip-nav.ts`), nothing moves by itself.
  - **Photo strip that curves (Life together)**, `circleGallerySection`, under Media: up to 16 photos in a sideways
    scroll-snap strip that opens each in the photo viewer; on a desktop with scroll-driven animation each photo rides
    an arc (`cg-arc`, `view(inline)`); reduced motion gets a wrapping grid.
  - **Contact panel**, `contactPanelSection`, under Basics: a button that slides one of the church's `form`
    documents in from the right (a sheet from the bottom on a phone) through the porch modal system
    (`ContactPanelForm.astro` in a `<template>`, the `.pm-event` drawer, `docs/agent/modals.md`). With no script the
    button is a link to `/contact/`. `porch-modal.ts` fires `porch:modal-ready` so `church-form.ts` wires the cloned
    form; the post is the Form block's own (`/api/form/`). No form chosen: nothing is drawn.
- **Photo break (a wide photo with a line)**, `photoBreakSection` (2026-11-21), under Media. A required
  photo (with its description), an optional short line (80 characters at most) and an optional link
  (`ctaBlock`, drawn as a small white text link, never a button, so it takes no part in the one-red-button
  rule). Drawn by `PhotoBreakBlock.astro`: the photo across the whole page, 20rem to 44rem tall, the line
  in Young Serif in white on a navy shade at the page's left edge. It draws its own band, so it has no look
  and is in `SELF_CONTAINED_TYPES`; its line is a `<p>`, not a heading, so the "On this page" index leaves
  it out. No photo: before launch a labelled stand-in fills it (`photoBreakShot()` in `src/data/shot-list.ts`);
  after launch it draws nothing. Motion: `docs/agent/animation.md`, "Photo break". Put one between two long
  text sections; `scripts/content/inner-rhythm.mjs` places the first four.
- **Why I stayed (quotes from members)**, `memberStoriesSection` (2026-12-06, UX PR E), under Media. A heading
  (empty reads "Why I stayed"), an optional line and up to six stories: their words (280 characters at most),
  a first name, and an optional photo. Drawn by `MemberStoriesBlock.astro` on white cards, one to a row on a
  phone, two or three across from 40rem (one story is a single wide quote). **It draws nothing at all until a
  story has both words and a name**, so it can sit on a page before the quotes arrive and nobody sees an invented
  one: `SectionRenderer` drops an empty block before the cadence runs (`withoutEmptyStories()`, except in the
  editor's preview). It draws its own band, so it has no look and is in `SELF_CONTAINED_TYPES`. Logic and tests:
  `src/lib/member-stories.ts`. Add it to a page only with each person's yes.
- **Plan your Sunday (who is coming)**, `plannerSection` (2026-12-02, Auburn classic), under "Your first
  visit". A small line, a heading (empty reads "Your first Sunday, planned in a minute"), an optional line,
  an optional tall photo, 1 to 12 steps (a time from the quarter-hour list, what happens, a short note, and
  "Who is this step for": Everyone, Baby, Kids or Teen) and a button field that is no longer drawn and is hidden in the Studio (UX PR C,
  2026-12-06: the card ends in a summary with "Tell us you are coming", linking to
  `/plan-your-visit/?party=grownups,kids#coming`; the RSVP section echoes the party). On Home (path `/`) it
  draws compact: chips plus the summary (one stop per line) and "See your whole morning" (derived, not a field; rule 13). Phones
  hide the photo and put a row's note behind its title. Drawn by
  `PlannerBlock.astro`: round chips (Grown-ups always on; a Baby, Kids or Teen chip appears only once a
  step is for that group; Kids starts on) over a white card listing the morning in time order with "For
  you and your kids" worked out (`src/lib/planner.ts`, `planner.test.ts`). With no script every step shows
  and the chips stay hidden. "Add to my calendar" (`/sunday.ics`) sits beside the button once a Sunday
  time is confirmed. Its button is the navy one, never the page's red. Own cream band, no look,
  `SELF_CONTAINED_TYPES`; `who` is in `NON_STEGA_FIELDS`. Scaffold capability `planner`. Home's copy is
  written by `scripts/content/home-classic.mjs`.
- **Image + text, captions** (`image.caption`, and on each of Home's two extra photos, 2027-01-02): a few words under
  the photo for someone who was not there. Say only what the church has said about the picture. Under about 90 letters
  (a warning past 110); the Panel layout shows none.
- **Image + text, the church opened up** (`art: 'rooms'`, 2027-01-01): a drawing of the church like a doll's house, a
  room for each Sunday gathering and the first one of a weeknight, with the day, time and name under each. Nothing is
  typed: it reads Church facts (`weekRooms` in `details-blocks.ts`, drawn by `ChurchRooms.astro`). Home's "Bring the
  kids" uses it in place of a photograph of children.
- **Find your place, who is in a group's window** (`windowScene` on each group, `church-front.ts`): hidden since
  2027-01-02, when a photograph took the place of the church drawn at the top of Ministries. Home's evening drawing
  still reads what was chosen; left empty, two people stand in the window.
- **Invitation band, the drawing beside the words** (`drawing`, 2027-01-02, `EndScene.astro` and `end-scene.ts`): the
  church door, two people with coffee, or none. Left empty, a button that goes to Contact gets the coffee and any other
  the door. A background photo takes its place, and hides the choice.
- **Image + text, the ways in** (`art: 'way-in'`, 2027-01-02, `ChurchWayIn.astro`): the church opened up with the ramp
  in front, the steps inside and the level door at the back, for anyone with a walker or a wheelchair. The two lines
  under it are typed (`wayFront`, `wayBack`). It is a sketch, not a plan of the building, and it fills the Panel layout.
- **Map and directions, ways to drive in** (`mapSection.ways`, 2027-01-02): up to six towns, each with its turns, one to a
  line. Hamilton, Oxford and Fairfield are on the drawn map, so choosing one lays its route in brick (`mapTown` in
  `details-blocks.ts`); any other town shows its words alone. The roads are `src/data/church-map.ts`, made by
  `scripts/church-map.mjs`.
- **Image + text, Layout** (`imageTextSection.layout`, 2026-11-21): "Side by side", the photo cut to the
  roofline (the default; unset means it); "the whole photo" (2027-01-01), the same split with nothing cut, for
  a picture with words in it; or "Panel": the photo fills one half edge to edge and the words sit on the Feature navy in the
  other, equal heights, no gap; below 1024px the photo stacks above. Photos only (hidden for a drawing or no
  picture). Options and `imageTextLayout()` in `src/lib/layout-variants.ts`; `layout` is in
  `NON_STEGA_FIELDS` (rule 8b). The button draws as the white outline on the navy.
- **The opening banner's Style** (`heroSection.heroStyle`, hidden on Home): "Arch (standard)" or "Photo behind the
  words", which draws Home's photo hero on any page when it has a background photo (`PageHeroPhoto.astro` in the
  shared frame `PhotoHero.astro`, a little shorter: `.hb-hero--page`). HomeHero uses the same frame; the hero's
  rules moved verbatim from `home-board.css` to `src/styles/photo-hero.css`, and `npm run parity compare home`
  passed byte for byte. The photo style ignores the Sunday times band and the accent word.
- **The opening banner's photo and video** (`backgroundImage`, `backgroundVideo`; the video on every page since
  2027-01-02): the large photo beside an inner page's title, or behind the words with that Style, and a short silent
  clip over it. A clip needs the photo under it: it shows first, and it is all some visitors get. The Studio says so,
  warns over the size and checks for fast start (`_videoFields.ts`). The phone copy of a clip is Home's only.
- **What is behind Home's welcome** (`heroSection.scene`, 2027-01-02, shown on Home only): "A photo or a film" (the
  default; unset means it) or "The church at dusk, lights on" (`home/ChurchAtDusk.astro`). With the drawing chosen,
  the photo and both film boxes are hidden, and what is in them stays saved. Its lit windows are the groups of the
  Ministries page (`getMinistryGroups()`), so a group added or renamed there shows here after the next build. It is
  in `NON_STEGA_FIELDS` (rule 8b) and in `PICTURE_CHOICE_FIELDS`. The launch check does not go by it: Home opens on
  the church's own photo or clip at launch (Nathan, 2027-01-02), and the drawing comes out (`docs/PENDING.md` 1zz10).
- **Looks** (rule 9): `look` now also on Text in columns and Schedule (Standard, Feature, Stone) and on Cards with
  stone icons, Row of buttons, Cards with photos and Event details (Standard, Stone: their navy buttons and cards
  would vanish on Feature). `section-fields.test.ts` now reads `auburnSections.ts`, `churchSections.ts` and
  `builderSections.ts` too. `SectionRenderer` hands a look-enabled block its real surface (`blockSurface`).
- **Text in columns, two more ways** (2027-01-02, `ColumnsBlock.astro`, `src/lib/brick-pictures.ts`): a small brick
  drawing over each column (`art`), all standing on one pavement, a row you walk along sideways on a phone; and the
  Brick wall look, each column one big brick in running bond with plain bricks filling the courses. A new drawing is a
  function in `scripts/lib/brick-pictures.mjs`, `npm run gen:pictures`, and a line in `BRICK_PICTURES`.
- **Leadership with or without photos** (2027-01-02, `LeaderLetterBlock.astro`): everything shown about a person comes
  from their person card. With a `photo` they stand among the portraits, without one they are a name in the list under
  them, and there is no other setting: adding the photo moves them up. `src/lib/people.ts` decides it (`portraitOf`),
  gives the heading the cells the portraits leave over (`headingSpans`), and cuts a long note after its first sentence
  (`noteParts`; `NOTE_WHOLE` characters or fewer show whole). The person who writes the letter is left out of the list,
  so his card can stay in it. The card's "Small drawing" (`art`) lasted one day and no card ever held one; it is gone.
- Rule 8b: `heroStyle`, `startTime` and `endTime` are in `NON_STEGA_FIELDS`.

## Authoring kit (moved from CLAUDE.md)

Clients build their own pages (PORTS.md card 109): page templates (`src/sanity/pageTemplates.ts`, the site's own), the Add a section dialog with a picture of every block and "+ Add a section here" between the rows (`npm run thumbnails` after a reskin or a new block; `docs/agent/studio-editing-plan.md`), saved sections that can hold several sections and go in as a copy or SYNCED (`syncedSection`, resolved in `sectionsProjection()` and expanded by `SectionRenderer`), and page-builder WARNINGS (`pageRules` in `kit.config.ts`; never errors). A new block needs a fixture on `/styleguide/sections/` and a thumbnail, or the `authoring` unit test fails. Auburn has 39 templates in seven groups (shown as "Group: Title") plus 14 seasonal saved sections in `src/sanity/sectionPatterns.ts`, seeded by `scripts/content/seed-section-patterns.mjs`; its five church blocks are on the wall too, and every main page builder (Contact, Privacy, News and notes and Sermons too since 2026-10-26) offers them in the Add a section dialog. The event and holiday page blocks (2026-10-26: Event details, Schedule, Cards with photos, and since 2026-11-09 Candlelight, a band of candles with a "Lights down" switch, in `builderSections.ts`, drawn by `src/components/builder-blocks/`) and the opening banner's "Photo behind the words" style (`PhotoHero.astro`, shared with Home) let Jacob build an event page himself. Full notes: `docs/agent/sanity.md`.
