import assert from 'node:assert/strict';
import test from 'node:test';
import {
  act,
  GameError,
  makePlayer,
  makeRoom,
  onlineMove,
  view,
  type GameId,
  type Move,
  type Room,
} from '../lib/games';
import { coordinate, extraGames, throws } from '../lib/extras';
import { dateDeck } from '../lib/date-deck';
import { emojiDeck, palette, scale, tales, twists } from '../lib/extra-decks';

const room = (id: GameId) => makeRoom('PAIRTEST', [makePlayer('Lee', 0, 0), makePlayer('Kim', 1, 1)], id);
const answer = (value: string, step?: number): Move => ({ type: 'answer', answer: value, step });
const clue = (...items: string[]): Move => ({ type: 'clue', items });
const edge = (cell: number): Move => ({ type: 'play', cell });

function reject(r: Room, seat: number, move: Move) {
  assert.throws(() => act(structuredClone(r), seat, move), GameError);
}

// Each player sees their own choice, but neither sees both until both have submitted.
function pair(r: Room, first: string, second: string, step?: number) {
  act(r, 0, answer(first, step));
  assert.deepEqual(view(r, 0).match!.answers, [first, null]);
  assert.deepEqual(view(r, 1).match!.answers, [null, null]);
  assert(!r.match!.revealed);
  reject(r, 0, answer(first, step));
  reject(r, 1, { type: 'next' });
  act(r, 1, answer(second, step));
}

function advance(r: Room) {
  const m = r.match!;
  assert(m.revealed);
  for (const seat of [0, 1]) {
    assert.deepEqual(view(r, seat).match!.answers, m.answers);
    assert.deepEqual(view(r, seat).match!.order, []);
  }
  const before = m.round;
  onlineMove(r, 1, { type: 'next' });
  assert.equal(m.round, before);
  assert.throws(() => onlineMove(structuredClone(r), 1, { type: 'next' }), GameError);
  onlineMove(r, 0, { type: 'next' });
  assert(m.finished || (m.round === before + 1 && !m.revealed));
}

function rematch(r: Room) {
  const old = r.match!;
  assert(old.finished);
  onlineMove(r, 0, { type: 'again' });
  assert.equal(r.match!.key, old.key);
  onlineMove(r, 1, { type: 'again' });
  const fresh = r.match!;
  assert.notEqual(fresh.key, old.key);
  assert.equal(fresh.id, old.id);
  assert.equal(fresh.turn, 1 - old.starter);
  assert.equal(fresh.gameNumber, old.gameNumber + 1);
  assert(!fresh.finished && !fresh.revealed);
  assert.equal(fresh.round, 0);
  assert.equal(fresh.score, 0);
  assert.deepEqual(fresh.points, [0, 0]);
  assert.deepEqual(fresh.history, []);
  assert.deepEqual(fresh.answers, [null, null]);
  return fresh;
}

test('Expansion games hide future decks and reject off-game actions', () => {
  for (const { id } of extraGames) {
    const r = room(id);
    for (const seat of [0, 1]) {
      assert.deepEqual(view(r, seat).match!.order, []);
      reject(r, seat, { type: 'next' });
      reject(r, seat, { type: 'again' });
      reject(r, seat, { type: 'count' });
      reject(r, seat, { type: 'draw', lines: [] });
      reject(r, seat, { type: 'write', line: '' });
      reject(r, seat, clue());
      reject(r, seat, answer('invalid'));
      reject(r, seat, edge(-1));
    }
  }
});

test('Date Night Draft alternates deciding votes, scores agreement and saves five choices', () => {
  const r = room('date'),
    m = r.match!;
  const plan: string[] = [];
  dateDeck.forEach(({ question, options }, i) => {
    assert.equal(m.prompt, question);
    assert.equal(m.turn, i % 2);
    assert.equal(new Set(m.options).size, 4);
    assert(m.options.every((item) => options.includes(item)));
    const a = m.options[0],
      b = i === 2 ? a : m.options[1];
    pair(r, a, b);
    plan.push(i % 2 ? b : a);
    assert.deepEqual(m.history, plan);
    assert.equal(m.correct, a === b);
    advance(r);
  });
  assert.equal(m.score, 1);
  const fresh = rematch(r);
  fresh.order.forEach((index, i) => {
    const start = Math.floor(i / 4) * 4;
    assert(!m.order.slice(start, start + 4).includes(index));
  });
});

test('Heart Hunt enforces turns, conceals locations and trails, and scores simultaneous finds', () => {
  const r = room('hunt'),
    m = r.match!;
  assert.equal(coordinate(0), 'A1');
  assert.equal(coordinate(24), 'E5');
  for (const invalid of ['-1', '25', '1.5', '00', ' 3']) reject(r, 0, answer(invalid, 0));
  for (let i = 0; i < 3; i++) {
    assert.deepEqual(m.hunt, { step: 0, hiding: [-1, -1], trails: [[], []] });
    pair(r, '0', '24', 0);
    reject(r, 1, answer('3', 0));
    reject(r, 0, answer('3'));
    pair(r, '0', '7', 1);
    for (const seat of [0, 1]) {
      const v = view(r, seat).match!;
      assert.deepEqual(v.hunt!.hiding, [-1, -1]);
      assert.deepEqual(v.hunt!.trails[1 - seat], []);
      assert.deepEqual(v.hunt!.trails[seat], [{ cell: seat ? 7 : 0, distance: seat ? 3 : 8 }]);
      assert.deepEqual(v.answers, [null, null]);
    }
    assert.deepEqual(m.hunt!.hiding, [0, 24]);
    reject(r, 0, answer('0', 2));
    reject(r, 1, answer('7', 2));
    pair(r, i === 1 ? '21' : '24', i === 0 ? '4' : '0', 2);
    assert.equal(m.winner, [0, 1, -1][i]);
    assert.deepEqual(view(r, 0).match!.hunt!.hiding, [0, 24]);
    assert.deepEqual(
      m.points,
      [
        [1, 0],
        [1, 1],
        [2, 2],
      ][i],
    );
    advance(r);
  }
  assert.equal(rematch(r).hunt!.step, 0);
});

test('Two Truths & a Lie shuffles the statements, obscures which is false and rewards bluffing', () => {
  const r = room('truths'),
    m = r.match!;
  const statements = ['I walk to work', 'I can juggle', 'I have a pet fox'];
  for (let i = 0; i < 4; i++) {
    const author = i % 2,
      guesser = 1 - author;
    assert.equal(m.turn, author);
    reject(r, author, clue('A', 'B'));
    reject(r, author, clue('the CAT!', 'Cat', 'Dog'));
    reject(r, author, clue('one', 'two', 'x'.repeat(96)));
    reject(r, guesser, clue(...statements));
    reject(r, guesser, answer(statements[2]));
    act(r, author, clue(...statements));
    const hidden = view(r, guesser).match!;
    assert.equal(hidden.target, '');
    assert.deepEqual(hidden.answers, [null, null]);
    assert.deepEqual([...hidden.options].sort(), [...statements].sort());
    assert.equal(view(r, author).match!.target, statements[2]);
    reject(r, author, clue(...statements));
    reject(r, author, answer(statements[2]));
    reject(r, guesser, answer('No such statement'));
    act(r, guesser, answer(statements[i % 2 ? 0 : 2]));
    assert.equal(view(r, guesser).match!.target, statements[2]);
    assert.deepEqual(m.points, [0, i + 1]);
    advance(r);
  }
  assert.deepEqual(rematch(r).options, []);
});

test('Emoji Charades hides the target, limits clues, and alternates the clue giver', () => {
  const r = room('emoji'),
    m = r.match!;
  assert.equal(new Set(m.order).size, 6);
  for (let i = 0; i < 6; i++) {
    const author = i % 2,
      guesser = 1 - author;
    assert.equal(view(r, author).match!.target, emojiDeck[m.order[i]]);
    assert.deepEqual(view(r, guesser).match!.options, []);
    assert.equal(view(r, guesser).match!.target, '');
    reject(r, author, clue('ordinary text'));
    reject(r, author, clue(...palette.slice(0, 6)));
    reject(r, guesser, clue(palette[0]));
    reject(r, guesser, answer(m.target));
    const icons = palette.slice(i, i + 5);
    act(r, author, clue(...icons));
    const v = view(r, guesser).match!;
    assert.equal(v.clue, icons.join(' '));
    assert.equal(v.target, '');
    assert.equal(new Set(v.options).size, 4);
    assert.deepEqual(
      v.options.filter((option) => m.order.includes(emojiDeck.indexOf(option))),
      [m.target],
    );
    reject(r, author, answer(m.target));
    reject(r, guesser, answer('invalid'));
    act(r, guesser, answer(i % 2 ? v.options.find((item) => item !== m.target)! : m.target));
    assert.equal(view(r, guesser).match!.target, m.target);
    advance(r);
  }
  assert.equal(m.score, 3);
  assert(rematch(r).order.every((j) => !m.order.includes(j)));
});

test('Dots & Boxes validates edges and turns, double captures, extra turns, wins and ties', () => {
  for (const double of [true, false]) {
    const r = room('dots'),
      m = r.match!;
    reject(r, 1, edge(0));
    reject(r, 0, edge(40));
    reject(r, 0, edge(0.5));
    assert.equal(m.board.length, 40);
    assert.equal(m.boxes.length, 16);
    if (double) {
      for (const i of [0, 4, 1, 5, 20, 22]) act(r, m.turn, edge(i));
      assert.deepEqual(m.points, [0, 0]);
      act(r, 0, edge(21));
      assert.deepEqual(m.points, [2, 0]);
      assert.deepEqual(m.boxes.slice(0, 2), [0, 0]);
      assert.equal(m.turn, 0);
      reject(r, 0, edge(21));
      act(r, 0, edge(25));
    }
    m.board.forEach((owner, i) => {
      if (owner !== -1) return;
      const seat = m.turn,
        score = m.points[seat];
      act(r, seat, edge(i));
      assert.equal(m.turn, m.points[seat] > score ? seat : 1 - seat);
    });
    assert.deepEqual(m.points, double ? [6, 10] : [8, 8]);
    assert.equal(m.winner, double ? 1 : -1);
    assert(!m.boxes.includes(-1));
    assert(rematch(r).board.every((v) => v === -1));
  }
});

test('On My Scale hides targets, rejects numeric hints and awards 3/2/1/0 for distance', () => {
  const r = room('scale'),
    m = r.match!;
  const offsets = [0, 1, 2, 3, 4, 0];
  let score = 0;
  offsets.forEach((distance, i) => {
    const author = i % 2,
      guesser = 1 - author;
    const target = Number(view(r, author).match!.target);
    assert(target >= 1 && target <= 10);
    assert.deepEqual(m.options, scale[m.order[i]]);
    assert.equal(view(r, guesser).match!.target, '');
    reject(r, author, clue('A 5-star hotel'));
    reject(r, author, clue('Room ７'));
    reject(r, author, clue('  '));
    reject(r, author, clue('A', 'B'));
    reject(r, guesser, answer(String(target)));
    act(r, author, clue('A lighthouse'));
    assert.equal(view(r, guesser).match!.target, '');
    assert.equal(view(r, guesser).match!.clue, 'A lighthouse');
    for (const n of ['01', '11', '0', '2.5']) reject(r, guesser, answer(n));
    act(r, guesser, answer(String(target + (target > 5 ? -distance : distance))));
    score += [3, 2, 1, 0, 0, 3][i];
    assert.equal(m.score, score);
    assert.equal(m.correct, distance === 0);
    advance(r);
  });
  assert(rematch(r).order.every((j) => !m.order.includes(j)));
});

test('Story Swap checks whole words, preserves authored lines and changes the next story', () => {
  const r = room('story'),
    m = r.match!;
  assert.equal(m.prompt, tales[m.order[0]]);
  assert.equal(new Set(m.order.slice(1)).size, 8);
  for (let i = 0; i < 8; i++) {
    const word = twists[m.order[i + 1]];
    assert.equal(m.target, word);
    const line = 'We found it. A ' + word.toUpperCase() + '!';
    reject(r, i % 2, { type: 'write', line: word + 'less' });
    reject(r, i % 2, { type: 'write', line: word + ' '.repeat(170) });
    reject(r, 1 - (i % 2), { type: 'write', line });
    act(r, i % 2, { type: 'write', line });
    assert.equal(m.history[i], line);
    assert.equal(m.finished, i === 7);
    assert.deepEqual(view(r, 1).match!.order, []);
  }
  assert.equal(m.history.length, 8);
  const fresh = rematch(r);
  assert.notEqual(m.prompt, fresh.prompt);
  assert(fresh.order.slice(1).every((j) => !m.order.slice(1).includes(j)));
});

test('Rock Paper Scissors resolves all nine throws and keeps the running score', () => {
  const beats = new Map([
    ['Rock', 'Scissors'],
    ['Scissors', 'Paper'],
    ['Paper', 'Rock'],
  ]);
  for (const a of throws) {
    for (const b of throws) {
      const r = room('rps'),
        m = r.match!;
      pair(r, a, b);
      const win = a === b ? -1 : beats.get(a) === b ? 0 : 1;
      assert.equal(m.winner, win);
      assert.deepEqual(m.points, [Number(win === 0), Number(win === 1)]);
    }
  }
  const r = room('rps');
  for (const b of ['Scissors', 'Rock', 'Scissors', 'Scissors', 'Paper']) {
    pair(r, 'Rock', b);
    advance(r);
  }
  assert.deepEqual(r.match!.points, [3, 1]);
  rematch(r);
});
