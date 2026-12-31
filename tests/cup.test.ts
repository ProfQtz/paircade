import assert from 'node:assert/strict';
import test from 'node:test';
import { act, makeRoom, makePlayer, view, onlineMove, GameError, type Room } from '../lib/games';
import { aligned, swapTiles, cupTotals, swapLimit, type CupTrial } from '../lib/cup';
import { gameCard } from '../lib/keepsake';

const start = () => makeRoom('CUP22222', [makePlayer('Bo', 0, 0), makePlayer('Ash', 2, 1)], 'cup');
const answer = (values: unknown) => ({ type: 'answer', answer: JSON.stringify(values) }) as const;
const next = { type: 'next' } as const;
function solve(tiles: number[]) {
  const current = tiles.slice(),
    moves: number[] = [];
  for (let i = 0; i < current.length; i++) {
    const j = current.indexOf(i);
    if (j === i) continue;
    moves.push(i, j);
    [current[i], current[j]] = [current[j], current[i]];
  }
  assert.equal(aligned(swapTiles(tiles, moves)), tiles.length);
  assert(moves.length / 2 < swapLimit(tiles.length));
  return moves;
}
function response(t: CupTrial, best: boolean) {
  switch (t.kind) {
    case 'puzzle':
      return best ? solve(t.tiles) : [0, 1];
    case 'hearts':
      return [best ? t.icons.filter((v) => !v).length : 0];
    case 'clock':
      return [t.target + (best ? 10 : 1300)];
    case 'stars':
      return best ? t.path : t.path.slice().reverse();
    case 'words':
      return [0, 1, 2];
  }
}
test('Cup laps are playable, private, recoverable and scored only on reveal', () => {
  let r = start();
  const first = r.match!.order;
  for (let i = 0; i < 20; i++) {
    const t = r.match!.cup!.trial;
    assert.equal(t.kind, ['puzzle', 'clock', 'words', 'stars', 'hearts'][i % 5]);
    if (t.kind === 'puzzle') {
      assert.equal(aligned(t.tiles), 0);
      assert.equal(t.cols * t.rows, t.tiles.length);
    }
    if (t.kind === 'stars') {
      assert.equal(new Set(t.path).size, t.path.length);
    }
    if (t.kind === 'words') {
      assert.equal(t.lengths[0] + t.lengths[1], t.bag.length);
    }
    const v = 1 - (i % 2);
    const before = view(r, 1 - v).match!;
    onlineMove(r, v, answer(response(t, v === 1)));
    r = JSON.parse(JSON.stringify(r)) as Room;
    assert.deepEqual(view(r, 1 - v).match, before);
    assert.equal(gameCard(r), null);
    assert.equal(view(r, v).match!.order.length, 0);
    assert.throws(() => onlineMove(r, v, answer(response(t, true))), GameError);
    onlineMove(r, 1 - v, answer(response(t, v !== 1)));
    const m = r.match!;
    assert(m.revealed);
    assert.deepEqual(view(r, 0).match, view(r, 1).match);
    assert.equal(m.cup!.log.length, i + 1);
    assert.equal(m.cup!.log[i].winner, t.kind === 'words' ? -1 : 1);
    assert.equal(m.points[0] + m.points[1], (i + 1) * 2);
    onlineMove(r, 1, next);
    assert.equal(m.round, i);
    onlineMove(r, 0, next);
  }
  assert.deepEqual(r.match!.points, [4, 36]);
  assert.equal(r.match!.winner, 1);
  assert.deepEqual(r.tally!.wins, [0, 1]);
  assert.deepEqual(
    cupTotals(r.match!.cup!).map((x) => x.points),
    [
      [0, 8],
      [0, 8],
      [4, 4],
      [0, 8],
      [0, 8],
    ],
  );
  const card = gameCard(r)!;
  assert.equal(card.blocks.length, 5);
  assert.throws(() => onlineMove(r, 0, next), GameError);
  for (const seat of [1, 0]) onlineMove(r, seat, { type: 'again' });
  assert.equal(r.match!.starter, 1);
  assert.deepEqual(r.match!.points, [0, 0]);
  assert(r.match!.order.every((v) => !first.includes(v)));
  assert.equal(card.blocks.length, 5);
  assert.equal(r.match!.cup!.log.length, 0);
});
test('Every cup event rejects bad submissions, duplicate tiles and excess moves', () => {
  const r = start(),
    m = r.match!;
  for (let i = 0; i < 5; i++) {
    const t = m.cup!.trial;
    const bad = [
      [[0], [1, 1], [2, 30], Array(40).fill(0)],
      [[50000], [0, 1]],
      [[6, 6], [90]],
      [[0, 1, 2, 3, 4, 5], [9], [3, 3]],
      [[500], [1, 2]],
    ];
    for (const value of [null, 0, '1', [], [true], [1.5], [-1], ...bad[i]]) {
      assert.throws(() => act(structuredClone(r), 0, answer(value)), GameError);
    }
    for (const seat of [0, 1]) act(r, seat, answer(response(t, true)));
    assert.equal(m.cup!.log[i].winner, -1);
    act(r, 0, next);
  }
  assert.deepEqual(m.points, [5, 5]);
});
test('Postcard puzzle awards the better swap count when both players finish', () => {
  const r = start(),
    m = r.match!,
    t = m.cup!.trial;
  assert(t.kind === 'puzzle');
  const solution = solve(t.tiles);
  act(r, 0, answer([0, 2, 0, 2, ...solution]));
  act(r, 1, answer(solution));
  assert.deepEqual(m.points, [0, 2]);
});
test('Each love letter puzzle uses exactly the letters on the tray', () => {
  const r = start(),
    m = r.match!;
  for (let i = 0; i < 20; i++) {
    const t = m.cup!.trial;
    for (const seat of [0, 1]) act(r, seat, answer(response(t, true)));
    if (t.kind === 'words') {
      const plain = m.cup!.log[i].solution.replace(' + ', '');
      assert.equal(plain.length, t.bag.length);
      assert.deepEqual(plain.split('').sort(), t.bag.slice().sort());
    }
    act(r, 1, next);
  }
  assert.equal(m.winner, -1);
  assert.equal(r.tally?.draws, 1);
});

test('Mini Cup rewards a second-lap comeback and counts it in every results summary', () => {
  const room = start();
  room.match = makeRoom('CUP22222', room.players, 'cup', true).match;
  const m = room.match!;
  for (let i = 0; i < 10; i++) {
    const trial = m.cup!.trial;
    act(room, 0, answer(response(trial, i < 5)));
    act(room, 1, answer(response(trial, i >= 5)));
    if (i >= 5 && trial.kind !== 'words') assert.ok(m.cup!.log[i].comeback);
    act(room, 1, next);
  }
  assert(m.finished);
  assert.equal(m.winner, 1);
  assert.deepEqual(m.points, [10, 14]);
  assert.equal(room.tally!.recent[0].detail, '10 – 14');
  const recap = cupTotals(m.cup!);
  assert.deepEqual(
    [0, 1].map((seat) => recap.reduce((a, x) => a + x.points[seat], 0)),
    m.points,
  );
  assert.equal(gameCard(room)?.blocks.length, 5);
});
