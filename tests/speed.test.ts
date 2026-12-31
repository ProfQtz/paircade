import test from 'node:test';
import assert from 'node:assert/strict';
import { act, GameError, makeRoom, newMatch, onlineMove, view, type Match } from '../lib/games';
import {
  finish,
  lap,
  speedGame,
  speedCircuits,
  speedActions,
  speedPreview,
  type SpeedMove,
  type Gear,
} from '../lib/speed';

const players = [
  { name: 'Kay', avatar: 2 },
  { name: 'Ray', avatar: 1 },
];
const move = (m: Match, gear: Gear = 'drift', lane = 0): SpeedMove => ({
  type: 'speed',
  step: m.speed!.step,
  lane,
  gear,
});

test('Speedway previews lane changes, braking, fuel and jumps, including the final crossing', () => {
  const s = newMatch('speed').speed!;
  s.lane = [0, 1];
  s.cones = [[2], [1, 4]];
  s.boosts = [[3], [3]];
  assert.equal(speedPreview(s, 0, 1, 'charge').gain, 1);
  assert.equal(speedPreview(s, 0, 1, 'charge').fuel, 2);
  assert.equal(speedPreview(s, 0, 0, 'nitro').gain, 2);
  assert.equal(speedPreview(s, 0, 0, 'nitro').fuel, 0);
  assert.equal(speedPreview(s, 0, 1, 'nitro').gain, 1);
  assert(speedPreview(s, 0, 1, 'nitro').braked);
  assert.equal(speedPreview(s, 0, 1, 'drift').gain, 5);
  assert.equal(speedPreview(s, 0, 1, 'drift').fuel, 1);
  s.distance[0] = finish - 2;
  assert.equal(speedPreview(s, 0, 0, 'nitro').gain, 5);
  assert.equal(speedPreview(s, 0, 1, 'drift').gain, 3);
  s.distance[0] = lap - 2;
  assert.equal(speedPreview(s, 0, 0, 'nitro').gain, 4);
  s.fuel[0] = 3;
  assert.equal(speedPreview(s, 0, 0, 'charge').fuel, 3);
});
test('Drive validation rejects invalid seats, stale turns and unavailable nitro without changing the cars', () => {
  const r = makeRoom('RACE', players, 'speed'),
    m = r.match!,
    s = m.speed!;
  const prev = structuredClone(m);
  for (const lane of [-1, 0.5, 2, NaN, false, '0'])
    assert.throws(() => act(r, 0, move(m, 'nitro', lane as number)), GameError);
  assert.throws(() => act(r, 0, move(m, 'park' as Gear)), GameError);
  assert.throws(() => act(r, 1, move(m)), GameError);
  assert.deepEqual(m, prev);
  const old = move(m);
  act(r, 0, move(m, 'nitro'));
  act(r, 1, move(m));
  assert.throws(() => act(r, 0, old), GameError);
  assert.throws(() => act(r, 0, move(m, 'nitro')), GameError);
  assert.equal(s.fuel[0], 0);
  assert(speedActions(m).every((x) => x.gear !== 'nitro'));
});
test('A bolt is spent once, equal turns include a reply at the line, and extra distance wins', () => {
  const r = makeRoom('RACE', players, 'speed'),
    m = r.match!,
    s = m.speed!;
  s.cones = [[], []];
  s.boosts = [[3], [5]];
  act(r, 0, move(m));
  assert.equal(s.distance[0], 5);
  act(r, 1, move(m));
  assert.equal(s.distance[1], 3);
  assert.deepEqual(s.boosts, [[], [5]]);
  s.distance = [finish - 3, finish - 4];
  s.lane = [0, 1];
  act(r, 0, move(m));
  assert(!m.revealed);
  assert.equal(m.turn, 1);
  act(r, 1, move(m, 'nitro', 1));
  assert(m.revealed);
  assert.deepEqual(m.points, [0, 2]);
  assert.deepEqual(s.log[0].distance, [finish, finish + 1]);
  assert.equal(s.log[0].turns, 2);
  assert.throws(() => act(r, 0, move(m)), GameError);
  act(r, 0, { type: 'next' });
  assert.equal(m.turn, 1);
  m.speed!.distance = [finish - 3, finish - 3];
  act(r, 1, move(m));
  act(r, 0, move(m));
  assert.deepEqual(m.points, [1, 3]);
});
test('All eight circuits always finish, including the slowest repeated lane changes, with reloads and rematches', () => {
  assert.equal(speedCircuits.length, speedGame.rounds);
  for (let test = 0; test < 12; test++) {
    let r = makeRoom('RACE', players, 'speed');
    for (let race = 0; race < speedGame.rounds; race++) {
      const m = r.match!,
        s = m.speed!;
      assert.equal(m.round, race);
      assert.equal(m.turn, race % 2);
      assert.notEqual(s.lane[0], s.lane[1]);
      for (const lane of [0, 1]) {
        const all = s.cones[lane].concat(s.boosts[lane]);
        assert(all.every((n) => n > 0 && n < lap));
        assert.equal(new Set(all).size, all.length);
      }
      while (!r.match!.revealed) {
        const state = r.match!,
          current = state.speed!,
          seat = state.turn;
        const valid = speedActions(view(r, seat).match!);
        const a =
          test === 0
            ? move(state, 'charge', 1 - current.lane[seat])
            : valid[(test * 3 + current.step) % valid.length];
        const projected = speedPreview(current, seat, a.lane, a.gear);
        assert(projected.gain >= 1 && projected.gain <= 7);
        onlineMove(r, seat, a);
        assert.equal(current.distance[seat], projected.from + projected.gain);
        assert(current.turns <= 2 * finish);
        if (test === 1) r = JSON.parse(JSON.stringify(r));
      }
      assert.equal(r.match!.speed!.turns % 2, 0);
      assert.equal(r.match!.points[0] + r.match!.points[1], 2 * (race + 1));
      assert.deepEqual(view(r, 0).match, view(r, 1).match);
      for (const seat of [1, 0]) onlineMove(r, seat, { type: 'next' });
    }
    assert(r.match!.finished);
    assert.equal(r.tally!.recent.length, 1);
    assert.equal(r.tally!.recent[0].winner, r.match!.winner);
    assert.equal(r.match!.speed!.log.length, speedGame.rounds);
    act(r, 0, { type: 'again' });
    assert.equal(r.match!.speed!.log.length, 0);
    assert.equal(r.match!.turn, 1);
  }
});
