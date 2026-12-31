import test from 'node:test';
import assert from 'node:assert/strict';
import {
  act,
  GameError,
  info,
  makeRoom,
  newMatch,
  onlineMove,
  view,
  type Move,
  type Room,
} from '../lib/games';
import { arcadeGames, flagNames, landingZone, prepareArcade, readPair } from '../lib/arcade';
import { similarity } from '../lib/colour';
import { house, rinkScore, slide, type Stone } from '../lib/rink';
import { flags, forbidden, showTell } from '../lib/social';
import { trailers } from '../lib/trailers';

type Id = (typeof arcadeGames)[number]['id'];
const answer = (answer: string): Move => ({ type: 'answer', answer });
const pair = (a: string, b: string): Move => answer(JSON.stringify([a, b]));
const clue = (value: string): Move => ({ type: 'clue', items: [value] });
const guess = (word: string): Move => ({ type: 'guess', word });
const shot = (angle: number, power: number): Move => ({ type: 'shoot', angle, power });
const drop = (x: number): Move => ({ type: 'drop', x });
const seen = (room: Room, seat: number) => view(room, seat).match!;

function game(id: Id, starter: number) {
  const room = makeRoom(
    'TESTGAME',
    [
      { name: 'Lou', avatar: 0 },
      { name: 'Sam', avatar: 1 },
    ],
    null,
  );
  room.selected = id;
  room.match = newMatch(id, starter);
  return room;
}
function reject(r: Room, seat: number, ...moves: Move[]) {
  for (const move of moves)
    assert.throws(() => act(structuredClone(r), seat, move), GameError, JSON.stringify(move));
}
function lock(r: Room, seat: number, move: Move) {
  const m = r.match!,
    saved = structuredClone(m.history);
  act(r, seat, move);
  assert(!m.revealed);
  assert.ok(seen(r, seat).answers[seat]);
  assert.deepEqual(seen(r, 1 - seat).answers, [null, null]);
  assert.deepEqual(seen(r, 1 - seat).history, saved);
  reject(r, seat, move, { type: 'next' });
}
function next(r: Room) {
  const m = r.match!,
    { round, turn } = m;
  assert(m.revealed && !m.finished);
  for (const seat of [0, 1]) assert.deepEqual(seen(r, seat).answers, m.answers);
  onlineMove(r, turn, { type: 'next' });
  assert.equal(m.ready, turn);
  assert.equal(m.round, round);
  assert.throws(() => onlineMove(structuredClone(r), turn, { type: 'next' }), GameError);
  onlineMove(r, 1 - turn, { type: 'next' });
  assert.equal(m.ready, -1);
  if (round + 1 === info(m.id).rounds) assert(m.finished);
  else {
    assert.equal(m.turn, 1 - turn);
    assert.equal(m.round, round + 1);
    assert(!m.finished && !m.revealed);
    assert.deepEqual(m.answers, [null, null]);
  }
}
function rematch(r: Room) {
  const old = r.match!;
  assert(old.finished);
  reject(r, 0, { type: 'next' }, answer('1'));
  onlineMove(r, 1, { type: 'again' });
  assert.equal(r.match, old);
  onlineMove(r, 0, { type: 'again' });
  const m = r.match!;
  assert.notEqual(m.key, old.key);
  assert.equal(m.id, old.id);
  assert.equal(m.gameNumber, 2);
  assert.equal(m.turn, 1 - old.starter);
  assert.equal(m.starter, m.turn);
  assert.equal(m.round, 0);
  assert(!m.revealed && !m.finished);
  assert.equal(m.score, 0);
  assert.deepEqual(m.points, [0, 0]);
  assert.deepEqual(m.history, []);
  if (m.id !== 'tides') assert(m.order.every((i) => !old.order.includes(i)));
}
function both(id: Id, play: (r: Room) => void) {
  for (const s of [0, 1]) {
    const r = game(id, s);
    play(r);
    rematch(r);
  }
}

test('Arcade hides upcoming rounds and rejects premature reveals and foreign moves', () => {
  for (const { id } of arcadeGames) {
    const r = game(id, 0);
    for (const s of [0, 1]) {
      assert.deepEqual(seen(r, s).order, []);
      reject(
        r,
        s,
        { type: 'next' },
        { type: 'again' },
        { type: 'play', cell: 0 },
        { type: 'bank' },
        { type: 'count' },
      );
    }
  }
});

test('Pocket Curling alternates stones, counts only the final positions and resets each round', () => {
  both('curl', (r) => {
    const m = r.match!;
    const scores = [0, 0];
    for (let round = 0; round < 3; round++) {
      const start = m.turn;
      assert.deepEqual(m.rink!.stones, []);
      reject(
        r,
        start,
        shot(-61, 70),
        shot(61, 70),
        shot(0.5, 70),
        shot(0, 9),
        shot(0, 101),
        shot(0, 70.3),
      );
      for (let i = 0; i < 4; i++) {
        const seat = m.turn;
        assert.equal(seat, (start + i) % 2);
        reject(r, 1 - seat, shot(0, 70));
        act(r, seat, shot(0, i === 0 ? 70 : 10));
        const rink = m.rink!,
          last = rink.last!;
        assert.equal(rink.stones.length, i + 1);
        assert.equal(last.from.length, i);
        assert.deepEqual(slide(last.from, seat, last.angle, last.power), rink.stones);
        if (i < 3) {
          assert(!m.revealed);
          assert.deepEqual(m.points, scores);
        }
      }
      assert.equal(m.turn, start);
      scores[start] += round === 0 ? 3 : 2;
      assert.deepEqual(m.points, scores);
      reject(r, start, shot(0, 70));
      next(r);
    }
  });
});
test('Curling collisions move an earlier stone and each scoring ring includes its boundary', () => {
  const first = slide([], 0, 0, 70);
  const frames: Stone[][] = [];
  const second = slide(first, 1, 0, 100, frames);
  assert.deepEqual(frames.at(-1), second);
  assert(Math.abs(second[0].y - first[0].y) > 1);
  for (let round = 0; round < 3; round++) {
    const { x, y } = house(round);
    const stones = [26, 52, 78, 78.01].map((d, i) => ({ x: x + d, y, seat: i % 2 }));
    assert.deepEqual(rinkScore(stones, round), [4, 2]);
  }
});

test('Red or Green? hides votes and reasons, scores matching flags independently of the reason', () => {
  both('flags', (r) => {
    const m = r.match!;
    for (let n = 0; n < 8; n++) {
      const s = m.turn,
        flag = flagNames[n % 3];
      assert(flags.includes(m.prompt));
      reject(
        r,
        s,
        answer('bad json'),
        answer('["Red flag"]'),
        answer('[null,1]'),
        pair('blue', ''),
        pair(flag, 'a'.repeat(121)),
      );
      lock(r, s, pair(flag, '  Rainy day  '));
      assert.deepEqual(readPair(seen(r, s).answers[s]!), [flag, 'Rainy day']);
      act(r, 1 - s, pair(n % 2 ? flagNames[(n + 1) % 3] : flag, ''));
      assert.equal(m.correct, n % 2 === 0);
      assert.equal(m.score, Math.floor(n / 2) + 1);
      assert.equal(m.history.length, (n + 1) * 3);
      next(r);
    }
  });
});

test('Sundae Stack alternates after misses, tightens the landing zone and wins at eight', () => {
  both('scoop', (r) => {
    const m = r.match!,
      tower = m.tower!;
    reject(r, m.turn, drop(-1), drop(101), drop(30.5), drop(NaN));
    reject(r, 1 - m.turn, drop(50));
    act(r, m.turn, drop(66));
    assert.equal(m.turn, 1 - m.starter);
    assert.equal(tower.lives, 2);
    assert.equal(m.score, 0);
    act(r, m.turn, drop(65));
    assert.equal(m.score, 1);
    assert.equal(tower.perfect, 0);
    assert.equal(tower.centres.length, 1);
    assert(tower.centres[0] > 50 && tower.centres[0] < 65);
    for (let i = 1; i < 8; i++) {
      const { centre, margin } = landingZone(m);
      assert.equal(centre, tower.centres[i - 1]);
      assert.equal(margin, 15 - i);
      assert(!m.finished);
      act(r, m.turn, drop(centre));
    }
    assert.equal(tower.perfect, 7);
    assert.equal(m.score, 8);
    assert(m.finished);
    reject(r, m.turn, drop(50));
  });
});
test('Sundae Stack ends on the third miss even with a partial tower', () => {
  both('scoop', (r) => {
    const m = r.match!;
    act(r, m.turn, drop(50));
    for (let i = 0; i < 3; i++) {
      act(r, m.turn, drop(0));
      assert.equal(m.tower!.lives, 2 - i);
      assert.equal(m.finished, i === 2);
    }
    assert.deepEqual(m.tower!.centres, [50]);
    assert.equal(m.score, 1);
  });
});

test('Forbidden Words restricts clues and roles, gives two hints and awards 3, 2, 1 or no points', () => {
  both('forbidden', (r) => {
    const m = r.match!;
    let total = 0;
    for (const [round, points] of [3, 2, 1, 0, 0, 3].entries()) {
      const s = m.turn,
        g = 1 - s;
      assert.deepEqual(m.tries, []);
      assert.equal(m.prompt, '');
      assert.equal(m.options.length, 3);
      assert.equal(seen(r, s).target, m.target);
      reject(r, g, clue('a hint'), guess(m.target), { type: 'giveUp' });
      reject(
        r,
        s,
        clue(' '),
        clue('x'.repeat(121)),
        clue(m.target.toUpperCase()),
        ...m.options.map((w) => clue('Try ' + w + '!')),
      );
      act(r, s, clue('Imagine our weekend together'));
      assert.equal(seen(r, g).target, '');
      assert.deepEqual(seen(r, g).options, []);
      reject(r, s, clue('change'), guess(m.target), { type: 'giveUp' });
      reject(r, g, guess(' '), guess('!'), guess('x'.repeat(41)));
      if (round === 4) act(r, g, { type: 'giveUp' });
      else {
        for (let i = 0; i < 3 - points; i++) {
          const bad = 'wrong' + i;
          act(r, g, guess(bad));
          if (i < 2) {
            assert(!m.revealed);
            assert.equal(seen(r, g).target, '');
            assert.equal(m.prompt, m.target.slice(0, i + 1) + '·'.repeat(m.target.length - i - 1));
            reject(r, g, guess(bad.toUpperCase() + '!'));
          }
        }
        if (points) act(r, g, guess('The ' + m.target.toUpperCase() + '!'));
      }
      total += points;
      assert.equal(m.correct, points > 0);
      assert.equal(m.score, total);
      assert.equal(seen(r, g).target, m.target);
      assert.deepEqual(m.history.slice(-3), [m.target, m.clue, String(points)]);
      next(r);
    }
  });
});
test('Forbidden Words accepts alternative spellings and multiword guesses', () => {
  for (const [i, card] of forbidden.entries()) {
    for (const alias of card.aliases) {
      const r = game('forbidden', 1),
        m = r.match!;
      m.order[0] = i;
      prepareArcade(m);
      reject(r, 1, clue(alias));
      act(r, 1, clue('Imagine our weekend together'));
      act(r, 0, guess(alias));
      assert(m.correct && m.revealed, alias);
    }
  }
});

test('Treasure Tides keeps pending cards secret, carries ties and splits the last pot', () => {
  both('tides', (r) => {
    const m = r.match!,
      b = m.bids!;
    const totals = [0, 0];
    assert.deepEqual(
      [...m.order].sort((a, b) => a - b),
      [2, 4, 6, 8, 10, 12, 14],
    );
    let carry = 0;
    const plays = [
      [1, 1],
      [2, 2],
      [3, 4],
      [4, 3],
      [5, 5],
      [6, 6],
      [7, 7],
    ];
    for (const [round, cards] of plays.entries()) {
      const s = m.turn,
        pot = m.order[round] + carry;
      assert.equal(b.pot, pot);
      reject(r, s, ...['0', '8', '01', '1.5', '3 '].map(answer));
      if (round) reject(r, s, answer('1'));
      lock(r, s, answer(String(cards[s])));
      assert.deepEqual(
        seen(r, 1 - s).bids!.cards,
        [0, 1].map((x) => plays.slice(0, round).map((c) => c[x])),
      );
      act(r, 1 - s, answer(String(cards[1 - s])));
      carry = 0;
      if (cards[0] !== cards[1]) totals[Number(cards[0] < cards[1])] += pot;
      else if (round === 6) {
        totals[0] += pot / 2;
        totals[1] += pot / 2;
      } else carry = pot;
      assert.equal(b.carry, carry);
      assert.deepEqual(m.points, totals);
      assert.equal(m.history.at(-1), [...cards, pot].join(','));
      next(r);
    }
    assert.equal(m.points[0] + m.points[1], 56);
  });
});

test('Colour Crush hides the target, validates HSL and gives identical colours full marks', () => {
  assert.equal(similarity('0,0,0', '0,0,100'), 0);
  assert.equal(similarity('0,0,50', '210,0,50'), 100);
  assert(similarity('359,90,50', '1,90,50') > 97);
  both('colour', (r) => {
    const m = r.match!;
    for (let i = 0; i < 6; i++) {
      const s = m.turn,
        g = 1 - s;
      assert.equal(seen(r, g).target, '');
      assert.equal(seen(r, s).target, m.target);
      reject(r, g, answer(m.target), clue('pink'));
      reject(r, s, clue('#ffeebb'), clue('red 23'), clue(' '), clue('x'.repeat(65)));
      act(r, s, clue('Strawberry skies'));
      assert.equal(seen(r, g).target, '');
      reject(r, s, answer(m.target), clue('Blue'));
      reject(
        r,
        g,
        ...['360,10,10', '0,101,0', '0,0,101', '0,-1,10', '0,50.5,0', '0,0', 'colour'].map(answer),
      );
      act(r, g, answer(m.target));
      assert.equal(m.score, (i + 1) * 100);
      assert.deepEqual(m.history.slice(-3), ['Strawberry skies', m.target, m.target]);
      next(r);
    }
  });
});

test('Show & Tell reveals objects and optional stories together before a conversation prompt', () => {
  both('show', (r) => {
    const m = r.match!;
    for (let n = 0; n < 5; n++) {
      assert(showTell.includes(m.prompt));
      assert.equal(m.clue, '');
      reject(r, 0, pair('  ', 'a tale'), pair('x'.repeat(65), ''), pair('a cup', 'x'.repeat(161)));
      lock(r, 1, pair('Cup', 'From my trip'));
      act(r, 0, pair('Pencil', ''));
      assert(m.clue);
      assert.deepEqual(m.history.slice(-3), [m.prompt, 'Pencil', 'Cup']);
      assert.deepEqual(readPair(seen(r, 0).answers[1]!), ['Cup', 'From my trip']);
      next(r);
    }
  });
});
test('Movie Mashup shows each writer only two cues and assembles the trilogy in role order', () => {
  for (const trailer of trailers) {
    assert.equal(trailer.cues.length, 4);
    assert.deepEqual(trailer.story.match(/\{[0-3]\}/g)?.sort(), ['{0}', '{1}', '{2}', '{3}']);
  }
  both('movie', (r) => {
    const m = r.match!;
    for (let n = 0; n < 3; n++) {
      const s = m.turn,
        script = trailers[m.order[n]];
      assert.deepEqual(seen(r, s).options, [...script.cues.slice(0, 2), '', '']);
      assert.deepEqual(seen(r, 1 - s).options, ['', '', ...script.cues.slice(2)]);
      reject(r, s, pair('a', ' '), pair('', 'b'), pair('a', 'x'.repeat(61)), answer('["x","y","z"]'));
      lock(r, 1 - s, pair('tiny bird', 'a hat'));
      act(r, s, pair('the moon', 'a bicycle'));
      const story = script.story
        .replace('{0}', 'the moon')
        .replace('{1}', 'a bicycle')
        .replace('{2}', 'tiny bird')
        .replace('{3}', 'a hat');
      assert.deepEqual(m.history.slice(-3), [script.title, script.genre, story]);
      assert.deepEqual(seen(r, 1 - s).options, script.cues);
      next(r);
    }
    assert.equal(m.history.length, 9);
  });
});
