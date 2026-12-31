import test from 'node:test';
import assert from 'node:assert/strict';
import { act, canApplyMove, makePlayer, makeRoom, onlineMove, view, type GameId } from '../lib/games';
import { bankRun } from '../lib/party';
import { landingZone, scoopShapes } from '../lib/arcade';
import { edgesOf } from '../lib/extras';
import { palette } from '../lib/extra-decks';

function room(id: GameId) {
  return makeRoom('PAIR4444', [makePlayer('A', 0, 0), makePlayer('B', 1, 1)], id, true);
}
const choice = (answer: string) => ({ type: 'answer', answer }) as const;

test('Dice Dash protects earlier banks, seals both limits and shares one run across three rounds', () => {
  assert.equal(bankRun([5, 6, 1], 2), 11);
  assert.equal(bankRun([5, 6, 1], 3), 0);
  assert.equal(bankRun([5, 6, 1], 6), 0);
  const r = room('dice'),
    m = r.match!;
  assert.throws(() => act(r, 0, { type: 'roll' }));
  for (const bad of ['0', '7', '2.5', '3e0', '']) assert.throws(() => act(r, 0, choice(bad)));
  let total = [0, 0];
  for (let round = 0; round < 3; round++) {
    const rev = r.revision;
    onlineMove(r, 1, choice('6'));
    assert.equal(view(r, 0).match!.answers[1], null);
    assert.deepEqual(m.diceRun!.faces, []);
    assert(!m.revealed);
    assert.throws(() => onlineMove(r, 1, choice('5')));
    assert.equal(canApplyMove(r, 0, { rev, round, key: m.key, move: choice('2') }), true);
    onlineMove(r, 0, choice('2'));
    assert(m.revealed);
    const { faces, gains } = m.diceRun!;
    assert(faces.length === 6 || faces.at(-1) === 1);
    assert(!faces.slice(0, -1).includes(1));
    assert.deepEqual(gains, [bankRun(faces, 2), bankRun(faces, 6)]);
    total = total.map((value, i) => value + gains[i]);
    assert.deepEqual(total, m.points);
    onlineMove(r, 0, { type: 'next' });
    onlineMove(r, 1, { type: 'next' });
  }
  assert(m.finished);
  assert.equal(r.tally?.recent.length, 1);
  assert.deepEqual(m.diceRun!.risked, [6, 18]);
  act(r, 0, { type: 'again' });
  assert(r.match!.quick);
  assert.deepEqual(r.match!.points, [0, 0]);
});

test('Emoji Charades keeps hints hidden until requested or missed, scores 2/1/0 and clears attempts', () => {
  const r = room('emoji'),
    m = r.match!;
  let score = 0;
  for (let i = 0; i < 6; i++) {
    const giver = m.turn,
      guesser = 1 - giver;
    assert.deepEqual(m.tries, []);
    assert.throws(() => act(r, guesser, { type: 'giveUp' }));
    act(r, giver, { type: 'clue', items: [palette[0]] });
    assert.equal(view(r, guesser).match!.target, '');
    assert.deepEqual(view(r, guesser).match!.options, []);
    assert.throws(() => act(r, guesser, choice(m.target)));
    assert.throws(() => act(r, giver, { type: 'guess', word: m.target }));
    assert.throws(() => act(r, guesser, { type: 'guess', word: '   ' }));
    if (i % 3 === 0) {
      act(r, guesser, { type: 'guess', word: m.target.toUpperCase() + '!' });
      score += 2;
    } else {
      const miss = i % 3 === 1;
      act(r, guesser, miss ? { type: 'guess', word: 'A midnight rainbow' } : { type: 'giveUp' });
      assert(!m.revealed);
      assert.equal(view(r, guesser).match!.options.length, 4);
      assert.equal(view(r, guesser).match!.target, '');
      assert.throws(() => act(r, guesser, { type: 'guess', word: m.target }));
      act(r, guesser, choice(miss ? m.target : m.options.find((id) => id !== m.target)!));
      if (miss) score++;
    }
    assert(m.revealed);
    assert.equal(m.score, score);
    act(r, guesser, { type: 'next' });
  }
  assert(m.finished);
  assert.equal(r.tally?.recent[0].detail, '6 / 12');
});

test('Quick boxes has six unclaimed starting edges, no forced opening capture, and 18 playable edges', () => {
  for (let j = 0; j < 60; j++) {
    const r = room('dots'),
      m = r.match!;
    assert.equal(m.board.length, 24);
    assert.equal(m.boxes.length, 9);
    assert.equal(m.board.filter((e) => e === 2).length, 6);
    assert.throws(() => act(r, m.turn, { type: 'play', cell: m.board.indexOf(2) }));
    for (let i = 0; i < 9; i++) assert(edgesOf(i, 3).filter((e) => m.board[e] === 2).length <= 2);
    for (let i = 0; i < 18; i++) {
      const seat = m.turn,
        p = m.points[seat];
      act(r, seat, { type: 'play', cell: m.board.indexOf(-1) });
      assert.equal(m.turn, m.points[seat] > p ? seat : 1 - seat);
    }
    assert(m.finished);
    assert.equal(m.points[0] + m.points[1], 9);
    assert(!m.boxes.includes(-1));
  }
});

test('Wobbly scoops shift the landing zone, grant a one-drop assist and stay playable throughout the stack', () => {
  const r = room('scoop'),
    m = r.match!,
    t = m.tower!;
  assert.equal(new Set(t.shapes!).size, 4);
  for (let i = 0; i < 8; i++) {
    const { centre } = landingZone(m);
    act(r, m.turn, { type: 'drop', x: centre });
    assert.equal(t.perfect, i + 1);
    const shape = scoopShapes[t.shapes![i]];
    const zone = landingZone(m);
    assert.equal(zone.centre, t.centres[i] + shape.offset);
    assert.equal(zone.margin, 15 - t.centres.length + shape.extra + 4);
    if (i === 1) {
      act(r, m.turn, { type: 'drop', x: 0 });
      assert.equal(t.lives, 2);
      assert.equal(landingZone(m).margin, zone.margin - 4);
    }
  }
  assert(m.finished);
  assert.equal(m.score, 8);
});
