import test from 'node:test';
import assert from 'node:assert/strict';
import { act, makeRoom, onlineMove, view, type Room } from '../lib/games';
import {
  diveActions,
  diveHint,
  diveTargets,
  reef,
  sites,
  startingAir,
  water,
  type DiveMove,
} from '../lib/dive';
const room = () =>
  makeRoom(
    'DIVETEST',
    [
      { name: 'Mai', avatar: 1 },
      { name: 'Jay', avatar: 2 },
    ],
    'dive',
  );
function command(r: Room, action: DiveMove['action'], cell?: number): DiveMove {
  return { type: 'dive', step: r.match!.dive!.step, action, cell };
}
test('Every reef variant yields all three stars from public information and tolerates a reload at each step', () => {
  assert.equal(sites.length, 8);
  for (let variant = 0; variant < 4; variant++) {
    let r = room();
    for (let round = 0; round < 8; round++) {
      const map = reef(round, variant);
      assert.equal(map.length, 25);
      for (const code of ['A', '1', '2', 'B']) assert.equal(map.split(code).length, 2);
      const start = startingAir(map, round);
      assert(start < 40);
      Object.assign(r.match!.dive!, { map, start, air: start, at: map.indexOf('B') });
      let steps = 0;
      assert.equal(r.match!.turn, round % 2);
      while (!r.match!.revealed) {
        r = JSON.parse(JSON.stringify(r));
        const t = r.match!.turn;
        const visible = view(r, t).match!;
        const moves = diveActions(visible);
        assert(moves.length > 0 && ++steps <= 40);
        assert.equal(diveHint(visible.dive!).stars, 3);
        onlineMove(r, t, moves[0]);
        if (!r.match!.revealed) assert.equal(r.match!.turn, 1 - t);
      }
      const s = r.match!.dive!;
      assert.equal(s.log.length, round + 1);
      assert.equal(s.log[round].pearls, 2);
      assert.equal(s.log[round].animal, sites[round].animal);
      assert.equal(s.map[s.at], 'B');
      assert.equal(r.match!.score, (round + 1) * 3);
      assert.equal(diveActions(r.match!).length, 0);
      for (const seat of [1, 0]) onlineMove(r, seat, { type: 'next' });
    }
    assert(r.match!.finished);
    assert.equal(r.tally?.together, 1);
    for (const seat of [1, 0]) onlineMove(r, seat, { type: 'again' });
    assert.equal(r.match!.turn, 1);
    assert.equal(r.match!.score, 0);
    assert.deepEqual(r.match!.dive!.log, []);
  }
});

test('Dive rejects illegal movements and stale actions while allowing precise undos and retries', () => {
  const r = room(),
    m = r.match!,
    s = m.dive!;
  const a = diveActions(m)[0],
    initial = structuredClone(s);
  const reject = (seat: number, move: DiveMove) => {
    const before = structuredClone(m);
    assert.throws(() => act(r, seat, move));
    assert.deepEqual(m, before);
  };
  reject(1, a);
  for (const cell of [-1, 0, 2, 4, 5, 6, 12, 25, 1.5, NaN]) reject(0, command(r, 'sail', cell));
  for (const action of ['undo', 'restart', 'surface'] as const) reject(0, command(r, action));
  act(r, 0, a);
  act(r, 1, command(r, 'undo'));
  assert.deepEqual(s, { ...initial, step: 2 });
  reject(0, a);
  act(r, 0, diveActions(m)[0]);
  act(r, 1, command(r, 'restart'));
  assert.deepEqual(s, { ...initial, step: 4 });
  assert.equal(m.turn, 0);
});

test('Tanks grant air once, kelp costs two and last-breath finishes preserve the actual haul', () => {
  const r = room(),
    m = r.match!,
    s = m.dive!;
  Object.assign(s, { map: 'B~T1A' + '.....'.repeat(4), at: 0, air: 3 });
  const sail = (cell: number) => act(r, m.turn, command(r, 'sail', cell));
  sail(1);
  assert.equal(s.air, 1);
  sail(2);
  assert.equal(s.air, 5);
  assert.equal(water(s.map, s, 2), '.');
  act(r, m.turn, command(r, 'undo'));
  assert.equal(water(s.map, s, 2), 'T');
  sail(2);
  sail(3);
  sail(4);
  assert.equal(s.found, 11);
  sail(3);
  sail(2);
  assert.equal(s.air, 1);
  assert(!diveTargets(s).some((q) => q.at === 1));
  assert.equal(diveHint(s).stars, 0);
  act(r, m.turn, command(r, 'surface'));
  assert.equal(m.score, 0);
  assert.equal(s.log[0].pearls, 0);
  assert(m.revealed && !m.correct);
  const q = room(),
    v = q.match!.dive!;
  Object.assign(v, { map: 'B1A..' + '.....'.repeat(4), at: 0, air: 4 });
  for (const cell of [1, 2, 1, 0]) act(q, q.match!.turn, command(q, 'sail', cell));
  assert.equal(v.air, 0);
  act(q, q.match!.turn, command(q, 'surface'));
  assert.equal(q.match!.score, 2);
  assert.equal(v.log[0].pearls, 1);
});
