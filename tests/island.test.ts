import assert from 'node:assert/strict';
import test from 'node:test';
import { act, GameError, makePlayer, makeRoom, onlineMove, view, type Match, type Room } from '../lib/games';
import {
  heartGoal,
  islandStep,
  islandEncounter,
  islandRoutes,
  lightGoal,
  unavailable,
  type IslandMove,
} from '../lib/island';

const fresh = () => makeRoom('COVE123', [makePlayer('Sam', 0, 0), makePlayer('Lee', 1, 1)], 'island');
const pick = (m: Match, i = 0): IslandMove => ({ type: 'island', step: islandStep(m.island!), pick: i });
const choose = (r: Room, i = 0) => act(r, r.match!.turn, pick(r.match!, i));
function reject(r: Room, move: IslandMove, seat = r.match!.turn) {
  assert.throws(() => act(structuredClone(r), seat, move), GameError);
}
function assertViews(r: Room) {
  const before = JSON.stringify(r);
  for (const seat of [0, 1]) {
    const state = view(r, seat).match!.island!;
    assert.equal(state.chart, undefined);
    if (!r.match!.finished) assert.equal(state.ending, undefined);
  }
  assert.equal(JSON.stringify(r), before);
}
test('Cove alternates both roles, waits for both players, conceals future days and rematches cleanly', () => {
  const r = fresh(),
    m = r.match!,
    s = m.island!;
  assert.equal(new Set(s.chart).size, 12);
  const seen = new Set<string>();
  for (let day = 0; day < 12; day++) {
    assertViews(r);
    assert.equal(m.round, day);
    assert.equal(m.turn, day % 2);
    assert.equal(s.log.length, day);
    assert.equal(s.route, undefined);
    assert.equal(islandStep(s), day * 2);
    const route = pick(m);
    reject(r, route, 1 - m.turn);
    reject(r, pick(m, 2));
    reject(r, pick(m, 0.5));
    onlineMove(r, m.turn, route);
    assert.equal(m.turn, 1 - (day % 2));
    assertViews(r);
    reject(r, route);
    reject(r, pick(m, 99));
    onlineMove(r, m.turn, pick(m));
    assert.equal(m.revealed, true);
    assert.equal(s.log.length, day + 1);
    seen.add(s.log[day].site);
    assertViews(r);
    reject(r, pick(m));
    onlineMove(r, 0, { type: 'next' });
    assert.throws(() => onlineMove(r, 0, { type: 'next' }), GameError);
    assert.equal(m.round, day);
    onlineMove(r, 1, { type: 'next' });
  }
  assert.equal(seen.size, 12);
  assert.equal(m.finished, true);
  assert.equal(r.tally?.together, 1);
  assert.deepEqual(view(r, 0).match!.island!.ending, s.ending);
  assert.ok(s.ending?.title);
  onlineMove(r, 0, { type: 'again' });
  onlineMove(r, 1, { type: 'again' });
  assert.equal(r.match!.turn, 1);
  assert.equal(r.match!.score, 0);
  assert.deepEqual(r.match!.island!.gear, []);
  assert.equal(r.match!.island!.log.length, 0);
});
test('Cove uses earned gear, charges food and applies the missed supper penalty', () => {
  const r = fresh(),
    m = r.match!,
    s = m.island!;
  choose(r, 1);
  assert.deepEqual(s.gear, ['Compass']);
  choose(r, 1);
  assert.equal(s.food, 3);
  assert.equal(m.score, 2);
  act(r, 0, { type: 'next' });
  choose(r, 0);
  assert.equal(islandEncounter(s)?.choices[2].need, 'Compass');
  choose(r, 2);
  assert.equal(s.food, 2);
  assert.equal(m.score, 4);
  assert.equal(s.hearts, 1);
  act(r, 1, { type: 'next' });
  choose(r, 1);
  reject(r, pick(m, 2)); // Net was left at the pier
  s.food = 0;
  reject(r, pick(m, 1)); // Cannot pay for a reflector
  choose(r);
  assert.equal(s.food, 0);
  assert.equal(m.score, 4);
  assert.match(s.log.at(-1)!.supper, /spent 1 light/);
});
test('Cove routes and actions are playable, including low-food and bonus paths', () => {
  const sites = new Set<string>();
  for (let pair = 0; pair < 14; pair++)
    for (let i = 0; i < 2; i++) {
      const r = fresh(),
        m = r.match!,
        s = m.island!;
      s.pair = pair;
      const site = islandRoutes(s)[i];
      sites.add(site.name);
      choose(r, i);
      s.food = 0;
      assert.equal(unavailable(s, site.choices[0]), '');
      for (const [index, option] of site.choices.entries()) {
        if (unavailable(s, option)) reject(r, pick(m, index));
        const ready = structuredClone(r),
          state = ready.match!.island!;
        state.food = 3;
        if (option.need) state.gear.push(option.need);
        choose(ready, index);
        assert.equal(state.log[0].story, option.story);
        assert.ok(state.food >= 0);
        assert.ok(state.log[0].question.length > 10);
      }
    }
  assert.equal(sites.size, 28);
});
test('Cove has four distinct endings at the beacon and heart thresholds', () => {
  const endings = new Set();
  for (const win of [true, false])
    for (const bonus of [true, false]) {
      const r = fresh(),
        m = r.match!,
        s = m.island!;
      for (let day = 0; day < 11; day++) {
        choose(r);
        choose(r);
        act(r, m.turn, { type: 'next' });
      }
      m.score = lightGoal - (win ? 2 : 3);
      s.hearts = heartGoal - (bonus ? 2 : 3);
      s.food = 1;
      choose(r);
      choose(r);
      assert.equal(m.correct, win);
      assertViews(r);
      act(r, 0, { type: 'next' });
      assert.equal(!!s.ending, true);
      endings.add(s.ending?.title);
    }
  assert.equal(endings.size, 4);
});
