// The name on a friend's page, run against the very script the page carries (src/scripts/
// invite-greeting.js). The name comes from a link anybody can write, so most of this list is hostile.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { inviteName } from './invite.ts';

const SCRIPT = readFileSync(new URL('../scripts/invite-greeting.js', import.meta.url), 'utf8');

interface Day {
  over: string;
  line?: string;
}

/** Open the page at `hash`, and say what the heading reads and what is left in the address. */
function open(
  hash: string,
  state: unknown = { index: 3, scrollX: 0, scrollY: 0 },
  days: Day[] = [],
) {
  const dates = days.map((d) => ({
    hidden: false,
    getAttribute: (name: string) => (name === 'data-over' ? d.over : (d.line ?? null)),
  }));
  const heading = {
    textContent: "You're invited.",
    hidden: false,
    getAttribute: () => 'would love to see you this Sunday.',
    replaceChildren(...parts: (string | { textContent: string })[]) {
      heading.textContent = parts.map((p) => (typeof p === 'string' ? p : p.textContent)).join('');
    },
    set innerHTML(_v: string) {
      throw new Error('the name must never be written as HTML');
    },
  };
  // The line on an event's own page (InvitedBy.astro), which is not there until somebody is named.
  const hello = {
    textContent: '',
    hidden: true,
    getAttribute: () => 'would love to see you there.',
    replaceChildren(...parts: (string | { textContent: string })[]) {
      hello.textContent = parts.map((p) => (typeof p === 'string' ? p : p.textContent)).join('');
    },
  };
  let loads = 0;
  const heard: (() => void)[] = [];
  const location = { hash, pathname: '/come/', search: '', reload: () => loads++ };
  const history = {
    state,
    replaceState(next: unknown, _t: string, url: string) {
      history.state = next;
      const at = url.indexOf('#');
      location.hash = at < 0 ? '' : url.slice(at);
    },
  };
  vm.runInNewContext(SCRIPT, {
    addEventListener: (what: string, run: () => void) => what === 'hashchange' && heard.push(run),
    location,
    history,
    document: {
      createElement: () => ({ className: '', textContent: '' }),
      querySelectorAll: (what: string) => (what === '[data-over]' ? dates : [heading, hello]),
    },
  });
  return {
    says: heading.textContent,
    hello: hello.hidden ? null : hello.textContent,
    hash: location.hash,
    state: history.state as never,
    shows: dates.findIndex((d) => !d.hidden),
    shown: dates.filter((d) => !d.hidden).length,
    /** Another link opened in the same tab; says how often the page was loaded again. */
    follow(next: string) {
      location.hash = next;
      for (const run of heard) run();
      return loads;
    },
  };
}

const PLAIN = "You're invited.";
const named = (n: string) => `${n} would love to see you this Sunday.`;

test('a plain first name is read, shown, and taken out of the address', () => {
  const r = open('#from=Ruth');
  assert.equal(r.says, named('Ruth'));
  assert.equal(r.hash, '', 'nothing that counts visits can see the name');
  assert.equal((r.state as { index: number }).index, 3, "the page transition's own state is kept");
});

test('an event’s own page says hello only when somebody is named', () => {
  assert.equal(open('#from=Ruth').hello, 'Ruth would love to see you there.');
  assert.equal(open('').hello, null);
  assert.equal(open('#from=%3Cb%3E').hello, null);
});

test('names people really have', () => {
  for (const name of [
    "O'Brien",
    'Mary Ann',
    'Jean-Luc',
    'José',
    'Zoë',
    'Ruth and Jim',
    'D’Andre',
    'Nguyễn',
  ])
    assert.equal(
      open(`#from=${encodeURIComponent(name)}`).says,
      named(name.replace(/'/g, '’')),
      name,
    );
});

test('a refresh, or Back, still knows the name', () => {
  const first = open('#from=Ruth');
  assert.equal(open('', first.state).says, named('Ruth'));
  assert.equal(open('', null).says, PLAIN);
});

test('the day shown is the first one that is not over', () => {
  const hour = 3_600_000;
  const at = (hours: number) => new Date(Date.now() + hours * hour).toISOString();
  const days = (...hours: number[]): Day[] => hours.map((h) => ({ over: at(h) }));
  assert.equal(open('', null, days(2, 170, 338)).shows, 0);
  assert.equal(open('', null, days(-2, 166, 334)).shows, 1, 'this Sunday is over: next Sunday');
  const stale = open('', null, days(-400, -200, -30));
  assert.equal(stale.shows, 2, 'an old copy of the page shows its last date, never nothing');
  assert.equal(stale.shown, 1);
  const later = 'would love to see you on Sunday, January 10.';
  const r = open('#from=Ruth', null, [{ over: at(5), line: later }]);
  assert.equal(r.says, `Ruth ${later}`, 'a Sunday that is called off changes the words too');
});

const HOSTILE = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  'Ruth<b>',
  '"><svg onload=alert(1)>',
  'javascript:alert(1)',
  'http://bad.example',
  'bad.example',
  'Ruth: call 513 555 0100',
  '5135550100',
  'Ruth@example.com',
  'Ruth\nYour account is locked',
  'Ruth\u202Eevil',
  'Ruth\u0000',
  'Ruth\u200B',
  '😀',
  '-Ruth',
  "'",
  '   ',
  '',
  '{{name}}',
  '${7*7}',
  'A'.repeat(25),
  'Ruth would like you to send money',
  '%',
];

test('anything else is ignored, and comes off the address too', () => {
  for (const bad of HOSTILE) {
    const r = open(`#from=${encodeURIComponent(bad)}`);
    assert.equal(r.says, PLAIN, JSON.stringify(bad));
    assert.equal(r.hash, '', JSON.stringify(bad));
  }
  // Not even decodable, and two that only look like the parameter.
  assert.equal(open('#from=%E0%A4%A').says, PLAIN);
  assert.equal(open('#from=%E0%A4%A').hash, '');
  assert.equal(open('#coming').hash, '#coming', 'other links into a page are left alone');
  assert.equal(open('#FROM=Ruth').says, PLAIN);
  assert.equal(open('', { invitedBy: '<b>x</b>' }).says, PLAIN, 'the kept name is checked again');
  assert.equal(open('', 'text').says, PLAIN);
});

test('the member’s page and the friend’s page hold the same rule', () => {
  for (const raw of [
    ...HOSTILE,
    'Ruth',
    "O'Brien",
    'Mary  Ann',
    ' Ruth ',
    'José',
    'A'.repeat(24),
  ]) {
    const page = open(`#from=${encodeURIComponent(raw)}`).says;
    const name = inviteName(raw);
    assert.equal(page, name ? named(name.replace(/'/g, '’')) : PLAIN, JSON.stringify(raw));
  }
});

test('a second invitation in the same tab loads the page again; any other ending does not', () => {
  assert.equal(open('#from=Ruth').follow('#from=Bob'), 1);
  assert.equal(open('#from=Ruth').follow('#main'), 0);
});
