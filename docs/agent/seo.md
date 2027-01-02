# SEO

> BaseLayout foundation, JSON-LD schemas, robots.txt, llms.txt, sitemap, OG generation, and pre-launch checklist.

## SEO

### Foundation (BaseLayout, every page)

- `<title>` -- unique per page, 50-60 characters, brand name as suffix ("Services -- Studio Starter"). Pulled from the page singleton's `seoTitle` field, falls back to the page's primary headline.
- `<meta name="description">` -- unique per page, 150-160 characters, written as a sentence a human would click. Pulled from `seoDescription`. No marketing puffery; match the on-page voice.
- `<link rel="canonical">` -- absolute URL computed from `Astro.url.pathname` + `site.domain`. Prevents a workers.dev URL or staging domain from competing with the production domain once DNS cuts over.
- Open Graph + Twitter meta -- set in BaseLayout. The OG image resolves in priority order (`src/lib/og-card-marker.ts`, 2026-10-26): (1) the `ogImage` prop a page passes (a post's cover, a sermon's picture, served from cdn.sanity.io); (2) the page's `seoImage` field -- a per-page override set in the page's SEO section in Studio; (3) the branded card drawn at build time at `/og/<route>.jpg?v=<hash>` (every prerendered page); (4) `siteSettings.seoImage`, now only for pages rendered on request (password pages); (5) `og-default.png`. Sanity images (2 and 3) run through `urlFor().width(1200).height(630).fit('crop')` via the `ogUrlFromImage` helper. BaseLayout also emits `og:locale`, `og:image:alt`, and a theme-aware `theme-color`.
- `<html lang="en">`. Update this if the site ships in another language.

**OG cards.** Auburn draws its own cards (`scripts/lib/og-card.mjs`, 2026-10-18) instead of the starter's generic `render-og.mjs`. Since 2026-10-26 `npm run build` draws one per page (`scripts/build-og-cards.mjs`, JPEG, cached by content hash), so they never go stale; `npm run og` draws `og-default.png`. Since 2027-01-02 they show the church in brick on a brown road that says when and where (`src/lib/share-card.ts`): Sunday's times on Home and Plan your visit, and an event's own date, time and place. Full steps: OPERATIONS.md, "Share images".

**llms.txt regeneration is also per-project.** `public/llms.txt` ships as an AI/LLM crawler index for the core routes. Update it when pages are added or removed, and review it before launch to make sure it describes the actual project.

### JSON-LD schemas (via `StructuredData.astro`)

Every page receives a relevant structured data block via the `schemas` prop on BaseLayout. The site-wide LocalBusiness schema renders on every page; per-page schemas add to it.

**Site-wide LocalBusiness (configure per project):**

```json
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "https://example.com/#business",
  "name": "Your Business Name",
  "url": "https://example.com",
  "image": "https://example.com/og-default.png",
  "telephone": "+1-XXX-XXX-XXXX",
  "email": "hello@example.com",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Your City",
    "addressRegion": "ST",
    "addressCountry": "US"
  },
  "priceRange": "$$",
  "sameAs": []
}
```

Source the values from `siteSettings`. The `address`, `telephone`, and any Google Business Profile data MUST match exactly -- Google compares them for NAP (Name/Address/Phone) consistency, and a mismatch hurts local ranking.

**Per-page schemas to consider:**

- `/services` -- array of `Service` schemas, one per active `service` document, each with `provider` referencing the LocalBusiness `@id`.
- `/faq` -- `FAQPage` schema with each Q/A as `Question` and `acceptedAnswer`.
- Every internal page -- `BreadcrumbList` from `/` to the current page.

Test every schema with Google's Rich Results Test (https://search.google.com/test/rich-results) before launch. Errors at scale will suppress rich results without loud failures.

**FBC Auburn, what each page carries (audit DEV-M5, 2026-10-25):**

- **Every page: `Church`** (`localBusinessSchema` in `src/lib/schemas.ts`, facts from `churchJsonLd` in `src/lib/church-facts.ts`). The street address, map pin, phone, email and the weekly services are added ONLY once each fact is marked confirmed in Site settings > Church facts, so search engines are never told a provisional fact. Until then it is name, url, image, logo and sameAs. Each confirmed weekly service is an `Event` with a weekly `eventSchedule`, in person, scheduled, at the confirmed address. **Launch check:** confirm every Church fact, then paste a live page into the Rich Results Test and the Schema Markup Validator (validator.schema.org).
- **The first Questions block on a page: `FAQPage`** (`FaqSection.astro`, `schema` prop, set by `SectionRenderer` on the first `faqSection` only; a page may carry one FAQPage). On Plan your visit today.
- **An Events block: one `Event` per row it lists** (`calendarEventsJsonLd` in `src/lib/structured-data.ts`, unit-tested): start and end with the church's UTC offset, all-day events as dates, a weekly run with its `eventSchedule`, the place named in the feed or the church (with its confirmed address). Empty until Church facts has a calendar feed.
- **A sermon page:** `VideoObject` when it has a YouTube video, `PodcastEpisode` (part of the sermon podcast `PodcastSeries`, with the recording as `associatedMedia`) when it has only a recording, else a plain `CreativeWork` (`sermonJsonLd` in `src/lib/sermons.ts`).
- **A journal post:** `BlogPosting`. **Internal pages:** `BreadcrumbList`.
- JSON-LD inside the body (FAQ, events) is fine for search engines, and the script policy ignores it (`scripts/lib/csp.mjs` hashes only scripts that run).
- **No canonical on a noindex page** (404, `/search/`, a hidden page; BaseLayout, DEV-L7): "do not index" and "index this address" contradict each other.
- **Share images are JPEG** (`og:image` from a Sanity photo uses `format('jpg')`, DEV-L8): some link scrapers skip WebP.

### Sitemap and robots

`@astrojs/sitemap` generates `sitemap-index.xml` + `sitemap-0.xml` automatically from every prerendered page on `astro build`. The default `<priority>` and `<changefreq>` values are fine for a marketing site of this size.

`robots.txt` is generated at build time by `src/pages/robots.txt.ts`. It reads the production URL from `src/data/site.ts` and writes:

```
User-agent: *
Allow: /

Sitemap: <site.url>/sitemap-index.xml
```

There is no static `public/robots.txt`. The generated endpoint ensures the sitemap URL is always the correct production domain as long as `site.ts` `url` is set correctly -- no manual file editing needed.

`public/llms.txt` also ships -- an AI/LLM crawler index of the site for tools that follow the emerging llms.txt convention. Keep it updated if major pages are added or removed.

After DNS cutover, submit `sitemap-index.xml` to Google Search Console. Verify the property via DNS TXT record (preferred -- survives redeploys) or HTML file upload.

### Title and description rules

- Every Sanity page singleton has `seoTitle` and `seoDescription` fields. They MUST be unique across pages.
- Title: target 50-60 characters. Front-load the keyword (location or service).
- Description: target 150-160 characters. Speak to the reader, not the search engine. Don't restate the title.
- If `seoTitle` is empty, BaseLayout falls back to the page's primary headline. Don't rely on the fallback for launch -- fill the field.

### The "Search & sharing" panel on a custom page (PORTS.md card 21)

The `page` document type builds its SEO group through `seoFields()` in
`src/sanity/schemaTypes/_seoFields.ts`. The page's own `seoTitle`, `seoDescription`, and
`seoImage` definitions are passed back in by REFERENCE, so their names and wording are
unchanged; the helper adds two things:

- `seoPreview` -- a value-less field whose custom input (`src/sanity/components/SeoSnippetInput.tsx`)
  draws a live Google result and a live share card as the editor types. It is an INPUT and
  must never be re-registered as a document VIEW: a view mounted inside the Presentation
  tool has no `FormValueProvider`, so `useFormValue` throws and freezes the panel.
- `hideFromSearch` -- "Hide this page from Google and the menus" (card 122 widened it to the menus,
  the menu picker and site search too; `docs/agent/private-pages.md`). **Two halves, and both are required**,
  or the switch silently does nothing: `src/pages/[slug].astro` passes `noindex` to
  BaseLayout (which emits `<meta name="robots" content="noindex, follow">`), and the
  `sitemap()` filter in `astro.config.mjs` drops the same path using a build-time query.

Page singletons do NOT have `hideFromSearch` yet, on purpose -- nothing on their routes
reads it. Adding it means doing both halves for that page in the same change.

### Redirects when a page is renamed (PORTS.md card 22)

Changing a page's web address files an old-path -> new-path `redirect` document
automatically at publish time (`src/sanity/components/slugRedirect.tsx`). Published
redirects are read at build time in `astro.config.mjs` and folded into Astro's `redirects`
map, which the Cloudflare adapter emits as real 301/302s. The editor can also add one by
hand under Pages -> Redirects for an address that never existed on this site. The path
normalization rules are shared with the build and unit-tested in `src/lib/redirects.ts`.
The two sides are normalized differently on purpose (PORTS.md card 79): an OLD address is
matched on its path alone, so its `?query` and `#fragment` are dropped, while a NEW address
keeps both byte for byte (`/visit#accessibility` lands on the heading, `/blog?category=x`
arrives filtered). A redirect from a path to the same path plus a query or fragment is
dropped as a loop.

One redirect is never served: one whose OLD address is where a published page lives now.
Cloudflare applies `_redirects` before it serves files, so it would shadow the page, and
a rename followed by a rename back leaves exactly that pair (`/a -> /b`, `/b -> /a`). The
build drops it with a `[redirects] skipped ...` warning and leaves the document in the
Studio (`src/lib/redirect-guard.ts`, card 22's 2026-09-29 addendum).

An OLD address that looks like a file (`/index.htm`, `/about.php`) needs one more step
(card 160). With `trailingSlash: 'always'` Astro writes it as `/index.htm/`, and the host
only adds a trailing slash to extensionless paths, so the visitor would get a 404. The
`fileStyleRedirects()` integration in `astro.config.mjs` puts an exact slashless rule for
each one at the top of `dist/client/_redirects` after the build (the build log says
`added N slashless rule(s)`). Check one with curl on `wrangler dev`, not a static server.

An **archived** page is not built at all, so its URL 404s, it drops out of the menus, and
it never reaches the sitemap.

An address typed **the way it was said** still arrives (`/Visit`, `/planyourvisit`, "/plan your
visit", `/visit.` with a full stop). `src/lib/typed-address.ts` takes a second look only when the
site's answer is "not found": it compares the address with the pages in the sitemap without
capitals, spaces, hyphens or punctuation, then falls back to the same address in small letters,
which is how a short link is found. It answers with a 302, keeps the `?query`, and leaves files,
`/api`, `/studio`, `/preview` and `/private` alone. Nothing to keep up to date: a new page is in the
sitemap by itself. Try one on `wrangler dev`, not on a static server.

### One bad entry never stops the website (PORTS.md card 245)

Cloudflare refuses a whole upload over one line of `_redirects` it cannot read, so a redirect
with a space in it once stopped a site from updating. Four things now stand in the way:

1. **Where it is typed.** Every slug field uses `addressRule()` (`src/sanity/addressRule.ts`):
   small letters, numbers and dashes. An address that is already live and breaks the rule only
   warns, so the page can still be published. `scripts/lib/address-rule.test.mjs` walks the schema
   and fails on a slug field without it. The Redirect form, the automatic redirect and the build
   share one set of rules in `src/lib/web-address.ts`.
2. **On a rename.** `slugRedirect.tsx` files nothing the Redirect form would refuse. It tells the
   editor that the old link will stop working.
3. **At the end of the build.** `scripts/check-deploy-files.mjs` is the LAST step of
   `npm run build`. It takes out any line of `_redirects` or `_headers` that Cloudflare would
   refuse, plus loops and repeats, and names each one in the log (a warning on the GitHub run's
   page). It never fails the build. The limits are in `src/lib/deploy-files.ts`. Anything new that
   writes to either file goes before it.
4. **In the Studio.** The Checkup lists every redirect and short link that is not in use, and every
   page left out because of its address, with the reason (`src/lib/studio-checkup-addresses.ts`,
   registered in `kit.config.ts` with a route for every type that has a page of its own: custom
   pages, private pages, journal posts, newsletters, events, sermons and sermon series; a new
   type with a page adds its route there).

Two more faults that awkward content found: a page address with a slash, a percent sign or 300
letters stops Astro, so each `getStaticPaths` that reads an address from Sanity filters with
`buildableAddress()` and leaves that one page out (the custom pages, journal, newsletter, events,
sermons and series routes); and a link to a deleted or unpublished document leaves a `null` in a
list, so `sanityFetch()` takes those out (`src/lib/sanity-gaps.ts`). The awkward build also found a
journal post with no title, which stopped the layout; `journal/[slug].astro` now has a fallback title.

A destination must be `https://` or a path: Cloudflare refuses plain `http://`. This replaces
Auburn's first guard (`src/lib/redirect-spaces.ts` and `src/lib/address-rule.ts`, 2026-12-19); a
space in a redirect is now one of the cases the shared rules refuse.

`npm run test:awkward` builds the site from content made to be awkward (odd addresses, empty
sections, very long text, deleted photos, redirect loops), generated from the site's own schema.
CI runs it in the Static checks job. It overwrites `dist/`. When it fails, `-- --only <type>`
narrows it to one document type.

### Short links (2026-10-26)

A **short link** (`shortLink` document, Pages > Short links, or Quick update's "Make a short
link") is a short address the pastor makes on purpose, like `/vbs`, for a bulletin, a flyer or a
QR code. It points at a page (a reference, so it follows a rename) or at another website. It is
not a Redirect: a Redirect keeps an OLD address working; a short link is new, often seasonal.

- **Served** by the `shortLinks()` integration in `astro.config.mjs`, which writes two lines
  per link at the very top of `dist/client/_redirects` (`/vbs` and `/vbs/`, so either form is
  one hop; Astro's own redirect lines only carry the slash, card 160). Destinations to a page end
  in a slash (rule 19).
- **Status** in plain words: "For now" is a 302 (the default; browsers do not cache it, so it can
  be repointed next year), "For good" is a 301.
- **Expiry**: an optional last day, read in America/New_York. The link works through that day and
  is dropped by the next build; the daily 10:00 UTC rebuild in `deploy.yml` makes that the next
  morning.
- **Clashes**: a built-in route (`reservedSlugs.ts`), a published page, a Redirect or a launch
  forward (`/watch`), or an older short link. The Studio shows each as an error on the address
  field (an archived page as a warning); the build skips the same ones and logs
  `[short-links] skipped /x: ...`. Pages always win.
- **Nothing private**: the address box refuses a house number with a street word at the end
  ("4241 Hamilton-Scipio Road") and anything with seven or more digits (a phone number), because
  anybody can open a short address (`src/lib/short-address-privacy.ts`, this site's own, with its
  test). `public-data-policy.json` lets the personal-data check pass the field on the strength of
  that, so keep the two together. Only the Studio asks it: a script that writes a short link must
  ask for itself.
- **Limits**: Cloudflare allows 2,000 static rules and 1,000 characters a line in `_redirects`.
  Short links are capped at 200 (400 lines); an over-long target is skipped; rules past 2,000
  are left out by the last build step (card 245).
- Rules and tests: `src/lib/short-links.ts` (`short-links.test.ts`), PORTABLE copies from the
  starter (card 171); the expiry zone is passed in by `astro.config.mjs` as `CHURCH_TIME_ZONE`. Checked on `wrangler dev`
  2026-10-26 with fixture content: `/vbs` and `/vbs/` 302 to the page in one hop, a permanent one
  301s, an expired one and one over a page are not served.

### QR codes (2026-10-26)

Every short link, and every document with a page of its own, has **QR code** in its document menu
(`src/sanity/actions/qrCode.tsx`): an SVG (one path of whole squares, crispEdges) and a PNG
(whole pixels per square, at least 1200px), with the four-square quiet border. A short link's code
holds `https://<site domain>/vbs`; a page's holds its full address on `site.url`
(`src/data/site.ts`), with the trailing slash. Before the domain cutover the dialog warns that
codes point at the temporary address. The library is `qrcode-generator` (MIT, no dependencies),
imported lazily by that action only, so it is never in a public page's bundle. File-making is
`src/lib/qr.ts` (`qr.test.ts`, against the real library). Private pages get no button.

### Image SEO

For Sanity-uploaded images, the alt text field does double duty: accessibility (required) and image search signal. Good alt text describes the image AND uses relevant terms where natural. Descriptive alt beats empty alt; meaningful descriptive alt beats generic.

See the [Image guidelines for editors](images.md#image-guidelines-for-editors) section for filename, format, and color profile rules.

### Pre-launch SEO checklist

- [ ] Every page has unique `seoTitle` and `seoDescription` in Sanity
- [ ] No page is left with "Keep this page out of Google" on by mistake (check Pages, then each custom page's Search & sharing tab)
- [ ] `og-default.png` regenerated with the actual project brand inputs
- [ ] `src/data/site.ts` `url` set to the production domain (robots.txt is generated from this automatically)
- [ ] `llms.txt` updated for the actual page set
- [ ] LocalBusiness JSON-LD validates in Google Rich Results Test
- [ ] FAQPage JSON-LD validates (if `/faq` is included)
- [ ] Service schemas validate (if per-service schemas are wired)
- [ ] BreadcrumbList present on every internal page
- [ ] OG previews look right in Slack, iMessage, or a social debugger (verify with opengraph.xyz or similar)
- [ ] All Sanity image alt text is meaningful (no "image1" placeholders, no empty strings)
- [ ] Sitemap submitted to Google Search Console
- [ ] Canonical URL points at the production domain on every page
