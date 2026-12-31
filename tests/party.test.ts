import assert from 'node:assert/strict';
import test from 'node:test';
import {
  act,
  GameError,
  makePlayer,
  makeRoom,
  onlineMove,
  view,
  type Move,
  type Room,
} from '../lib/games';
import { partyGames, picnicFoods } from '../lib/party';
import { createSky, litTiles, rotateTile, spin, tileOwner, type Sky } from '../lib/stars';

type PartyId = (typeof partyGames)[number]['id'];
const playerView = (r: Room, seat: number) => view(r, seat).match!;
const answer = (answer: string): Move => ({ type: 'answer', answer });

function reject(r: Room, seat: number, move: Move) {
  assert.throws(() => act(structuredClone(r), seat, move), GameError);
}

function room(id: PartyId) {
  const r = makeRoom('PAIRTEST', [makePlayer('Alex', 0, 0), makePlayer('Sam', 1, 1)], id);
  const m = r.match!;
  assert.equal(m.starter, 0);
  assert.equal(m.turn, 0);
  for (const seat of [0, 1]) {
    assert.deepEqual(playerView(r, seat).order, []);
    reject(r, seat, { type: 'next' });
    reject(r, seat, { type: 'again' });
    reject(r, seat, { type: 'play', cell: 0 });
  }
  return r;
}

// Both players must acknowledge a reveal or rematch independently.
function confirmBoth(r: Room, type: 'next' | 'again') {
  const first = r.match!.turn;
  const move = { type };
  onlineMove(r, first, move);
  assert.equal(playerView(r, 1 - first).ready, first);
  assert.throws(() => onlineMove(r, first, move), GameError);
  onlineMove(r, 1 - first, move);
  assert.equal(r.match!.ready, -1);
}

function next(r: Room) {
  const m = r.match!;
  const { round, turn } = m;
  assert.equal(m.revealed, true);
  assert.equal(m.finished, false);
  reject(r, turn, { type: 'again' });
  confirmBoth(r, 'next');
  const last = round + 1 === partyGames.find((g) => g.id === m.id)!.rounds;
  assert.equal(m.finished, last);
  if (!last) {
    assert.equal(m.round, round + 1);
    assert.equal(m.turn, 1 - turn);
    assert.equal(m.revealed, false);
    assert.deepEqual(m.answers, [null, null]);
  }
}

function rematch(r: Room) {
  const before = r.match!;
  assert.equal(before.finished, true);
  reject(r, 0, { type: 'next' });
  confirmBoth(r, 'again');
  const m = r.match!;
  assert.equal(m.id, before.id);
  assert.notEqual(m.key, before.key);
  assert.equal(m.gameNumber, before.gameNumber + 1);
  assert.equal(m.starter, 1 - before.starter);
  assert.equal(m.turn, m.starter);
  assert.equal(m.finished, false);
  assert.equal(m.round, 0);
  assert.equal(m.score, 0);
  assert.deepEqual(m.points, [0, 0]);
  assert.deepEqual(m.history, []);
  assert.equal(m.order.length, before.order.length);
  assert.ok(m.order.every((i) => !before.order.includes(i)));
}

function pairAnswers(r: Room, first: number, values: [string, string]) {
  const second = 1 - first;
  const trimmed = values.map((v) => v.trim());
  const history = r.match!.history.slice();
  act(r, first, answer(values[first]));
  assert.equal(playerView(r, first).answers[first], trimmed[first]);
  assert.deepEqual(playerView(r, second).answers, [null, null]);
  assert.deepEqual(playerView(r, second).history, history);
  assert.equal(r.match!.revealed, false);
  reject(r, first, answer(values[first]));
  reject(r, second, { type: 'next' });
  act(r, second, answer(values[second]));
  for (const seat of [0, 1]) {
    assert.deepEqual(playerView(r, seat).answers, trimmed);
    reject(r, seat, answer(values[seat]));
  }
}

test('Pixel Pals keeps both prompts and grids private, then puts the head above the feet', () => {
  const r = room('pixel'),
    m = r.match!;
  for (const invalid of ['0'.repeat(96), 'A'.repeat(95), 'A'.repeat(97), 'C'.repeat(96)])
    reject(r, 0, answer(invalid));
  const a = 'A'.repeat(96),
    b = 'B'.repeat(96);
  for (let i = 0; i < 2; i++) {
    for (const seat of [0, 1]) {
      const { options } = playerView(r, seat);
      assert.ok(options[seat]);
      assert.equal(options[1 - seat], '');
    }
    pairAnswers(r, 1 - i, [a, b]);
    assert.equal(m.history[i], i === 0 ? a + b : b + a);
    assert.deepEqual(playerView(r, 0).options, m.options);
    next(r);
  }
  rematch(r);
});

test('Rank My Faves accepts only permutations and scores exact positions in either role', () => {
  const r = room('rank'),
    m = r.match!;
  for (const invalid of ['012', '01234', '0122', '0134']) reject(r, 1, answer(invalid));
  let total = 0;
  const guesses = [
    ['0123', 4],
    ['1023', 2],
    ['1203', 1],
    ['3210', 0],
    ['0132', 2],
    ['0123', 4],
  ] as const;
  for (const [guess, points] of guesses) {
    assert.equal(new Set(m.options).size, 4);
    assert.ok(m.prompt);
    pairAnswers(r, 1 - m.turn, m.turn === 0 ? ['0123', guess] : [guess, '0123']);
    total += points;
    assert.equal(m.score, total);
    next(r);
  }
  rematch(r);
});

test('Love Notes opens each pair together and saves prompts and trimmed replies in seat order', () => {
  const r = room('notes'),
    m = r.match!;
  reject(r, 0, answer('  '));
  reject(r, 1, answer('x'.repeat(241)));
  const notes: string[] = [];
  for (let i = 0; i < 5; i++) {
    assert.ok(m.prompt);
    const a = i === 0 ? 'a'.repeat(240) : 'Alex ' + i,
      b = 'Sam ' + i;
    notes.push(m.prompt, a, b);
    pairAnswers(r, i % 2, [a, ' ' + b + ' ']);
    assert.deepEqual(m.history, notes);
    next(r);
  }
  rematch(r);
});

test('Bluff Box hides the heart through the clue and awards the guesser or the bluffer', () => {
  const r = room('bluff'),
    m = r.match!;
  const points = [0, 0];
  for (let i = 0; i < 6; i++) {
    const owner = m.turn,
      other = 1 - owner;
    const target = m.target,
      lie = String(1 - Number(target));
    assert.match(target, /^[01]$/);
    assert.equal(playerView(r, owner).target, target);
    assert.equal(playerView(r, other).target, '');
    assert.equal(m.clue, '');
    reject(r, other, answer(target));
    const clue: Move = { type: 'clue', items: [lie, ' trust me '] };
    reject(r, other, clue);
    reject(r, owner, { type: 'clue', items: ['2', ''] });
    reject(r, owner, { type: 'clue', items: [target, 'x'.repeat(121)] });
    act(r, owner, clue);
    assert.equal(playerView(r, other).target, '');
    assert.equal(playerView(r, other).clue, lie);
    assert.equal(playerView(r, other).prompt, 'trust me');
    reject(r, owner, clue);
    reject(r, owner, answer(target));
    reject(r, other, answer('2'));
    const correct = i < 3;
    act(r, other, answer(correct ? target : lie));
    points[correct ? other : owner]++;
    assert.equal(playerView(r, other).target, target);
    assert.equal(m.answers[owner], target);
    assert.equal(m.correct, correct);
    assert.deepEqual(m.points, points);
    next(r);
  }
  rematch(r);
});

test('Truth or Dare supports skips, swaps and spoken answers without exposing the deck', () => {
  const r = room('dare'),
    m = r.match!;
  const prompts = new Set<string>();
  for (let i = 0; i < 6; i++) {
    const t = m.turn,
      d = m.dare!;
    assert.equal(m.prompt, '');
    assert.equal(d.reply, '');
    assert.equal(d.passed, false);
    reject(r, 1 - t, { type: 'pass' });
    reject(r, t, { type: 'done', reply: '' });
    if (i > 0) {
      for (const kind of ['truth', 'dare'] as const) {
        reject(r, 1 - t, { type: 'choose', kind });
        act(r, t, { type: 'choose', kind });
        assert.equal(d.kind, kind);
        assert.ok(m.prompt);
        assert.ok(!prompts.has(m.prompt));
        prompts.add(m.prompt);
        for (const seat of [0, 1]) assert.deepEqual(playerView(r, seat).dare!.seen, []);
      }
      reject(r, t, { type: 'done', reply: 'x'.repeat(241) });
      reject(r, 1 - t, { type: 'done', reply: '' });
    }
    if (i < 2) {
      act(r, t, { type: 'pass' });
      assert.equal(d.passed, true);
    } else {
      act(r, t, { type: 'done', reply: i === 2 ? '' : ' I did it! ' });
      assert.equal(d.reply, i === 2 ? '' : 'I did it!');
    }
    assert.equal(m.score, Math.max(0, i - 1));
    next(r);
  }
  rematch(r);
});

test('Dice Dash passes the turn on a bust or bank, and wins only on banking 30', () => {
  const r = room('dice'),
    m = r.match!,
    d = m.dice!;
  function roll(face: number) {
    const original = Math.random;
    try {
      Math.random = () => (face - 0.5) / 6;
      act(r, m.turn, { type: 'roll' });
    } finally {
      Math.random = original;
    }
    assert.equal(d.face, face);
  }
  reject(r, 0, { type: 'bank' });
  reject(r, 1, { type: 'roll' });
  roll(4);
  roll(6);
  assert.equal(d.pot, 10);
  reject(r, 1, { type: 'bank' });
  act(r, 0, { type: 'bank' });
  assert.equal(m.turn, 1);
  assert.deepEqual(m.points, [10, 0]);
  assert.equal(d.pot, 0);
  roll(5);
  roll(1);
  assert.equal(m.turn, 0);
  assert.equal(d.pot, 0);
  assert.deepEqual(m.points, [10, 0]);
  for (let i = 0; i < 4; i++) roll(5);
  assert.equal(m.finished, false);
  assert.equal(d.pot, 20);
  act(r, 0, { type: 'bank' });
  assert.equal(m.winner, 0);
  assert.deepEqual(m.points, [30, 0]);
  assert.equal(d.pot, 0);
  reject(r, 0, { type: 'roll' });
  rematch(r);
  assert.equal(r.match!.dice!.rolls, 0);
});

test('Picnic Panic hides the basket during recall and alternates after each added snack', () => {
  const r = room('picnic'),
    m = r.match!,
    p = m.picnic!;
  assert.equal(new Set(p.items).size, 3);
  const items = p.items.slice();
  for (let size = 3; size <= 8; size++) {
    const t = m.turn;
    assert.equal(t, (size - 3) % 2);
    assert.equal(p.phase, 'study');
    assert.deepEqual(playerView(r, t).picnic!.items, items);
    assert.deepEqual(playerView(r, 1 - t).picnic!.items, []);
    reject(r, 1 - t, { type: 'hide' });
    reject(r, t, { type: 'pack', items });
    act(r, t, { type: 'hide' });
    assert.equal(p.phase, 'repeat');
    for (const seat of [0, 1]) assert.deepEqual(playerView(r, seat).picnic!.items, []);
    reject(r, t, { type: 'hide' });
    reject(r, t, { type: 'pack', items: items.slice(1) });
    reject(r, t, { type: 'pack', items: [...items.slice(1), picnicFoods.length] });
    reject(r, 1 - t, { type: 'pack', items });
    act(r, t, { type: 'pack', items });
    assert.equal(m.score, size);
    assert.equal(p.lives, 3);
    if (size < 8) {
      assert.equal(p.phase, 'add');
      reject(r, 1 - t, { type: 'add', item: 0 });
      reject(r, t, { type: 'add', item: -1 });
      act(r, t, { type: 'add', item: size });
      items.push(size);
    }
  }
  assert.equal(p.phase, 'over');
  assert.equal(m.correct, true);
  rematch(r);
});

test('Picnic Panic allows retries, then ends on the third wrong sequence', () => {
  const r = room('picnic'),
    m = r.match!,
    p = m.picnic!;
  const wrong = p.items.slice().reverse();
  for (let lives = 2; lives >= 0; lives--) {
    act(r, 0, { type: 'hide' });
    assert.deepEqual(playerView(r, 0).picnic!.guess, []);
    act(r, 0, { type: 'pack', items: wrong });
    assert.equal(p.lives, lives);
    assert.equal(m.score, 0);
    assert.equal(m.correct, false);
    assert.equal(m.finished, lives === 0);
    assert.equal(p.phase, lives ? 'review' : 'over');
    if (lives) {
      assert.deepEqual(playerView(r, 0).picnic!.guess, wrong);
      assert.deepEqual(playerView(r, 1).picnic!.guess, []);
      reject(r, 0, { type: 'add', item: 1 });
    }
  }
  rematch(r);
  assert.equal(r.match!.picnic!.lives, 3);
});

function nextHint(sky: Sky) {
  const cell = sky.solution.findIndex((tile, i) => tile !== 0 && tile !== sky.tiles[i]);
  assert.ok(cell > 0 && cell < sky.tiles.length - 1);
  return { cell, seat: tileOwner(sky.n, cell), from: sky.tiles[cell] };
}

test('Star Connect enforces ownership, locks endpoints, rejects stale rotations and totals hints', () => {
  const r = room('stars'),
    m = r.match!;
  let moves = 0,
    hints = 0;
  for (const n of [3, 4, 5]) {
    const sky = m.sky!;
    assert.equal(sky.n, n);
    for (const seat of [0, 1]) assert.deepEqual(playerView(r, seat).sky!.solution, []);
    for (const cell of [0, n * n - 1])
      reject(r, tileOwner(n, cell), { type: 'spin', cell, from: sky.tiles[cell], hint: false });
    const { cell, seat, from } = nextHint(sky);
    const move: Move = { type: 'spin', cell, from, hint: false };
    reject(r, 1 - seat, move);
    act(r, seat, move);
    assert.equal(sky.tiles[cell], rotateTile(from));
    moves++;
    reject(r, seat, move);
    while (!m.revealed) {
      const hint = nextHint(sky);
      act(r, hint.seat, { type: 'spin', cell: hint.cell, from: hint.from, hint: true });
      moves++;
      hints++;
      assert.ok(sky.turns <= n * n);
    }
    assert.equal(sky.turns, sky.hints + 1);
    assert.equal(m.score, moves);
    assert.equal(m.points[0], hints);
    assert.ok(litTiles(sky).has(n * n - 1));
    next(r);
  }
  rematch(r);
  assert.equal(r.match!.sky!.n, 3);
});

test('Star Connect always starts dark at the destination and can be solved with hints', () => {
  for (const n of [3, 4, 5]) {
    for (let sample = 0; sample < 100; sample++) {
      const sky = createSky(n);
      const end = n * n - 1;
      assert.ok(!litTiles(sky).has(end));
      assert.ok(litTiles({ ...sky, tiles: sky.solution }).has(end));
      let done = false;
      while (!done) {
        const { seat, cell, from } = nextHint(sky);
        done = spin(sky, seat, cell, from, true);
        assert.equal(sky.tiles[cell], sky.solution[cell]);
        assert.ok(sky.hints <= n * n - 2);
      }
      assert.equal(sky.turns, sky.hints);
      assert.ok(litTiles(sky).has(end));
    }
  }
});
