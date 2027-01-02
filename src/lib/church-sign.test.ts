// The words on the sign beside the Contact form (src/lib/church-sign.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIGN_LETTERS, SIGN_REST, signAnswers, signRows, signThanks } from './church-sign.ts';

test('words go up in capitals, on as few rows as they fit, and evenly', () => {
  assert.deepEqual(signRows('Say hello'), ['SAY HELLO']);
  assert.deepEqual(signRows('See you  Sunday'), ['SEE YOU', 'SUNDAY']);
  assert.deepEqual(signRows('We are here for you'), ['WE ARE HERE', 'FOR YOU']);
  assert.ok(signRows(SIGN_REST)!.every((r) => r.length <= SIGN_LETTERS));
});

test('words that do not fit never go up cut short', () => {
  assert.equal(signRows('We would be so very glad to see you on Sunday'), null);
  assert.equal(signRows('Congratulations everybody'), null);
  assert.equal(signRows('   '), null);
});

test('each answer on the form has its words, and the church can type its own', () => {
  const options = ['I am planning to visit', 'Someone needs a visit', 'A question', 'Music'];
  assert.deepEqual(signAnswers(options), {
    'I am planning to visit': ['SEE YOU', 'SUNDAY'],
    'Someone needs a visit': ['WE ARE HERE', 'FOR YOU'],
    'A question': ['ASK US', 'ANYTHING'],
  });
  const own = signAnswers(options, {
    answers: [
      { choice: ' music ', says: 'Come and sing' },
      { choice: 'A question', says: 'This is far too long for any church sign' },
    ],
  });
  assert.deepEqual(own.Music, ['COME AND SING']);
  assert.deepEqual(own['A question'], ['ASK US', 'ANYTHING']);
});

test('the thank you carries a first name, when it fits', () => {
  assert.deepEqual(signThanks('Thank you', 'Maria Lopez'), ['THANK YOU', 'MARIA']);
  assert.deepEqual(signThanks('Thank you', ''), ['THANK YOU']);
  assert.deepEqual(signThanks('Thank you', 'Wolfeschlegelstein'), ['THANK YOU']);
});
