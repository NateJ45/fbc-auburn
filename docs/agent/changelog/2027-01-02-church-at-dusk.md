## 2027-01-02: the church at dusk, a second way to open Home

Home opens on a stock photo of another congregation, with a stock film over it, under a "Photo needed"
sign. That photo is the first thing `npm run launch:check` says must go. There is now a second opening
that needs no photograph of anybody: the church's own building at dusk.

- **The choice.** Studio > Home > Opening banner > Pictures > **What is behind the welcome?** "A photo or
  a film" (today's, and the default) or "The church at dusk, lights on", each with a small picture. With
  the drawing chosen the photo and both film boxes are put away, not emptied. Nothing on the site changes
  until somebody picks it.
- **What it shows.** The same building as on Ministries, in evening colors, with the same groups in the
  same windows: each lit window is a group the church has. With no groups to show, the lights are on and
  nobody is in them. A grown-up and a child are on their way in, and somebody at the door has a hand up.
- **The moment.** The windows come on one after another, the doors open, and the light reaches "Come as
  you are." Once, in under a second and a half. The words and both buttons are there from the first paint
  and never move. No script. With reduced motion, no script or no animation it is all simply on.
- **Weight.** No film and no photo is downloaded at all. The drawing is about 7 KB of the page once
  compressed.
- **How it stands.** The drawing takes the height the words leave, so its ground line is always right
  above them, its steeple always below the menu, and the light always falls across them. The sky and the
  lot run to both edges of any screen. Checked at 320, 375, 768, 1024, 1280, 1440, 1920 and 2560.
- **Files.** `home/ChurchAtDusk.astro`, `styles/home-hero-dusk.css`, `roomsAtDusk()` and `treeline()` in
  `lib/church-front.ts`. `ChurchWindows.astro` takes `picture` (no names, no links) and its colors are now
  variables; Ministries draws exactly as before. `/styleguide/home-dusk/` is the fixed page that
  `tests/home-dusk.spec.ts` checks.

Found on the way, for both openings:

- **Home on paper.** Half of the first printed sheet was blank. It now starts with the welcome and has the
  whole week on it.
- **The opening takes the page's full column.** Its width came from the length of the words, so a shorter
  line stood a few pixels off the logo above it.
- **The launch check** no longer counts the stock photo saved under the drawing, and neither does the
  Studio's checklist.
