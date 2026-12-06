// Safe to edit by hand
// =============================================================================
// Which Cards with stone icons blocks open with a "what do you need?" choice panel
// (UX upgrade, PR D, 2026-12-06)
// =============================================================================
// The panel is a row of jump links, one per card, drawn above the cards by IconCards.astro. It is
// switched on from code, by the block's own `_key`, so there is no Studio field to move or remove
// (rule 1) and no content to rewrite. Pastoral care's "When life happens" is the first: a visitor
// who comes with one need (a hospital stay, a funeral, a hand with groceries) sees every need in one
// glance and taps the one that is theirs.
//
// TODO (docs/PENDING.md, 1zt4b): the church confirms the panel's wording, and a later pass can
// turn this map into a Studio switch on the block when a second page wants one.
// =============================================================================

/** Block `_key` to the panel's heading. */
export const CARD_CHOOSERS: Readonly<Record<string, string>> = {
  'pc-care': 'What do you need?',
};

/** The panel's heading for a block, or undefined when the block has none. */
export function cardChooser(key: string | undefined): string | undefined {
  return key ? CARD_CHOOSERS[key] : undefined;
}

/** A card list this long reads better as rows on a phone (a title and a "More" disclosure). */
export const ROWS_MIN_CARDS = 5;

/** Whether `count` cards (not the Brick wall look) draw as phone rows. */
export function cardsAsRows(count: number, bricks = false): boolean {
  return !bricks && count >= ROWS_MIN_CARDS;
}
