# 2027-01-02: Leadership is built for people's faces

The drawings that stood in for people (a mailbox, a lectern, a ladder, a van) are gone: this page is led by the church's own faces. The letter stays exactly as it was, stamp included, and everything else on the page is now made for portraits. The pastor's is the largest picture, over his name and beside his letter. Everybody else has one size, upright, with the name, the role and what to ask them about under it: four across beside the heading on a desktop, two on a tablet, and on a phone the face at the left with the words at its right.

Until a portrait arrives there is no picture at all. No drawing, no initials, and never a stranger's face beside a real name: the name set large between thin rules is the page. Adding a photo to somebody's person card is the only step, and it moves that one person up among the portraits, so they can come in one at a time. `/styleguide/leadership/` shows all three states with invented names and the example faces already in the repo.

Gone with the drawings: eight pictures, `scripts/lib/people-pictures.mjs`, and the person card's "Small drawing" (no card ever held one). New: `PersonPortrait.astro` and `PersonNote.astro`. Notes in `docs/agent/sanity.md`, `shapes.md` and `animation.md`. A short clip in place of the pastor's portrait waits for the shared photo-or-clip slot.
