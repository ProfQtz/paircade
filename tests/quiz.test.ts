import assert from 'node:assert/strict';
import test from 'node:test';
import { act, view, onlineMove, GameError, makeRoom, makePlayer, newMatch, type Room } from '../lib/games';
import { gameCard } from '../lib/keepsake';
import { quizDeck, quizQuestions, quizGame, quizThemes, perTheme } from '../lib/quiz';
import { playlists } from '../lib/night';

const start = () => makeRoom('QB222222', [makePlayer('Alex', 0, 0), makePlayer('Bo', 1, 1)], 'quiz');
const answer = (value: string) => ({ type: 'answer', answer: value }) as const;
const next = { type: 'next' } as const;

test('Quiz Show offers five balanced themes and an entirely new set on immediate replay', () => {
  assert.equal(quizDeck.length, quizThemes.length);
  const flat = quizQuestions;
  assert.equal(new Set(flat.map(([text]) => text)).size, 300);
  for (const deck of quizDeck) {
    assert(deck.length >= perTheme * 2);
    for (const row of deck) {
      assert.equal(new Set(row.slice(1, 5)).size, 4);
      assert(row.every((v) => v.trim()));
    }
  }
  for (let trial = 0; trial < 40; trial++) {
    const m = newMatch('quiz'),
      second = newMatch('quiz', 1, m.order);
    assert.equal(new Set([...m.order, ...second.order]).size, 2 * quizGame.rounds);
    m.order.forEach((id, i) => assert(quizDeck[Math.floor(i / perTheme)].includes(flat[id])));
  }
});

test('Private picks and spent stars stay secret until both are in, including after rejoin', () => {
  let room = start();
  for (const n of [
    '0000',
    '002',
    '021 ',
    '014',
    '029',
    'foo',
    '041',
    '901',
    '1',
    '00',
    '01.2',
    '',
    null,
    3,
  ]) {
    assert.throws(() => onlineMove(structuredClone(room), 1, answer(n as string)), GameError);
  }
  onlineMove(room, 1, answer('301'));
  room = JSON.parse(JSON.stringify(room)) as Room;
  const v = view(room, 0);
  assert.deepEqual(v.match!.answers, [null, null]);
  assert.deepEqual(v.match!.order, []);
  assert.deepEqual(v.match!.quiz!.stars, [3, 3]);
  assert.equal(v.match!.quiz!.followUp, '');
  assert.equal(gameCard(v), null);
  assert.equal(view(room, 1).match!.answers[1], '301');
  assert.throws(() => onlineMove(room, 1, answer('010')), GameError);
  onlineMove(room, 0, answer('030'));
  const m = room.match!;
  assert.deepEqual(m.points, [1, 2]);
  assert.deepEqual(m.quiz!.stars, [3, 2]);
  assert.deepEqual(view(room, 0), view(room, 1));
  assert.deepEqual(
    gameCard(room)!.blocks.map((x) => x.text),
    [m.options[0], m.options[3], m.quiz!.followUp],
  );
  onlineMove(room, 0, next);
  assert.equal(m.round, 0);
  onlineMove(room, 1, next);
  assert.equal(m.round, 1);
  assert.deepEqual(m.answers, [null, null]);
  assert.equal(m.quiz!.followUp, '');
});
test('Misses spend stars, scoring is independent of agreement, results count once', () => {
  const room = start(),
    m = room.match!;
  for (let i = 0; i < quizGame.rounds; i++) {
    if (i === 3) assert.throws(() => act(room, 0, answer('001')), GameError);
    act(room, 0, answer(i < 3 ? '031' : '000'));
    act(room, 1, answer(i < 3 ? '001' : '030'));
    assert.equal(m.score, i + 1);
    assert.deepEqual(m.quiz!.stars, [Math.max(0, 2 - i), Math.max(0, 2 - i)]);
    assert(!room.tally);
    act(room, 0, next);
  }
  assert(m.finished);
  assert.deepEqual(m.points, [22, 6]);
  assert.deepEqual(m.quiz!.byTheme, [
    [2, 6],
    [5, 0],
    [5, 0],
    [5, 0],
    [5, 0],
  ]);
  assert.equal(m.winner, 0);
  assert.deepEqual(
    gameCard(room)!
      .blocks.slice(1)
      .map((x) => x.label),
    quizThemes,
  );
  assert.throws(() => act(room, 0, next), GameError);
  assert.deepEqual(room.tally?.wins, [1, 0]);
  act(room, 0, { type: 'again' });
  assert.equal(room.match!.turn, 1);
  assert.deepEqual(room.match!.quiz!.stars, [3, 3]);
  assert.deepEqual(room.match!.points, [0, 0]);
  assert(room.match!.order.every((i) => !m.order.includes(i)));
});
test('A pair can draw and get a full playlist recap after a quiz', () => {
  const room = start();
  act(room, 0, { type: 'lobby' });
  const list = playlists.find((l) => l.id === 'hour')!;
  act(room, 0, { type: 'playlist', list });
  act(room, 0, { type: 'advance' });
  act(room, 0, { type: 'advance' });
  assert.equal(room.match!.id, 'quiz');
  for (let i = 0; i < quizGame.rounds; i++) {
    for (const seat of [1, 0]) onlineMove(room, seat, answer(seat ? '100' : '010'));
    for (const seat of [1, 0]) onlineMove(room, seat, next);
  }
  assert.deepEqual(room.match!.points, [25, 25]);
  assert.equal(room.match!.winner, -1);
  assert.equal(room.tally?.draws, 1);
  assert.deepEqual(room.night?.results[2], { id: 'quiz', winner: -1, detail: '25 – 25' });
});
