import test from 'node:test';
import assert from 'node:assert/strict';
import { act, onlineMove, view, makeRoom, GameError, type Match, type Room } from '../lib/games';
import { archGame, ranges, archActions, impact, drift, type ArchMove } from '../lib/arch';
const game = () =>
  makeRoom(
    'BAYTEST2',
    [
      { name: 'Milo', avatar: 2 },
      { name: 'Fern', avatar: 5 },
    ],
    'arch',
  );
const bull = (m: Match) => archActions(m)[0];
const miss = (m: Match): ArchMove => ({
  ...bull(m),
  x: 110 * Math.sign(m.arch!.wind[Math.floor(m.arch!.step / 2)]),
  y: -96,
});

test('Bullseye Bay uses equal crosswinds with reachable centres across every range and gust', () => {
  assert.equal(archGame.rounds, ranges.length);
  for (const [i, r] of ranges.entries()) {
    for (let w = 1; w <= r.gust; w++) {
      const a = drift(i, w),
        b = drift(i, -w);
      assert.equal(a.x, -b.x);
      assert.equal(a.y, b.y);
      assert(a.x > 0 && a.y < 0);
      assert(a.x < 110 && -a.y < 96);
      const hit = impact(i, w, { x: Math.round(-a.x), y: Math.round(-a.y) });
      assert.equal(hit.points, 10);
      assert.equal(hit.bull, true);
      for (let ring = 0; ring < 6; ring++) {
        const score = impact(i, w, { x: -a.x + ((ring + 0.5) * r.radius) / 5, y: -a.y });
        assert.equal(score.points, 10 - ring * 2);
      }
    }
  }
});

test('Bullseye Bay rejects stale, out-of-turn and forged shots including a second double', () => {
  const r = game(),
    m = r.match!,
    first = bull(m);
  const play = (seat: number, move: ArchMove) => onlineMove(r, seat, move);
  const refuse = (seat: number, patch: Partial<ArchMove>) => {
    const before = JSON.stringify(m);
    assert.throws(() => play(seat, { ...bull(m), ...patch }), GameError);
    assert.equal(JSON.stringify(m), before);
  };
  refuse(1, {});
  for (const invalid of [
    { x: 111 },
    { x: -111 },
    { y: -97 },
    { y: 97 },
    { y: 1.2 },
    { x: NaN },
    { x: Infinity },
    { step: 3 },
    { round: 1 },
    { gold: 1 as unknown as boolean },
  ])
    refuse(0, invalid);
  play(0, { ...first, gold: true });
  assert.deepEqual(m.points, [20, 0]);
  play(1, bull(m));
  refuse(0, first);
  refuse(0, { gold: true });
  for (let i = 0; i < 4; i++) play(m.turn, bull(m));
  assert.deepEqual(m.points, [40, 40]);
  assert.deepEqual(
    m.arch!.hits.map((h) => h.gold),
    [true, false, false, false, false, true],
  );
  assert(m.revealed);
  assert.deepEqual(archActions(m), []);
  for (const seat of [1, 0]) onlineMove(r, seat, { type: 'next' });
  refuse(m.turn, first);
});

test('Bullseye Bay alternates starters, keeps ties and winner totals accurate after reload and rematch', () => {
  let r: Room = game();
  for (let rematch = 0; rematch < 2; rematch++) {
    for (let round = 0; round < 8; round++) {
      for (let step = 0; step < 6; step++) {
        r = JSON.parse(JSON.stringify(r));
        const m = r.match!;
        const seat = (round + step + rematch) % 2;
        assert.equal(m.turn, seat);
        assert.equal(m.arch!.step, step);
        const visible = view(r, seat).match!;
        assert.deepEqual(visible.arch, view(r, 1 - seat).match!.arch);
        const a = seat === 1 && !rematch ? miss(visible) : bull(visible);
        onlineMove(r, seat, a);
      }
      const m = r.match!;
      assert(m.revealed);
      const entry = m.arch!.log[round];
      assert.deepEqual(entry.bulls, [3, rematch ? 3 : 0]);
      assert.deepEqual(entry.points, [40, rematch ? 40 : 0]);
      assert.deepEqual(
        m.points,
        entry.points.map((v) => v * (1 + round)),
      );
      for (const seat of [0, 1]) onlineMove(r, seat, { type: 'next' });
    }
    assert.equal(r.match!.finished, true);
    assert.equal(r.match!.winner, rematch ? -1 : 0);
    assert.deepEqual(r.tally!.wins, [1, 0]);
    assert.equal(r.tally!.draws, rematch);
    if (!rematch) for (const seat of [1, 0]) onlineMove(r, seat, { type: 'again' });
  }
});

test('Bullseye Bay works on one device, where next and rematch need only one tap', () => {
  const r = game();
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 6; j++) {
      const m = r.match!;
      act(r, m.turn, m.turn === 0 ? miss(m) : bull(m));
    }
    act(r, 0, { type: 'next' });
  }
  assert.equal(r.match!.winner, 1);
  assert.deepEqual(r.tally!.wins, [0, 1]);
  act(r, 1, { type: 'again' });
  assert.deepEqual(r.match!.points, [0, 0]);
  assert.equal(r.match!.arch!.step, 0);
  assert.deepEqual(r.match!.arch!.log, []);
});
