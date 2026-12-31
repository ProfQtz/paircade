import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GemsGame } from '../app/gems';
import { BlocksGame } from '../app/blocks';
import { FruitGame, FruitScore } from '../app/fruit';
import { act, GameError, makeRoom, onlineMove, view, type Move, type Room } from '../lib/games';
import { puzzles20Keepsakes } from '../lib/puzzles20';
import { firstFit, placement, shapeSquares, stone, type BlocksMove } from '../lib/blocks';
import { gemHint, gemLines, swapGems } from '../lib/gems';
import { fillLine, fruitFloor, fruitWidth, pour, radii } from '../lib/fruit';

const players = [{ name: 'Dev', avatar: 0 }, { name: 'Al', avatar: 1 }];
const create = (id: 'gems' | 'blocks' | 'fruit', quick = false) => makeRoom('PAIRGAMES', players, id, quick);
const resume = (room: Room) => JSON.parse(JSON.stringify(room)) as Room;

function reject(room: Room, move: Move, seat = room.match!.turn) {
  const before = JSON.stringify(room.match);
  assert.throws(() => onlineMove(room, seat, move), GameError);
  assert.equal(JSON.stringify(room.match), before);
}

test('Gem Rivals rejects stale, illegal and wrapping swaps and accounts for every cascade', () => {
  const room = create('gems');
  const m = room.match!, s = m.gems!;
  assert.deepEqual(gemLines(s.grid), []);
  const [from, to] = gemHint(s.grid);
  const move = { type: 'gems' as const, step: 0, from, to };
  reject(room, move, 1);
  reject(room, { ...move, from: 6, to: 7 });
  reject(room, { ...move, from: 1, to: 9 });
  reject(room, { ...move, from: 1.5 });
  reject(room, { ...move, from: -1 });
  const next = swapGems(s.grid, from, to);
  onlineMove(room, 0, move);
  reject(room, move);
  assert.deepEqual(s.last!.waves[0].grid, next);
  assert.deepEqual(gemLines(s.grid), []);
  assert.equal(m.turn, 1);
  const score = s.last!.waves.reduce((sum, wave, idx) => {
    assert.deepEqual(wave.cleared, gemLines(wave.grid));
    const value = wave.cleared.reduce((n, i) => n + (wave.grid[i] === s.bonus ? 2 : 1), 0);
    return sum + value * Math.min(3, idx + 1);
  }, 0);
  assert.equal(score, m.points[0]);
  assert.equal(m.points[1], 0);
});

test('Block Battle handles crossing clears, rocks, private draws and invalid placements', () => {
  const room = create('blocks');
  const m = room.match!, s = m.blocks!;
  const move: BlocksMove = { type: 'blocks', step: 0, slot: 0, rotation: 0, cell: 0 };
  reject(room, move, 1);
  reject(room, { ...move, slot: 3 });
  reject(room, { ...move, rotation: -1 });
  reject(room, { ...move, rotation: 1000000 });
  reject(room, { ...move, cell: 6 });
  reject(room, { ...move, cell: 43 });
  for (const seat of [0, 1]) assert.deepEqual(view(room, seat).match!.blocks!.supply, []);
  assert(s.supply.length);
  s.grids[0] = s.grids[0].map((_, i) => (i > 0 && (i < 7 || (i % 7 === 0 && i >= 14))) ? 3 : 0);
  reject(room, { ...move, cell: 1 });
  onlineMove(room, 0, move);
  assert.equal(m.points[0], 3 + 16 + 5);
  assert.equal(s.last!.lines, 2);
  assert.equal(s.last!.cleared.length, 13);
  assert.equal(s.grids[0].filter(Boolean).length, 1);
  assert.equal(s.grids[1].filter((v) => v === stone).length, 2);
  assert.equal(s.hands[0][0], s.supply[3]);
  reject(room, move);
});

test('Block Battle always finds room after a jam and rotates around the marked square', () => {
  const room = create('blocks');
  const s = room.match!.blocks!;
  for (let i = 0; i < 4; i++) {
    const shape = shapeSquares(7, i);
    assert.equal(placement(s.grids[0], shape, 16)[0], 16);
  }
  s.grids[1].fill(stone);
  s.hands[1] = [3, 9, 10];
  assert.equal(firstFit(s.grids[1], s.hands[1]), undefined);
  onlineMove(room, 0, { type: 'blocks', step: 0, slot: 0, rotation: 0, cell: 0 });
  assert(s.last!.swept > 0);
  assert(firstFit(s.grids[1], s.hands[1]));
});

test('Fruit Fusion presses a melon, doubles in the gold lane and replays deterministically', () => {
  const drop = { before: [{ x: 143, y: fruitFloor - radii[4], fruit: 4 }], x: 143, fruit: 4, lane: 1 };
  const high = pour(drop, true);
  assert.equal(high.pressed, 1);
  assert.equal(high.earned, 70);
  assert.equal(high.orbs.length, 0);
  assert.deepEqual(high.frames.at(-1)!.orbs, high.orbs);
  assert.equal(pour({ ...drop, lane: 0 }).earned, 35);
  const room = create('fruit'), s = room.match!.fruit!;
  const move = { type: 'fruit' as const, step: 0, x: 121, trade: true };
  reject(room, move, 1);
  reject(room, { ...move, x: NaN });
  reject(room, { ...move, x: 121.5 });
  reject(room, { ...move, x: 0 });
  reject(room, { ...move, x: fruitWidth });
  const queue = s.next.slice();
  onlineMove(room, 0, move);
  assert.equal(s.last!.fruit, queue[1]);
  assert.equal(s.next[0], queue[0]);
  assert.notEqual(s.next[0], s.next[1]);
  assert.equal(s.trade[0], false);
  assert.deepEqual(pour(resume(room).match!.fruit!.last!, true).orbs, s.orbs);
  reject(room, move);
  onlineMove(room, 1, { ...move, step: 1 });
  reject(room, { ...move, step: 2 });
});

test('Fruit Fusion ends on settled overflow, never while a fruit is still falling', () => {
  const room = create('fruit');
  const s = room.match!.fruit!;
  // A near-full basket from play. One more berry on the right crosses the fill line.
  s.orbs = [
    [247,274,3], [25,288,1], [139,274,3], [192,293,0], [71,256,2], [20,243,0], [193,207,4], [127,152,3],
    [47,182,4], [266,218,0], [257,174,1], [20,121,0], [185,141,0], [75,115,1], [222,104,2], [266,130,0],
  ].map(([x, y, fruit]) => ({ x, y, fruit }));
  s.next[0] = 0;
  onlineMove(room, 0, { type: 'fruit', step: 0, x: 266, trade: false });
  assert(s.orbs.some(o => o.y - radii[o.fruit] < fillLine));
  assert(s.overflow && room.match!.finished);
  for (const seat of [0, 1]) assert(renderSeat(room, seat, true).includes('>1 / 54</span>'));
});

for (const quick of [true, false]) {
  for (const id of ['gems', 'blocks', 'fruit'] as const) {
    test(id + (quick ? ' quick' : ' full') + ' plays to completion with recovery, tally and rematch', () => {
      let room = create(id, quick);
      const expected = { gems: quick ? 8 : 16, blocks: quick ? 12 : 24, fruit: quick ? 24 : 54 }[id];
      assert.equal(room.match![id]!.limit, expected);
      for (let turn = 0; !room.match!.finished; turn++) {
        room = resume(room);
        const m = room.match!, seat = m.turn;
        const step = m[id]!.step;
        assert.equal(step, turn);
        assert.equal(seat, turn % 2);
        assert(step < (id === 'fruit' ? expected : 2 * expected));
        if (id === 'blocks') {
          const s = m.blocks!, fit = firstFit(s.grids[seat], s.hands[seat]);
          assert(fit);
          onlineMove(room, seat, { type: id, step, ...fit });
        } else if (id === 'gems') {
          const s = m.gems!;
          const [from, to] = gemHint(s.grid);
          const before = s.bonus;
          onlineMove(room, seat, { type: id, step, from, to });
          assert(gemHint(s.grid).length);
          if (seat === 1 && !m.finished) assert.notEqual(s.bonus, before);
        } else {
          const s = m.fruit!;
          const target = s.orbs.find((o) => o.fruit === s.next[0]);
          const x = target ? Math.round(target.x) : 52 + (step * 47) % 182;
          onlineMove(room, seat, { type: id, step, x, trade: false });
          for (const o of s.orbs) {
            assert(o.x >= radii[o.fruit] && o.x <= fruitWidth - radii[o.fruit]);
            assert(o.y + radii[o.fruit] <= fruitFloor);
          }
        }
      }
      if (id === 'fruit') {
        assert.equal(room.tally!.together, 1);
        assert.equal(room.tally!.recent[0].detail, room.match!.score + ' juice');
      } else {
        const [a, b] = room.match!.points;
        assert.equal(room.match!.winner, a === b ? -1 : Number(b > a));
        assert.equal(room.tally!.recent[0].winner, room.match!.winner);
      }
      const cards = puzzles20Keepsakes(view(room, 1).match!, players.map(p => p.name));
      assert.equal(cards.length, 2);
      assert(cards.every(c => c.label && c.text && !/undefined|NaN/.test(c.text)));
      act(room, 0, { type: 'again' });
      assert.equal(room.match!.turn, 1);
      assert.equal(room.match![id]!.step, 0);
      assert.equal(room.match![id]!.limit, expected);
    });
  }
}

function renderSeat(r: Room, seat: number, counter = false) {
  const room = view(r, seat);
  const m = room.match!;
  const game = m.id === 'gems' ? GemsGame : m.id === 'blocks' ? BlocksGame : counter ? FruitScore : FruitGame;
  return renderToStaticMarkup(createElement(game, { room, m, seat, local: false, busy: false, send() {} }));
}

test('Puzzle controls belong to the active player, and both seats identify the replay before taking a turn', () => {
  for (const id of ['fruit', 'gems', 'blocks'] as const) {
    const room = create(id, true);
    const m = room.match!;
    const controls = /<(?:button|input)\b[^>]*>/g;
    const isLocked = (markup: string) => markup.match(controls)!.every((tag) => tag.includes('disabled'));
    assert.equal(isLocked(renderSeat(room, 0)), false);
    assert.equal(isLocked(renderSeat(room, 1)), true);
    if (id === 'gems') {
      const [from, to] = gemHint(m.gems!.grid);
      onlineMove(room, 0, { type: id, step: 0, from, to });
    } else if (id === 'blocks') {
      onlineMove(room, 0, { type: id, step: 0, slot: 0, rotation: 0, cell: 0 });
    } else {
      onlineMove(room, 0, { type: id, step: 0, x: 143, trade: true });
    }
    for (const seat of [0, 1]) {
      const replay = renderSeat(resume(room), seat);
      assert.match(replay, /Dev’s (move|drop)/);
      assert(isLocked(replay));
    }
    // With the replay complete, the second seat takes control.
    delete m[id]!.last;
    assert.equal(isLocked(renderSeat(room, 0)), true);
    assert.equal(isLocked(renderSeat(room, 1)), false);
  }
});
