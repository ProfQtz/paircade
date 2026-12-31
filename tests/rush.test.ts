import test from 'node:test';
import assert from 'node:assert/strict';
import { act, canApplyMove, GameError, makeRoom, onlineMove, view } from '../lib/games';
import { emptySheet, rushGame, rushResult, wordStatus, type RushMove } from '../lib/rush';
import { gameCard } from '../lib/keepsake';

const game = (code = 'RUSHABCD') =>
  makeRoom(
    code,
    [
      { name: 'Jo', avatar: 0 },
      { name: 'Lex', avatar: 1 },
    ],
    'rush',
  );
const start = { type: 'rush', round: 0, action: 'ready' } as const,
  timeout = { ...start, action: 'timeout' } as const;
const answer = (letter: string, seq = 1, star = 1) => ({
  ...start,
  action: 'lock' as const,
  sheet: { words: ['same', 'diary', 'photo', 'soft', 'date'].map((w) => letter + w), seq, star },
});
const t = 12340000;
test('Category Rush waits for both players, hides words and rejects wrong seats and stale edits', () => {
  const r = game(),
    m = r.match!,
    s = m.rush!,
    letter = s.letter;
  for (const i of [0, 1]) {
    const v = view(r, i).match!;
    assert.deepEqual(v.order, []);
    assert.equal(v.rush!.letter, '');
    assert.deepEqual(v.rush!.rows, []);
  }
  const before = { key: m.key, round: 0, rev: r.revision };
  act(r, 0, start, t - 70000);
  assert.equal(s.end, 0);
  assert.equal(view(r, 0, t).match!.rush!.letter, '');
  assert.throws(() => act(r, 0, start, t), GameError);
  assert.throws(() => act(r, 1, answer(letter), t), GameError);
  assert(canApplyMove(r, 1, { ...before, move: start }));
  act(r, 1, start, t);
  assert.equal(s.end, t + 60000);
  assert.equal(view(r, 0, t).match!.rush!.letter, letter);
  const edit = { ...answer(letter, 3), action: 'draft' as const };
  const initial = { ...before, rev: r.revision };
  act(r, 0, edit, t + 1000);
  assert.deepEqual(view(r, 1, t + 2000).match!.rush!.sheets[0], emptySheet());
  assert.deepEqual(view(r, 0, t + 2000).match!.rush!.sheets[0], edit.sheet);
  assert(!canApplyMove(r, 0, { ...initial, move: edit }));
  assert(canApplyMove(r, 1, { ...initial, move: edit }));
  assert.throws(() => act(r, 0, edit, t + 3000), GameError);
  const submit = answer(letter, 4);
  act(r, 0, submit, t + 12000);
  assert.equal(gameCard(view(r, 1)), null);
  assert(!JSON.stringify(view(r, 1)).includes('diary'));
  assert.throws(() => act(r, 0, answer(letter, 5), t + 13000), GameError);
  assert.throws(() => act(r, 1, timeout, t + 59999), GameError);
  act(r, 1, answer(letter), t + 60000);
  assert(m.revealed);
  assert.deepEqual(s.sheets[1], emptySheet());
  assert.deepEqual(m.points, [6, 0]);
  assert.deepEqual(view(r, 1).match, view(r, 0).match);
});
test('Category Rush matches words regardless of case, spaces and accents, counts a star once and supports review', () => {
  const r = game(),
    m = r.match!,
    s = m.rush!;
  s.letter = 'C';
  for (const p of [1, 0]) onlineMove(r, p, start);
  const a = answer('C');
  a.sheet.words = ['Café', 'Cake', 'cake', 'Pizza', 'cat'];
  const b = answer('C', 1, 0);
  b.sheet.words = ['CA-FE', 'Cookie', '', '', 'Car'];
  onlineMove(r, 0, a);
  onlineMove(r, 1, b);
  assert.deepEqual(m.points, [3, 2]);
  assert.equal(rushResult(s, 1, 0).label, 'Match');
  assert.equal(wordStatus(a.sheet, 2, 'C'), 'Already used');
  assert.equal(wordStatus(a.sheet, 3, 'C'), 'Start with C');
  const change = { ...start, action: 'correct', player: 0, row: 1, remove: true } as const;
  assert.throws(() => onlineMove(r, 1, change), GameError);
  onlineMove(r, 1, { type: 'next' });
  assert.equal(m.ready, 1);
  onlineMove(r, 0, change);
  assert.deepEqual(m.points, [1, 2]);
  assert.equal(m.ready, -1);
  onlineMove(r, 0, { ...change, remove: false });
  assert.deepEqual(m.points, [3, 2]);
  assert.equal(s.log.length, 1);
  assert.throws(() => onlineMove(r, 0, { ...change, row: 6 }), GameError);
});
test('Two private minutes on a shared device keep the second player’s clock and answers independent', () => {
  const r = game('LOCAL'),
    m = r.match!,
    s = m.rush!;
  act(r, 0, start, t);
  assert.throws(() => act(r, 1, start, t), GameError);
  act(r, 0, { ...answer(s.letter), action: 'draft' }, t + 8000);
  act(r, 0, timeout, t + 61000);
  assert(!m.revealed);
  assert.equal(m.turn, 1);
  assert.equal(s.end, 0);
  const other = view(r, 1, t + 75000);
  assert.equal(other.match!.rush!.letter, '');
  assert(!JSON.stringify(other).includes('diary'));
  act(r, 1, start, t + 80000);
  assert.equal(s.end, t + 140000);
  act(r, 1, answer(s.letter), t + 91500);
  assert.deepEqual(m.points, [0, 0]);
  assert(m.revealed);
  act(r, 1, { type: 'next' });
  assert.equal(m.turn, 1);
  assert.equal(m.round, 1);
  assert.deepEqual(s.locked, [true, true]);
});
test('Category Rush bounds word length, answer count, sequence and star selection', () => {
  const r = game();
  for (const i of [0, 1]) act(r, i, start, t);
  const v = answer('A');
  for (const patch of [
    { star: 5 },
    { star: -2 },
    { seq: 0 },
    { seq: 1.7 },
    { words: ['A'] },
    { words: [null, '', '', '', ''] },
    { words: ['a'.repeat(37), '', '', '', ''] },
  ]) {
    const bad = { ...v, sheet: { ...v.sheet, ...patch } } as RushMove;
    assert.throws(() => act(r, 0, bad, t), GameError);
  }
  assert.deepEqual(r.match!.rush!.sheets[0], emptySheet());
});
test('All five lists play through to the scoreboard, a rematch deals new prompts and letters', () => {
  const r = game(),
    first = r.match!.order;
  for (let round = 0; round < rushGame.rounds; round++) {
    const m = r.match!;
    for (const seat of [0, 1]) onlineMove(r, seat, { ...start, round });
    assert.equal(new Set(m.rush!.rows).size, 5);
    onlineMove(r, 0, { ...answer(m.rush!.letter), round });
    onlineMove(r, 1, { ...answer('Z'), round });
    for (const seat of [1, 0]) onlineMove(r, seat, { type: 'next' });
  }
  assert.equal(r.match!.winner, 0);
  assert.deepEqual(r.match!.points, [30, 0]);
  assert.deepEqual(r.tally!.wins, [1, 0]);
  assert.equal(gameCard(r)!.blocks.length, 5);
  for (const i of [0, 1]) onlineMove(r, i, { type: 'again' });
  assert.equal(r.match!.turn, 1);
  assert.equal(new Set([...first, ...r.match!.order]).size, 60);
});
