import test from 'node:test';
import assert from 'node:assert/strict';
import { act, onlineMove, view, makeRoom, GameError, type Room } from '../lib/games';
import { coord, fleetActions, hull, legalFleet, nearby, randomFleet, type FleetMove } from '../lib/fleet';

const game = () =>
  makeRoom(
    'FLEET123',
    [
      { name: 'Mia', avatar: 1 },
      { name: 'Leo', avatar: 5 },
    ],
    'fleet',
  );
const ships = [
  [0, 1, 2, 3],
  [12, 19, 26],
  [35, 36],
];
const put = (r: Room, layout = ships): FleetMove => ({
  type: 'fleet',
  step: r.match!.fleet!.step,
  action: 'place',
  ships: layout,
});
const aim = (r: Room, cell: number, action: 'fire' | 'scan' = 'fire'): FleetMove => ({
  type: 'fleet',
  step: r.match!.fleet!.step,
  action,
  cell,
});
const play = (r: Room, move: FleetMove) => onlineMove(r, r.match!.turn, move);
function reject(r: Room, move: FleetMove, seat = r.match!.turn) {
  const before = JSON.stringify(r.match);
  assert.throws(() => onlineMove(r, seat, move), GameError);
  assert.equal(JSON.stringify(r.match), before);
}

test('Fleet setup allows only three straight, distinct boats inside the grid, never wrapped or overlapping', () => {
  assert.equal(coord(0), 'A1');
  assert.equal(coord(48), 'G7');
  assert.equal(nearby(6, 7), false);
  assert.deepEqual(hull(6, 2, false), []);
  assert.deepEqual(hull(6, 2, true), [6, 13]);
  for (let i = 0; i < 100; i++) assert(legalFleet(randomFleet()));
  const r = game();
  reject(r, put(r), 1);
  reject(r, aim(r, 3));
  reject(r, aim(r, 3, 'scan'));
  for (const b of [
    [],
    [
      [0, 1],
      [2, 3, 4],
      [35, 36],
    ],
    [
      [0, 1, 2, 3],
      [2, 9, 16],
      [35, 36],
    ],
    [
      [3, 4, 5, 6],
      [12, 13, 14],
      [35, 36],
    ],
    [
      [0, 1, 2, 3],
      [1.5, 2.5, 3.5],
      [35, 36],
    ],
    [
      [0, 1, 2, 3],
      [4, 5, 6],
      [47, 54],
    ],
    [
      [0, 1, 2, 3],
      [4, 5, 6],
      [36, 35],
    ],
    [
      [0, 1, 2, 3],
      [4, 5, 6],
      [37, 48],
    ],
    [
      [0, 1, 2, 3],
      [4, 5, 6],
      [-1, 0],
    ],
    [
      [0, 1, 2, 3],
      [4, 5, 6],
      [37, NaN],
    ],
    null as unknown as number[][],
  ])
    reject(r, put(r, b));
  const layout = ships.map((b) => b.slice());
  play(r, put(r, layout));
  layout[0][0] = 43;
  assert.deepEqual(r.match!.fleet!.ships[0], ships);
  assert.equal(r.match!.turn, 1);
  assert.deepEqual(view(r, 1).match!.fleet!.ships[0], []);
  play(r, put(r));
  assert.equal(r.match!.turn, 0);
  reject(r, put(r));
});

test('Sonar gives two private, optional scans. Counts stay live across overlapping zones and reloads', () => {
  const r = game();
  play(r, put(r));
  play(r, put(r));
  const stale = aim(r, 1);
  play(r, aim(r, 0, 'scan'));
  const m = r.match!,
    s = m.fleet!;
  assert.equal(m.turn, 0);
  assert.deepEqual(s.echoes[0], [{ cell: 0, count: 2 }]);
  assert.deepEqual(view(r, 1).match!.fleet!.echoes, [[], []]);
  reject(r, stale);
  reject(r, aim(r, 0, 'scan'));
  play(r, aim(r, 1, 'scan'));
  assert.equal(s.echoes[0][1].count, 3);
  reject(r, aim(r, 2, 'scan'));
  assert.equal(fleetActions(m).filter((a) => a.action === 'scan').length, 0);
  reject(r, aim(r, 1), 1);
  for (const n of [1.1, -1, NaN, Infinity, 49, '0' as unknown as number]) reject(r, aim(r, n));
  play(r, aim(r, 1));
  assert.equal(m.turn, 1);
  assert.deepEqual(m.points, [1, 0]);
  assert.deepEqual(
    s.echoes[0].map((v) => v.count),
    [1, 2],
  );
  assert.deepEqual(s.shots[0], [{ cell: 1, hit: true, sunk: [] }]);
  assert.deepEqual(view(r, 0).match!.fleet!.ships[1], []);
  play(r, aim(r, 18));
  reject(r, aim(r, 1));
  play(r, aim(r, 16));
  play(r, aim(r, 19, 'scan'));
  assert.equal(s.echoes[1][0].count, 3);
  assert.deepEqual(view(r, 0).match!.fleet!.echoes[1], []);
  play(r, aim(r, 19));
  assert.equal(s.echoes[1][0].count, 2);
  play(r, aim(r, 36));
  play(r, aim(r, 12, 'scan'));
  assert.equal(s.echoes[1][1].count, 1);
  const restored = JSON.parse(JSON.stringify(r));
  assert.deepEqual(view(restored, 1).match!.fleet, view(r, 1).match!.fleet);
});

test('The final hit reveals both fleets, scores once and alternates the next starter', () => {
  const r = game();
  play(r, put(r));
  play(r, put(r));
  for (const [i, cell] of ships.flat().entries()) {
    play(r, aim(r, cell));
    const boat = ships.find((b) => b.includes(cell))!;
    const last = r.match!.fleet!.shots[0].at(-1)!;
    assert.deepEqual(last.sunk, boat.at(-1) === cell ? boat : []);
    if (i < 8) play(r, aim(r, 40 + i));
  }
  assert.equal(r.match!.finished, true);
  assert.equal(r.match!.winner, 0);
  assert.deepEqual(r.tally!.wins, [1, 0]);
  assert.deepEqual(r.match!.points, [9, 0]);
  for (const seat of [0, 1]) {
    assert.deepEqual(view(r, seat).match!.fleet!.ships, [ships, ships]);
    assert.deepEqual(fleetActions(r.match!), []);
  }
  reject(r, aim(r, 42));
  for (const seat of [1, 0]) onlineMove(r, seat, { type: 'again' });
  assert.equal(r.match!.turn, 1);
  assert.deepEqual(r.match!.points, [0, 0]);
  assert.equal(r.match!.fleet!.step, 0);
  assert.deepEqual(r.match!.fleet!.shots, [[], []]);
});
test('A shared-device match can be played from masked views with a refresh on every move', () => {
  let r: Room = game();
  for (let replay = 0; replay < 2; replay++) {
    while (!r.match!.finished) {
      r = JSON.parse(JSON.stringify(r));
      const m = r.match!,
        seat = m.turn;
      const visible = view(r, seat).match!;
      assert(m.fleet!.step < 100);
      assert.deepEqual(visible.fleet!.ships[1 - seat], []);
      const move = fleetActions(visible)[0];
      assert(move);
      act(r, seat, move);
    }
    assert.equal(r.match!.points[r.match!.winner], 9);
    if (!replay) act(r, 1, { type: 'again' });
  }
});
