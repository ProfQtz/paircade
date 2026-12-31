import test from 'node:test';
import assert from 'node:assert/strict';
import { act, makeRoom, onlineMove, view, GameError } from '../lib/games';
import { dominoActions, dominoDots, dominoEnds, type DominoMove } from '../lib/domino';

const game = () =>
  makeRoom(
    'DOMINO22',
    [
      { name: 'Lo', avatar: 2 },
      { name: 'Kit', avatar: 4 },
    ],
    'domino',
  );
const start = { type: 'domino' as const, round: 0, step: 0 };

test('Dominoes deals a complete double-six set and keeps both racks and pile private', () => {
  const room = game(),
    m = room.match!,
    s = m.domino!;
  assert.deepEqual(
    s.hands.map((h) => h.length),
    [7, 7],
  );
  assert.equal(s.stock.length, 14);
  assert.equal(s.chain.length, 0);
  const initial = JSON.stringify(s);
  for (const seat of [0, 1]) {
    const v = view(room, seat).match!,
      hidden = v.domino!;
    assert.deepEqual(hidden.hands[seat], s.hands[seat]);
    assert.deepEqual(hidden.hands[1 - seat], Array(7).fill(-1));
    assert.deepEqual(hidden.stock, Array(14).fill(-1));
    assert.equal(dominoActions(v).length, seat === m.turn ? 7 : 0);
  }
  assert.equal(JSON.stringify(s), initial);
  assert.equal(dominoDots([0, 6, 14, 33]), 17);
});

test('Dominoes orients tiles at either end, including doubles and blanks, and rejects illegal moves', () => {
  const room = game(),
    m = room.match!,
    s = m.domino!;
  s.chain = [
    [2, 3],
    [3, 6],
  ];
  s.hands = [
    [26, 3, 0],
    [66, 22, 11],
  ];
  const play = { ...start, action: 'play' as const, tile: 26, side: 'B' as const };
  const before = JSON.stringify(s);
  const reject = (v: DominoMove, seat = 0) => assert.throws(() => onlineMove(room, seat, v), GameError);
  reject(play, 1);
  reject({ ...play, step: 1 });
  reject({ ...play, round: 1 });
  reject({ ...play, tile: 3 });
  reject({ ...play, tile: 66 });
  reject({ ...play, tile: 62 });
  reject({ ...play, side: 'C' as 'B' });
  reject({ ...start, action: 'draw' });
  reject({ ...start, action: 'pass' });
  assert.equal(before, JSON.stringify(s));
  assert.deepEqual(dominoActions(m), [{ ...play, side: 'A' }, play]);
  onlineMove(room, 0, play);
  reject(play, 1);
  assert.deepEqual(dominoEnds(s), [2, 2]);
  onlineMove(room, 1, dominoActions(m)[0]);
  assert.deepEqual(s.chain, [
    [2, 2],
    [2, 3],
    [3, 6],
    [6, 2],
  ]);
  s.chain = [[0, 6]];
  onlineMove(room, 0, { ...play, tile: 3, side: 'A', step: 2 });
  assert.deepEqual(s.chain, [
    [3, 0],
    [0, 6],
  ]);
  onlineMove(room, 1, { ...play, tile: 66, side: 'B', step: 3 });
  assert.deepEqual(s.chain, [
    [3, 0],
    [0, 6],
    [6, 6],
  ]);
});

test('Dominoes keeps drawing until a match, never exposes a draw, and passes only on an empty pile', () => {
  const room = game(),
    m = room.match!,
    s = m.domino!;
  s.chain = [[1, 3]];
  s.hands = [[44], [35, 0]];
  s.stock = [14, 66];
  const draw = { ...start, action: 'draw' as const };
  onlineMove(room, 0, draw);
  assert.deepEqual(s.hands[0], [44, 66]);
  assert.deepEqual(view(room, 1).match!.domino!.hands[0], [-1, -1]);
  assert.deepEqual(s.last, { seat: 0, action: 'draw' });
  assert.equal(m.turn, 0);
  assert.throws(() => onlineMove(room, 0, draw), GameError);
  onlineMove(room, 0, { ...draw, step: 1 });
  assert.equal(m.turn, 0);
  assert.deepEqual(dominoActions(m), [{ ...start, step: 2, action: 'play', tile: 14, side: 'A' }]);
  s.hands[0] = [44, 66];
  assert.deepEqual(dominoActions(m), [{ ...start, step: 2, action: 'pass' }]);
  act(room, 0, dominoActions(m)[0]);
  assert.equal(m.turn, 1);
  assert.deepEqual(s.stock, []);
});

test('Dominoes awards pips for clearing a hand or blocking, including ties and zero-point wins', () => {
  for (const [a, b, reason, winner, gain] of [
    [[14], [66], 'out', 0, 12],
    [[14], [0], 'out', 0, 0],
    [[14, 55], [66], 'blocked', 0, 2],
    [[14, 55], [11, 22], 'blocked', 1, 4],
    [[14, 55], [5, 12, 2], 'blocked', -1, 0],
  ] as const) {
    const room = game(),
      m = room.match!,
      s = m.domino!;
    s.hands = [a.slice(), b.slice()];
    s.chain = [[1, 3]];
    s.stock = [];
    act(room, 0, dominoActions(m)[0]);
    assert(m.revealed);
    assert.equal(s.log[0].reason, reason);
    assert.equal(s.log[0].winner, winner);
    assert.equal(s.log[0].gain, gain);
    assert.equal(
      m.points.reduce((a, b) => a + b),
      gain,
    );
    assert.deepEqual(view(room, 0).match, view(room, 1).match);
    assert.deepEqual(dominoActions(m), []);
  }
});

test('Dominoes always settles three hands and a rematch with consistent scoring, turns and tile sets after reload', () => {
  const deck: number[] = [];
  for (let i = 0; i < 7; i++) for (let j = i; j < 7; j++) deck.push(i * 10 + j);
  let room = game();
  for (let match = 0; match < 2; match++) {
    for (let round = 0; round < 3; round++) {
      assert.equal(room.match!.turn, (match + round) % 2);
      while (!room.match!.revealed) {
        room = JSON.parse(JSON.stringify(room));
        const m = room.match!,
          s = m.domino!;
        assert(s.step < 72);
        const tiles = s.chain.map(([a, b]) => Math.min(a, b) * 10 + Math.max(a, b));
        assert.deepEqual(
          [...tiles, ...s.stock, ...s.hands.flat()].sort((x, y) => x - y),
          deck,
        );
        assert(s.chain.every(([a], i) => !i || a === s.chain[i - 1][1]));
        onlineMove(room, m.turn, dominoActions(view(room, m.turn).match!)[0]);
      }
      const m = room.match!,
        log = m.domino!.log;
      assert.equal(log.length, round + 1);
      for (const i of [0, 1])
        assert.equal(
          m.points[i],
          log.reduce((sum, item) => sum + (item.winner === i ? item.gain : 0), 0),
        );
      for (const seat of [0, 1]) onlineMove(room, seat, { type: 'next' });
    }
    assert(room.match!.finished);
    const [a, b] = room.match!.points;
    assert.equal(room.match!.winner, a === b ? -1 : Number(b > a));
    assert.equal(room.tally!.recent.length, match + 1);
    if (!match) for (const seat of [0, 1]) onlineMove(room, seat, { type: 'again' });
  }
});
