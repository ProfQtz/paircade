import assert from 'node:assert/strict';
import test from 'node:test';
import { act, GameError, makeRoom, onlineMove, view, type Match, type Room } from '../lib/games';
import {
  cafeActions,
  cafeGame,
  cafeGoal,
  cafeMenu,
  cafeReward,
  earlyLimit,
  fullBonus,
  shiftTurns,
  upgrades,
  type CafeMove,
} from '../lib/cafe';

const room = () =>
  makeRoom(
    'CAFE2222',
    [
      { name: 'Flo', avatar: 0 },
      { name: 'Sam', avatar: 1 },
    ],
    'cafe',
  );
const move = (m: Match, action: CafeMove['action'], index: number): CafeMove => ({
  type: 'cafe',
  step: m.cafe!.step,
  action,
  index,
});
const play = (r: Room, a: CafeMove) => act(r, r.match!.turn, a);

test('Café shifts always offer a perfect route through all orders with an early gold service', () => {
  // Identifying a usable triple from the public baskets requires no knowledge of the deal.
  for (let run = 0; run < 48; run++) {
    const r = room(),
      m = r.match!;
    let prev: number[] = [];
    for (let i = 0; i < cafeGame.rounds; i++) {
      const s = m.cafe!;
      assert.equal(s.upgrade, i > 0 && i % 2 === 0);
      if (s.upgrade) play(r, move(m, 'perk', (run >> (i / 2 - 1)) % 2));
      const current = s.menu.map((t) => t.id);
      assert.equal(new Set(current).size, 5);
      assert(current.every((id) => !prev.includes(id)));
      prev = current;
      const need = s.pantry.map(() => 0);
      current.forEach((id) => cafeMenu[id].needs.forEach((n) => need[n]++));
      const excluded = s.baskets.findIndex((_, omit) => {
        const stock = s.pantry.slice();
        s.baskets.forEach((b, j) => {
          if (j !== omit) b.items.forEach((n) => stock[n]++);
        });
        return need.every((n, j) => stock[j] >= n);
      });
      assert(excluded >= 0);
      const before = m.score;
      s.baskets.forEach((_, j) => {
        if (j !== excluded) play(r, move(m, 'take', j));
      });
      assert.equal(s.moves, earlyLimit - 1);
      let expected = cafeReward(s, s.gold);
      play(r, move(m, 'serve', s.gold));
      assert(s.rush);
      s.menu.forEach((t, j) => {
        if (j === s.gold) return;
        expected += cafeReward(s, j);
        play(r, move(m, 'serve', j));
      });
      assert.equal(m.score - before, expected + fullBonus(s));
      assert.equal(s.moves, shiftTurns);
      assert.equal(s.log[i].hearts, m.score - before);
      assert.equal(s.log[i].served, 5);
      assert(m.revealed);
      act(r, 0, { type: 'next' });
    }
    assert(m.finished && m.correct);
    assert(m.score >= cafeGoal);
    assert.equal(m.cafe!.served, 40);
    assert.equal(m.cafe!.perks.length, upgrades.length);
    assert.equal(r.tally?.together, 1);
  }
});

test('Café rejects stale turns, missing supplies, duplicate baskets and unavailable upgrades', () => {
  const r = room(),
    m = r.match!;
  const actions = cafeActions(m);
  const chosen = actions.find((a) => a.action === 'take')!;
  const missing = m.cafe!.menu.findIndex(
    (_, i) => !actions.some((a) => a.action === 'serve' && a.index === i),
  );
  assert(missing >= 0);
  assert.throws(() => act(structuredClone(r), 1, chosen), GameError);
  for (const a of [
    move(m, 'serve', missing),
    move(m, 'take', NaN),
    move(m, 'take', 1.5),
    move(m, 'perk', 0),
    move(m, 'serve', 5),
    move(m, 'take', -1),
    move(m, 'serve', 99),
  ]) {
    assert.throws(() => play(structuredClone(r), a), GameError);
  }
  play(r, chosen);
  assert.throws(() => play(structuredClone(r), chosen), GameError);
  assert.throws(() => play(structuredClone(r), move(m, 'take', chosen.index)), GameError);
  assert.equal(m.score, 0);
  assert.equal(m.turn, 1);
  assert.equal(m.cafe!.moves, 1);
});

test('Café alternates baristas, restores a room from JSON, waits on reveals and resets on rematch', () => {
  let r = room(),
    moves = 0;
  for (let shift = 0; shift < 8; shift++) {
    while (!r.match!.revealed) {
      const before = JSON.stringify(r),
        actor = r.match!.turn;
      const masked = view(r, actor).match!;
      assert.equal(masked.cafe!.breakPrompt, '');
      assert.deepEqual(view(r, 1 - actor).match, masked);
      assert.equal(JSON.stringify(r), before);
      assert.equal(actor, moves % 2);
      const a = cafeActions(masked)[0];
      assert(a);
      r = JSON.parse(before) as Room;
      onlineMove(r, actor, a);
      assert(r.match!.cafe!.pantry.every((v) => v >= 0));
      assert.equal(r.match!.cafe!.step, ++moves);
      assert(moves < 68);
    }
    assert(view(r, 0).match!.cafe!.breakPrompt);
    assert.equal(cafeActions(r.match!).length, 0);
    assert.equal(r.match!.cafe!.log.length, shift + 1);
    onlineMove(r, 0, { type: 'next' });
    assert.equal(r.match!.round, shift);
    assert.throws(() => onlineMove(structuredClone(r), 0, { type: 'next' }), GameError);
    onlineMove(r, 1, { type: 'next' });
  }
  assert(r.match!.finished);
  assert.equal(r.tally?.together, 1);
  onlineMove(r, 1, { type: 'again' });
  onlineMove(r, 0, { type: 'again' });
  assert.equal(r.match!.turn, 1);
  assert.equal(r.match!.score, 0);
  assert.equal(r.match!.cafe!.step, 0);
  assert.deepEqual(r.match!.cafe!.perks, []);
  assert.equal(r.match!.cafe!.log.length, 0);
});

test('Café pantry, tips and rush bonuses reflect the chosen upgrades', () => {
  const r = room(),
    m = r.match!,
    s = m.cafe!,
    ticket = cafeMenu[s.menu[s.gold].id];
  const price = ticket.needs.length;
  assert.equal(cafeReward(s, s.gold), price + 2);
  s.perks.push('Brass bell');
  assert.equal(cafeReward(s, s.gold), price + 5);
  s.moves = earlyLimit;
  assert.equal(cafeReward(s, s.gold), price);
  s.perks = ['Coffee mill'];
  s.menu.forEach((t, i) =>
    assert.equal(cafeReward(s, i), cafeMenu[t.id].needs.length + Number(cafeMenu[t.id].needs.includes(1))),
  );
  s.perks = ['Berry patch'];
  s.menu.forEach((t, i) =>
    assert.equal(cafeReward(s, i), cafeMenu[t.id].needs.length + Number(cafeMenu[t.id].needs.includes(2))),
  );
  s.perks = ['Party table'];
  assert.equal(fullBonus(s), 6);
  for (const i of [0, 1]) {
    const copy = room(),
      board = copy.match!,
      state = board.cafe!;
    state.upgrade = true;
    assert.deepEqual(
      cafeActions(board).map((a) => a.action),
      ['perk', 'perk'],
    );
    const prior = state.pantry.slice();
    prior[i ? 4 : 0]++;
    play(copy, move(board, 'perk', i));
    assert.deepEqual(state.pantry, prior);
    assert.equal(state.moves, 0);
    assert.equal(state.upgrade, false);
  }
});
