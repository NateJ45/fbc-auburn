// Safe to edit by hand
// =============================================================================
// Two-column document editor: which field goes where (FBC Auburn, 2026-12-12)
// =============================================================================
// On a wide editor pane the Studio lays a document out the way Shopify, Kajabi
// and Etsy admin editors do: the writing on the left, small setting cards on
// the right. This file is the pure rule; the per-type mapping lives in
// src/sanity/editor/layout.ts and the React side in src/sanity/editor/.
//
// Given the field names Sanity is showing right now (already filtered by the
// selected field group tab, hidden fields left out) and a type's card mapping,
// planEditorLayout() returns the left column in schema order and the right
// column as cards in a fixed order. It never changes a field or its data; it
// only says where each one is drawn.
// =============================================================================

export type EditorCard = 'status' | 'web' | 'image' | 'organize' | 'google';

/** The right column's cards, top to bottom. */
export const CARD_ORDER: readonly EditorCard[] = ['status', 'web', 'image', 'organize', 'google'];

/** The small heading on each card. */
export const CARD_TITLES: Record<EditorCard, string> = {
  status: 'Status',
  web: 'Web address',
  image: 'Image',
  organize: 'Organize',
  google: 'Google',
};

/** One type's mapping: the field (or fieldset) names each card holds, in the order drawn. */
export type EditorLayoutConfig = Partial<Record<EditorCard, readonly string[]>>;

export interface EditorLayout {
  /** Left column, in the order Sanity gave the fields (schema order). */
  main: string[];
  /** Right column cards, in CARD_ORDER, each with the fields present right now. */
  side: { card: EditorCard; fields: string[] }[];
  /**
   * Whether two columns make sense for what is showing: there is writing for the
   * left AND at least one field for a right card. A tab that holds only Google
   * fields, or only "Repeats" fields, stays one column, exactly as Sanity draws it.
   */
  twoColumn: boolean;
}

/**
 * Split the visible field names into the left column and the right-column cards.
 * The Status card is always listed (it shows the Live/Draft pill even with no
 * fields of its own); every other card is listed only when it has a field here.
 */
export function planEditorLayout(
  fieldNames: readonly string[],
  config: EditorLayoutConfig,
): EditorLayout {
  const present = new Set(fieldNames);
  const placed = new Set<string>();
  const side: EditorLayout['side'] = [];

  for (const card of CARD_ORDER) {
    const fields = (config[card] ?? []).filter((name) => present.has(name) && !placed.has(name));
    fields.forEach((name) => placed.add(name));
    if (card === 'status' || fields.length > 0) side.push({ card, fields });
  }

  const main = fieldNames.filter((name) => !placed.has(name));
  const sideFieldCount = side.reduce((sum, c) => sum + c.fields.length, 0);
  return { main, side, twoColumn: main.length > 0 && sideFieldCount > 0 };
}

/**
 * Whether the editor pane is wide enough for two columns, in CSS pixels of the
 * pane's own content width (never the window: the desk has other panes beside it).
 */
export const TWO_COLUMN_MIN_WIDTH = 1000;
export const isWideEnough = (paneWidth: number): boolean => paneWidth >= TWO_COLUMN_MIN_WIDTH;
