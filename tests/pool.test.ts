import test from 'node:test';
import assert from 'node:assert/strict';
import { act, GameError, makeRoom, onlineMove, view, type Room } from '../lib/games';
import { poolActions, poolShot, poolGuide, poolTable, poolLimit, type PoolMove } from '../lib/pool';

const game = () =>
  makeRoom(
    'FELT1234',
    [
      { name: 'Sun', avatar: 1 },
      { name: 'Sky', avatar: 4 },
    ],
    'pool',
  );
const fire = (angle: number, power: number, step = 0): PoolMove => ({ type: 'pool', angle, power, step });
const centre = { id: 0, x: 132, y: 220 };

test('Pool transfers momentum, pots the correct colour and retains the turn with deterministic replays', () => {
  const r = game(),
    m = r.match!,
    s = m.pool!;
  s.balls = [centre, { id: 3, x: 66, y: 220 }];
  const shot = fire(27000, 65);
  const preview = poolGuide(s.balls, shot);
  assert.equal(preview.hit?.id, 3);
  assert.equal(preview.end.x, 87);
  assert(preview.tip!.x < 66);
  const recorded = poolShot(s.balls, shot, true);
  assert.deepEqual(recorded.frames[0], s.balls);
  assert.deepEqual(recorded.frames.at(-1), recorded.after);
  assert.deepEqual(recorded, poolShot(JSON.parse(JSON.stringify(s.balls)), shot, true));
  assert(recorded.frames.length > 1);
  onlineMove(r, 0, shot);
  assert.equal(m.turn, 0);
  assert.deepEqual(s.balls, recorded.after);
  assert.deepEqual(m.points, [1, 0]);
  assert.deepEqual(s.sunk, [[3], []]);
  assert.equal(s.last!.scratch, false);
  assert.deepEqual(view(r, 0).match!.pool, view(r, 1).match!.pool);
});

test('A scratch respots the cue even if blocked. A simultaneous colour is credited to the partner', () => {
  const r = game(),
    m = r.match!,
    s = m.pool!;
  const occupied = s.balls[0];
  s.balls = [centre, { ...occupied, id: 3 }];
  act(r, 0, fire(27000, 65));
  assert.equal(m.turn, 1);
  assert.equal(s.last?.scratch, true);
  assert.equal(s.balls[0].id, 0);
  assert(Math.hypot(s.balls[0].x - occupied.x, s.balls[0].y - occupied.y) > 2 * poolTable.r);
  assert.deepEqual(m.points, [0, 0]);
  s.balls = [centre, { id: 3, x: 61, y: 218 }];
  act(r, 1, fire(26620, 100, 1));
  assert.equal(s.last?.scratch, true);
  assert.deepEqual(s.sunk, [[3], []]);
  assert.deepEqual(m.points, [1, 0]);
  assert.equal(m.turn, 0);
});

test('A cushion reflects the white ball, low power can stop short, and stalled games end at the cap', () => {
  const shots = poolShot([{ ...centre, y: 120 }], fire(27000, 40), true);
  assert(!shots.scratch);
  const xs = shots.frames.map((f) => f[0].x);
  assert(Math.min(...xs) <= poolTable.r + 2.2);
  assert(xs.at(-1)! > Math.min(...xs));
  const r = game(),
    m = r.match!;
  assert(poolGuide(m.pool!.balls, fire(0, 1)).short);
  for (let i = 0; i < poolLimit; i++) {
    const shot = fire(i % 2 === 0 ? 9000 : 27000, 1, i);
    act(r, i % 2, shot);
  }
  assert(m.finished);
  assert.equal(m.winner, -1);
  assert.equal(r.tally!.draws, 1);
  assert.deepEqual(poolActions(m), []);
});

test('Pool refuses invalid power, angle, out of turn and stale strokes without modifying the layout', () => {
  const r = game(),
    m = r.match!;
  for (const [seat, move] of [
    [1, fire(0, 90)],
    [0, fire(-1, 80)],
    [0, fire(36000, 80)],
    [0, fire(1.1, 35)],
    [0, fire(NaN, 60)],
    [0, fire(0, 101)],
    [0, fire(0, 0)],
    [0, fire(0, 1.9)],
    [0, fire(10, Infinity)],
    [0, fire(0, 36, 1)],
  ] as const) {
    const before = JSON.stringify(m);
    assert.throws(() => onlineMove(r, seat, move), GameError);
    assert.equal(JSON.stringify(m), before);
  }
  const first = fire(0, 93);
  onlineMove(r, m.turn, first);
  assert.throws(() => onlineMove(r, m.turn, first), GameError);
});

test('Pool matches finish, score once and rotate the break on a rematch across refreshes', () => {
  let r: Room = game();
  for (let gameNo = 0; gameNo < 2; gameNo++) {
    assert.equal(r.match!.turn, gameNo);
    assert.deepEqual(r.match!.points, [0, 0]);
    while (!r.match!.finished) {
      r = JSON.parse(JSON.stringify(r));
      const m = r.match!,
        s = m.pool!;
      assert(s.step < poolLimit);
      const shot = poolActions(view(r, m.turn).match!)[0];
      onlineMove(r, m.turn, shot);
      const ids = s.balls
        .map((b) => b.id)
        .concat(s.sunk.flat())
        .sort();
      assert.deepEqual(ids, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      assert.deepEqual(
        s.sunk.map((a) => a.length),
        m.points,
      );
      assert(
        s.balls.every(
          (b) =>
            b.x >= poolTable.r &&
            b.x <= poolTable.w - poolTable.r &&
            b.y >= poolTable.r &&
            b.y <= poolTable.h - poolTable.r,
        ),
      );
    }
    assert(r.match!.points[r.match!.winner] >= 5);
    assert.equal(
      r.tally!.wins.reduce((a, b) => a + b),
      gameNo + 1,
    );
    if (gameNo === 0) for (const seat of [1, 0]) onlineMove(r, seat, { type: 'again' });
  }
});
