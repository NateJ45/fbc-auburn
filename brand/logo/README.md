# Logo set (the round brick wall, 2026-12-13)

The mark is a round wall of worn brick: a cream disc inside a thin brick ring, with a cross cut
through it. The upright is a path that curls in from the lower left and runs straight up; the
crossbar arches over it; both run out to the edge of the wall. The bricks beside the cut are
reshaped to meet it, and a thin, even mortar line follows the cut.

It is drawn by code, not traced. The master is `scripts/lib/auburn-mark.mjs` (seeded, so every run
gives the same wall). Colours: brick `#8E3519`, ink `#2B130B`, cream `#FBF6EF`, small caps on dark
`#E3BFA6`, mortar `#DBC9B4`.

The name is set one way everywhere: small tracked caps "FIRST BAPTIST CHURCH OF" over a large
"Auburn" in Young Serif, with the mark on the left (horizontal) or above (stacked). The words are
converted to paths, so nothing here needs a font installed. There is no place line in the lockup.

Run `npm run logo` (`scripts/brand-logo.mjs`) to rebuild everything below. Edit the generator, not
the SVGs.

The marks:

| File                | What it is                                                                                                      |
| ------------------- | --------------------------------------------------------------------------------------------------------------- |
| `mark.svg`          | The full mark, with grain and flecks. 64 px and up (about 300 KB)                                               |
| `mark-small.svg`    | The same bricks, flat. Under about 64 px                                                                        |
| `mark-tiny.svg`     | A solid brick disc with a heavier cross cut right through its edge, so the disc is four pieces. 32 px and under |
| `mark-mono.svg`     | One colour (ink): print, photocopies, stamps, embroidery                                                        |
| `mark-reversed.svg` | Cream, for dark grounds                                                                                         |
| `favicon.svg`       | The tiny mark on an opaque cream square plate: tabs and app icons                                               |

The lockups:

| File                             | Use                                                  |
| -------------------------------- | ---------------------------------------------------- |
| `lockup-horizontal.svg`          | Small mark + name: the site header (about 4.19 to 1) |
| `lockup-horizontal-print.svg`    | Full mark + name: letterhead, signs, print           |
| `lockup-horizontal-mono.svg`     | One colour                                           |
| `lockup-horizontal-reversed.svg` | On the dark ground `#2B130B`, with a cream "Auburn"  |
| `lockup-stacked.svg`             | Mark above the name: social, print                   |
| `lockup-stacked-reversed.svg`    | The stacked lockup on the dark ground                |

**Size rule.** Full mark at 64 px and up, small mark below that, tiny mark at 32 px and under. At
small sizes the flecks only blur the mortar. Embroidery, laser cutting and fax-grade copies take
the mono mark.

**Site copies** (also written by `npm run logo`): `src/assets/logo-light.svg` and `logo-dark.svg`
(the horizontal lockups), `src/assets/brand/fbc-auburn-icon-full-color.svg` and
`fbc-auburn-icon-white.svg` (both the small mark; its own cream disc is its plate on dark grounds),
`src/assets/brand/mark-print.png` (the full mark as a 720 px raster for the large slots: the Home
hero, the arch page head and the closing band, served as WebP), `public/favicon.svg`,
`public/studio-banner/mark.svg` (small mark) and `public/studio-banner/mark-tiny.svg` (the tiny
mark, the Studio side rail at 31 px). `npm run logo` also prints the lockup's shape and the Studio
wordmark crop for `src/sanity/studioEdges.config.ts`.

**After `npm run logo`**, run these in order:

1. `npm run gen:mark` (the brick outlines for the animated mark build).
2. `npm run favicon -- --force-maskable`, then `git checkout public/site.webmanifest` (the favicon
   script rewrites it).
3. `npm run og` (the per-page cards redraw at the next build).
4. `node scripts/build-email-assets.mjs` (the email header picture `public/email/email-lockup.png`:
   the reversed lockup at the left of a 600x120 band-coloured picture for the 300x60 slot).

The church drawing that goes with the set is in `brand/illustration/church.svg` (traced from a
Gemini line drawing; not yet used on the site; the door frames carry two thin red slivers to clean
up by hand).
