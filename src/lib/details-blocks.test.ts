// Safe to edit by hand
// scaffold-file: porch-pages
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  directionsUrl,
  drawableCards,
  drawablePhotos,
  drawableStops,
  drawsNothing,
  GALLERY_MAX,
  panelButtonLabel,
  STACK_MAX,
  TRAVEL_MAX,
  travelUnit,
  withoutEmptyDetails,
} from './details-blocks.ts';

const photo = { asset: { _ref: 'image-abc-10x10-jpg' }, alt: 'x' };

describe('travel stops', () => {
  it('needs a place and whole minutes from 1 to 240', () => {
    const rows = drawableStops([
      { place: 'Fairfield', minutes: 12 },
      { place: '', minutes: 5 },
      { place: 'Nowhere' },
      { place: 'Too far', minutes: 241 },
      { place: 'Zero', minutes: 0 },
      { place: 'Not a number', minutes: Number.NaN },
    ]);
    assert.deepEqual(
      rows.map((r) => r.place),
      ['Fairfield'],
    );
  });
  it('keeps at most six', () => {
    const many = Array.from({ length: 9 }, (_, i) => ({ place: `P${i}`, minutes: i + 1 }));
    assert.equal(drawableStops(many).length, TRAVEL_MAX);
  });
  it('says drive unless the mode is walk', () => {
    assert.equal(travelUnit('walk'), 'min walk');
    assert.equal(travelUnit('drive'), 'min drive');
    assert.equal(travelUnit(undefined), 'min drive');
  });
  it('builds a directions link from the typed place, and none without an address', () => {
    const url = directionsUrl('Fairfield, OH', '1 Test Road, Hamilton, OH', 'walk');
    assert.ok(url?.startsWith('https://www.google.com/maps/dir/?'));
    const p = new URL(url ?? '').searchParams;
    assert.equal(p.get('origin'), 'Fairfield, OH');
    assert.equal(p.get('destination'), '1 Test Road, Hamilton, OH');
    assert.equal(p.get('travelmode'), 'walking');
    assert.equal(directionsUrl('Fairfield', ''), null);
    assert.equal(directionsUrl('', '1 Test Road'), null);
  });
});

describe('cards and photos', () => {
  it('a card needs a title, and at most eight', () => {
    assert.equal(drawableCards([{ title: ' ' }, { text: 'no title' }]).length, 0);
    const many = Array.from({ length: 12 }, (_, i) => ({ title: `T${i}` }));
    assert.equal(drawableCards(many).length, STACK_MAX);
  });
  it('a gallery photo needs a picture, and at most sixteen', () => {
    assert.equal(drawablePhotos([{ alt: 'no asset' }, null]).length, 0);
    assert.equal(drawablePhotos(Array.from({ length: 30 }, () => photo)).length, GALLERY_MAX);
  });
});

describe('empty blocks', () => {
  it('draw nothing and are dropped', () => {
    assert.equal(drawsNothing({ _type: 'photoGrowSection', image: {} }), true);
    assert.equal(drawsNothing({ _type: 'photoGrowSection', image: photo }), false);
    assert.equal(drawsNothing({ _type: 'travelTimeSection', items: [] }), true);
    assert.equal(drawsNothing({ _type: 'stackedCardsSection' }), true);
    assert.equal(drawsNothing({ _type: 'pewNotesSection', items: [{ quote: 'q' }] }), true);
    assert.equal(
      drawsNothing({ _type: 'pewNotesSection', items: [{ quote: 'q', name: 'Ann' }] }),
      false,
    );
    assert.equal(drawsNothing({ _type: 'circleGallerySection', images: [] }), true);
    assert.equal(drawsNothing({ _type: 'contactPanelSection' }), true);
    assert.equal(drawsNothing({ _type: 'contactPanelSection', form: { _id: 'f' } }), false);
    assert.equal(drawsNothing({ _type: 'heroSection' }), false);
  });
  it('withoutEmptyDetails keeps every other block', () => {
    const list = [{ _type: 'heroSection' }, { _type: 'travelTimeSection' }];
    assert.deepEqual(withoutEmptyDetails(list), [{ _type: 'heroSection' }]);
  });
  it('the panel button reads Get in touch by default', () => {
    assert.equal(panelButtonLabel(''), 'Get in touch');
    assert.equal(panelButtonLabel('Write to us'), 'Write to us');
  });
});
