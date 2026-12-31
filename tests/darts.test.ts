import test from 'node:test';
import assert from 'node:assert/strict';
import { act, GameError, makeRoom, onlineMove, view, type Match, type Room } from '../lib/games';
import {
  checkout,
  dartsActions,
  dartPoint,
  dartScore,
  pickDartsAim,
  visitCap,
  wedges,
  type DartsMove,
} from '../lib/darts';
const game = () =>
  makeRoom(
    'DART1234',
    [
      { name: 'Summer', avatar: 1 },
      { name: 'Rio', avatar: 2 },
    ],
    'darts',
  );
const shot = (m: Match, value = 20, ring = 1, release = 0): DartsMove => ({
  type: 'darts',
  step: m.darts!.step,
  value,
  ring,
  release,
});
test('Darts 301 assigns exact scores for all 62 targets, thin wires, centre and misses', () => {
  assert.deepEqual(wedges, [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]);
  for (const value of [...wedges, 25]) {
    for (const ring of value === 25 ? [1, 2] : [1, 2, 3]) {
      const p = dartPoint({ value, ring }, 0, 0);
      assert.deepEqual(pickDartsAim(p.x, p.y), { value, ring });
      assert.equal(dartScore(p.x, p.y).score, value * ring);
    }
  }
  for (const [radius, score] of [
    [6.35, 50],
    [6.36, 25],
    [15.9, 25],
    [16, 20],
    [98.99, 20],
    [99, 60],
    [107, 60],
    [107.1, 20],
    [162, 40],
    [170, 40],
    [171, 0],
  ])
    assert.equal(dartScore(0, -radius).score, score);
  assert.equal(dartScore(132, 0).score, 6);
  assert.equal(dartScore(-132, 0).score, 11);
  assert.equal(dartScore(0, 132).score, 3);
  for (const step of [0, 1]) {
    for (const release of [-1000, 1000]) {
      const point = dartPoint({ value: 20, ring: 3 }, release, step);
      assert.notEqual(dartScore(point.x, point.y).score, 60);
    }
  }
});
test('Darts keeps invalid, stale and out-of-turn throws off the scoresheet', () => {
  const r = game(),
    m = r.match!,
    v = shot(m);
  const refuse = (seat: number, patch: Partial<DartsMove>) => {
    const before = JSON.stringify(m);
    assert.throws(() => onlineMove(r, seat, { ...v, ...patch }), GameError);
    assert.equal(JSON.stringify(m), before);
  };
  refuse(1, {});
  for (const patch of [
    { value: 0 },
    { value: 21 },
    { value: 9.5 },
    { ring: 4 },
    { ring: -1 },
    { value: 25, ring: 3 },
    { release: NaN },
    { release: -1001 },
    { release: 1001 },
    { release: 0.1 },
    { step: 4 },
  ])
    refuse(0, patch);
  onlineMove(r, 0, v);
  refuse(0, {});
  assert.equal(m.darts!.step, 1);
  assert.deepEqual(m.points, [20, 0]);
});
test('Darts bust loses the full visit, while a single-point finish is legal', () => {
  const r = game(),
    m = r.match!,
    s = m.darts!;
  function play(value: number, ring = 1) {
    act(r, m.turn, shot(m, value, ring));
  }
  for (let i = 0; i < 3; i++) play(20, 3);
  for (let i = 0; i < 3; i++) play(1);
  play(20, 3);
  play(20, 3);
  play(2);
  assert.equal(s.hits.at(-1)?.bust, true);
  assert.equal(s.hits.at(-1)?.before, 1);
  assert.equal(s.hits.at(-1)?.after, 121);
  assert.deepEqual(m.points, [180, 3]);
  assert.equal(m.turn, 1);
  for (let i = 0; i < 3; i++) play(1);
  play(20, 3);
  play(20, 3);
  play(1);
  assert(m.finished);
  assert.equal(m.winner, 0);
  assert.equal(m.points[0], 301);
  assert.deepEqual(dartsActions(m), []);
});
test('Darts checkout suggestions are exact, with turns and starters preserved through reloads and rematches', () => {
  for (let left = 1; left <= 180; left++)
    for (let n = 1; n <= 3; n++) {
      const path = checkout(left, n);
      assert(path.length <= n);
      if (left <= 20) assert.equal(path.length, 1);
      if (path.length)
        assert.equal(
          path.reduce((p, a) => p + a.value * a.ring, 0),
          left,
        );
    }
  let r: Room = game();
  for (let starter = 0; starter <= 1; starter++) {
    while (!r.match!.finished) {
      r = JSON.parse(JSON.stringify(r));
      const m = r.match!,
        seat = m.turn;
      assert.deepEqual(view(r, 0).match!.darts, view(r, 1).match!.darts);
      onlineMove(r, seat, dartsActions(view(r, seat).match!)[0]);
    }
    assert.equal(r.match!.winner, starter);
    assert.equal(r.match!.darts!.step, 9);
    assert.equal(r.match!.points[starter], 301);
    if (!starter) {
      for (const i of [0, 1]) onlineMove(r, i, { type: 'again' });
      assert.deepEqual(r.match!.points, [0, 0]);
      assert.equal(r.match!.darts!.step, 0);
      assert.equal(r.match!.turn, 1);
    }
  }
});
test('Darts caps play after equal visits and allows a tie if neither side checks out', () => {
  for (const leader of [-1, 0, 1]) {
    const r = game(),
      m = r.match!;
    while (!m.finished) {
      const step = m.darts!.step;
      assert(step < visitCap * 6);
      act(r, m.turn, shot(m, 20, 2, leader === m.turn && step < 6 ? 0 : step % 2 ? -1000 : 1000));
    }
    assert.equal(m.darts!.step, visitCap * 6);
    assert.equal(m.winner, leader);
  }
});
