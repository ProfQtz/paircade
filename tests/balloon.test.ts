import test from 'node:test';
import assert from 'node:assert/strict';
import { makePlayer, makeRoom, view, act, onlineMove, GameError, type Room } from '../lib/games';
import { balloonClue, balloonOrder, validPhrase } from '../lib/balloon';
import { gameCard } from '../lib/keepsake';

const fresh = () => makeRoom('DATE2026', [makePlayer('Al', 0, 0), makePlayer('Jo', 1, 1)], 'balloon');
const base = (r: Room) => ({ type: 'balloon' as const, round: r.match!.round, step: r.match!.balloon!.step });
const set = (r: Room) =>
  onlineMove(r, 0, { ...base(r), action: 'custom', word: 'Party  Hat ', clue: 'Birthday outfit' });
const guess = (r: Room, letter: string) => onlineMove(r, 1, { ...base(r), action: 'guess', letter });
test('Balloon Hangman keeps both suggestions and a custom phrase hidden until the reveal', () => {
  const r = fresh(),
    m = r.match!;
  assert.equal(m.options.length, 3);
  assert.deepEqual(view(r, 1).match!.options, []);
  assert.deepEqual(view(r, 0).match!.order, []);
  set(r);
  assert.equal(m.turn, 1);
  const state = JSON.stringify(r);
  assert.equal(view(r, 1).match!.clue, 'Birthday outfit');
  assert.equal(view(r, 1).match!.balloon!.mask, '_____ ___');
  assert(!JSON.stringify(view(r, 1)).includes('PARTY HAT'));
  assert.equal(view(r, 0).match!.target, 'PARTY HAT');
  assert.equal(state, JSON.stringify(r));
  assert.equal(gameCard(view(r, 0)), null);
  guess(r, 'A');
  assert.equal(m.balloon!.mask, '_A___ _A_');
  guess(r, 'X');
  assert.equal(m.balloon!.left, 5);
  onlineMove(r, 1, { ...base(r), action: 'solve', word: 'partY haT' });
  assert.equal(m.score, 5);
  assert.equal(m.correct, true);
  assert.deepEqual(view(r, 1).match, view(r, 0).match);
  assert.equal(gameCard(view(r, 1))!.title, 'PARTY HAT');
  onlineMove(r, 0, { type: 'next' });
  assert.equal(m.round, 0);
  onlineMove(r, 1, { type: 'next' });
  assert.equal(m.round, 1);
  assert.equal(m.turn, 1);
  assert.equal(m.target, '');
  assert.equal(m.clue, '');
});
test('Incorrect letters, wrong solutions and hints cost exactly one balloon, round stops at zero', () => {
  const r = fresh(),
    m = r.match!;
  set(r);
  onlineMove(r, 1, { ...base(r), action: 'hint' });
  const s = m.balloon!;
  assert.ok(m.target.includes(s.hint));
  assert.throws(() => onlineMove(r, 1, { ...base(r), action: 'hint' }), GameError);
  onlineMove(r, 1, { ...base(r), action: 'solve', word: 'Nope' });
  assert.equal(s.left, 4);
  for (const letter of 'BCDE') guess(r, letter);
  assert.equal(m.score, 0);
  assert(m.revealed && !m.correct);
  assert.equal(s.left, 0);
  assert.equal(s.log.length, 1);
  assert.throws(() => guess(r, 'P'), GameError);
});
test('Balloon Hangman rejects out-of-turn edits, malformed prompts, duplicate letters and stale moves', () => {
  const r = fresh();
  const custom = { ...base(r), action: 'custom' as const, word: 'stars', clue: 'above' };
  assert.throws(() => act(r, 1, custom), GameError);
  for (const word of ['  ', '123', 'ab', '<time>', 'a'.repeat(15), 'a '.repeat(15)])
    assert.throws(() => act(r, 0, { ...custom, word }), GameError);
  assert.throws(() => act(r, 0, { ...custom, clue: ' ' }), GameError);
  assert.throws(() => act(r, 0, { ...base(r), action: 'pick', index: 3 }), GameError);
  set(r);
  const late = { ...base(r), action: 'guess' as const, letter: 'A' };
  assert.throws(() => act(r, 0, late), GameError);
  guess(r, 'T');
  assert.throws(() => act(r, 1, late), GameError);
  for (const letter of ['T', 'TT', '', '1']) assert.throws(() => guess(r, letter), GameError);
  assert.equal(r.match!.balloon!.left, 6);
  for (const letter of 'PARYH') guess(r, letter);
  assert(r.match!.correct);
  assert.equal(r.match!.score, 6);
});
test('Eight rounds, either starter, repeat-free rematch and a single shared album and scoreboard result', () => {
  const r = fresh();
  const first = r.match!.order;
  for (const starter of [0, 1]) {
    const m = r.match!;
    for (let i = 0; i < 8; i++) {
      const setter = (starter + i) % 2;
      assert.equal(m.turn, setter);
      assert.equal(new Set(m.options.map(balloonClue)).size, 3);
      assert(m.options.every((w) => validPhrase(w)));
      const word = m.options[i % 3];
      act(r, setter, { ...base(r), action: 'pick', index: i % 3 });
      assert.equal(m.target, word);
      act(r, 1 - setter, { ...base(r), action: 'solve', word });
      act(r, 1 - setter, { type: 'next' });
    }
    assert(m.finished);
    assert.equal(m.score, 48);
    assert.equal(gameCard(r)!.blocks.length, 8);
    assert.equal(r.tally?.together, starter + 1);
    if (!starter) {
      act(r, 0, { type: 'again' });
      assert.equal(new Set([...first, ...r.match!.order]).size, 48);
    }
  }
  assert.equal(new Set(balloonOrder([])).size, 24);
});
