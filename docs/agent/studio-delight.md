# Studio: small moments in our own tools

Auburn only (not a PORTABLE file; `studio-kit.md` is, so this lives here). Added 2026-12-13.

`src/sanity/ui/delight.tsx` holds the motion for the tools we built (Home, Inbox, Contacts, the rota, the bell). It never
touches Sanity's own forms, field lists, publish bar or navigation. Every moment is transform and opacity only, uses the
`MOTION` steps in `src/sanity/ui/surface.ts` (150 to 400ms), takes colours from the Studio theme tokens (`INK`), never
holds up a click, and is switched off entirely under prefers-reduced-motion.

- **Home's greeting** rises in word by word once per browser tab session (`sessionStorage` key
  `auburn-home-greeted`), the motion of the Details Vault resource text-reveal-01 (words mode) rebuilt in React and
  CSS with no GSAP. Screen readers get the plain sentence. Under it sits the site's verse (Site settings, "Footer: the
  verse") when one is typed; nothing shows when it is empty.
- **Setup checklist**: a box that turns done while Home is open pops and its tick fades in.
- **Counts** (Inbox views and kinds, Contacts stages, the bell's badge) roll to the new number with `RollingNumber`.
  The old number is aria-hidden while it leaves and nothing is aria-live, so a count is read once, when reached.
- **The bell** swings once and its badge pops when the unread count goes up, never for the first reading of a visit.
- **Sliding pill**: the Inbox views and kinds, the Contacts stage and tag chips and the rota's service chips share one
  highlight that slides to the pressed chip. A group opts in with `data-pill` (its chips' own pressed background
  steps aside) and a `SlidingPill` inside it.
- **Reading panes**: an Inbox item or contact card opening beside the list slides in a little; Back and Escape put
  focus back on its row. The rota's Sunday quick look is in `docs/agent/studio-rota.md`.
- **Round 2** (2026-12-13): Home's setup checklist steps open in place and fold into a "Setup complete" chip when
  all are done (`studio-home-cards.md`); the Inbox has time headings, Reply and Done on hover or keyboard focus, and a
  five-second Undo toast after Mark done that writes nothing until it goes (`studio-inbox.md`); the bell has Unread and
  All tabs on the sliding pill and the same time headings (`studio-shell.md`). Same tokens, same reduced-motion rule.

- **Moving between screens** (2026-12-19, `src/sanity/ui/screenMotion.tsx`): `<ScreenMotion>` wraps the shell, catches a
  plain click on any link that stays in the Studio, and presses it again inside a browser View Transition, so the screen
  fades and lifts while the menu and bar stay still. Words marked `data-morph` (a table row's title, a calendar chip's)
  grow into the top bar's title (`data-morph-doc`). `withMotion(go)` does the same for code that navigates (the command
  palette). React's own `<ViewTransition>` cannot do this: Sanity's router updates synchronously. Off under reduced
  motion and in browsers without View Transitions; the old screen waits at most 140ms for the title.
