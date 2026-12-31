import test from 'node:test';
import assert from 'node:assert/strict';
import { act, makeRoom, view, GameError, canApplyMove, onlineMove } from '../lib/games';
import { sprintGame, wordSets, letterClue } from '../lib/sprint';
import { gameCard } from '../lib/keepsake';

const room = () =>
  makeRoom(
    'ART12345',
    [
      { name: 'Bil', avatar: 0 },
      { name: 'Liv', avatar: 1 },
    ],
    'sprint',
  );
const t0 = 900000,
  pick = { type: 'sprint', action: 'custom', word: 'Tiny house', round: 0 } as const;
const guess = (text: string) => ({ type: 'sprint' as const, action: 'guess' as const, text, round: 0 });
const stroke = { points: [23, 2, 44, 90], ink: 0, size: 3 };
const ink = { type: 'sprint' as const, action: 'ink' as const, lines: [stroke], frame: 1, round: 0 };
test('Sketch Sprint hides the word, other options and deck, then releases two timed hints', () => {
  const r = room();
  assert.equal(view(r, 0).match!.options.length, 3);
  assert.deepEqual(view(r, 1).match!.options, []);
  assert.throws(() => act(r, 1, pick, t0), GameError);
  for (const word of ['', 'one'.repeat(10), '??', '<tag>', '1', '--'])
    assert.throws(() => act(r, 0, { ...pick, word }, t0), GameError);
  act(r, 0, pick, t0);
  for (const [elapsed, clue] of [
    [0, '____ _____'],
    [24999, '____ _____'],
    [25000, 't___ _____'],
    [50000, 't___ _o___'],
  ] as const) {
    const v = view(r, 1, t0 + elapsed);
    assert.deepEqual(v.match!.order, []);
    assert.equal(v.match!.sprint!.mask, clue);
    assert(!JSON.stringify(v).includes('tiny house'));
    assert.equal(view(r, 0, t0 + elapsed).match!.target, 'tiny house');
    assert.equal(gameCard(v), null);
  }
  assert.equal(letterClue('egg', 2), 'eg_');
});
test('Concurrent sketch frames and guesses apply once. Duplicate frames, wrong roles and invalid geometry fail', () => {
  const r = room(),
    m = r.match!;
  act(r, 0, pick, t0);
  const stamp = { key: m.key, round: 0, rev: r.revision };
  assert.throws(() => act(r, 1, ink, t0), GameError);
  assert.throws(() => act(r, 0, guess('tiny house'), t0), GameError);
  for (const patch of [
    { points: [2, 3] },
    { points: [1, -1, 1, 1] },
    { points: [2, 0, 0, 301] },
    { ink: 10 },
    { size: 93 },
    { points: Array(16002).fill(0) },
  ])
    assert.throws(() => act(r, 0, { ...ink, lines: [{ ...stroke, ...patch }] }, t0), GameError);
  act(r, 1, guess('tiny houes'), t0);
  assert(m.sprint!.guesses.at(-1)!.near);
  assert(canApplyMove(r, 0, { ...stamp, move: ink }));
  act(r, 0, ink, t0);
  assert.deepEqual(view(r, 1, t0).match!.sketch, [stroke]);
  assert(!canApplyMove(r, 0, { ...stamp, move: ink }));
  assert.throws(() => act(r, 0, ink, t0), GameError);
  assert(canApplyMove(r, 1, { ...stamp, move: guess('Tiny-HOUSE') }));
  act(r, 0, { ...ink, lines: [], frame: 2 }, t0);
  assert.deepEqual(view(r, 1, t0).match!.sketch, []);
  act(r, 0, { ...ink, frame: 3 }, t0);
  act(r, 1, guess('The Tiny-HOUSE!'), t0 + 17300);
  assert(m.correct && m.revealed);
  assert.equal(m.score, 4);
  assert.equal(m.sprint!.log[0].tries, 2);
  assert.deepEqual(gameCard(view(r, 1))!.drawing, [stroke]);
  assert(!canApplyMove(r, 1, { ...stamp, move: guess('Tiny house') }));
});
test('Deadline is enforced when a browser wakes. Either player may end an expired sketch', () => {
  for (const [elapsed, gain] of [
    [24999, 4],
    [25000, 3],
    [74999, 3],
    [75000, 0],
    [100000, 0],
  ]) {
    const r = room();
    act(r, 0, pick, t0);
    assert.throws(() => act(r, 1, { type: 'sprint', action: 'timeout', round: 0 }, t0 + 74999), GameError);
    act(r, 1, guess('tiny house'), t0 + elapsed);
    assert.equal(r.match!.score, gain);
    assert.equal(r.match!.sprint!.log[0].outcome, gain ? 'solved' : 'expired');
    assert.equal(view(r, 1).match!.target, 'tiny house');
  }
  for (const i of [0, 1]) {
    const r = room();
    act(r, 0, pick, t0);
    act(r, i, { type: 'sprint', action: 'timeout', round: 0 }, t0 + 75000);
    assert(r.match!.revealed);
  }
});
test('All ten rounds swap artists, score together, save to memories and deal fresh words on rematch', () => {
  const r = room();
  const first = r.match!.order;
  const all = wordSets.flat();
  assert.equal(new Set(all).size, all.length);
  assert(all.every((w) => w.length <= 48));
  for (let round = 0; round < sprintGame.rounds; round++) {
    const m = r.match!,
      a = round % 2,
      b = 1 - a;
    assert.equal(m.turn, a);
    assert.equal(m.options.length, 3);
    assert.equal(m.target, '');
    assert.equal(m.sketch.length, 0);
    onlineMove(r, a, { type: 'sprint', action: 'pick', index: 2, round });
    onlineMove(r, a, { ...ink, round });
    if (round === 0) onlineMove(r, a, { type: 'sprint', action: 'skip', round });
    else onlineMove(r, b, { ...guess(m.target), round });
    onlineMove(r, a, { type: 'next' });
    assert(m.revealed);
    onlineMove(r, b, { type: 'next' });
  }
  assert(r.match!.finished);
  assert.equal(r.match!.score, 45);
  assert.equal(r.tally!.together, 1);
  assert.equal(gameCard(r)!.blocks.length, 10);
  for (const seat of [0, 1]) onlineMove(r, seat, { type: 'again' });
  assert.equal(r.match!.turn, 1);
  assert.equal(new Set([...first, ...r.match!.order]).size, 60);
  assert.equal(r.match!.score, 0);
});
