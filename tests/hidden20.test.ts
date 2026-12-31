import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRoom, onlineMove, act, GameError, view, newMatch } from '../lib/games';
import { hasTrait, moveMystery, splitCount, suspects, traits } from '../lib/mystery';
import { hidden20Keepsakes } from '../lib/hidden20-scores';
import { clueIssue, linkCount, moveInside, stickers } from '../lib/inside';
import { ginLayout, ginSources, moveGin, type GinState } from '../lib/gin';

const room = (id: 'inside' | 'mystery' | 'gin') =>
  makeRoom(
    'SECRET20',
    [
      { name: 'Em', avatar: 1 },
      { name: 'Rae', avatar: 0 },
    ],
    id,
  );

test('Inside Joke hides selected pictures and future pages, guards clues and waits for both readers', () => {
  const r = room('inside');
  const s = r.match!.inside!;
  const cards = s.cards.slice(0, 2);
  const write = { type: 'inside', step: 0, action: 'write', cards, clue: 'Winter' } as const;
  for (const clue of ['', 'Lost map', '123', '....', stickers[cards[1]].name]) {
    assert.throws(() => onlineMove(r, 0, { ...write, clue }), GameError);
  }
  for (const picks of [[-1, 3], [cards[0], cards[0]], [1], []]) {
    assert.throws(() => onlineMove(r, 0, { ...write, cards: picks }), GameError);
  }
  assert.throws(() => onlineMove(r, 1, write), GameError);
  onlineMove(r, 0, write);
  assert.equal(view(r, 1).match!.order.length, 0);
  assert.deepEqual(view(r, 1).match!.inside!.targets, []);
  assert.deepEqual(view(r, 0).match!.inside!.targets, cards);
  const guess = { type: 'inside', step: 1, action: 'guess', cards: s.cards.slice(1, 3) } as const;
  assert.throws(() => onlineMove(r, 0, guess), GameError);
  onlineMove(r, 1, guess);
  assert.equal(r.match!.score, 1);
  assert.deepEqual(view(r, 1).match!.inside!.targets, cards);
  assert.equal(s.book.length, 1);
  const next = { type: 'inside', step: 2, action: 'next' } as const;
  onlineMove(r, 1, next);
  assert.throws(() => onlineMove(r, 1, next), GameError);
  assert.equal(r.match!.round, 0);
  onlineMove(r, 0, next);
  assert.equal(r.match!.round, 1);
  assert.equal(r.match!.turn, 1);
  assert.throws(() => onlineMove(r, 1, { ...write, cards: s.cards.slice(0, 2), step: 3 }), GameError);
});

test('Inside Joke completes fresh two- and three-picture scrapbook pages in both modes', () => {
  for (const quick of [false, true]) {
    const m = newMatch('inside', 1, [], quick);
    assert.equal(m.quick, quick);
    const seen = new Set<number>();
    const s = m.inside!;
    for (let round = 0; round < (quick ? 4 : 8); round++) {
      assert.equal(m.turn, 1 - (round % 2));
      assert.equal(s.cards.length, 9);
      s.cards.forEach((i) => seen.add(i));
      const cards = s.cards.slice(0, linkCount(round));
      moveInside(
        m,
        m.turn,
        { type: 'inside', step: s.step, cards, action: 'write', clue: 'Home' + 'a'.repeat(round + 1) },
        true,
      );
      moveInside(m, m.turn, { type: 'inside', step: s.step, cards, action: 'guess' }, true);
      if (!m.finished) moveInside(m, m.turn, { type: 'inside', step: s.step, action: 'next' }, true);
    }
    assert.equal(seen.size, quick ? 36 : 72);
    assert.equal(m.score, quick ? 14 : 28);
    assert.ok(m.finished);
    const book = hidden20Keepsakes(m, ['Em', 'Rae']);
    assert.equal(book.length, quick ? 4 : 8);
    assert.match(book[0].label, /Rae · “Homea”/);
    assert.match(book[0].text, /✓/);
  }
});

test('Mystery Match identities stay private, traits eliminate correctly, wrong guesses lose the case', () => {
  const r = room('mystery');
  const m = r.match!,
    s = m.mystery!;
  assert.equal(view(r, 0).match!.mystery!.secrets[1], -1);
  assert.equal(view(r, 1).match!.mystery!.secrets[0], -1);
  const secret = s.secrets[1];
  const ids = suspects(s, 0);
  const q = traits.findIndex((_, i) => splitCount(s, ids, i) > 0 && splitCount(s, ids, i) < 16);
  onlineMove(r, 0, { type: 'mystery', action: 'ask', step: 0, trait: q });
  assert.equal(s.questions[0].yes, hasTrait(s.cats[secret], q));
  assert.ok(suspects(s, 0).includes(secret));
  assert.ok(suspects(s, 0).length < 16);
  assert.equal(suspects(s, 1).length, 16);
  assert.throws(
    () => onlineMove(r, 0, { type: 'mystery', action: 'guess', cat: secret, step: 1 }),
    GameError,
  );
  onlineMove(r, 0, { type: 'mystery', action: 'pass', step: 1 });
  const cat = (s.secrets[0] + 1) % 16;
  onlineMove(r, 1, { type: 'mystery', action: 'guess', step: 2, cat });
  assert.deepEqual(view(r, 0).match!.mystery!.secrets, s.secrets);
  assert.deepEqual(m.points, [1, 0]);
  const next = { type: 'mystery', action: 'next', step: 3 } as const;
  onlineMove(r, 1, next);
  onlineMove(r, 0, next);
  assert.equal(m.turn, 1);
  assert.equal(m.mystery!.step, 4);
  assert.equal(m.mystery!.questions.length, 0);
  onlineMove(r, 1, { type: 'mystery', action: 'guess', step: 4, cat: (m.mystery!.secrets[0] + 1) % 16 });
  assert.equal(m.winner, 0);
  assert.ok(m.finished);
  const files = hidden20Keepsakes(m, ['Em', 'Rae']);
  assert.equal(files.length, 2);
  assert.match(files[0].text, /1 question$/);
  assert.match(files[1].text, /0 questions$/);
});

test('Every mystery board allows a fair deduction path to both cats', () => {
  for (let i = 0; i < 50; i++) {
    const m = newMatch('mystery', i % 2, [], true);
    const s = m.mystery!;
    for (let turn = 0; turn < 17 && !m.finished; turn++) {
      const seat = m.turn;
      const ids = suspects(s, seat);
      assert.ok(ids.includes(s.secrets[1 - seat]));
      if (ids.length === 1) {
        moveMystery(m, seat, { type: 'mystery', step: s.step, action: 'guess', cat: ids[0] }, true);
        assert.equal(m.winner, seat);
      } else {
        const trait = traits.findIndex(
          (_, i) => splitCount(s, ids, i) > 0 && splitCount(s, ids, i) < ids.length,
        );
        assert.ok(trait >= 0);
        moveMystery(m, seat, { type: 'mystery', step: s.step, action: 'ask', trait }, true);
        moveMystery(m, seat, { type: 'mystery', step: s.step, action: 'pass' }, true);
      }
    }
    assert.ok(m.finished);
  }
});

test('Gin handles ace-low runs, overlapping sets, chained layoffs, and no wraparound', () => {
  assert.equal(ginLayout([0, 1, 2]).deadwood, 0);
  assert.equal(ginLayout([11, 12, 0]).deadwood, 21);
  assert.equal(ginLayout([11, 12, 13]).deadwood, 21);
  assert.equal(ginLayout([3, 4, 5, 18, 31, 44]).deadwood, 0);
  assert.equal(ginLayout([0, 1, 2, 3, 13, 26]).deadwood, 0);
  const laid = ginLayout(
    [1, 2, 6, 7, 49, 14],
    [
      [3, 4, 5],
      [10, 23, 36],
    ],
  );
  assert.deepEqual(
    laid.laid.slice().sort((a, b) => a - b),
    [1, 2, 6, 7, 49],
  );
  assert.equal(laid.deadwood, 2);
  assert.equal(ginLayout([7], [[3, 4, 5]]).deadwood, 8);
});

test('Gin offers opening upcard in turn, prevents re-discarding it, and hides stock draws', () => {
  const r = room('gin'),
    s = r.match!.gin!;
  const action = (seat: number, action: 'pass' | 'stock' | 'pile') =>
    onlineMove(r, seat, { type: 'gin', action, step: s.step });
  assert.throws(() => action(0, 'stock'), GameError);
  assert.throws(() => action(1, 'pass'), GameError);
  action(0, 'pass');
  action(1, 'pass');
  assert.throws(() => action(0, 'pile'), GameError);
  action(0, 'stock');
  assert.equal(s.hands[0].length, 11);
  const hidden = view(r, 1).match!.gin!;
  assert.ok(hidden.stock.every((c) => c === -1));
  assert.ok(hidden.hands[0].every((c) => c === -1));
  assert.equal(hidden.drawn?.card, -1);
  const card = s.drawn!.card;
  assert.ok(card >= 0);
  onlineMove(r, 0, { type: 'gin', step: s.step, action: 'discard', card });
  action(1, 'pile');
  assert.equal(view(r, 0).match!.gin!.drawn!.card, card);
  assert.throws(() => action(1, 'pass'), GameError);
  assert.throws(() => onlineMove(r, 1, { type: 'gin', step: s.step, action: 'discard', card }), GameError);
  onlineMove(r, 1, { type: 'gin', step: s.step, action: 'discard', card: s.hands[1][0] });
  assert.equal(r.match!.turn, 0);
});

function dealForKnock(hands: number[][], quick = false) {
  const m = newMatch('gin', 0, [], quick),
    s = m.gin!;
  s.hands = hands;
  s.drawn = { from: 'stock', card: 51 };
  s.hands[0].push(51);
  return m;
}
const knock = { type: 'gin', step: 0, action: 'knock', card: 51 } as const;

test('Knocking, undercuts, gin and deadwood thresholds', () => {
  const gin = dealForKnock(
    [
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      [10, 11, 13, 15, 17, 19, 21, 24, 26, 28],
    ],
    true,
  );
  const dead = ginLayout(gin.gin!.hands[1]).deadwood;
  moveGin(gin, 0, knock);
  assert.equal(gin.points[0], dead + 25);
  assert.equal(gin.gin!.result!.layouts[1].laid.length, 0);
  assert.equal(gin.winner, 0);
  assert.ok(gin.finished);
  const card = hidden20Keepsakes(gin, ['Em', 'Rae']);
  assert.equal(card.length, 3);
  assert.match(card[0].text, /1 gin /);
  assert.match(card[2].text, /Gin · Em scored/);
  assert.doesNotMatch(JSON.stringify(card), /stock|hands|layouts/);
  const tie = dealForKnock([
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 10],
    [13, 14, 15, 16, 17, 18, 19, 20, 21, 23],
  ]);
  moveGin(tie, 0, knock);
  assert.equal(tie.gin!.result!.ending, 'Undercut');
  assert.equal(tie.points[1], 25);
  const good = dealForKnock([
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 10],
    [9, 11, 13, 15, 17, 19, 21, 24, 26, 28],
  ]);
  moveGin(good, 0, knock);
  assert.equal(good.gin!.result!.ending, 'Knock');
  assert.deepEqual(good.gin!.result!.layouts[1].laid, [9]);
  assert.equal(good.points[0], good.gin!.result!.layouts[1].deadwood - 10);
  const bad = dealForKnock([
    [0, 1, 2, 3, 4, 5, 6, 7, 10, 12],
    [13, 14, 15, 16, 17, 18, 19, 20, 21, 23],
  ]);
  assert.throws(() => moveGin(bad, 0, knock), GameError);
  assert.equal(bad.gin!.hands[0].length, 11);
});

test('Gin hand closes with two cards left and alternates the deal after both accept', () => {
  const r = room('gin'),
    m = r.match!,
    s: GinState = m.gin!;
  for (const seat of [0, 1]) act(r, seat, { type: 'gin', step: s.step, action: 'pass' });
  while (!s.result) {
    assert.ok(ginSources(s).stock);
    act(r, m.turn, { type: 'gin', step: s.step, action: 'stock' });
    act(r, m.turn, { type: 'gin', step: s.step, action: 'discard', card: s.drawn!.card });
  }
  assert.equal(s.stock.length, 2);
  assert.equal(s.result.ending, 'Stock low');
  assert.equal(new Set([...s.stock, ...s.discard, ...s.hands.flat()]).size, 52);
  const next = { type: 'gin', action: 'next', step: s.step } as const;
  onlineMove(r, 0, next);
  assert.equal(m.gin!.stock.length, 2);
  onlineMove(r, 1, next);
  assert.equal(m.gin!.number, 2);
  assert.equal(m.turn, 1);
  assert.throws(() => onlineMove(r, 1, { type: 'gin', action: 'pass', step: 0 }), GameError);
});

test('Inside Joke rejects invisible clues and picture names joined on a phone keyboard', () => {
  const r = room('inside');
  const s = r.match!.inside!;
  s.cards = ['Ice cream', 'Dog', 'Tea', 'Cat', 'Piano', 'Island', 'Books', 'TV', 'Cap'].map((name) =>
    stickers.findIndex((sticker) => sticker.name === name),
  );
  for (const clue of ['\u034F', 'Ice-cream-TV', 'dog’s', 'Téa-Cat', 'Cats', 'Cap-Dog']) {
    assert.ok(clueIssue(s, clue));
    assert.throws(
      () =>
        onlineMove(r, 0, {
          type: 'inside',
          action: 'write',
          step: 0,
          cards: s.cards.slice(0, 2),
          clue,
        }),
      GameError,
    );
  }
  for (const clue of ['Team', 'Café', 'Check-in', 'Beyoncé', 'Capri']) assert.equal(clueIssue(s, clue), '');
});

test('Gin retains public pickups across a missed poll and never discloses a stock draw', () => {
  for (const first of [0, 1]) {
    const r = room('gin');
    r.match = newMatch('gin', first);
    const state = () => r.match!.gin!;
    const op = (action: 'stock' | 'pile') =>
      onlineMove(r, r.match!.turn, { type: 'gin', step: state().step, action });
    const drop = () =>
      onlineMove(r, r.match!.turn, {
        type: 'gin',
        step: state().step,
        action: 'discard',
        card: state().hands[r.match!.turn][0],
      });
    const before = state().discard.at(-1);
    op('pile');
    drop();
    const other = 1 - first;
    assert.equal(view(r, other).match!.gin!.lastPickup, before);
    op('stock');
    const active = view(r, first).match!.gin!;
    assert.equal(active.drawn?.card, -1);
    assert.ok(active.hands[other].every((c) => c === -1));
    drop();
    assert.equal(view(r, first).match!.gin!.lastPickup, undefined);
    assert.ok(view(r, first).match!.gin!.hands[other].every((c) => c === -1));
  }
});
