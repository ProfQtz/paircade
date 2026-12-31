import assert from 'node:assert/strict';
import test from 'node:test';
import { act, makeRoom, makePlayer, view, onlineMove, GameError, type Room } from '../lib/games';
import { auctionGame, auctionOrder, sales, bidValue, prepareAuction, auctionPrompt } from '../lib/auction';
import { gameCard } from '../lib/keepsake';
const room = () => makeRoom('DATEAU22', [makePlayer('Tess', 0, 0), makePlayer('Kit', 1, 1)], 'auction');
const play = (r: Room, seat: number, answer: string) => onlineMove(r, seat, { type: 'answer', answer });
function ready(r: Room) {
  for (const seat of [1, 0]) onlineMove(r, seat, { type: 'next' });
}

test('Auction uses three fresh ideas in each theme, including rematches', () => {
  const names = sales.flatMap((s) => s[2].map((t) => t[1]));
  assert.equal(new Set(names).size, 180);
  const history: number[] = [];
  for (let play = 0; play < 5; play++) {
    const picks = auctionOrder(history);
    assert.equal(new Set(picks).size, 36);
    assert(picks.every((v, j) =>
      (v < 108 ? Math.floor(v / 9) : Math.floor((v - 108) / 6)) === Math.floor(j / 3),
    ));
    history.push(...picks);
  }
  assert.equal(new Set(history).size, 180);
});
test('Saved ticket IDs still open the same dates and prompts survive a reload', () => {
  const m = room().match!;
  const questions = new Set<string>();
  for (let group = 0; group < sales.length; group++) {
    m.round = group;
    const tickets = sales[group][2];
    for (let i = 0; i < tickets.length; i++) {
      m.order[3 * group] = i < 9 ? group * 9 + i : 108 + group * 6 + i - 9;
      prepareAuction(m);
      assert.equal(m.auction!.tickets[0], tickets[i]);
      const question = auctionPrompt(m);
      assert.equal(auctionPrompt(JSON.parse(JSON.stringify(m))), question);
      questions.add(question);
    }
  }
  assert.equal(questions.size, 60);
});
test('No bid, favourite, prediction or future deal leaks to the other player', () => {
  const r = room(),
    other = view(r, 0).match;
  assert.equal(gameCard(r), null);
  play(r, 1, '25010');
  assert.deepEqual(view(r, 0).match, other);
  assert.deepEqual(view(r, 1).match!.answers, [null, '25010']);
  assert.equal(gameCard(view(r, 1)), null);
  assert.throws(() => play(r, 1, '33100'), GameError);
  play(r, 0, '33101');
  const m = view(r, 0).match!;
  assert.deepEqual(m.points, [6, 4]);
  assert.deepEqual(m.auction!.log[0].guesses, [true, true]);
  assert.equal(m.auction!.log[0].owner, 0);
  assert.deepEqual(m, view(r, 1).match);
  const card = gameCard(r)!;
  assert.equal(card.blocks[0].text, m.auction!.tickets[0][2]);
  assert(!JSON.stringify(card).includes('25010'));
  ready(r);
  assert.deepEqual(r.match!.answers, [null, null]);
  assert.equal(r.match!.round, 1);
});
test('Auction rejects incorrect budgets and malformed or repeated entries', () => {
  const r = room();
  for (const answer of [
    '5111',
    '00100',
    '52300',
    '70000',
    '42103',
    '3420x',
    '2221',
    '0.700',
    '50020',
    null as unknown as string,
  ])
    assert.throws(() => play(r, 0, answer), GameError);
  assert.deepEqual(r.match!.answers, [null, null]);
  assert.equal(r.match!.auction!.log.length, 0);
  assert.equal(bidValue(0, 0), 0);
  assert.equal(bidValue(1, 1), 1);
  assert.equal(bidValue(4, 3), 2);
  assert.equal(bidValue(2, 3), 0);
  assert.throws(() => act(r, 1, { type: 'next' }), GameError);
});
test('Alternate the date pick only on disagreements and save twelve real plans independently of the score', () => {
  const r = room(),
    m = r.match!;
  let decider = 0;
  for (let i = 0; i < auctionGame.rounds; i++) {
    const agree = i % 3 === 1;
    play(r, 0, agree ? '52011' : '52001');
    play(r, 1, '52012');
    const row = m.auction!.log[i];
    assert.deepEqual(row.earned, [4, 2]);
    assert.equal(row.owner, agree ? -1 : decider);
    assert.equal(row.pick, m.auction!.tickets[agree ? 1 : decider]);
    if (!agree) decider = 1 - decider;
    assert.equal(m.auction!.decider, decider);
    ready(r);
  }
  assert(m.finished);
  assert.deepEqual(m.points, [48, 24]);
  assert.deepEqual(r.tally!.wins, [1, 0]);
  assert.equal(m.score, 4);
  const x = gameCard(r)!;
  assert.equal(x.kind, 'plan');
  assert.deepEqual(
    x.blocks.map((v) => v.text),
    m.auction!.log.map((v) => v.pick[2]),
  );
  act(r, 1, { type: 'again' });
  assert(r.match!.order.every((v) => !m.order.includes(v)));
  assert.equal(r.match!.auction!.decider, 1);
  assert.equal(x.blocks.length, 12);
  assert.equal(r.match!.auction!.log.length, 0);
});
test('Matching bids and predictions across a complete game record one draw', () => {
  const r = room();
  for (let i = 0; i < auctionGame.rounds; i++) {
    play(r, 1, '33100');
    play(r, 0, '33100');
    ready(r);
  }
  assert.deepEqual(r.match!.points, [60, 60]);
  assert.equal(r.match!.score, 12);
  assert.equal(r.tally!.draws, 1);
  assert.throws(() => act(r, 0, { type: 'next' }), GameError);
});
