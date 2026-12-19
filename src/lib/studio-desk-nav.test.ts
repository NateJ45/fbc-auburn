// Safe to edit by hand
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  OVERVIEW_PANE,
  backLinkFor,
  parseIntentGroup,
  tableForType,
  breadcrumbText,
  deskGroups,
  deskPath,
  deskRedirect,
  groupId,
  sidebarTarget,
} from './studio-desk-nav.ts';

describe('deskGroups', () => {
  it('reads the groups after /structure/', () => {
    assert.deepEqual(deskGroups('/studio/structure/sermons;sermon;abc,view=edit'), [
      'sermons',
      'sermon',
      'abc,view=edit',
    ]);
  });
  it('bare Content has no groups', () => {
    assert.deepEqual(deskGroups('/studio/structure'), []);
    assert.deepEqual(deskGroups('/studio/structure/'), []);
  });
  it('works for a hash-routed address and a decoded one', () => {
    assert.deepEqual(deskGroups('/studio/structure/pages%3Bpage'), ['pages', 'page']);
  });
  it('is null outside Content', () => {
    assert.equal(deskGroups('/studio/home'), null);
    assert.equal(deskGroups('/studio/presentation/x'), null);
  });
});

describe('groupId', () => {
  it('drops settings, siblings and the edit marker', () => {
    assert.equal(groupId('abc,view=edit'), 'abc');
    assert.equal(groupId('abc|def'), 'abc');
    assert.equal(groupId('__edit__abc'), 'abc');
  });
});

describe('deskRedirect', () => {
  it('sends bare Content to the overview', () => {
    assert.deepEqual(deskRedirect([]), [OVERVIEW_PANE]);
  });
  it('sends a folder on its own to its main table', () => {
    assert.deepEqual(deskRedirect(['sermons']), ['sermons', 'sermon']);
    assert.deepEqual(deskRedirect(['pages']), ['pages', 'page']);
    assert.deepEqual(deskRedirect(['content']), ['content', 'announcement']);
    assert.deepEqual(deskRedirect(['journal']), ['journal', 'journalEntry']);
  });
  it('leaves everything else alone', () => {
    assert.equal(deskRedirect(['sermons', 'sermonSeries']), null);
    assert.equal(deskRedirect(['events']), null);
    assert.equal(deskRedirect(['siteSettings']), null);
    assert.equal(deskRedirect(['sermons,view=x']), null);
    assert.equal(deskRedirect([OVERVIEW_PANE]), null);
  });
});

describe('deskPath and sidebarTarget', () => {
  it('builds the address', () => {
    assert.equal(deskPath('/studio', ['sermons', 'sermon']), '/studio/structure/sermons;sermon');
    assert.equal(deskPath('/studio/', []), '/studio/structure');
  });
  it('opens a folder at its table, anything else as it is', () => {
    assert.equal(sidebarTarget('sermons'), 'sermons;sermon');
    assert.equal(sidebarTarget('events'), 'events');
  });
});

describe('backLinkFor', () => {
  it('names the table a document was opened from', () => {
    assert.deepEqual(backLinkFor(['sermons', 'sermon', 'abc'], 3), {
      label: 'Sermons',
      groups: ['sermons', 'sermon'],
    });
    assert.deepEqual(backLinkFor(['content', 'announcement', 'n1,view=edit'], 3), {
      label: 'Notices',
      groups: ['content', 'announcement'],
    });
  });
  it('a document straight under a folder goes back to the folder', () => {
    assert.deepEqual(backLinkFor(['sermons', 'sermonsPage'], 2), {
      label: 'Sermons',
      groups: ['sermons'],
    });
  });
  it('a document at the top goes back to Content', () => {
    assert.deepEqual(backLinkFor(['siteSettings'], 1), { label: 'Content', groups: [] });
  });
  it('an unknown list says Back, and a missing pane gives nothing', () => {
    assert.equal(backLinkFor(['mystery', 'x'], 2)?.label, 'Back');
    assert.equal(backLinkFor(['sermons'], 0), null);
    assert.equal(backLinkFor(['sermons'], 4), null);
  });
});

describe('a document opened by intent (E3)', () => {
  it('goes back to its own table, named for the type', () => {
    assert.deepEqual(backLinkFor(['__edit__abc,type=sermon'], 1), {
      label: 'Sermons',
      groups: ['sermons', 'sermon'],
    });
    assert.deepEqual(backLinkFor(['__edit__abc,type=page'], 1), {
      label: 'Pages',
      groups: ['pages', 'page'],
    });
    assert.deepEqual(backLinkFor(['__edit__abc,type=event'], 1), {
      label: 'Events',
      groups: ['events'],
    });
    assert.equal(backLinkFor(['__edit__abc,type=announcement'], 1)?.label, 'Notices');
  });
  it('falls back to the document type, then to Content', () => {
    assert.equal(backLinkFor(['__edit__abc'], 1, 'sermon')?.label, 'Sermons');
    assert.deepEqual(backLinkFor(['__edit__abc,type=mystery'], 1), {
      label: 'Content',
      groups: [],
    });
  });
  it('reads the id and type', () => {
    assert.deepEqual(parseIntentGroup('__edit__abc,type=sermon,view=edit'), {
      id: 'abc',
      type: 'sermon',
    });
    assert.equal(parseIntentGroup('abc,type=sermon'), null);
    assert.deepEqual(tableForType('person'), ['people', 'person']);
    assert.equal(tableForType('siteSettings'), null);
  });
});

describe('breadcrumbText', () => {
  it('reads as a trail', () => {
    assert.equal(
      breadcrumbText({ label: 'Sermons', groups: [] }, 'Easter morning'),
      'Sermons / Easter morning',
    );
    assert.equal(breadcrumbText(null, '  '), 'Untitled');
  });
});

// Round 2 (R5): an address Content does not know goes to the overview.
import { unknownPaneRedirect } from './studio-desk-nav.ts';

describe('unknownPaneRedirect', () => {
  const types = new Set(['sermon', 'homePage']);
  const isType = (n: string) => types.has(n);
  it('sends an unknown first pane to the overview', () => {
    assert.deepEqual(unknownPaneRedirect(['staff'], isType), [OVERVIEW_PANE]);
    assert.deepEqual(unknownPaneRedirect(['nope', 'sermon'], isType), [OVERVIEW_PANE]);
  });
  it('leaves every real address alone', () => {
    assert.equal(unknownPaneRedirect([], isType), null);
    assert.equal(unknownPaneRedirect(['sermons', 'sermon'], isType), null);
    assert.equal(unknownPaneRedirect(['people', 'person'], isType), null);
    assert.equal(unknownPaneRedirect(['overview'], isType), null);
    assert.equal(unknownPaneRedirect(['sermon'], isType), null); // a document type's own list
    assert.equal(unknownPaneRedirect(['homePage', 'homePage'], isType), null);
    assert.equal(unknownPaneRedirect(['__edit__abc,type=sermon'], isType), null);
    // Sanity 7 shows this while it looks for the document's list: redirecting here lost the click.
    assert.equal(unknownPaneRedirect(['__resolve__abc,type=sermon'], isType), null);
    assert.equal(unknownPaneRedirect(['church-at-a-glance'], isType), null);
    assert.equal(unknownPaneRedirect(['sermons,view=x'], isType), null);
  });
});
