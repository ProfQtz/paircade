import assert from 'node:assert/strict';
import test from 'node:test';
import { act, GameError, makeRoom, newMatch, onlineMove, view } from '../lib/games';
import {
  bedCells,
  bedOwner,
  flowers,
  gardenGain,
  gardenSize,
  nextFlower,
  seasonLength,
  type GardenMove,
} from '../lib/garden';

function garden(starter = 0) {
  const room = makeRoom(
    'GARDENTT',
    [
      { name: 'Alice', avatar: 0 },
      { name: 'Bob', avatar: 1 },
    ],
    null,
  );
  room.match = newMatch('garden', starter);
  room.selected = 'garden';
  return room;
}
const plant = (flower: number, cell: number, water = false): GardenMove => ({
  type: 'garden',
  flower,
  cell,
  water,
});

test('Garden Rivals has one golden patch per bed and no hidden supply', () => {
  const r = garden();
  const g = r.match!.garden!;
  assert.equal(g.cells.length, 36);
  for (let bed = 0; bed < 9; bed++) assert.equal(bedCells(bed).filter((i) => g.targets[i] >= 0).length, 1);
  assert.ok(flowers.every((_, f) => g.targets.filter((x) => x === f).length >= 2));
  const copy = structuredClone(g);
  for (const seat of [0, 1]) assert.deepEqual(view(r, seat).match!.garden, copy);
  assert.deepEqual(g, copy);
});

test('Garden Rivals scores gold, neighbours, claiming a bed once, and doubling the whole move', () => {
  const g = garden().match!.garden!;
  g.targets.fill(-1);
  g.targets[7] = 1;
  for (const i of [0, 1, 6, 8, 13]) g.cells[i] = { owner: i === 0 || i > 7 ? 1 : 0, flower: 1 };
  assert.deepEqual(gardenGain(g, 0, plant(1, 7, true)), {
    base: 1,
    outline: 3,
    matches: 8,
    bed: 5,
    total: 34,
  });
  assert.equal(gardenGain(g, 1, plant(2, 7)).total, 1);
  assert.equal(bedOwner(g, 0), -1);
  g.cells[7] = { owner: 0, flower: 1 };
  g.cells[0] = null;
  assert.equal(bedOwner(g, 0), 0);
  assert.equal(gardenGain(g, 0, plant(1, 0)).total, 5);
  // The right edge does not connect to the start of the next row.
  assert.equal(gardenGain(g, 1, plant(1, 5)).matches, 0);
});

test('Garden Rivals rejects stale, malformed or unavailable choices before changing the garden', () => {
  const r = garden(),
    m = r.match!,
    g = m.garden!;
  const f = g.market[0],
    alternative = nextFlower(g);
  function reject(seat: number, a: GardenMove) {
    const clean = structuredClone(m);
    assert.throws(() => act(r, seat, a), GameError);
    assert.deepEqual(m, clean);
  }
  reject(1, plant(f, 1));
  for (const cell of [1.5, 36, -1, NaN]) reject(0, plant(f, cell));
  reject(0, plant(alternative, 0));
  reject(0, plant(f, 0, 'true' as unknown as boolean));
  act(r, 0, plant(f, 0, true));
  assert.equal(g.market[0], alternative);
  reject(1, plant(alternative, 0));
  reject(1, plant(f, 1));
  act(r, 1, plant(alternative, 1));
  reject(0, plant(f, 2, true));
});

test('Garden Rivals finishes in 36 legal alternating turns and refreshes water each season', () => {
  for (const starter of [0, 1]) {
    const r = garden(starter);
    const m = r.match!,
      g = m.garden!;
    const points = [0, 0];
    for (let i = 0; i < gardenSize; i++) {
      const seat = (starter + i) % 2;
      assert.equal(m.turn, seat);
      assert.equal(g.count, i);
      assert(!m.finished);
      assert.equal(g.water[seat], i % seasonLength < 2);
      assert.equal(new Set([...g.market, nextFlower(g)]).size, 4);
      const move = plant(g.market[i % 3], i, g.water[seat]);
      points[seat] += gardenGain(g, seat, move).total;
      onlineMove(r, seat, move);
      assert.deepEqual(m.points, points);
      assert.equal(view(r, 1 - seat).match!.garden!.cells[i]?.owner, seat);
    }
    assert(m.finished);
    assert.equal(m.winner, points[0] === points[1] ? -1 : Number(points[1] > points[0]));
    assert.equal(r.tally!.recent[0].winner, m.winner);
    assert.throws(() => act(r, m.turn, plant(0, 0)), GameError);
    onlineMove(r, 0, { type: 'again' });
    onlineMove(r, 1, { type: 'again' });
    assert.equal(r.match!.turn, 1 - starter);
    assert.equal(r.match!.garden!.count, 0);
    assert.deepEqual(r.match!.points, [0, 0]);
  }
});
