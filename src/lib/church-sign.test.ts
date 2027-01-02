// The words on the church's sign (src/lib/church-sign.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SIGN_LETTERS,
  SIGN_LOST,
  SIGN_REST,
  fitsSign,
  signAnswers,
  signRows,
  signSays,
  signThanks,
  signWorship,
} from './church-sign.ts';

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

test('a "/" says where the second row starts', () => {
  assert.deepEqual(signRows(SIGN_LOST), ['LOST?', 'WE CAN HELP']);
  assert.deepEqual(signRows('/ Welcome home'), ['WELCOME HOME']);
  assert.equal(signRows('One / two / three'), null);
  assert.equal(signRows('Short / but this row is too long'), null);
  assert.equal(signSays('Come and listen'), 'COME AND|LISTEN');
  assert.equal(fitsSign('Lost? / We can help'), true);
  assert.equal(fitsSign(undefined), true);
  assert.match(String(fitsSign('We would be so very glad to see you')), /Too long/);
});

test('the last line is when worship is', () => {
  const times = [
    { dayIndex: 0, label: 'Life Groups', timeLabel: '9:45 am' },
    { dayIndex: 0, label: 'Worship', timeLabel: '11:00 am' },
  ];
  assert.equal(signWorship(times), 'Sunday worship 11:00');
  assert.equal(signWorship(times.slice(0, 1)), null);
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
