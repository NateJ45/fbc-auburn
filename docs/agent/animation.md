# Animation layer

> The flow layer (line-by-line headings, fade-ups, parallax, the footer verse, page transitions), native scrolling (Lenis removed), scroll reset on navigation, Motion integration, scroll-triggered reveals, hero entry stagger, Ken Burns slideshow, view-transition cross-fade, and the opt-in script accent.

Non-animation polish (brand stripe, card-lift, surface-warm, reading-progress, sticky-header, paper-grain, print stylesheet) is covered in `polish-layer.md`.

## Scrolling: the browser's own (Lenis removed 2026-10-17)

The starter shipped Lenis until 2026-10-17 (PORTS.md card 102), when Nathan had it taken out, following fbcm (2026-09-24), reid-design-site and nixoncreativestudio. It added only a wheel glide, and for that it cost a chunk of JS on every page, a `requestAnimationFrame` loop that never stopped, a start 1.5 to 2 s after load (it waited on `requestIdleCallback`), and a class of "the wheel does nothing" bugs when a dialog or router swap left it stopped. The `lenis` package is gone from `package.json`; do not add a scroll library back.

What replaced each thing it did:

- **Forward navigation lands at the top; Back/Forward restores the position** (CLAUDE.md rule 5). Astro's router does both itself: `scrollTo({ top: 0, behavior: 'instant' })` on a push, and the saved `scrollX`/`scrollY` on a traverse, inside the swap and before `astro:after-swap`. The old Lenis reset (an `after-swap` `lenis.scrollTo(0, { immediate, force })`) existed only because Lenis's momentum overrode the router; with Lenis gone there is nothing to cancel. `tests/native-scroll.spec.ts` reads `scrollY` at `astro:after-swap` and proves both placements happen in the swap. One address is different (2027-01-02): a link that fills in part of the Contact form (`?topic=`, `?about=`, `?visit=`) is given the `#write` it was missing by a small script beside the form (`ContactFormSection.astro`), so the browser opens it at the form as it would any `#` link, and Back still finds the place left. Tests: `tests/forms-404.spec.ts`.
- **In-page anchors and programmatic scrolls glide** through `html[data-smooth-scroll] { scroll-behavior: smooth }` in `globals.css`, inside `prefers-reduced-motion: no-preference`. The attribute is set by BaseLayout's script on the visitor's first `pointerdown` or `keydown`, never before: with smooth scrolling on from the first paint, Chrome GLIDES its own scroll restoration on a reload (fbcm measured 0 to 600px over 400 ms), which is visible and leaves scroll-driven UI (the sticky header) unseeded. Every anchor click and scroll control follows a press, so nothing a visitor does loses the glide.
- **The router's placement is never animated.** Its swap copies the incoming document's `<html>` attributes onto the live one, which removes `data-smooth-scroll` before the router scrolls; the next press puts it back.
- **Anchors clear the sticky header through `scroll-mt-*` on the target**, which native scrolling honours exactly as a plain anchor jump does. The headings and sections already carry `scroll-mt-24`; do not add a manual offset (it double-applies).
- **The scroll controls** (home hero scroll cue, case-study TOC) call `scrollTo` / `scrollIntoView` with `behavior: 'smooth'`, or `'auto'` when the reader prefers reduced motion. Code that must place the page exactly (anything with a correction loop) uses `behavior: 'instant'`, since a glide re-aimed every frame never lands.
- **The wheel is the browser's own**, untouched. A test that sets a scroll position as setup passes `behavior: 'instant'`, since `scroll-behavior` turns a two-argument `scrollTo` into a glide once something has been pressed.

**Caveat for testing:** Astro dev full-reloads on back/forward, so the traverse (restore-position) behaviour can only be verified against the production build, as `tests/native-scroll.spec.ts` does.

---

## Motion integration

[Motion](https://motion.dev) (formerly Framer Motion) provides the animation primitives for React islands. Use `motion` components for enter/exit transitions on interactive UI (drawers, modals, toast regions). For scroll-triggered reveals on static content, prefer the lightweight `[data-reveal]` IntersectionObserver approach below -- it doesn't require hydrating a React island just to fade in a static section.

---

## Scroll-triggered reveals

### `[data-reveal]`

Once JavaScript runs, any element marked `data-reveal` starts at `opacity: 0; translate: 0 0.75rem`. An IntersectionObserver in BaseLayout adds `.is-visible` when the element crosses the viewport edge, transitioning to opacity 1 + no translate. The hidden start is scoped to `html.motion`, the same class the FBC Auburn motion switch in BaseLayout's `<head>` sets for `motion.css` (see below), so with JavaScript off or blocked the page renders finished; `[data-stagger-grid]` children and `.img-curtain` follow the same rule (PORTS.md card 107). Reduced-motion visitors and `?still` never get the class, and the global reset forces the end state as a backstop.

Apply selectively to section blocks. Don't add `data-reveal` to above-the-fold content -- it defeats the purpose and hides content from users with slow connections before the observer fires.

### Grid stagger entrance (`[data-stagger-grid]` / `.is-staggered`)

Card grids fade their children up in sequence as the grid crosses the viewport. Add `data-stagger-grid` to a grid container; the BaseLayout observer adds `.is-staggered` on intersection, and per-`nth-child` `transition-delay`s (0 / 100 / 200 / 300ms, capped at 400ms for item 5+) sequence the reveal.

Reduced-motion users get every child visible instantly.

**Filter caveat:** if a `[data-stagger-grid]` container also has filtered children (`.is-filtered-out`), the filter's hide state must be re-asserted at matching specificity (`[data-stagger-grid] > .is-filtered-out`, with `!important`) so the stagger rules don't override the filter's hide state.

### Image curtain reveal (`.img-curtain` / `.is-revealed`)

A surface-colored panel (`color: var(--background)`) scales away from the top edge to reveal an image, reading as materialization rather than a sliding panel. Wrap the image in a `relative overflow-hidden` div and drop `<div class="img-curtain" aria-hidden="true">` in as the last child; the BaseLayout observer adds `.is-revealed` on intersection (`scaleY` 1 to 0, 900ms). The curtain sits at `z-index: 10` so it covers any in-wrapper overlays during the reveal. Reduced-motion users never see the curtain (`display: none`).

---

## Hero entry stagger (`.hero-entry-stagger`)

The hero's content column wraps in `<div class="hero-entry-stagger">`. Each direct child fades up with a 120ms staggered delay on first paint (eyebrow -> decorative hairline -> h1 -> subhead -> CTAs). Animation lives in `globals.css`. Reduced-motion users get the final composition instantly via the global media-query reset.

Don't apply this class to other components -- the per-child delays are tuned for the hero's specific 4-5-element composition.

---

## Home hero slideshow (`HeroBackground.astro`)

The home hero can be a single static image (default) or a slow cross-fading slideshow with a subtle Ken Burns zoom. `homePage.heroImages` in Sanity controls this: one image renders the static hero, two or more render the slideshow.

`HeroBackground.astro` owns the background markup (single `SanityImage` for 0-1 images, or stacked `.hero-slide` images for 2+) plus the readability overlays.

**Why the slide CSS lives in `globals.css` (not a scoped component style):** the slides are rendered by the child `SanityImage` component and would not inherit a scoped style. Same reasoning as `.img-zoom` and `.hero-entry-stagger`.

Each slide is `position: absolute`, `opacity: 0` with a `1.5s` opacity transition; the active slide is `opacity: 1` and all slides run a gentle continuous Ken Burns (`scale(1)` to `scale(1.07)`, alternating origin and duration). A small `<script is:inline>` in HeroBackground advances the active slide every 4500ms (3s hold + 1.5s fade):

- Uses a single `window`-scoped timer that is cleared on every re-init.
- Pauses while the tab is hidden (`visibilitychange`).
- Re-registers once on `astro:page-load` (guarded by a `window.__heroSlideshowBound` flag).
- Never starts under `prefers-reduced-motion`.

The first slide stays the eager `fetchpriority="high"` LCP image; the rest lazy-load. The first slide carries its descriptive alt; the additional slides use empty alt so they are decorative.

---

## Home's church at dusk (FBC Auburn, 2027-01-02)

When Home's opening banner is set to the church at dusk (`home/ChurchAtDusk.astro`), the page opens with the lights
coming on. CSS only, once, and over in 1,440 ms at the latest:

| When (ms)    | What                                                                           |
| ------------ | ------------------------------------------------------------------------------ |
| 120 to 905   | Six windows, 105 apart, each over 260 (`--cw-first`, `--cw-next`, `--cw-slow`) |
| 800 to 1,140 | The doors open                                                                 |
| 880 to 1,440 | The light grows from the doorsill across the lot and the words                 |

- The words and the buttons stand still from the first paint: the hero carries `data-flow="off"`, which
  `flow.css` and `flow.ts` leave alone. `tests/home-dusk.spec.ts` compares their places at the first and last moment.
- Every animation fills backwards only, so with reduced motion, or in a browser that runs none, everything is on.
- As the page moves on, the words lift and fade and the evening goes darker, and the church stays where it is
  (a CSS scroll timeline, from 961px, like the photo hero's).

## Home hero video (FBC Auburn, 2026-10-25)

Home's hero (`src/components/home/HomeHero.astro`, not the starter's `HeroBackground`) can play
a short silent clip: Studio > Home > Page layout > Opening banner > **Background video**. The rules:

- The photo is drawn first and stays the LCP. After the `load` event the player
  (`src/scripts/clip-player.ts`, one for every clip since 2027-01-02) builds a
  `<video muted playsinline loop preload="none">` with the photo's `currentSrc` as the
  poster, puts it over the photo and under `.hb-photo__shade` (so the words keep their contrast),
  starts it with `play()` (no `autoplay` attribute, so the Pause choice and the off-screen pause
  always win), and fades it in (0.6s opacity) on `playing`. It carries `aria-hidden`, `tabindex=-1`, no
  controls and `pointer-events: none`.
- `heroVideoAllowed()` (`src/lib/hero-video.ts`) says no for reduced motion, Save-Data, an
  `effectiveType` of slow-2g, 2g or 3g, a measured `downlink` under 1 Mbps (2026-10-26; 0 counts as
  unknown), and print. Then there is no `<video>` element at all.
  Switching reduced motion on while the page is open removes it. CSS hides it under reduced motion
  and in print as a second guard (`.hb-photo` is already hidden in print).
- A Pause / Play button (`[data-hero-video-toggle]`, `aria-pressed`) sits at the top right
  (WCAG 2.2.2, motion longer than five seconds). The choice is kept in `localStorage`
  (`fbc-hero-video-paused`). The clip pauses while the hero is off screen, and starts again when a tab opened in the background comes to the front (Chrome pauses a muted video in a hidden tab and does not always resume it).
- It drifts with the photo on scroll (class `hb-photo__img`), sits at `z-index: 0` under the shade's
  `z-index: 1`, and plays at `opacity: 0.99`, never 1. Chrome on Windows promotes a fully opaque video
  to a hardware overlay plane drawn outside the page; when it switched to that mid-scroll the navy
  shade vanished on screen (2026-10-25). It never shows in a browser screenshot (Playwright,
  DevTools, the extension), only in an OS screen capture, so check it by eye.
- **Phone video (2026-10-26).** Sanity serves a file as uploaded and does not transcode, so the
  small copy is a second upload: **Phone video** under Background video (`backgroundVideoPhone`).
  Under 768px (`HERO_PHONE_QUERY`) the script picks it with `heroVideoPick()` before it builds
  the `<video>`, so a phone fetches only the small copy; with no phone copy, phones play the main
  clip. The choice is made once, so turning a tablet does not swap the clip mid-play. Measured on
  Home at 375px, 1.6 Mbps / 150 ms, CPU 4x: 1,000 KB of video before, 267 KB after, LCP unchanged
  (about 2.55 s, the poster image).
- **Clips on other pages (2027-01-02).** A picture slot (`PhotoSlot.astro`: the times in "Where your kids will
  be", the photo beside an inner page's title) and the inner pages' "Photo behind the words" take a clip by the
  same rules. One further down the page is fetched only when it is about 200px from the screen. All the clips
  on a page share one answer: pausing one pauses them all, here and on the next visit. The button is
  `PauseClip.astro`, 44px, at the foot of the picture in a slot; it brings the player with it, so a page without
  a clip loads neither.
- `tests/hero-video.spec.ts` drives `/styleguide/home-hero/` (fixed data). Playback itself is not
  asserted, since Playwright's browsers differ on H.264.

**Before launch (2026-10-25)** the hero's shot request carries a stock example clip
(`public/shot-examples/hero-pews.mp4`, Pexels), which plays by the same rules when no video is uploaded
and goes with the shot request at launch. Its phone copy is `hero-pews-640.mp4` (267 KB; the shot's
`video.phone` flag, `examplePhoneVideoSrc()` in `src/data/shot-list.ts`).

**Streaming and fast start (2026-10-25).** The clip is not downloaded before it plays: the browser
fetches it in pieces with HTTP range requests, which Sanity's CDN answers (`206 Partial Content`),
and starts after the first few hundred KB. That only works when the .mp4 is saved for **fast
start**, with its index (`moov`) before the video data (`mdat`); with the index at the end, as
many phone recordings and some export presets leave it, the browser needs nearly the whole file
before the first frame. hppres.org's 54 MB hero works the same way (a fast-start mp4 on S3, no HLS).

- The Studio checks it: on an .mp4 upload the Background video field reads the first 64 KB with one
  range request (`checkFastStart()` / `mp4FastStart()` in `src/lib/hero-video.ts`) and warns
  if the video data comes first. A failed request or a file it cannot read raises nothing.
- Exporting the hero clip: 1280x720 (720p), H.264, 24 to 30 fps, no audio track, about 1.5 to
  2 Mbps, 15 to 30 seconds, under 3 MB (the Studio warns above 3 MB since 2026-10-26). Tick "Web optimized" (HandBrake), "Fast
  start" / "Optimize for web" (Premiere, Media Encoder, CapCut, Shotcut). With ffmpeg:
  `ffmpeg -i in.mov -an -vf scale=1280:-2 -c:v libx264 -preset slow -crf 26 -movflags +faststart out.mp4`.
  An existing mp4 can be fixed without re-encoding: `ffmpeg -i in.mp4 -c copy -movflags +faststart out.mp4`.
- Exporting the phone copy: the same clip at 640 wide, no audio, fast start, under 1 MB (the
  Studio warns above 1 MB). The example was made with
  `ffmpeg -i in.mp4 -an -vf scale=640:-2 -c:v libx264 -profile:v main -preset veryslow -crf 30 -maxrate 160k -bufsize 320k -pix_fmt yuv420p -movflags +faststart out-640.mp4`
  (19 s, 267 KB). The navy shade sits over it, so the softer picture does not show.

## View-transition cross-fade

On FBC Auburn the cross-fade below is replaced by the flow layer's fade-and-blur (2026-11-21; see "The flow layer").

`<main id="main">` carries `view-transition-name: main-content` and cross-fades on every navigation (`vt-fade-out` 150ms -> `vt-fade-in` 200ms). The header and footer are named (`site-header` / `site-footer`) and pinned with `animation: none` so they stay put through the swap instead of flashing. Astro respects `prefers-reduced-motion` automatically -- reduced-motion users get an instant cut. Pure CSS, no JS.

---

## Script accent font (opt-in)

The `@utility font-script` declaration and `--font-script` CSS custom property exist in `globals.css`, but no script font file is loaded by default. This is intentional: a calligraphic accent is project-specific and adds a font request for every visitor, so it should only be enabled when the design calls for it.

**FBC Auburn (2026-10-26):** the script accent is unused here and its Studio box ("Handwritten accent word") is hidden on the opening banner, the text block and the Invitation band, so editors see one accent box, "Accent word in the heading". The field is kept for its data (rule 1): on the text block and the band, which still draw it, it reappears on any block that holds a word, with a note to move the word. Helper: `scriptAccentField()` in `src/sanity/schemaTypes/_appearanceFields.ts`.

### How to enable the script accent

1. **Choose a script typeface** and install its `@fontsource` package, for example:

   ```
   npm install @fontsource/dancing-script
   ```

2. **Add the import** near the top of `src/styles/globals.css`, after the other `@fontsource` imports:

   ```css
   @import '@fontsource/dancing-script/400.css';
   ```

3. **Point `--font-script` at the family** in the `@theme` block in `globals.css`:
   ```css
   @theme {
     --font-script: 'Dancing Script', cursive;
   }
   ```

Once this is done, any element with the `font-script` Tailwind utility class will render in the script typeface.

### Usage discipline

The `font-script` utility is for a single-word editorial accent on hero headlines and section headings -- not for body text, buttons, or repeated decorative elements.

The shared logic lives in `src/lib/heading-accent.ts` (`splitHeadingAccent(heading, accent)`), which splits a headline string around the matching accent word and returns the before/after fragments for the template to wrap in `<span class="font-script">`. If the accent word is not found in the current headline, the heading renders plain -- editors can update copy without breaking anything. The same function serves the colour accent; only the class on the span differs. It had a second, weaker copy of its own (`src/lib/scriptAccent.ts`) until 2026-09-18, when that copy was retired (PORTS.md card 53).

**Discipline:** use at most one script accent per heading. Over-use dilutes the effect. The accent word is matched case-insensitively against the headline, first occurrence only. Think of it as an editorial signature, not decoration.

---

## The flow layer (FBC Auburn, 2026-10-24)

**Auburn's copy is a fork (2026-10-27).** The starter generalised this layer as PORTS.md card 192 (`layout.motion`, `addFlowExtension`). Auburn keeps its own `flow.ts` and `flow.css`, because the starter's copy holds the firstscreen still on every width and has no brick-laying unit, so it would change how Home and the 404 open. The wordsplitter `src/lib/flow-split.ts` is the shared copy. `brand.config.json` `layout.motion` stays `reveal`; Auburn'sscript does not read it.

Nathan asked for the whole site to feel alive as you scroll, the way a reference church site
(Highland Park Presbyterian, Dallas) does. Its motion was audited on 2026-10-24: GSAP with
ScrollTrigger, SplitText and Barba, driven by Alpine components. What it does, and what we kept:

| On the reference site                                                                                                                                             | Ours                                                                                                                                | How                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Headings, intros and quotes rise line by line out of a mask (SplitText lines, 101% to 0, 1.2s expo-out, 0.1s apart, starting when the top is 85% down the screen) | Every `h1`, `h2` and pull quote in `<main>`                                                                                         | `flow.ts` splits into `.flow-line` masks, `flow.css` `flow-line`                                                         |
| Everything else fades up as it arrives, staggered within a group                                                                                                  | Paragraphs, list items, cards, buttons, figures, forms, stone icons                                                                 | `.flow--up`, 600ms expo-out (calm pages: 900ms, 14px), 60ms apart for things arriving together                           |
| Photos fade in from a slight zoom                                                                                                                                 | Images in a cropping frame                                                                                                          | `.flow--photo` (scale 1.12 to 1)                                                                                         |
| Photos and arches drift with the scroll (scrubbed parallax)                                                                                                       | Big framed photos drift inside their frame                                                                                          | `.flow-par`, CSS view timeline (Chrome, Edge, Safari 26; still elsewhere)                                                |
| Hero text slides away as you scroll out; hero image slides in from the side on load                                                                               | Home: the photo sinks and zooms, the words lift and fade; the This Sunday card slides in from the right                             | view timeline on `.hb-hero` (`--hero-p` fallback in Firefox), `.flow--side`                                              |
| Footer: a big line of text slides sideways with the scroll                                                                                                        | The footer verse (Site settings > Social and footer > "Footer: the verse"; Matthew 11:28 by default), on Home only since 2026-10-25 | `scrubVerse()` in `flow.ts`, ends as the verse nears the top of the screen; from 768px. Phones show it wrapped and still |
| (ours only)                                                                                                                                                       | A person's photo opens in four brick courses, bottom up, in running bond (opt-in, below)                                            | `.flow--portrait`, a mask on the frame, 600ms on both levels                                                             |
| (ours only)                                                                                                                                                       | The building sketch draws itself in: the pen lines sweep across, the shading follows 35% behind                                     | `sketch-draw` in `flow.css`, view timeline; finished drawing elsewhere                                                   |
| Buttons lean toward the mouse (magnetic)                                                                                                                          | Primary buttons and the header's Plan your visit, mouse only                                                                        | `translate` from the pointer, 14px at most                                                                               |
| Page change: a full-screen curtain with the logo and a forced 1.2s wait                                                                                           | Main fades out into a 7px blur and the new page comes in from it (180ms out, 320ms in); header and footer stay put                  | `::view-transition-*(main-content)` in `flow.css`                                                                        |

Left out on purpose: the loading curtain and its wait (slow on every click), anything that
rotates (the cross rule), scroll-jacking or pinning.

**Two levels: full on Home and the 404, calm everywhere else** (audit 2026-10-25: GD-L8, P-14,
UX-L7, V-14). The reviewers found the full layer busy on reading pages, and the pastor asked for
stillness on What we believe and Prayer. `flow.ts` sets `html[data-flow]` on every page:

- **full** when `<main>` holds a `[data-flow-full]` (HomeBoard's root and the 404's section). Everything in
  the table above runs, quicker than before: fade-ups 600ms and 16px (were 1s and 28px), heading lines
  800ms and 80ms apart (1.15s, 110ms), photos 900ms from a 1.06 zoom (1.4s, 1.12), the Sunday card
  800ms from 32px (1.1s, 64px), 60ms stagger (90ms). The brick laying (the stepped markers,
  the mark build, the brick-letter titles) and the footer verse slide run only here.
- **calm** everywhere else: every unit is one rise and fade, **900ms and 14px** (2026-12-12, the content-led design), 40ms apart; nothing is
  split into lines, zoomed, drifted or laid; the markers and the mark (About) show already
  laid; the footer verse wraps and rests; the first screen shows as it is at every width (no hold, no
  font wait), so a page's main content (the Sermons video on a laptop) never looks missing on arrival.
  The sketch's draw-in on Plan your visit and the stone `.reveal`s keep their own scroll-scrubbed motion.

**Since 2026-12-13 every page gets the full layer** (Nathan asked for the inner pages to move like
Home, reusing the same motion; What we believe and Prayer included). Two markers now decide the
level: a `[data-flow-calm]` inside `<main>` makes a page **calm**; `[data-flow-full]` (Home, the 404) only adds the animated desktop first screen, so every other page still shows its first screen
as it is (the LCP rule below). No page carries `data-flow-calm` today; add it to give a page back
its stillness. The verse's one-line layout and the mark's hidden bricks key on
`html:not(:has([data-flow-calm]))`, since they apply before the script runs.

Before 2026-12-13: to give another page the full layer, put `data-flow-full` on an element inside its `<main>`. CSS keys
the full-only rules on `html[data-flow='full']` (set by the script) or on `html:has([data-flow-full])`
where it must apply before the script runs (the first-screen hold, the verse's one-line layout, the
mark's hidden bricks). Reduced motion and `?still` still switch all of it off: no `html.motion`, no
`data-flow`.

**Page changes: fade and blur** (2026-11-21, the inner-page rhythm pass; the effect of the Details vault's
"Fade Page Transition", rebuilt on Astro's view transitions, so no Swup and the ClientRouter in
`BaseLayout.astro` is unchanged, which keeps `astro:page-load` re-init and the preview stack as they were).
Since 2027-01-02 the old `<main>` leaves first (260ms, fading and blurring to 5px) and the new one comes in the same way
from 220ms on (520ms), so two pages of words never lie on top of each other, which the one-second dissolve of 2026-12-13
showed for a moment. Header and footer are pinned (`animation: none`). Reduced motion: Astro skips
view transitions, and `flow.css` sets the two pseudo-elements to `animation: none` as well. Before this it
was the lift-and-rise of UX-L7 (120ms out, 260ms in). While the fade runs the browser shows pictures of the two
pages, and those take every press; `src/scripts/press-through.ts` ends the fade on a press and hands it to what
is underneath, so keep that script with any page change that runs longer than a blink. It remembers where every
press landed, one made on the pictures too, so a double-click opens nothing twice and three quick presses on two
links all count.

**Printing** (DEV-H1): `src/styles/print.css` puts every unit at rest in print (animations off,
opacity 1, no clip), hides the chrome and textures and prints black on white; `motion.ts` also drops
`html.motion` on `beforeprint` and restores it on `afterprint`. `tests/print.spec.ts` pins it.

**Splitting words** lives in `src/lib/flow-split.ts` (`splitWords`, unit-tested). Until 2026-10-25 the
regex in `flow.ts` had lost its backslashes to a Git Bash heredoc (`/(s+)/`), so headings were cut on
the letter s; `scripts/lib/regex-backslash.test.mjs` now fails on any regex in the repo that looks
stripped.

**Phones show the first screen as it is** (mobile audit, 2026-10-24). Below 768px, any unit already
on screen when the page arrives is left alone (never armed), and the CSS hold on the page head and
hero is off, so the page's main words paint with the page. Holding them for the fonts and the stagger
put Lighthouse mobile LCP at 3.3 to 3.7s on About, Plan your visit, Ministries and Sermons with the
text already loaded; without the hold those pages measured 1.9 to 2.7s. Everything below the fold
still rises as it arrives. Since 2026-10-25 calm pages do this at every width; only Home and the 404 hold their first screen on desktop.

**How it works.** `src/scripts/flow.ts` (called from `motion.ts` on every `astro:page-load`) picks
the units itself, so an editor's new section moves like the rest: a list of selectors (`UP_UNITS`,
`LINE_UNITS`) inside `<main>`, a unit only if no ancestor is one (a card moves as one piece), and a
`SKIP` list for things with their own motion (the stone `.reveal`s, `.mark-build`, the hero photo,
the background path). `data-flow="off"` opts a subtree out; `data-flow="lines"` or
`data-flow-item` opts something in. One IntersectionObserver (bottom margin -12%) starts each unit
once; its first report also starts what already stands in that bottom strip, so a button there never waits for a scroll (2027-01-01);
units arriving together are staggered in document order, and on full pages the first screen waits 80ms so
it rises with the page. The observer starts once the fonts are in or 600ms have passed, whichever
comes first; headings split only on the real fonts (a heading whose font is still loading fades up
whole), live preview never splits (click-to-edit reads the text nodes), and a heading whose link
breaks across lines, or whose split would change its height, fades up instead.

**The safety rules.** Every hidden starting state is the first frame of a paused CSS animation
(`both paused`), started by `.flow-go`. So with no `html.motion` (reduced motion, `?still`) none of
it applies; a test that sets `animation: none` (`tests/helpers.ts` `settle`) sees the page at rest;
and once a unit lands the script takes its classes off. A split heading keeps its line spans
(they change nothing in the layout, and the mask goes with the class) so nothing in the DOM moves
after the page has settled; the spans come out, and the heading's own nodes go back, when the width
changes or the page is left. The first screen is held (`flow-hold`) until the script arms it, and the hold lets go by
itself after 1.6s, so a page whose script fails is never left blank. The hold is a real 1.6s animation
at opacity 0 with no fill, not a zero-length one with a delay: the compositor refuses zero-length
effects, which Lighthouse reports as "unsupported timing parameters". Headings are split in one
batch (`splitAll` in `flow.ts`: every read of a phase before any write of the next), so the page is
laid out a handful of times for all of them rather than three times per heading (Lighthouse's
"forced reflow"). Only `opacity`, `translate`,
`scale`, (for the parallax) `transform` and (for the sketch and the portraits) a mask move. The sketch's
sweep, `--sketch-draw`, rests at 150%, every sweep past the right edge, so it too is the finished
drawing whenever the animation does not run. The starter's `[data-reveal]`,
`[data-stagger-grid]` and `.img-curtain` stand down once the flow layer has armed a page.

**Brick, laid by brick (2026-10-24).** The brick pieces are laid the way a mason builds:
bottom course first, brick by brick along it, back the other way on the next course, each brick
set down with a small tap (`brick-set`: drops from 70% of its height above, lands 5% low and
squashed, settles).

- Brick-letter titles (`StoneHeading` mosaic, retired 2026-10-24, so nothing on the site uses `lay` today) are flow unit kind `lay`, not `lines`. The
  generator (`scripts/lib/brick-letters.mjs`, `paintCourses`) groups each word's bricks by
  course: `<g class="bl-c">` with `--o` (its turn, bottom course first; courses are numbered
  from the baseline so every word on a line shares them) and `--b` (its brick count); odd
  courses carry `bl-c--r` and run right to left. About 200 bricks a word made one element per
  brick too heavy, so a course is uncovered a brick's length at a time by a stepped clip
  (`steps(var(--b))`). `layPlan()` in `flow.ts` tells each word its line and place on it, and
  the title its time per line (`--tline`, 1.25s shared, at least 0.8s a line). A course takes four
  slots to run the line and the next starts one slot later, so courses rack back like a wall
  going up. A faint copy of the letters (`.bl-ghost`, `opacity="0"` at rest) shows while it is
  laid, like a chalk line. The share card (unit `px`) keeps the flat markup.
- The stepped section markers (`SectionLabel`, the only marker since
  2026-10-25: `BoardRule` is whitespace now) have one path per brick, so each brick gets the
  tap in turn; `src/lib/brick-lay.ts` works out the turns from the paths (a face and its rim
  share one).
- The clip on the letters and the portraits' course mask (below) are the places this layer
  animates something other than a transform or opacity: each steps a handful of times per course
  and never touches layout.

**Portraits open in brick courses (2026-11-09).** A person's photo is its own unit, kind
`portrait`: as it scrolls in it is uncovered from the bottom up in four horizontal courses, three
bricks to a course, the mason's way (the bottom course left to right, the next right to left
starting with a half brick, so the joints run in running bond), each course 120ms after the one
below, 600ms in all.

- **Opt-in, never automatic.** Only elements carrying `data-flow-portrait` take it: `PersonCard`'s
  photo frame (`.c-photo`; the blank mark tile does not), the signer's face on Home (`HomeBelong`),
  `FounderSection`'s portrait, and ImageText's photo or Photo needed box when its slot is a
  person's (`person: true` in `src/data/shot-list.ts`, read by `isPortraitSlot()` whatever
  `CLIENT_NOTES_ON` says: Home's "Meet Pastor Jacob" and the leadership page's "Jacob Wysong";
  renaming the heading drops the reveal and the photo fades in like any other). `SanityImage` and
  `ShotRequest` take a `portrait` prop that writes the attribute. Contact details have no photo.
- **How.** `flow.ts` puts `[data-flow-portrait]` in `SKIP`, so a portrait is never also a photo
  unit (no zoom, no `.flow-par` drift on the same element), then arms each one as `flow--portrait`.
  A card around it (a `PersonCard`'s `li`) still fades as one piece. `flow.css` draws the courses
  as a four-layer `mask` on the frame itself, driven by one registered number, `--pr`; a mask
  composes with the frame's own clip-path (the gable) and rounded corners, so the shapes in
  `shapes.css` are untouched and nothing in the layout moves. Never put it on the `.shape-slab`
  holder: a mask hides everything outside the box, the slab included.
- **Safety.** `--pr` rests at 1 (every course whole), so with the animation off (no `html.motion`
  under reduced motion, `?still` or no JS; tests that settle; a focused unit) the photo is simply
  there; the mask only exists while the class is on. Runs once per element, re-arms on every
  `astro:page-load` like the other units, and follows the first-screen rule: a portrait already on
  screen when the page arrives is left as it is (the leadership page's, at both widths today).
- **Both levels.** Unlike every other unit it runs at the same 600ms on calm pages too, since the
  people pages are calm. `tests/portrait-reveal.spec.ts` pins the reduced-motion, no-JS,
  first-screen and once-only states.

**Rule change.** The stone path's "one moving moment per page" (below) still holds for the stone
drawings (the mark build, the baptism ring, the walk). The flow layer is the page's general
movement and runs everywhere, at the calm level outside Home and the 404 (above).

**Keyboard focus shows at once (re-audit 2026-10-26).** A link reached by Tab before its unit had
risen sat at opacity 0 ("Back to the home page" on the 404 measured 0.00; Home's "Read more in What
we believe" stayed hidden 2.5s). Now any unit that holds focus drops its starting frame: the end of
`src/styles/flow.css` sets `animation: none` and `opacity: 1` on `:focus-within` for the flow units
and their line, brick and marker pieces, the first screen's hold, the stone `.reveal`s, the older
`[data-reveal]` sections and stagger-grid children, the Home hero's scroll fade and the laid mark.
`flow.ts` also lands the unit on `focusin` (and marks a `.reveal` `.in`, a `[data-reveal]`
`.is-visible`), so it does not replay once focus moves on. A new layer that hides something must
add itself to that rule. `tests/reaudit.spec.ts` tabs through `/404.html` and `/` with motion on and
fails on any focused element whose effective opacity (its own times its ancestors') is under 0.99.

## Photo break (2026-11-21)

The Photo break block (`photoBreakSection`, `PhotoBreakBlock.astro`, `builder-blocks.css`) opens as it
scrolls in: the frame starts as an inset rounded card (side margin = the page gutter, `--board-gutter`;
corners `--radius-card`) and widens to full bleed between `entry 10%` and `cover 45%` of the band's
crossing, animated as a `clip-path: inset(...)` so nothing reflows; the picture drifts from -5% to +5%
inside it over the whole crossing (`cover 0%` to `cover 100%`). Both follow one named view timeline on
the section (`view-timeline: --pbreak block`); the frame is `overflow: clip`, not `hidden`, because a
hidden box is a scroll container and a view timeline inside it would never move. CSS only, inside
`@supports (animation-timeline: view())` and `@media (prefers-reduced-motion: no-preference)` (rule 5:
no scroll library); without either, in print and under the tests' `settle` it is the settled state, full
bleed with square corners. The block carries `data-flow="off"`, so the flow layer's photo zoom never
fights it.

## "On this page" (2026-11-21; the sticky section nav, 2026-12-13)

`OnThisPage.astro` marks the heading you are reading with one IntersectionObserver (a line 30% down
the screen) plus a once-a-frame passive scroll check for jumps the observer cannot see. The rail's
open and close is a 220ms width and colour change, off with reduced motion. No scrolling of its own:
the links are plain anchors, and the site's `data-smooth-scroll` press listener glides them. Under
1024px the chip row's `top` follows the header (300ms, the header's own curve) and the current
chip is slid into view by scrolling the row sideways (smooth, instant under reduced motion); the
page's scroll is never touched. `HeadingLinks.astro`'s landing glow (1.6s gold tint behind a linked
heading) runs only under `prefers-reduced-motion: no-preference`.

## Section motion pass (2026-12-13)

Four more moments on the inner pages, all on the flow layer's terms (native scroll, transform and
opacity only, nothing hidden without `html.motion`, nothing on the first screen). Each borrows only
the motion of a Details reference, never its look or words. CSS in `src/styles/flow.css` ("Section
motion pass" and "Row peek"), scripts in `src/scripts/`.

- **Panels rise into place** (Fame Real Estate, https://www.details.so/inspo/fame-estate-j8ohhg). The
  floating dark panels (`surface-feature` and `surface-brick` sections on the porch pages:
  About, What we believe, Plan your visit) come up `--space-14` (56px) and open from 94% scale as they enter,
  scroll-scrubbed (`animation-timeline: view()`, `entry 0%` to `entry 85%`, origin top centre).
  Inside `@supports`; Firefox and calm pages show them still. Not used on the closing CTA band,
  whose full-bleed tint shows hard side edges when scaled.
- **Photo break steps** (PrimeAsia Leather, https://www.details.so/inspo/primeasialeather-y6rrvl).
  Three cream bands (`.pbreak__steps`, `aria-hidden`) lie over the top of the Photo break's
  photo and lift away one after another as it rises into view (`entry 0%` to `entry 80%` of the
  `--pbreak` timeline), so the photo arrives behind a stepped edge. `scaleY` only, inside the
  frame's `overflow: clip`. They come from the top and are gone before the caption at the bottom
  is on screen; a first draft rose from the bottom as the band left and covered the caption.
- **Verses ink in** (Andrea Diego Studio, https://www.details.so/inspo/andreadiego-879ivb, with the
  Details Vault resource text-reveal-02). A Bible verse's words start at 65% ink (4.5:1 or more on every ground; 15% until 2027-01-02, which
  nobody could read ahead in) and darken one after another as the verse crosses the screen (`cover 12%` to `cover 52%`, per-word ranges from
  `inkRange()` in `src/lib/text-reveal.ts`). Where scroll timelines are missing it plays once on a
  timer when the verse is 15% up the screen. Marked `data-text-reveal="verse"`: the Scripture
  block, the Prayer note's verse, a Quote block whose attribution is a reference (About's Psalm
  126:3), and on a rich text block a quoted paragraph followed by a reference (Next steps,
  Romans 10:9), found by `looksLikeVerse()`. Next steps' verse sits on the first screen at 375 and
  1280, so it only animates when the page is opened lower down.
- **Gospel lines rise** (Details Vault resource text-reveal-01). Each word slides up out of a mask
  (`clip-path`, not `overflow`, so descenders survive), staggered by `riseStagger()` (at most 900ms
  in all), once, when the passage is 28% up the screen. Marked `data-text-reveal="gospel"`: the
  Gospel column's lines, a long Quote block that is not a verse (What we believe, "The gospel,
  first"), and the long paragraph after a found verse (Next steps, "Know Jesus").

How the word reveals stay safe (`src/scripts/text-reveal.ts`): the full text is in the HTML and
nothing is hidden before the script runs; the words are split in place into spans inside the same
paragraph (the flow layer's own precedent), so a screen reader still reads one run of text; it
waits for the fonts, measures the paragraph, and puts the original nodes back if splitting changed
its height by more than 1px; a paragraph already on screen is left alone; links, buttons and
`aria-hidden` children are never split; nothing runs in `/preview`, so no stega string is ever split
or measured. The flow layer skips `[data-text-reveal]` and anything holding one, so a verse never
fades twice. Reduced motion, `?still`, print and no JS show every word at full ink.

## The history that gets built (2027-01-02)

About's history (`yearsBandSection`, `YearsBandBlock.astro`) replaced the sideways band of years
(2026-12-13): on a computer that left the lower half of the window empty for about five screens. Now
one brick drawing stands under the years and grows with them.

- **Three files.** `scripts/lib/history-parts.mjs` draws each part (a house, a wall, a flag) brick by
  brick; `npm run gen:history` writes them to `src/assets/brand/history/*.svg` (27 files, about 70 KB
  sent, 53 for the finished drawing alone, all lazy) with their boxes in `src/lib/history-parts.generated.ts`.
  `src/lib/history-scene.ts` says where each part stands, the years it is there, and how much of the
  drawing is in view at each stop. Parts go by **year**, never by place in the list, so the Studio's
  years can be added to, removed or reworded.
- **Who gets the pinned stage.** One media query in `porch.css` (64rem by 45rem, or 80rem by 40rem,
  `html.motion`, screen) sets `--yb-pinned: 1`, and the script reads that, so the rule is in one
  place. The stage pins under the header with `position: sticky`; each stop takes 38% of a window of
  the page's own scroll (1963 takes 1.75 times that, while the church goes up). No scroll library, no
  wheel listener, and the scroll is read only while the stage is on screen.
- **What moves.** The view glides (one transform), brick goes up course by course (`clip-path` in
  `steps()`), the rest is set in place. Only what is new at a stop is built; going back, or jumping
  past a stop, things are just there. Nothing moves on its own.
- **Keyboard and screen readers.** The years along the bottom are buttons (arrow keys, Home and End
  work too; each scrolls the page to its stop). All the words are one ordered list, always readable;
  the drawing is one image with one description.
- **Everyone else** (a phone, a short window, reduced motion, `?still`, no script, print) gets the
  finished drawing once and the list. A story over 680 letters has no room beside the drawing, so the
  block falls back to the same list for everyone, and the Studio warns about it beside the box.
- `tests/history-scene.spec.ts` holds all of it, the fit at five window sizes included.
- **Plan your visit's "Walk in with us" stops were left vertical** on purpose: they walk down a gold
  stepping-stone path, and the column is the path. Sideways would break the path and add a second
  moving moment to a page that already has the widening photo.

## The mailbox flag and the shelves (Leadership, 2027-01-02)

Two small motions, neither with a script. The brick mailbox beside the pastor's letter puts its flag up
0.9s after the page opens: the motion is CSS written **inside the SVG file** by `turns()` in
`scripts/lib/brick-scene.mjs`, so it runs in a plain `<img>` and its own media query leaves it out for
reduced motion. And each thing in the directory is set down on its shelf as the line comes up the page
(`ll-set-down` in `porch.css`, `animation-timeline: view()`, over by `cover 24%`, before the line is
well in sight). `?still`, print and a browser without scroll timelines show the shelves already set.
The flag belongs to the picture, not the page, so `?still` does not hold it: wait a second and a half
before photographing that page.

## Row peek (2026-12-13)

Studio375's awards list (Details, https://www.details.so/inspo/375-6cde99): with a mouse, a list row
that has a photo shows it in a small card beside the pointer while hovered, easing after the pointer
(a requestAnimationFrame lerp, 0.16 a frame; the card fades in and settles from 90% scale and a 2
degree tilt). Rows opt in with `data-peek="<image url>"`: News and notes' earlier notes (the cover)
and the Sermons list (the sermon's picture or its series art). Ministries is left out because its
cards already show their photos. `data-peek-subtle` gives a smaller, 85% card for rows that open a
modal, so it does not fight their pointer label; no row with a peek opens one today.

Rules (`src/scripts/row-peek.ts`): `(hover: hover) and (pointer: fine)` and `html.motion` only, and
mouse pointer events only, so touch, pens, reduced motion and no JS never see it. The system cursor
is never hidden. The card is `position: fixed` on `<body>`, outside `<main>` (no stacking trap from
view-transition names), `aria-hidden`, `alt=""`, `pointer-events: none`, and its image loads on the
first hover. It flips to the pointer's left near the right edge, and hides on scroll, on press and
before a page swap.

## The stone path (FBC Auburn, 2026-10-17)

Ported from the studio mockups' v3 motion pass (`motion.js`, `walk.js`). Files: `src/styles/motion.css`,
`src/scripts/motion.ts` (imported once by BaseLayout, re-run on `astro:page-load`), `src/components/motion/`
(`MarkBuild`, `BaptismGraphic`, `stones.ts`), `src/components/sections/StepsRail.astro` and
`WalkSection.astro`, `src/lib/walk-stops.ts`.

Nathan's rules, which every piece keeps: motion follows the scroll and never takes it over; transforms and opacity
only; one moving moment per page; the cross never rotates or tilts; reduced motion shows everything at rest.

- **The switch.** An inline script in BaseLayout's `<head>` adds `html.motion` unless the visitor prefers reduced
  motion or the address carries `?still`, and again after each View Transitions swap (the swap resets the class).
  Every hidden starting state is scoped to `html.motion`, so with no JS the page is the finished picture.
- **Reveals** (`class="reveal"`, placed with `--x --y --r --s`, staggered with `--d` and `--k`): pure CSS with
  `animation-timeline: view()` where supported (Chrome, Edge, Safari 26), an IntersectionObserver adding `.in`
  elsewhere. Used by the rail's icons and stones and the stone dividers; the icon cards and page icons can opt in with
  the same class.
- **The rail** (`stepsRailSection`): the site's one step connector, a 2px dashed light-navy line (`--step-dash-y`, auburn.css), runs down the icon column from each icon to the next and fills whatever height the text takes (2026-10-25, audit GD-M4; it was a winding laid-brick path that read as a worm). Every step sits on the same white card (2026-11-09; only step 1 had one before). The path ends at the church mark as its last stop, at the icon column's size (72px, 48px on a phone), which builds itself in story order beside the closing line.
- **The mark build** (`MarkBuild.astro`, 2026-10-24; redrawn 2026-12-13): once 45% of the round brick wall is on screen
  it is laid one brick at a time, bottom course first and back and forth like a mason, each brick dropping with weight
  and settling, 30 ms a brick (50 bricks in 10 courses), until the last course lands; then the mark gives one slow
  swell. Each brick is the raster mark clipped to that brick's outline and to the wall's circle (`mark-bricks.generated.ts`,
  `MARK_BRICKS` and `MARK_WALL`, from `npm run gen:mark`, which reads the outlines straight from `scripts/lib/auburn-mark.mjs`;
  re-run after `npm run logo`). The whole picture (mortar, ring, cream disc) shows when the last brick lands, so the finished
  picture is exactly the logo. Timer, not scroll-scrubbed: it plays once. Styles in `motion.css` (`.mark-lay`). In a
  text-and-picture band, pick
  text-and-picture band, pick
  "The church mark" under Picture (`imageTextSection.art = mark`); About uses it for "The story in our mark", where (a calm page) it shows finished; it is laid only on a full-motion page.
- **Baptism** (`BaptismGraphic.astro`, `art = baptism`): the green ring turns about 14 degrees across the scroll
  and the ripples swell; `#cross` is never transformed.
- **Background path** (redrawn 2027-01-02, `src/scripts/brick-trail.ts`): behind an inner page runs a faint brick
  path, two and a half bricks wide in running bond, led round the words. It was the mark's stepping stones, one every
  104px, which read as petals. The page is read once into a grid of taken squares (words, controls, pictures, dark
  panels), the cheapest way down that grid is worked out, and the courses that touch nothing are laid along it; a
  glimpse under nine courses is left out, and a phone (under 48rem) has no room for one at all. `BoardPageHead`, the steps rail and the walk ask for it with
  `data-bgpath-page`; it skips the page head and any `[data-no-bgpath]` section, and Home hides it. Its script is
  fetched when the page is idle and only on pages that ask. Every read comes before any write: never append inside the
  loop (each append once forced a page style recalculation, about 940ms per load on a phone, 2026-10-24). Put
  `data-object` on anything new it should walk round. `tests/brick-trail.spec.ts` holds it off the words.
- **Walk in with us** (`walkSection`): since 2026-10-24 a single column of stops down a gold stepping-stone path
  (the timeline's dashes), each stop beside its stone icon, picked in code from the stop's words
  (`src/lib/walk-stops.ts`; the schema has no icon field). No script of its own: the flow layer fades the stops up.
  The drawn stone-mosaic plan of the lot that used to pin beside the stops, and the IntersectionObserver that lit
  its route, were removed on every width (its labels were about 6px on a phone). Desktop caps the column at 46rem;
  below 768px the stone is 52px and 18vh of path runs between one stop's words and the next (phone polish).
- **Nav**: three tiny stones under the current page's link replace the underline.
- **Home's stone path** (board E, 2026-10-17; replaced the full-height ribbon): `src/components/home/StonePath.astro`
  inlines the generated mosaic (`stones.generated.ts`, from `npm run gen:stones`), one `<path class="hb-stone">`
  per stone in path order with `--i`. An inline script in `HomeHero.astro` adds `is-armed` before first paint and
  `is-laid` 350ms later; `home-board.css` then lands each stone 24ms after the last. The hidden state needs
  `html.motion` AND `is-armed`, so no JS, `?still` and reduced motion all show the finished path. Home has no rail
  or walk, so the background path does not run there. Cards that are links lift 4px on hover and focus
  (`.hb-lift`), not under reduced motion; the header's Sunday-note-to-logo swap is a short fade, off under reduced
  motion.

---

Cross-reference: `polish-layer.md` covers the non-animation visual layer (brand stripe, card-lift, surface-warm, reading-progress, sticky-header, paper-grain, print stylesheet).

## Footer play and the liquid arrow (2026-12-14)

Three Details ideas, all in `src/styles/footer-play.css` (imported by `auburn.css`) and `Footer.astro`. None needs a scroll gate: the two hover and motion ones use their own media queries, the photo is static.

- **Building photo (idea 5).** The photo is Site settings > Navigation > "Menu photo" (the red brick church; it was the old menu card's picture, unused since December 2026), cropped 4:5 by the Sanity CDN and shown beside the closing Sunday times from 48rem up. No photo set, no figure drawn. Phones skip it (the footer stays short); print hides it. A big cropped "Auburn" wordmark under the small print shipped with it and was removed the same day at Nathan's request.
- **The slow line (idea 13).** The Site settings tagline, repeated and drifting left on a 110s loop (`.sf-marquee`). Only the tagline: no tagline, no band. One copy is real text (a screen-reader-only `<p>` while the band moves); the twelve track copies are `aria-hidden`. It pauses while the pointer is over the words (`.sf-marquee__window:hover`, not the whole band, so Play resumes at once with the pointer still on the button) and from its own Pause button (`data-paused`, `aria-pressed`, wired by the small script at the foot of `Footer.astro`, re-bound on `astro:page-load`). With `prefers-reduced-motion: reduce` the track and button are not drawn and the tagline shows once, still. Print hides it.
- **The liquid arrow (idea 9).** On `main .btn-auburn` (not `.w-full`), only under `(hover: hover) and (pointer: fine)` and `(prefers-reduced-motion: no-preference)`: the button's own `::after` is a round arrow button, same fill and border as the pill (`background: inherit`), that slips out of its right end on hover with a small spring and stretch. It is the same element, so one target for a screen reader or a finger; touch, keyboard focus, reduced motion and the header, phone menu and footer buttons are unchanged. Nothing is added to the markup. A button with another link or button right after it has no arrow (it lay over the neighbour’s first letters, 2027-01-02), nor has one that only copies words (`.copy-words`, `CopyButton.astro`).
