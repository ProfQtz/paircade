import test from 'node:test';
import assert from 'node:assert/strict';
import { act, onlineMove, makePlayer, makeRoom, GameError, type Room, view } from '../lib/games';
import { gameCard } from '../lib/keepsake';
import { sales } from '../lib/auction';
import { bingoIsOut, newBingoLines } from '../lib/bingo';
import { houseChoices, houseRooms } from '../lib/house';

function pair(id: 'auction' | 'bingo' | 'house') {
  return makeRoom('DATE2222', [makePlayer('Jo', 0, 0), makePlayer('Lee', 3, 1)], id, true);
}
function answer(room: Room, seat: number, answer: string) {
  onlineMove(room, seat, { type: 'answer', answer });
}
function next(room: Room) {
  for (const seat of [1, 0]) onlineMove(room, seat, { type: 'next' });
}

test('Date Auction awards control to the bid winner, reserving alternating priority for ties', () => {
  const r = pair('auction');
  const m = r.match!,
    s = m.auction!;
  const themes = new Set<string>();
  const votes: [string, string, number][] = [
    // Jo has the tie advantage but Lee wins two bids. Prediction points do not change the choice.
    ['52001', '33112', 1],
    ['42102', '42110', 0],
    ['25001', '33100', -1],
    ['32201', '32210', 1],
    ['33100', '52012', 0],
    ['02521', '32212', 0],
  ];
  for (const [a, b, owner] of votes) {
    themes.add(m.prompt);
    const sale = sales.find((x) => x[0] === m.prompt)!;
    assert(s.tickets.every((t) => sale[2].includes(t)));
    const before = view(r, 0).match;
    answer(r, 1, b);
    assert.deepEqual(view(r, 0).match, before);
    answer(r, 0, a);
    const item = s.log.at(-1)!;
    assert.equal(item.owner, owner);
    assert.equal(item.pick, s.tickets[Number((owner === 1 ? b : a)[3])]);
    next(r);
  }
  assert.equal(themes.size, 6);
  assert(m.finished);
  assert.equal(m.winner, m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]));
  assert.equal(gameCard(r)!.title, 'Our 6 video dates');
  assert.equal(gameCard(r)!.blocks.length, 6);
  act(r, 1, { type: 'again' });
  assert(r.match!.quick);
  assert.equal(r.match!.order.length, 18);
  assert(!r.match!.order.some((v) => m.order.includes(v)));
});

test('One-card Bingo alternates settings, resolves 12 turns and shows accurate line opportunities', () => {
  const room = pair('bingo');
  for (let game = 0; game < 3; game++) {
    const m = room.match!,
      state = m.bingo!;
    assert.equal(bingoIsOut(state), game % 2 === 1);
    assert.equal(m.order.length, 16);
    assert(state.cards.flat().every((x) => Number(x % 4 >= 2) === game % 2));
    for (let n = 0; n < 12; n++) {
      const lines = state.cards.map((card) => newBingoLines(card, state.stamps, state.offers[0]));
      const before = view(room, 1).match;
      answer(room, 0, '00');
      assert.deepEqual(view(room, 1).match, before);
      answer(room, 1, '01');
      assert.deepEqual(state.log[n].lines, lines);
      next(room);
    }
    assert(m.finished);
    assert.equal(new Set(state.stamps).size, 12);
    assert.equal(gameCard(room)!.blocks.length, 12);
    assert.equal(m.winner, m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]));
    act(room, 0, { type: 'again' });
  }
});

test('Dream House free design seals each choice and guess, then uses both real favourites', () => {
  const r = pair('house'),
    m = r.match!,
    h = m.house!;
  for (const input of ['', '2', '123', '30', '02a', '-1'])
    assert.throws(() => answer(r, 0, input), GameError);
  assert.throws(() => act(r, 0, { type: 'house', step: 0, pick: 0 }), GameError);
  assert.deepEqual(h.picks, []);
  for (let i = 0; i < houseRooms.length; i++) {
    assert.equal(m.turn, i % 2);
    const partner = 1 - m.turn;
    const before = view(r, m.turn).match;
    answer(r, partner, i % 2 === 0 ? '12' : '10');
    assert.deepEqual(view(r, m.turn).match, before);
    assert.throws(() => answer(r, partner, '12'), GameError);
    assert.equal(h.picks.length, i * 2);
    answer(r, m.turn, '21');
    assert.deepEqual(h.picks.slice(-2), [2, 1]);
    assert.equal(houseChoices(h.picks, i), houseRooms[i].pieces[2] + ' · ' + houseRooms[i].details[1]);
    assert.equal(h.stars[i], i % 2 === 0 ? 2 : 1);
    assert.equal(m.correct, i % 2 === 0);
    assert.deepEqual(view(r, 1).match, view(r, 0).match);
    next(r);
  }
  assert(m.finished);
  assert.deepEqual(m.points, [5, 10]);
  assert.equal(m.score, 15);
  assert.equal(r.tally!.together, 1);
  assert.deepEqual(gameCard(r)!.housePicks, h.picks);
  assert.equal(gameCard(r)!.blocks.length, 10);
  assert.equal(r.tally!.recent[0].detail, '15 / 20 hearts');
  act(r, 1, { type: 'again' });
  assert.equal(r.match!.turn, 1);
  assert.equal(r.match!.house!.picks.length, 0);
});
