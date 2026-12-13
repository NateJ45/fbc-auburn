# Inner pages: one idea per page (2026-12-13)

Status: **decided 2026-12-13: A, with B's interactive moments.** Nothing here touches `src/`, the brand config or Sanity.

## The problem

Twelve of the fourteen inner pages share one shape (see `audit/index.html`, live site screenshots at
1280 and 375 taken 2026-12-13):

1. a cream hero: small brick label, big Young Serif title on the left, one line, a small brick figure on the right;
2. a cream band with a heading on the left and the content on the right;
3. the brown link stack and footer.

Only Home, About, Plan your visit and What we believe step outside it, and even they open the same way.
Prayer, Contact, Give, Pastoral care, Events, Leadership, Next steps and Bulletin change their words but
never their shape. Watch and Sermons are the same page. The brand (brick path, stones, auburn and brown) is
strong on Home and thin everywhere else.

Bug found on the way: on Contact the "Prefer email? / Or call / Or text" rows under the form are so faint
they read as switched off. Fix it whatever direction is chosen.

## The rule for every page

Each page gets **one device of its own**, tied to the reason someone opened it, that no other page uses.
The rest of the page stays calm and on the house grammar (light only, one call to action, brown and
auburn, Young Serif and Familjen Grotesk, bricks as the motif). A device is a layout or an interaction, never
decoration: no glow, sparkles, emoji icons or stock strangers.

## The flow rule (Nathan, 2026-12-13)

Sections run into each other; no hard separation lines. References: the Markopolo landing page (its
landscape photo fades straight into the next section) and Beside v3 (one white ground, sections parted only by
space, thin arcs running across the section edges), both on saaspo.com/pages. For Auburn that means:

1. **One ground per page.** No full-width tinted bands with hard edges. Where the tone shifts, it is a long
   gradient (cream to soft cream and back over a few hundred pixels).
2. **Dark moments float.** A brown passage is a rounded panel sitting on the ground (`.float-dark`, radius
   about 28px, 20px on phones), never an edge-to-edge band.
3. **No rules or dividers.** Space does the separating. The running-bond brick wall above the footer goes;
   the page fades into the brown footer instead (`.foot-fade`).
4. **A thread through the page.** A faint brick trail (`.trail`, dashed auburn at 10% opacity) runs behind
   the whole page and crosses every section boundary. On the live site this is the motion layer's background
   path, hidden on inner pages today (`board.css`; `docs/PENDING.md`, "Inner pages are on board E's
   grammar"); this brings it back.

Both directions follow it. In the mockups it lives in `mock.css` under `FLOW`.

## References and what each lends

| Reference                                                         | What we take                                                                                              | What we leave                 |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------- |
| House of Honey, contact (details.so/inspo/houseofhoney-d8c48e)    | Split panel: a dark half that says something human, a light half that holds the form; a sign-off under it | Pink, luxury tone             |
| Radical Face, signup (details.so/inspo/radicalface-j4r6hi)        | A signature and a short quote sitting above a very small form                                             | Black page, condensed caps    |
| Waka Waka, contact (Mobbin section b56359af)                      | One large portrait beside a few plain facts                                                               | Monochrome portrait treatment |
| Samara, how it works (Mobbin section 001f0854)                    | A spine down the middle with steps and photos alternating sides                                           | Product renders               |
| Shade and Runway, onboarding (Mobbin sections 6a577754, bcbe23c6) | A horizontal timeline with the current step lit                                                           | SaaS card styling             |
| nixoncreativestudio.com/contact                                   | A form that answers back: one question at a time, answers filling in beside it, local time shown          | The phone frame, the indigo   |

Anti-references: generic church templates (hero photo, three icon cards, a form), and the current inner
pages.

## The two directions

Both are shown on the same three pages: Prayer (quiet, private), Contact (practical) and Plan your visit
(long, the page that turns searches into Sundays).

**A. Letters from the porch** (`a-prayer.html`, `a-contact.html`, `a-visit.html`). Editorial and personal.
Each page reads like something Pastor Jacob handed you. Prayer is a split page: a dark brown half with a
verse and a line from Jacob, and a paper note where the form fields are ruled lines, signed off at the bottom.
Contact leads with a large portrait of Jacob and three big doors (call, text, write) with the local time and
when he usually answers. Plan your visit is a Sunday morning told down a spine, times on one side, photos and
small brick drawings on the other. Rejects: interaction for its own sake; anything that feels like an app.

**B. A guide that answers back** (`b-prayer.html`, `b-contact.html`, `b-visit.html`). Interactive, like the
studio's own contact page. Prayer asks one gentle question at a time while a brick path beside it shows
exactly who will read the request and what happens next, changing as you tick the boxes. Contact opens with
"What do you need?" and four choices; each one shows the single best way to reach the church. Plan your visit
is a Sunday clock you can step through (arrive, Life Groups, coffee, worship, after), with the picture and
words changing at each stop. Rejects: long reading pages; anything that looks like a printed handout.

## What carries over to the other pages, whichever is picked

| Page          | Device (A)                                             | Device (B)                                         |
| ------------- | ------------------------------------------------------ | -------------------------------------------------- |
| Give          | "Where a gift goes" as a handwritten ledger            | A slider that shows what a gift does in a month    |
| Watch         | A darker cinema band with this Sunday's sermon         | "Live in" countdown to 11:00                       |
| Leadership    | A letter from Jacob with portrait and sign-off         | Tap a face, read that person's note                |
| Events        | A church noticeboard of pinned cards                   | A week strip you scrub through                     |
| Next steps    | A stepping-stone path, one stone per step              | "Where are you?" picker that lights the next stone |
| Pastoral care | A quiet card, "If it is the middle of the night" first | "What has happened?" chooser                       |
| Bulletin      | A folded paper bulletin                                | Same, with today's line lit                        |

## How it is built afterwards

New hero variants and blocks in the page builder, so Jacob keeps editing the words. Each block gets its
styleguide fixture and thumbnail (rule in `CLAUDE.md`, "Design flow and authoring kit"). Blocks carry no
colour field (rule 9); a floating dark panel uses the existing `look` option. The flow rule changes how every section meets the next (the section surfaces in `auburn.css` and `board.css`), so it lands first, on its own PR, before any page device; DESIGN.md is updated in the same PR. Phone first, measured at 375.

## Decision

2026-12-13, Nathan: **A, Letters from the porch, as the base, with B's interactivity folded in** ("A probably makes most sense but I do like B's interactivity"). The A mockups now carry it: Prayer's "What happens to your request" steps follow the boxes ticked on the note (the church-family and call steps stay faint until chosen), and Plan your visit's spine lights each stop as it reaches the middle of the screen while a small clock follows you and turns to that stop's time. Contact stays A as drawn (live local time); B's "What do you need?" chooser is not used there because Pastoral care already has it.

Carry forward: the flow rule first, on its own PR (section surfaces in `auburn.css` and `board.css`, the footer fade, the background brick trail back on inner pages, DESIGN.md). Then Prayer, Contact and Plan your visit as new page-builder blocks, then the other pages in groups, each with one A-style device and at most one interactive moment from B where it helps the visitor, never for its own sake.
