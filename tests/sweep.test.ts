import test from 'node:test';
import assert from 'node:assert/strict';
import { act, makeRoom, onlineMove, view, GameError, type Room } from '../lib/games';
import { clearable, type SweepMove } from '../lib/sweep';

function game() {
  return makeRoom(
    'SWEEPERS',
    [
      { name: 'Jet', avatar: 1 },
      { name: 'Kit', avatar: 2 },
    ],
    'sweep',
  );
}
function play(r: Room, action: 'open' | 'flag' | 'hint', cell = 0) {
  const m = r.match!;
  onlineMove(r, m.turn, { type: 'sweep', round: m.round, step: m.sweep!.step, action, cell });
}
test('Minesweeper Duo protects the start tile and neighbours, keeping covered values private', () => {
  for (let first = 0; first < 36; first++) {
    const r = game(),
      m = r.match!,
      s = m.sweep!;
    assert.deepEqual(s.values, Array(36).fill(-2));
    play(r, 'open', first);
    assert.equal(s.values[first], 0);
    assert.equal(s.lives, 3);
    assert.equal(s.values.filter((x) => x === -1).length, s.mines);
    const snapshot = JSON.stringify(s);
    for (const seat of [0, 1]) {
      const v = view(r, seat).match!.sweep!;
      for (let i = 0; i < s.values.length; i++) {
        const near: number[] = s.values
          .map((_, j) => j)
          .filter(
            (j) =>
              Math.abs((i % s.side) - (j % s.side)) <= 1 &&
              Math.abs(Math.floor(i / s.side) - Math.floor(j / s.side)) <= 1,
          );
        if (near.includes(first)) assert(s.open[i] && s.values[i] >= 0);
        if (s.values[i] !== -1) assert.equal(s.values[i], near.filter((j) => s.values[j] === -1).length);
        assert.equal(v.values[i], s.open[i] || m.revealed ? s.values[i] : -2);
      }
    }
    assert.equal(JSON.stringify(s), snapshot);
  }
});

test('Minesweeper Duo guards turn, moves, flags, hint and stale events', () => {
  const r = game(),
    s = r.match!.sweep!;
  const initial = { type: 'sweep' as const, round: 0, step: 0, action: 'open' as const, cell: 0 };
  const reject = (v: SweepMove, seat = 0) => assert.throws(() => onlineMove(r, seat, v), GameError);
  reject(initial, 1);
  reject({ ...initial, action: 'flag' });
  reject({ type: 'sweep', action: 'hint', step: 0, round: 0 });
  for (const cell of [-1, 0.5, 36, NaN]) reject({ ...initial, cell });
  reject({ ...initial, step: 1 });
  reject({ ...initial, round: 1 });
  assert.equal(s.step, 0);
  play(r, 'open');
  reject(initial, 1);
  reject({ ...initial, step: 1, action: 'flag' }, 1);
  const safe = s.values.findIndex((v, i) => v >= 0 && !s.open[i]);
  play(r, 'flag', safe);
  assert(s.flags[safe]);
  reject({ ...initial, cell: safe, step: 2 });
  play(r, 'flag', safe);
  assert(!s.flags[safe]);
  play(r, 'flag', safe);
  play(r, 'hint');
  assert(s.hint && !s.flags[safe] && s.open[safe] && s.lives === 3);
  reject({ type: 'sweep', action: 'hint', round: 0, step: 5 }, 1);
});

test('Minesweeper Duo opens neighbours when flagged, limits damage from a wrong flag, and ends on the third hit', () => {
  for (const right of [true, false]) {
    const r = game(),
      m = r.match!,
      s = m.sweep!;
    // Fix the top-left corner with one adjacent mine and two safe squares.
    s.step = 1;
    s.open[0] = true;
    s.values = s.values.map((_, i) => ([1, 21, 28, 30, 35].includes(i) ? -1 : 1));
    assert.deepEqual(clearable(s, 0), []);
    play(r, 'flag', right ? 1 : 6);
    assert.deepEqual(clearable(s, 0), right ? [6, 7] : [1, 7]);
    play(r, 'open', 0);
    assert.equal(s.lives, right ? 3 : 2);
    assert.equal(s.open[1], !right);
    assert.equal(s.open[7], right);
    if (!right) {
      play(r, 'open', 21);
      play(r, 'open', 28);
      assert.equal(s.lives, 0);
      assert(m.revealed);
      assert.equal(s.log[0].stars, 0);
      assert.equal(m.score, 0);
      assert.deepEqual(view(r, 0).match!.sweep!.values, s.values);
      assert.throws(() => play(r, 'hint'), GameError);
    }
  }
});

test('Minesweeper Duo alternates openers, keeps shared stars, restores, finishes once and swaps starters', () => {
  let r = game();
  for (let round = 0; round < 3; round++) {
    assert.equal(r.match!.turn, round % 2);
    const s = r.match!.sweep!;
    assert.equal(s.side, 6 + round);
    assert.equal(s.mines, 5 + round * 3);
    assert(!s.hint && s.lives === 3 && !s.step);
    play(r, 'open', 2);
    for (let i = 0; i < round; i++)
      play(
        r,
        'open',
        s.values.findIndex((v, j) => v === -1 && !s.open[j]),
      );
    while (!r.match!.revealed) {
      r = JSON.parse(JSON.stringify(r));
      const m = r.match!,
        board = m.sweep!,
        seat = m.turn;
      play(
        r,
        'open',
        board.values.findIndex((v, i) => v >= 0 && !board.open[i]),
      );
      if (!m.revealed) assert.equal(m.turn, 1 - seat);
    }
    assert.equal(r.match!.sweep!.log[round].stars, 3 - round);
    for (const seat of [0, 1]) onlineMove(r, seat, { type: 'next' });
  }
  assert(r.match!.finished);
  assert.equal(r.match!.score, 6);
  assert.equal(r.tally?.together, 1);
  act(r, 0, { type: 'again' });
  assert.equal(r.match!.turn, 1);
  assert.equal(r.match!.score, 0);
  assert.equal(r.match!.sweep!.log.length, 0);
});
