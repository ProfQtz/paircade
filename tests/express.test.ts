import test from 'node:test';
import assert from 'node:assert/strict';
import { act, GameError, makeRoom, newMatch, onlineMove, view, type Room, type Match } from '../lib/games';
import type { ExpressMove } from '../lib/express';

function setup(starter = 0) {
  const r = makeRoom(
    'EXPRESS',
    [
      { name: 'Ali', avatar: 0 },
      { name: 'Jo', avatar: 1 },
    ],
    'express',
  );
  r.match = newMatch('express', starter);
  return r;
}
const move = (m: Match, action: ExpressMove['action'], option?: number): ExpressMove => ({
  type: 'express',
  action,
  step: m.express!.step,
  round: m.round,
  option,
});
function solve(r: Room) {
  const m = r.match!,
    x = m.express!;
  while (x.picks.length < x.count) act(r, m.turn, move(m, 'pick', x.solution[x.picks.length]));
  act(r, m.turn, move(m, 'check'));
  assert.ok(m.correct && m.revealed);
}
test('Express accepts each generated solution, tracks eight finds and changes lead every chapter', () => {
  const seeds = new Set<string>();
  for (let k = 0; k < 32; k++) {
    const r = setup(k % 2),
      m = r.match!;
    for (let i = 0; i < 8; i++) {
      const x = m.express!;
      assert.equal(m.turn, (i + k) % 2);
      assert.equal(m.round, i);
      assert.equal(x.log.length, i);
      assert.equal(x.count, new Set(x.solution).size);
      assert.equal(x.options.length, new Set(x.options).size);
      const before = structuredClone(m);
      for (const seat of [0, 1]) {
        const shown = view(r, seat).match!.express!;
        assert.deepEqual(shown.solution, []);
        assert.deepEqual(shown.help, []);
        assert.equal(shown.explanation, '');
      }
      assert.deepEqual(m, before);
      solve(r);
      assert.equal(m.score, (i + 1) * 3);
      assert.deepEqual(view(r, 1 - m.turn).match!.express!.solution, x.solution);
      assert.throws(() => act(structuredClone(r), m.turn, move(m, 'check')), GameError);
      act(r, m.turn, { type: 'next' });
    }
    assert(m.finished);
    assert.equal(new Set(m.express!.log.map((l) => l.flower)).size, 8);
    seeds.add(m.express!.log.map((l) => l.flower).join());
    act(r, m.turn, { type: 'again' });
    assert.equal(r.match!.score, 0);
    assert.equal(r.match!.express!.log.length, 0);
    assert.equal(r.match!.turn, 1 - (k % 2));
  }
  assert(seeds.size > 1);
});
test('Express online supports hints and assisted solutions with shared reveals and both players ready', () => {
  let r = setup(1);
  for (let chapter = 0; chapter < 8; chapter++) {
    const m = r.match!,
      seat = m.turn;
    onlineMove(r, seat, move(m, 'hint'));
    const shown = view(r, 1 - seat).match!.express!;
    assert.deepEqual(shown.hints, [m.express!.help[0]]);
    assert.deepEqual(shown.help, []);
    assert.throws(() => onlineMove(structuredClone(r), seat, move(m, 'solve')), GameError);
    r = JSON.parse(JSON.stringify(r));
    const current = r.match!;
    onlineMove(r, seat, move(current, 'hint'));
    assert.throws(() => onlineMove(structuredClone(r), seat, move(current, 'hint')), GameError);
    onlineMove(r, seat, move(current, 'solve'));
    assert(current.revealed && !current.correct);
    assert.equal(current.score, 0);
    assert.equal(current.express!.log.length, chapter + 1);
    onlineMove(r, 1 - seat, { type: 'next' });
    assert.equal(current.round, chapter);
    assert(!current.finished);
    onlineMove(r, seat, { type: 'next' });
  }
  assert(r.match!.finished);
});
test('Express rejects invalid picks, stale moves, early solves and out-of-turn play. A wrong answer costs one star.', () => {
  const r = setup(),
    m = r.match!,
    x = m.express!;
  const first = move(m, 'pick', 0);
  const reject = (a: ExpressMove, seat = 0) =>
    assert.throws(() => act(structuredClone(r), seat, a), GameError);
  reject(first, 1);
  reject(move(m, 'check'));
  reject(move(m, 'solve'));
  reject(move(m, 'pick', -1));
  reject(move(m, 'pick', 100));
  reject(move(m, 'pick', 1.5));
  reject({ ...first, round: 1 });
  act(r, 0, first);
  reject(first);
  act(r, 0, move(m, 'clear'));
  for (const i of x.solution.slice().reverse()) act(r, 0, move(m, 'pick', i));
  act(r, 0, move(m, 'check'));
  assert(x.wrong && !m.revealed);
  assert.equal(x.misses, 1);
  reject(move(m, 'check'));
  act(r, 0, move(m, 'clear'));
  solve(r);
  assert.equal(m.score, 2);
});
test('Express map is navigable, cannot jump over cells or pick crates, and can rewind', () => {
  const r = setup(),
    m = r.match!;
  for (let i = 0; i < 3; i++) {
    solve(r);
    act(r, m.turn, { type: 'next' });
  }
  const x = m.express!,
    map = x.map!;
  for (const i of [map.start, map.exit, ...map.walls])
    assert.throws(() => act(structuredClone(r), m.turn, move(m, 'pick', i)), GameError);
  for (const i of x.solution.slice(1, 4)) act(r, m.turn, move(m, 'pick', i));
  act(r, m.turn, move(m, 'pick', x.solution[2]));
  assert.deepEqual(x.picks, x.solution.slice(0, 2));
  solve(r);
});
