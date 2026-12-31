import test from 'node:test';
import assert from 'node:assert/strict';
import { makePlayer, makeRoom, view, onlineMove, GameError, type Room } from '../lib/games';
import { clashGame, critters, clearings, clashPower, clashAward, glens } from '../lib/clash';

const room = () => makeRoom('CRITTERS', [makePlayer('Lex', 0, 0), makePlayer('Rowan', 1, 1)], 'clash');
const answer = (r: Room, i: number, code: string) => onlineMove(r, i, { type: 'answer', answer: code });
const advance = (r: Room) => {
  onlineMove(r, 0, { type: 'next' });
  assert.throws(() => onlineMove(r, 0, { type: 'next' }), GameError);
  onlineMove(r, 1, { type: 'next' });
};
test('Critter Clash masks the first choice until both commit and resolves powers simultaneously', () => {
  const r = room(),
    m = r.match!,
    s = m.clash!;
  const before = structuredClone(view(r, 1).match);
  for (const bad of [
    null as unknown as string,
    0 as unknown as string,
    '',
    '00x',
    '50 ',
    '03',
    '80',
    '00\n',
    '1',
    critters.findIndex((_, i) => !s.hands[0].includes(i)) + '1',
  ]) {
    assert.throws(() => answer(r, 0, bad), GameError);
    assert.deepEqual(m.answers, [null, null]);
  }
  answer(r, 0, '01');
  assert.equal(view(r, 0).match!.answers[0], '01');
  assert.deepEqual(view(r, 1).match, before);
  assert.throws(() => answer(r, 0, '21'), GameError);
  assert.throws(() => onlineMove(r, 1, { type: 'next' }), GameError);
  answer(r, 1, '11');
  assert.deepEqual(s.powers, [
    [0, 6, 0],
    [0, 3, 0],
  ]);
  assert.equal(m.revealed, true);
  assert.deepEqual(m.points, [0, 0]);
  assert.deepEqual(view(r, 0).match, view(r, 1).match);
  assert(!s.hands[0].includes(0));
  assert(!s.hands[1].includes(1));
  assert.throws(() => answer(r, 1, '22'), GameError);
  advance(r);
  assert.throws(() => answer(r, 1, '11'), GameError);
  assert.throws(() => answer(r, 0, '02'), GameError);
  answer(r, 1, '02');
  answer(r, 0, '10');
  assert.deepEqual(s.powers, [
    [5, 6, 0],
    [0, 3, 2],
  ]);
});

test('Critter Clash uses pre-turn leads, multi-clearing bonuses and time bonuses', () => {
  const r = room(),
    m = r.match!,
    s = m.clash!;
  s.powers = [
    [2, 0, 3],
    [0, 3, 0],
  ];
  const power = (card: number, spot: number) => clashPower(m, 0, { card, spot }, 1).gain;
  assert.deepEqual(power(2, 0), [4, 0, 0]);
  assert.deepEqual(power(3, 1), [0, 6, 0]);
  assert.deepEqual(power(3, 0), [2, 0, 0]);
  assert.deepEqual(power(4, 0), [5, 0, 0]);
  assert.deepEqual(power(4, 1), [0, 3, 0]);
  assert.deepEqual(power(5, 1), [0, 6, 0]);
  assert.deepEqual(power(5, 0), [4, 0, 0]);
  assert.deepEqual(power(6, 2), [1, 1, 2]);
  assert.deepEqual(power(7, 1), [0, 2, 0]);
  m.round = 3;
  assert.deepEqual(power(7, 0), [5, 0, 0]);
  m.round = 4;
  assert.deepEqual(power(7, 2), [0, 0, 2]);
  m.round = 0;
  s.hands = [[4], [3]];
  answer(r, 0, '40');
  answer(r, 1, '30');
  assert.deepEqual(s.powers, [
    [7, 0, 3],
    [6, 3, 0],
  ]);
});

test('Critter Clash splits ties, excludes empty clearings and resets hands every glen', () => {
  const r = room(),
    m = r.match!,
    s = m.clash!;
  s.rewards = [4, 6, 8];
  s.powers = [
    [4, 3, 0],
    [4, 5, 0],
  ];
  assert.deepEqual(
    clearings.map((_, j) => clashAward(s, 0, j)),
    [2, 0, 0],
  );
  assert.deepEqual(
    clearings.map((_, j) => clashAward(s, 1, j)),
    [2, 6, 0],
  );
  s.powers = [
    [0, 0, 0],
    [0, 0, 0],
  ];
  const cards = [0, 1, 2, s.hands[0][3] === 6 ? s.hands[0][4] : s.hands[0][3]];
  for (const card of cards) {
    answer(r, 0, card + '1');
    answer(r, 1, card + '1');
    if (card !== cards.at(-1)) assert.deepEqual(m.points, [0, 0]);
    advance(r);
  }
  assert.deepEqual(m.points, [3, 3]);
  assert.equal(m.clash!.log.length, 1);
  assert.deepEqual(m.clash!.powers, [
    [0, 0, 0],
    [0, 0, 0],
  ]);
  assert.equal(m.clash!.hands[0].length, 6);
  assert.deepEqual(m.clash!.hands[0], m.clash!.hands[1]);
});

test('Critter Clash full games survive refresh at each submission, score the six glens and reset on rematch', () => {
  for (let run = 0; run < 16; run++) {
    let r = room();
    for (let game = 0; game < 2; game++) {
      const expected = [0, 0];
      let previous: number[] = [];
      for (let turn = 0; turn < clashGame.rounds; turn++) {
        const s = r.match!.clash!;
        assert.equal(r.match!.round, turn);
        assert.equal(s.log.length, Math.floor(turn / 4));
        assert.deepEqual(s.rewards.slice().sort(), [4, 6, 8]);
        if (turn % 4 === 0) {
          assert(s.hands[0].some((id) => !previous.includes(id)));
          previous = s.hands[0].slice();
        }
        for (const i of turn % 2 ? [0, 1] : [1, 0]) {
          const hand = view(r, i).match!.clash!.hands[i];
          assert.equal(new Set(hand).size, 6 - (turn % 4));
          const card = hand[(turn + run + i * game) % hand.length];
          answer(r, i, '' + card + ((turn + run + i * game) % 3));
          r = JSON.parse(JSON.stringify(r));
        }
        const synched = view(r, 0).match!;
        assert(synched.revealed);
        assert.deepEqual(synched, view(r, 1).match);
        const board = synched.clash!;
        if (turn % 4 === 3) {
          for (const [i, reward] of board.rewards.entries()) {
            const [a, b] = board.powers.map((p) => p[i]);
            if (a === b && a > 0) expected.forEach((v, j) => (expected[j] = v + reward / 2));
            else if (a !== b) expected[a > b ? 0 : 1] += reward;
          }
        }
        assert.deepEqual(synched.points, expected);
        advance(r);
      }
      const m = r.match!;
      assert(m.finished);
      assert.equal(m.winner, expected[0] === expected[1] ? -1 : Number(expected[1] > expected[0]));
      assert.equal(m.winner, r.tally!.recent[0].winner);
      assert.equal(r.tally!.recent.length, game + 1);
      assert.deepEqual(
        m.clash!.log.map((x) => x.title),
        glens.map((x) => x[0]),
      );
      if (!game) {
        assert.equal(m.winner, -1);
        for (const seat of [0, 1]) onlineMove(r, seat, { type: 'again' });
        assert.equal(r.match!.starter, 1);
        assert.deepEqual(r.match!.points, [0, 0]);
        assert.deepEqual(r.match!.clash!.log, []);
      }
    }
  }
});
