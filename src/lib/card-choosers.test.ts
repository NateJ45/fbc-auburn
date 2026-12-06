// Safe to edit by hand
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARD_CHOOSERS, ROWS_MIN_CARDS, cardChooser, cardsAsRows } from './card-choosers.ts';

test('a block named in the map has a panel heading, any other block has none', () => {
  assert.equal(cardChooser('pc-care'), CARD_CHOOSERS['pc-care']);
  assert.equal(cardChooser('home-other-ways'), undefined);
  assert.equal(cardChooser(undefined), undefined);
});

test('five or more cards are phone rows, fewer are not, and the Brick wall look never is', () => {
  assert.equal(cardsAsRows(ROWS_MIN_CARDS), true);
  assert.equal(cardsAsRows(ROWS_MIN_CARDS - 1), false);
  assert.equal(cardsAsRows(9), true);
  assert.equal(cardsAsRows(9, true), false);
});
