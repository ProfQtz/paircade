import test from 'node:test';
import assert from 'node:assert/strict';
import { act, makeRoom, onlineMove, view, GameError } from '../lib/games';
import { eightsActions, handValue, wild, type EightsMove } from '../lib/eights';

const game = () =>
  makeRoom(
    'EIGHTS22',
    [
      { name: 'Lo', avatar: 2 },
      { name: 'Kit', avatar: 4 },
    ],
    'eights',
  );
const start = { type: 'eights' as const, round: 0, step: 0 };

test('Crazy Eights deals seven private cards each. Only the counts and discard are exposed.', () => {
  const r = game(),
    m = r.match!,
    s = m.eights!;
  assert.deepEqual(
    s.hands.map((h) => h.length),
    [7, 7],
  );
  assert.equal(s.stock.length, 37);
  assert(!wild(s.discard[0]));
  const initial = JSON.stringify(s);
  for (const seat of [0, 1]) {
    const v = view(r, seat).match!,
      visible = v.eights!;
    assert.deepEqual(visible.hands[seat], s.hands[seat]);
    assert.deepEqual(visible.hands[1 - seat], Array(7).fill(-1));
    assert.deepEqual(visible.stock, Array(37).fill(-1));
    assert.deepEqual(v.order, []);
    assert.equal(eightsActions(v).length > 0, m.turn === seat);
  }
  assert.equal(JSON.stringify(s), initial);
  assert.equal(handValue([0, 12, 10, 11, 9, 7, 2]), 94);
});

test('Matches suit, rank or wild. Rejects invalid and stale moves. A wild sets the active suit.', () => {
  const r = game(),
    m = r.match!,
    s = m.eights!;
  s.hands = [
    [1, 15, 7, 32],
    [4, 28, 24],
  ];
  s.discard = [2];
  s.suit = 0;
  const before = JSON.stringify(s);
  const play = { ...start, action: 'play' as const, card: 7 };
  const bad = (v: EightsMove, seat = 0) => assert.throws(() => onlineMove(r, seat, v), GameError);
  bad({ ...play, card: 1 }, 1);
  bad({ ...play, card: 1, suit: 2 });
  bad({ ...play, card: 32 });
  bad({ ...play, card: 2 });
  bad({ ...play, card: 1, round: 1 });
  bad({ ...start, action: 'draw' });
  bad({ ...start, action: 'pass' });
  for (const suit of [undefined, -1, 2.5, 4, NaN]) bad({ ...play, suit });
  assert.equal(JSON.stringify(s), before);
  assert.deepEqual(
    eightsActions(m)
      .filter((a) => a.action === 'play')
      .map((a) => a.card),
    [1, 15, 7, 7, 7, 7],
  );
  onlineMove(r, 0, { ...play, suit: 2 });
  assert.equal(s.suit, 2);
  assert.equal(m.turn, 1);
  assert.deepEqual(eightsActions(m), [{ ...start, action: 'play', step: 1, card: 28 }]);
  bad({ ...play, card: 28 }, 1);
  onlineMove(r, 1, eightsActions(m)[0]);
  bad({ ...play, card: 15 });
});

test('Drawing is compulsory when stuck. Keep a playable draw, pass on a miss, recycle without the top card.', () => {
  const r = game(),
    m = r.match!,
    s = m.eights!;
  s.stock = [28, 1];
  s.discard = [2];
  s.suit = 0;
  s.hands = [[14], [30]];
  act(r, 0, { ...start, action: 'draw' });
  assert.equal(m.turn, 0);
  assert.deepEqual(s.hands[0], [14, 1]);
  act(r, 0, eightsActions(m)[0]);
  assert.equal(m.turn, 1);
  act(r, 1, eightsActions(m)[0]);
  assert.deepEqual(s.hands[1], [30, 28]);
  assert.equal(m.turn, 0);
  assert.equal(s.stock.length, 0);
  s.hands[0] = [16];
  act(r, 0, eightsActions(m)[0]);
  assert.deepEqual(s.discard, [1]);
  assert.deepEqual(s.hands[0], [16, 2]);
  assert.equal(m.turn, 0);
});

test('Hand winners score the difference, including stalemates and the move cap', () => {
  for (const blocked of [false, true]) {
    const r = game(),
      m = r.match!,
      s = m.eights!;
    s.hands = [[14], [41, 20]];
    s.discard = [3];
    s.suit = 0;
    s.stock = [18];
    // A wild can always play. A blocked deck has none.
    if (blocked) s.hands[1] = [41, 23];
    else s.step = 149;
    act(r, 0, eightsActions(m)[0]);
    assert.equal(m.revealed, true);
    assert.equal(s.log[0].reason, blocked ? 'blocked' : 'limit');
    assert.equal(m.points[0], blocked ? 5 : 45);
    assert.deepEqual(view(r, 0).match, view(r, 1).match);
  }
});

test('Three complete hands and a rematch alternate starters, restore in place and count wins only once', () => {
  let r = game();
  for (let match = 0; match < 2; match++) {
    for (let round = 0; round < 3; round++) {
      assert.equal(r.match!.turn, (match + round) % 2);
      assert.equal(r.match!.eights!.step, 0);
      let count = 0;
      while (!r.match!.revealed) {
        r = JSON.parse(JSON.stringify(r));
        const m = r.match!,
          s = m.eights!;
        assert(++count <= 150);
        const deck = [...s.stock, ...s.hands.flat(), ...s.discard].sort((a, b) => a - b);
        assert.deepEqual(
          deck,
          Array.from({ length: 52 }, (_, i) => i),
        );
        onlineMove(r, m.turn, eightsActions(view(r, m.turn).match!)[0]);
      }
      const m = r.match!,
        log = m.eights!.log;
      assert.equal(log.length, round + 1);
      for (const i of [0, 1])
        assert.equal(
          m.points[i],
          log.reduce((sum, l) => sum + (l.winner === i ? l.gain : 0), 0),
        );
      for (const seat of [0, 1]) onlineMove(r, seat, { type: 'next' });
    }
    assert(r.match!.finished);
    const [a, b] = r.match!.points;
    assert.equal(r.match!.winner, a === b ? -1 : Number(b > a));
    assert.equal(r.tally!.recent.length, match + 1);
    if (!match) for (const seat of [0, 1]) onlineMove(r, seat, { type: 'again' });
  }
});
