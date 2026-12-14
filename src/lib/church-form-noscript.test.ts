// A church form posted without JavaScript (2026-12-13): /api/form/ rebuilds the script's answers
// from the plain post (rawFromFields) and sends the visitor back to the page (noScriptReturn).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  noScriptReturn,
  normalizeForm,
  rawFromFields,
  validateFormSubmission,
  type ChurchForm,
} from './church-form.ts';

const form = normalizeForm({
  _id: 'form-help',
  title: 'Sign up to help',
  recipient: 'office',
  allowAnonymous: true,
  questions: [
    {
      label: 'Which would you like to help with?',
      kind: 'select',
      options: ['Greeting', 'Kitchen'],
      required: true,
    },
    { label: 'Anything else?', kind: 'textarea' },
    { label: 'I am over 18', kind: 'checkbox' },
    { _type: 'formTickQuestion', label: 'Which Sundays?', options: ['First', 'Second', 'Third'] },
  ],
}) as ChurchForm;

const post = (pairs: [string, string][]) => new URLSearchParams(pairs);

describe('rawFromFields', () => {
  it('reads a radio chip as its words, a toggle chip as yes or no, tick chips as a list', () => {
    const raw = rawFromFields(
      form,
      post([
        ['formId', 'form-help'],
        ['name', 'Ann'],
        ['email', 'ann@example.org'],
        ['q0', 'Kitchen'],
        ['q1', 'Hello'],
        ['q2', 'on'],
        ['q3', 'First'],
        ['q3', 'Third'],
        ['company', ''],
      ]),
    );
    assert.deepEqual(raw.answers, ['Kitchen', 'Hello', true, ['First', 'Third']]);
    assert.equal(raw.anonymous, false);
    assert.equal(raw.formId, 'form-help');
    const checked = validateFormSubmission(form, raw);
    assert.equal(checked.ok, true);
    assert.equal(checked.value?.answers[0].value, 'Kitchen');
  });

  it('an unticked toggle is false and nothing ticked is an empty list', () => {
    const raw = rawFromFields(form, post([['q0', 'Greeting']]));
    assert.deepEqual(raw.answers, ['Greeting', '', false, []]);
  });

  it('no name and no email is sent without a name when the form allows it', () => {
    assert.equal(rawFromFields(form, post([['q0', 'Greeting']])).anonymous, true);
    const named = { ...form, allowAnonymous: false };
    assert.equal(rawFromFields(named, post([['q0', 'Greeting']])).anonymous, false);
  });

  it('keeps the honeypot, so a bot is still caught', () => {
    assert.equal(rawFromFields(form, post([['company', 'Acme']])).company, 'Acme');
  });
});

describe('noScriptReturn', () => {
  const api = 'https://firstauburn.org/api/form/';
  it('goes back to the page the form was on, at the fragment', () => {
    assert.equal(
      noScriptReturn('https://firstauburn.org/prayer/', api, 'prayer-sent'),
      '/prayer/#prayer-sent',
    );
  });
  it('never to another site', () => {
    assert.equal(noScriptReturn('https://evil.example/x/', api, 'a-sent'), '/#a-sent');
  });
  it('drops a fragment that is not a plain id', () => {
    assert.equal(noScriptReturn('https://firstauburn.org/p/', api, 'x"><script>'), '/p/');
    assert.equal(noScriptReturn(null, api, null), '/');
  });
});

// The endpoint's reply helper answers the script's JSON post with json() and only redirects a
// plain post. On 2026-12-13 a draft called reply() from inside reply(), which would have looped on
// every normal (JavaScript) submission; the browser specs mock /api/form/, so only this read of
// the source catches it.
describe('/api/form/ reply helper', () => {
  it('answers a JSON post with json(), never by calling itself', async () => {
    const { readFile } = await import('node:fs/promises');
    const src = await readFile(new URL('../pages/api/form.ts', import.meta.url), 'utf8');
    const body = src.slice(
      src.indexOf('const reply = ('),
      src.indexOf('let raw: RawFormSubmission'),
    );
    assert.match(body, /if \(!fields\) return json\(out, status\)/);
    assert.doesNotMatch(body.slice(body.indexOf('=>')), /\breply\(/);
  });
});
