import test from 'node:test';
import assert from 'node:assert/strict';
import { act, onlineMove, makePlayer, makeRoom, GameError, view, type Match, type Room } from '../lib/games';
import {
  houseCost,
  houseColours,
  houseRooms,
  houseGain,
  houseChoices,
  houseName,
  houseStyle,
  type HouseMove,
} from '../lib/house';

const pair = () => makeRoom('HOME2222', [makePlayer('Alex', 0, 0), makePlayer('Kai', 2, 1)], 'house');
const pick = (m: Match, n: number): HouseMove => ({ type: 'house', step: m.house!.picks.length, pick: n });
function reject(r: Room, a: HouseMove, seat = r.match!.turn) {
  assert.throws(() => act(structuredClone(r), seat, a), GameError);
}
test('Dream House alternates roles, keeps future deliveries private and gives each player a say', () => {
  const r = pair(),
    m = r.match!,
    h = m.house!;
  assert.equal(h.coins, 18);
  for (let i = 0; i < 10; i++) {
    assert.equal(m.round, i);
    assert.equal(m.turn, i % 2);
    assert.equal(h.picks.length, i * 2);
    const copy = JSON.stringify(r);
    for (const seat of [0, 1]) {
      const s = view(r, seat).match!.house!;
      assert.equal(s.requests, undefined);
      assert.equal(s.extras, undefined);
      assert.equal(s.targets.length, i + 1);
      assert.equal(s.question, '');
    }
    assert.equal(JSON.stringify(r), copy);
    const first = pick(m, 0);
    reject(r, first, 1 - m.turn);
    onlineMove(r, m.turn, first);
    reject(r, first);
    assert.equal(m.turn, 1 - (i % 2));
    assert(!m.revealed);
    onlineMove(r, m.turn, pick(m, 0));
    assert(m.revealed);
    assert(houseRooms[i].prompts.includes(h.question));
    assert.equal(houseChoices(h.picks, i), houseRooms[i].pieces[0] + ' · ' + houseRooms[i].details[0]);
    assert.equal(h.stars.length, i + 1);
    onlineMove(r, 1, { type: 'next' });
    assert.equal(m.round, i);
    onlineMove(r, 0, { type: 'next' });
  }
  assert(m.finished);
  assert.equal(h.coins, 20);
  assert.equal(r.tally?.together, 1);
  assert.match(houseName(h.picks), /Cottage/);
  assert.equal(
    h.stars.reduce((a, b) => a + b, 0),
    m.score,
  );
  reject(r, pick(m, 0));
  act(r, 0, { type: 'again' });
  assert.equal(r.match!.turn, 1);
  assert.equal(r.match!.house!.picks.length, 0);
  assert.equal(r.match!.score, 0);
});
test('Dream House prices cover all combinations, including depleted budgets and stale requests', () => {
  const r = pair(),
    m = r.match!,
    h = m.house!;
  for (const n of [-1, 0.5, 3, NaN, '0' as unknown as number]) reject(r, pick(m, n));
  reject(r, { ...pick(m, 0), step: 1 });
  for (let room = 0; room < 10; room++) {
    for (let a = 0; a < 3; a++)
      for (let b = 0; b < 3; b++) {
        const A = houseStyle(room, false, a),
          B = houseStyle(room, true, b);
        assert(houseColours[A] && houseColours[B]);
        assert.equal(houseGain(room, A, a, b), A === B ? 3 : 1);
        assert.equal(houseGain(room, B, a, b), A === B ? 3 : 1);
      }
  }
  h.coins = 1;
  reject(r, pick(m, 2));
  act(r, 0, pick(m, 1));
  assert.equal(h.coins, 0);
  reject(r, pick(m, 1));
  assert.equal(houseCost(h, true, 0), 0);
  act(r, 1, pick(m, 0));
  assert(m.revealed);
  assert.equal(h.coins, 0);
});
test('A perfect score is attainable for every delivery order, including across reloads', () => {
  for (let trial = 0; trial < 50; trial++) {
    let r = pair();
    for (let room = 0; room < 10; room++) {
      for (let side = 0; side < 2; side++) {
        const m = r.match!,
          h = m.house!;
        const choice = [0, 1, 2].find((n) => houseStyle(room, !!side, n) === h.targets[room])!;
        act(r, m.turn, pick(m, choice));
        assert(h.coins >= 0);
        r = JSON.parse(JSON.stringify(r)) as Room;
      }
      assert.equal(r.match!.score, (room + 1) * 3);
      act(r, 0, { type: 'next' });
    }
    assert(r.match!.finished);
    assert.equal(r.match!.score, 30);
    assert.equal(r.match!.house!.coins, 1);
  }
});
