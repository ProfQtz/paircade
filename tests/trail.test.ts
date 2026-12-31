import test from 'node:test';
import assert from 'node:assert/strict';
import { act, onlineMove, makeRoom, view, GameError, type Room } from '../lib/games';
import {
  bestTrailMove,
  prepareTrail,
  trailGame,
  trailHint,
  trailMap,
  trails,
  trailTargets,
  type TrailMove,
} from '../lib/trail';

function lobby(round = 0, flip = 0, starter = 0) {
  const r = makeRoom(
    'PAWS1234',
    [
      { name: 'Lou', avatar: 0 },
      { name: 'Flo', avatar: 1 },
    ],
    'trail',
  );
  const m = r.match!;
  m.round = round;
  m.starter = starter;
  prepareTrail(m);
  const state = m.trail!;
  state.flip = flip;
  state.cats = trailMap(round, flip).start;
  return r;
}
function action(r: Room, action: TrailMove['action'], cell?: number): TrailMove {
  return { type: 'trail', step: r.match!.trail!.step, action, cell };
}
function play(r: Room, action: TrailMove['action'], cell?: number) {
  act(r, r.match!.turn, { type: 'trail', step: r.match!.trail!.step, action, cell });
}

test('Paws & Paths offers a three-star route on every map, orientation and starting seat', () => {
  assert.equal(trails.length, trailGame.rounds);
  for (const [round, level] of trails.entries()) {
    assert(level.rows.every((row) => row.length === level.rows[0].length));
    for (let flip = 0; flip < 8; flip++) {
      const b = trailMap(round, flip);
      assert.notEqual(b.stars[0], b.stars[1]);
      assert(b.homes.every((cell) => cell >= 0));
      assert(b.start.every((cell) => cell >= 0));
      assert([0, 2].includes(b.cells.split('@').length - 1));
      for (const starter of [0, 1]) {
        const r = lobby(round, flip, starter);
        const m = r.match!,
          s = m.trail!;
        while (!m.revealed) {
          assert(s.moves < 80, level.title);
          const { move, stars } = trailHint(m);
          assert.equal(stars, 3, level.title);
          assert(['wait', 'walk'].includes(move.action));
          if (move.action === 'walk') assert(trailTargets(m).includes(move.cell!));
          const before = m.turn;
          act(r, m.turn, move);
          assert.notEqual(m.turn, before);
          assert.notEqual(s.cats[0], s.cats[1]);
        }
        assert.deepEqual(s.cats, b.homes);
        assert.equal(m.score, 3);
        assert.equal(s.log.length, 1);
        assert.equal(s.log[0].moves, s.moves);
        assert.equal(trailTargets(m).length, 0);
      }
    }
  }
});

test('Two cats cannot stack, jump over bushes, wrap rows or open a gate for themselves', () => {
  const r = lobby(2),
    m = r.match!,
    s = m.trail!;
  const stale = action(r, 'walk', 1);
  assert.throws(() => act(structuredClone(r), 1, stale), GameError);
  for (const cell of [-1, 0, 1.1, 4, 33, NaN, Infinity, undefined])
    assert.throws(() => play(structuredClone(r), 'walk', cell), GameError);
  assert.throws(() => play(structuredClone(r), 'undo'), GameError);
  assert.throws(() => play(structuredClone(r), 'restart'), GameError);
  assert.throws(() => play(structuredClone(r), 'warp' as TrailMove['action']), GameError);
  play(r, 'walk', 1);
  play(r, 'walk', 16);
  assert.throws(() => act(structuredClone(r), 0, stale), GameError);
  assert.throws(() => play(structuredClone(r), 'walk', 6), GameError);
  assert.throws(() => play(structuredClone(r), 'walk', 2), GameError);
  play(r, 'wait');
  play(r, 'walk', 17);
  assert(trailTargets(m).includes(2));
  play(r, 'walk', 2);
  play(r, 'walk', 18);
  // The cat who passed through can leave now that the gate is closed.
  play(r, 'walk', 3);
  assert.deepEqual(s.cats, [3, 18]);
  s.cats = [3, 4];
  m.turn = 0;
  assert(!trailTargets(m).includes(4));
  s.cats = [4, 17];
  assert(!trailTargets(m).includes(5));
});

test('Paws & Paths preserves star progress, supports undo and resets just this trail', () => {
  const r = lobby(),
    m = r.match!,
    s = m.trail!;
  play(r, 'walk', 1);
  play(r, 'walk', 16);
  play(r, 'walk', 2);
  assert.equal(s.picked, 1);
  play(r, 'undo');
  assert.equal(s.picked, 0);
  assert.equal(m.turn, 0);
  assert.equal(s.moves, 2);
  play(r, 'walk', 2);
  play(r, 'walk', 17);
  assert.equal(s.picked, 3);
  play(r, 'walk', 1);
  play(r, 'wait');
  play(r, 'walk', 2);
  assert.equal(s.picked, 3);
  while (!m.revealed) act(r, m.turn, bestTrailMove(m));
  assert.equal(m.score, 3);
  act(r, m.turn, { type: 'next' });
  for (let i = 0; i < 75; i++) play(r, 'wait');
  assert.equal(m.trail!.undo.length, 50);
  play(r, 'restart');
  assert.equal(m.turn, 1);
  assert.equal(m.trail!.step, s.step + 76);
  assert.equal(m.trail!.moves, 0);
  assert.equal(m.trail!.undo.length, 0);
  assert.equal(m.trail!.log.length, 1);
  assert.equal(m.score, 3);
});

test('Portals check both ends and suggestions recover from separated cats', () => {
  const r = lobby(6),
    m = r.match!,
    s = m.trail!;
  const [exit, entry] = trailMap(6, 0).pools;
  s.cats = [entry + 1, exit];
  assert(!trailTargets(m).includes(entry));
  s.cats = [entry + 1, entry];
  assert(!trailTargets(m).includes(entry));
  s.cats = [entry + 1, exit + 1];
  play(r, 'walk', entry);
  assert.equal(s.cats[0], exit);
  play(r, 'undo');
  assert.equal(s.cats[0], entry + 1);
  const trapped = lobby(9);
  // Walk into the bonus pocket behind D, then leave the pad with the other cat.
  // Both cats can still recover if Blue returns to the diamond.
  trapped.match!.trail!.cats = [18, 28];
  assert.notEqual(bestTrailMove(trapped.match!).action, 'restart');
});

test('Paws & Paths survives a JSON round trip and online reveals, then scores once and rematches cleanly', () => {
  let r = lobby();
  for (let round = 0; round < 12; round++) {
    while (!r.match!.revealed) {
      const seat = r.match!.turn;
      const frame = view(r, seat);
      assert.deepEqual(frame.match, view(r, 1 - seat).match);
      const move = bestTrailMove(frame.match!);
      assert.notEqual(move.action, 'restart');
      r = JSON.parse(JSON.stringify(r));
      onlineMove(r, seat, move);
      assert(r.match!.trail!.moves < 80);
    }
    onlineMove(r, 0, { type: 'next' });
    assert.equal(r.match!.round, round);
    assert.throws(() => onlineMove(structuredClone(r), 0, { type: 'next' }), GameError);
    onlineMove(r, 1, { type: 'next' });
  }
  assert(r.match!.finished);
  assert.equal(r.tally?.together, 1);
  assert.equal(r.match!.score, 36);
  assert.equal(r.match!.trail!.log.length, 12);
  onlineMove(r, 1, { type: 'again' });
  onlineMove(r, 0, { type: 'again' });
  assert.equal(r.match!.turn, 1);
  assert.equal(r.match!.score, 0);
  assert.equal(r.match!.trail!.step, 0);
  assert.deepEqual(r.match!.trail!.log, []);
});
