import test from 'node:test';
import assert from 'node:assert/strict';
import { act, onlineMove, view, makeRoom, GameError } from '../lib/games';
import { gameCard } from '../lib/keepsake';
import { bingoIdea, completeLines } from '../lib/bingo';

const game = () =>
  makeRoom(
    'DATE1234',
    [
      { name: 'Alex', avatar: 1 },
      { name: 'Sam', avatar: 2 },
    ],
    'bingo',
  );
const answer = (v: string) => ({ type: 'answer' as const, answer: v });

test('Bingo keeps both choices and predictions hidden until the partner locks in', () => {
  const r = game();
  for (const value of ['30', '100', '10\n', ' 1', '-2', '', 'xx']) {
    assert.throws(() => onlineMove(r, 0, answer(value)), GameError);
    assert.deepEqual(r.match!.answers, [null, null]);
  }
  onlineMove(r, 1, answer('12'));
  assert.throws(() => onlineMove(r, 1, answer('02')), GameError);
  const other = view(r, 0);
  assert.deepEqual(other.match!.answers, [null, null]);
  assert.deepEqual(other.match!.order, []);
  assert.deepEqual(other.match!.bingo!.log, []);
  assert.deepEqual(view(r, 1).match!.answers, [null, '12']);
  assert.equal(gameCard(other), null);
  onlineMove(r, 0, answer('01'));
  assert.deepEqual(view(r, 1).match!.answers, ['01', '12']);
  assert.deepEqual(view(r, 0).match!.bingo, view(r, 1).match!.bingo);
  assert.deepEqual(r.match!.points, [1, 0]);
  assert.equal(gameCard(r)!.blocks[0].label, bingoIdea(r.match!.bingo!.offers[0]).title);
  onlineMove(r, 1, { type: 'next' });
  assert(r.match!.revealed);
  assert.throws(() => onlineMove(r, 1, { type: 'next' }), GameError);
  onlineMove(r, 0, { type: 'next' });
  assert.deepEqual(r.match!.answers, [null, null]);
});

test('A single correct prediction wins the stamp. Equal predictions use the rotating star', () => {
  for (const starter of [0, 1]) {
    for (const [a, b, w, score] of [
      ['01', '12', 0, [1, 0]],
      ['02', '10', 1, [0, 1]],
      ['01', '10', starter, [1, 1]],
      ['02', '12', starter, [0, 0]],
    ] as const) {
      const r = game(),
        m = r.match!,
        s = m.bingo!;
      m.turn = starter;
      act(r, 0, answer(a));
      act(r, 1, answer(b));
      assert.deepEqual(s.stamps, [s.offers[w]]);
      assert.deepEqual(m.points, score);
      assert(!m.correct);
    }
  }
});
test('Crossing 3 lines awards each once. Old lines never score a second time', () => {
  const r = game(),
    m = r.match!,
    s = m.bingo!,
    card = s.cards[0];
  s.stamps = [1, 2, 3, 4, 8, 12, 5, 10, 15].map((i) => card[i]);
  s.offers = [card[0], card[6], card[7]];
  for (const seat of [1, 0]) act(r, seat, answer('00'));
  assert.equal(s.log[0].lines[0], 3);
  assert.equal(m.points[0], 10);
  assert.equal(m.score, 1);
  act(r, 0, { type: 'next' });
  s.offers = [card[6], card[7], card[9]];
  for (const seat of [1, 0]) act(r, seat, answer('00'));
  assert.equal(s.log[1].lines[0], 0);
  assert.equal(m.points[0], 11);
});
test('Bingo plays both boards, preserves scores on reload and deals 32 different date ideas on rematch', () => {
  let r = game();
  const first = r.match!.order.slice();
  const shared: string[] = [];
  for (let i = 0; i < 24; i++) {
    r = JSON.parse(JSON.stringify(r));
    const m = r.match!,
      s = m.bingo!;
    assert.equal(m.turn, i % 2);
    assert.equal(s.stamps.length, i % 12);
    assert.notDeepEqual(s.cards[0], s.cards[1]);
    assert.deepEqual(new Set(s.cards[0]), new Set(s.cards[1]));
    assert.equal(new Set(s.cards[0].map((v) => bingoIdea(v).icon)).size, 16);
    assert.equal(new Set(s.offers).size, 3);
    assert(s.offers.every((n) => s.cards[0].includes(n) && !s.stamps.includes(n)));
    if (i % 12 === 11) assert.equal(s.seen.length, 16);
    if (i % 3 === 0) shared.push(bingoIdea(s.offers[0]).title);
    for (const seat of [0, 1]) onlineMove(r, seat, answer(seat === 0 ? '01' : i % 3 === 0 ? '00' : '10'));
    assert.equal(s.log.length, i + 1);
    for (const seat of [1, 0]) {
      const lines = s.log.slice(i - (i % 12)).reduce((n, x) => n + x.lines[seat], 0);
      assert.equal(completeLines(s.cards[seat], s.stamps).length, lines);
      assert.equal(
        m.points[seat],
        s.log.reduce((n, x) => n + x.gain[seat], 0),
      );
      onlineMove(r, seat, { type: 'next' });
    }
  }
  assert(r.match!.finished);
  assert.equal(r.match!.score, 8);
  assert.deepEqual(
    gameCard(r)!.blocks.map((x) => x.label),
    shared,
  );
  const [a, b] = r.match!.points;
  assert.equal(r.match!.winner, a === b ? -1 : a > b ? 0 : 1);
  for (const seat of [0, 1]) onlineMove(r, seat, { type: 'again' });
  assert.equal(r.match!.turn, 1);
  assert.deepEqual(r.match!.points, [0, 0]);
  assert.deepEqual(r.match!.bingo!.log, []);
  assert.equal(new Set([...first, ...r.match!.order].map((v) => bingoIdea(v).title)).size, 64);
});
