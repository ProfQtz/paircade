import assert from 'node:assert/strict';
import test from 'node:test';
import {
  act,
  onlineMove,
  makePlayer,
  makeRoom,
  games,
  newMatch,
  view,
  info,
  GameError,
  type GameId,
  type Room,
  type Move,
} from '../lib/games';
import * as decks from '../lib/prompts';
const players = [makePlayer('Alex', 0, 0), makePlayer('Leslie', 3, 1)];
const room = (g: GameId) => makeRoom('SAMPLE', players, g);
function bad(r: Room, s: number, m: Move, now = 1000) {
  const draft = structuredClone(r);
  assert.throws(() => act(draft, s, m, now), GameError);
}
function play(r: Room, c: number, now = 1000) {
  act(r, r.match!.turn, { type: 'play', cell: c }, now);
}
function rematch(r: Room) {
  const first = structuredClone(r.match!);
  assert.equal(first.finished, true);
  act(r, 1, { type: 'again' });
  const next = r.match!;
  assert.notEqual(next.key, first.key);
  assert.equal(next.id, first.id);
  assert.equal(next.turn, 1 - first.starter);
  assert.equal(next.starter, next.turn);
  assert(!next.finished);
  assert(!next.revealed);
  assert.equal(next.score, 0);
  assert(next.order.every((i) => !first.order.includes(i)));
  assert.equal(next.order.length, first.order.length);
  assert.deepEqual(next.answers, [null, null]);
  assert.deepEqual(next.points, [0, 0]);
  assert.equal(next.round, 0);
}
test('room start, message limits, lobby, data counts', () => {
  assert.equal(games.length, 88);
  assert.equal(Object.values(decks).flat().length, 688);
  assert.equal(makePlayer('   ', 99, 1).name, 'Player 2');
  const r = makeRoom('A', players, null);
  bad(r, 0, { type: 'start', id: 'fake' as GameId });
  for (let i = 0; i < 60; i++) act(r, i % 2, { type: 'chat', text: '  hi ' + i + ' ' });
  assert.equal(r.chat.length, 50);
  assert.equal(r.chat[0].text, 'hi 10');
  assert.equal(r.revision, 0);
  bad(r, 1, { type: 'chat', text: '    ' });
  bad(r, 1, { type: 'chat', text: 'x'.repeat(241) });
  act(r, 1, { type: 'start', id: 'tic' });
  assert.equal(r.match!.id, 'tic');
  bad(r, 1, { type: 'start', id: 'draw' });
  act(r, 0, { type: 'lobby' });
  assert.equal(r.match, null);
  assert.equal(r.selected, null);
  const solo = makeRoom('A', [players[0]], 'four');
  assert.equal(solo.match, null);
  act(solo, 0, { type: 'start', id: 'know' });
  assert.equal(solo.selected, 'know');
  assert.equal(solo.match, null);
});
for (const id of ['rather', 'likely', 'know', 'sync'] as const)
  test(id + ' decisions, secrecy, score, transitions, rematch', () => {
    const r = room(id),
      n = info(id).rounds,
      m = r.match!;
    let expect = 0;
    assert.equal(new Set(m.order).size, n);
    for (let i = 0; i < n; i++) {
      const s = i % 2,
        t = 1 - s;
      assert.equal(m.turn, s);
      assert.equal(m.round, i);
      assert(m.prompt);
      assert(!m.revealed);
      assert.deepEqual(m.answers, [null, null]);
      assert(!m.finished);
      bad(r, s, { type: 'count' });
      bad(r, t, { type: 'next' });
      bad(r, t, { type: 'again' });
      bad(r, t, { type: 'play', cell: 0 });
      bad(r, s, { type: 'answer', answer: '' });
      bad(r, s, { type: 'answer', answer: '%'.repeat(101) });
      let opts = m.options;
      if (id === 'likely') opts = ['0', '1'];
      if (id === 'sync') {
        opts = ['The Ice-Cream!', i % 2 ? 'ice cream' : 'a biscuit'];
        bad(r, t, { type: 'answer', answer: '?!!' });
        bad(r, t, { type: 'answer', answer: 'x'.repeat(51) });
      } else {
        bad(r, t, { type: 'answer', answer: 'nope' });
        assert.equal(opts.length, id === 'know' ? 4 : 2);
      }
      const ans = opts[0],
        other = opts[id === 'sync' ? 1 : (i + 1) % 2];
      act(r, s, { type: 'answer', answer: ans });
      assert.equal(view(r, s).match!.answers[s], ans);
      assert.deepEqual(view(r, t).match!.answers, [null, null]);
      assert.deepEqual(view(r, t).match!.order, []);
      assert(!m.revealed);
      bad(r, s, { type: 'answer', answer: ans });
      bad(r, t, { type: 'next' });
      act(r, t, { type: 'answer', answer: other });
      assert(m.revealed);
      assert.equal(m.correct, !!(i % 2));
      expect += i % 2;
      assert.equal(m.score, expect);
      assert.deepEqual(view(r, t).match!.answers, m.answers);
      if (id === 'sync' && !m.correct && i % 4 === 0) {
        act(r, t, { type: 'count' });
        expect++;
        assert.equal(m.score, expect);
        assert(m.correct);
      }
      if (id !== 'sync' || m.correct) bad(r, t, { type: 'count' });
      act(r, s, { type: 'next' });
    }
    assert.equal(m.finished, true);
    assert.equal(expect, id === 'sync' ? 6 : 4);
    rematch(r);
  });
test('draw target, strokes, wrong guesses, correct guesses and rematch', () => {
  const r = room('draw'),
    m = r.match!,
    lines = [{ ink: 1, size: 5, points: [0, 0, 77, 78, 480, 480] }];
  for (let i = 0; i < 6; i++) {
    const s = i % 2,
      t = 1 - s,
      target = m.target;
    assert.equal(m.turn, s);
    assert(target);
    assert.equal(view(r, s).match!.target, target);
    const hidden = view(r, t).match!;
    assert.equal(hidden.target, '');
    assert.deepEqual(hidden.order, []);
    assert.deepEqual(hidden.options, []);
    assert.deepEqual(hidden.sketch, []);
    bad(r, t, { type: 'answer', answer: target });
    bad(r, t, { type: 'draw', lines });
    bad(r, s, { type: 'draw', lines: [] });
    for (const vals of [
      { size: 2 },
      { ink: 8 },
      { points: [480, 481] },
      { points: [1, 2, 3] },
      { points: Array(24002).fill(1) },
    ]) {
      bad(r, s, { type: 'draw', lines: [{ ...lines[0], ...vals }] });
    }
    act(r, s, { type: 'draw', lines });
    const guess = view(r, t).match!;
    assert.deepEqual(guess.sketch, lines);
    assert.equal(guess.target, '');
    assert.equal(new Set(guess.options).size, 4);
    assert(guess.options.includes(target));
    assert(guess.options.filter((o) => m.order.map((j) => decks.draw[j]).includes(o)).length === 1);
    bad(r, s, { type: 'draw', lines });
    bad(r, s, { type: 'answer', answer: target });
    act(r, t, { type: 'answer', answer: i % 2 ? target : guess.options.find((o) => o !== target)! });
    assert(m.revealed);
    assert.equal(view(r, t).match!.target, target);
    assert.equal(m.correct, !!(i % 2));
    act(r, t, { type: 'next' });
  }
  assert.equal(m.score, 3);
  rematch(r);
});
test('Tic Tac Toe, occupying, wrong seat, vertical, horizontal, diagonal and tie', () => {
  const cases = [
    [[0, 1, 3, 4, 6], 0],
    [[0, 1, 2, 4, 5, 7], 1],
    [[6, 0, 7, 1, 8], 0],
    [[0, 1, 4, 5, 8], 0],
    [[2, 1, 4, 5, 6], 0],
    [[0, 1, 2, 4, 3, 5, 7, 6, 8], -1],
  ] as const;
  for (const [moves, w] of cases) {
    const r = room('tic');
    bad(r, 1, { type: 'play', cell: 0 });
    bad(r, 0, { type: 'play', cell: 9 });
    for (const x of moves) {
      play(r, x);
      bad(r, r.match!.turn, { type: 'play', cell: x });
    }
    assert.equal(r.match!.winner, w);
    assert(r.match!.finished);
    assert.equal(r.match!.win.length, w === -1 ? 0 : 3);
    rematch(r);
  }
});
test('Four in a Row gravity, full column, bounds and wins', () => {
  const r = room('four');
  bad(r, 0, { type: 'play', cell: 7 });
  bad(r, 1, { type: 'play', cell: 3 });
  play(r, 3);
  assert.equal(r.match!.board[38], 0);
  for (let i = 0; i < 5; i++) play(r, 3);
  bad(r, 0, { type: 'play', cell: 3 });
  for (const moves of [
    [0, 1, 0, 1, 0, 1, 0],
    [0, 0, 1, 1, 2, 2, 3],
    [0, 1, 1, 2, 5, 2, 2, 3, 5, 3, 4, 3, 3],
    [6, 5, 5, 4, 1, 4, 4, 3, 1, 3, 2, 3, 3],
  ]) {
    const g = room('four');
    for (const x of moves) play(g, x);
    assert.equal(g.match!.winner, 0);
    assert.equal(g.match!.win.length, 4);
    rematch(g);
  }
});
test('Memory Match hidden faces, cooldown, locked cards, continued turns, both winners and tie', () => {
  for (const a of [0, 4, 7]) {
    const r = room('memory'),
      m = r.match!;
    assert.equal(m.board.length, 16);
    assert(view(r, 0).match!.board.every((v) => v === -1));
    const pairs = Array.from({ length: 8 }, (_, i) => [m.board.indexOf(i), m.board.lastIndexOf(i)]);
    assert(pairs.every(([a, b]) => b > a && a >= 0));
    for (const [x, y] of pairs.slice(0, a)) {
      play(r, x);
      bad(r, 0, { type: 'play', cell: x });
      assert.equal(view(r, 1).match!.board[x], m.board[x]);
      play(r, y);
      assert.equal(m.turn, 0);
      bad(r, 0, { type: 'play', cell: x });
    }
    if (a < 7) {
      play(r, pairs[a][0]);
      play(r, pairs[a + 1][0]);
      assert.equal(m.turn, 1);
      bad(r, 1, { type: 'play', cell: pairs[a][0] }, 2699);
      const shown = view(r, 1, 1100).match!;
      assert.equal(shown.until, 1600);
      assert.equal(shown.open.length, 2);
      const hidden = view(r, 0, 2700).match!;
      assert.equal(hidden.until, 0);
      assert.equal(hidden.open.length, 0);
      assert.equal(hidden.board[pairs[a][0]], -1);
    }
    for (const [x, y] of pairs.slice(a)) {
      play(r, x, 2700);
      play(r, y, 2700);
    }
    assert.deepEqual(m.points, a === 7 ? [8, 0] : [a, 8 - a]);
    assert.equal(m.winner, a === 4 ? -1 : a === 7 ? 0 : 1);
    rematch(r);
  }
});
test('2,000 random board games vs independent line scan', () => {
  for (const id of ['four', 'tic'] as const) {
    const width = id === 'four' ? 7 : 3,
      need = width === 7 ? 4 : 3;
    for (let i = 0; i < 1000; i++) {
      const r = room(id),
        m = r.match!;
      while (!m.finished) {
        const valid = m.board
          .map((v, i) => (v === -1 ? i : -1))
          .filter((i) => i >= 0 && (width === 3 || i < 7));
        assert(valid.length > 0);
        const seat = m.turn;
        play(r, valid[Math.floor(Math.random() * valid.length)]);
        const won = m.board.some(
          (v, k) =>
            v === seat &&
            [1, width - 1, width, width + 1].some((d) => {
              if (d === 1 || d === width + 1) {
                if (k % width > width - need) return false;
              }
              if (d === width - 1 && k % width < need - 1) return false;
              return Array.from({ length: need }, (_, j) => m.board[k + j * d]).every((x) => x === seat);
            }),
        );
        assert.equal(m.finished, won || !m.board.includes(-1));
        assert.equal(m.winner, won ? seat : -1);
      }
    }
  }
});
test('online players confirm the reveal separately and rematch together', () => {
  const r = room('likely');
  for (let i = 0; i < 8; i++) {
    const m = r.match!;
    onlineMove(r, 0, { type: 'answer', answer: '1' });
    onlineMove(r, 1, { type: 'answer', answer: '0' });
    onlineMove(r, 1, { type: 'next' });
    assert.equal(m.round, i);
    assert(m.revealed);
    assert.equal(m.ready, 1);
    assert.throws(() => onlineMove(r, 1, { type: 'next' }));
    onlineMove(r, 0, { type: 'next' });
    assert.equal(m.ready, -1);
  }
  assert(r.match!.finished);
  onlineMove(r, 0, { type: 'again' });
  assert(r.match!.finished);
  onlineMove(r, 1, { type: 'again' });
  assert(!r.match!.finished);
  assert.equal(r.match!.gameNumber, 2);
});
