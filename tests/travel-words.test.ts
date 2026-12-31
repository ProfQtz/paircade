import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { WorldGame } from '../app/world';
import { WordsGame } from '../app/words';
import { existsSync } from 'node:fs';
import {
  act,
  onlineMove,
  canApplyMove,
  makeRoom,
  makePlayer,
  newMatch,
  view,
  info,
  GameError,
  type Move,
} from '../lib/games';
import { adjacent, wordPoints } from '../lib/words';
import boards from '../lib/word-boards.json';
import { pinPoints, km, places } from '../lib/world';
import { newest, browse } from '../lib/catalogue';
import { variantInfo } from '../lib/length';
import { gameCard } from '../lib/keepsake';
import { readDate } from '../lib/local-date';
import { frameMarks } from '../lib/sports20';
const players = [makePlayer('Sam', 1, 0), makePlayer('Kit', 2, 1)];
test('Every new game has artwork, two launch choices, a valid second starter and a resumable room', () => {
  assert.equal(newest.length, 12);
  assert.equal(new Set(newest).size, 12);
  assert.equal(browse('New games').length, 24);
  for (const id of newest) {
    const g = info(id),
      q = variantInfo(g, true);
    assert.ok(q.min < g.min && q.rules !== g.rules, id);
    assert.ok(existsSync('public/art/' + id + '.webp'));
    for (const quick of [true, false]) {
      const r = makeRoom('LOCAL', players, id, quick);
      r.match = newMatch(id, 1, [], quick);
      assert.equal(r.match.turn, 1, id);
      assert.ok(r.match[id as keyof typeof r.match]);
      const saved = readDate(JSON.stringify({ room: r, seat: 1, expires: 4000 }), 3000)!;
      assert.equal(saved.room.match?.id, id);
      for (const i of [0, 1]) {
        const v = view(saved.room, i).match!;
        assert.equal(v.quick, quick);
        assert.deepEqual(v.order, []);
      }
    }
  }
});
test('Postcards use geographic distances, finite bounds, hidden guesses and simultaneous locks', () => {
  assert.equal(places.length, 24);
  for (let i = 0; i < places.length; i++) assert.ok(existsSync('public/travel/' + i + '.webp'));
  assert.equal(km({ lat: 0, lon: 179 }, { lat: 0, lon: -179 }), 222);
  assert.equal(pinPoints(25), 1000);
  assert.ok(pinPoints(300) > pinPoints(3000));
  const r = makeRoom('TESTTOUR', players, 'world'),
    m = r.match!;
  const pin = places[m.world!.image];
  const move: Move = { type: 'world', pin, round: 0 };
  for (const invalid of [
    { lat: NaN, lon: 2 },
    { lat: 5, lon: 184 },
    { lat: -67, lon: 20 },
  ])
    assert.throws(() => act(structuredClone(r), 0, { ...move, pin: invalid }), GameError);
  onlineMove(r, 1, move);
  assert.deepEqual(view(r, 0).match!.world!.pins, [null, null]);
  assert.deepEqual(view(r, 1).match!.world!.pins[1], { lat: pin.lat, lon: pin.lon });
  assert.ok(canApplyMove(r, 0, { move, round: 0, key: m.key, rev: 0 }));
  assert.equal(canApplyMove(r, 1, { move, round: 0, key: m.key, rev: 0 }), false);
  assert.throws(() => onlineMove(structuredClone(r), 1, move), GameError);
  onlineMove(r, 0, { ...move, pin: { lat: 0, lon: 0 } });
  assert.equal(m.revealed, true);
  assert.equal(m.points[1], 1000);
  assert.equal(gameCard(r)?.title, pin.name);
  onlineMove(r, 0, { type: 'next' });
  assert.equal(m.round, 0);
  onlineMove(r, 1, { type: 'next' });
  assert.equal(m.round, 1);
  assert.equal(m.world!.log.length, 1);
  assert.throws(() => act(structuredClone(r), 0, move), GameError);
});
test('Tours finish, record one result, and give a fresh route on rematch', () => {
  for (const quick of [true, false]) {
    const r = makeRoom('LOCAL', players, 'world', quick),
      m = r.match!;
    assert.equal(m.order.length, quick ? 3 : 8);
    const first = m.order;
    for (let round = 0; round < first.length; round++) {
      for (let i = 0; i < 2; i++)
        act(r, m.turn, { type: 'world', round, pin: m.turn ? places[first[round]] : { lat: 0, lon: 0 } });
      act(r, m.turn, { type: 'next' });
    }
    assert.ok(m.finished);
    assert.equal(gameCard(r)?.blocks.length, first.length);
    assert.equal(m.winner, 1);
    assert.deepEqual(r.tally!.wins, [0, 1]);
    act(r, 0, { type: 'again' });
    assert.ok(r.match!.order.every((i) => !first.includes(i)));
  }
});
function solve(grid: string, word: string, path: number[] = []): number[] | null {
  if (path.length === word.length) return path;
  for (let i = 0; i < grid.length; i++)
    if (!path.includes(i) && (!path.length || adjacent(path.at(-1)!, i)) && grid[i] === word[path.length]) {
      const found = solve(grid, word, [...path, i]);
      if (found) return found;
    }
  return null;
}
test('All 72 letter grids have at least 100 unique, traceable English words', () => {
  assert.equal(boards.length, 72);
  for (const [board, list] of boards) {
    const words = list.split(' ');
    assert.equal(board.length, 16);
    assert.ok(new Set(words).size >= 100);
    for (const w of words) assert.ok(w.length >= 3 && solve(board, w), w);
  }
});
test('Online word races keep private lists, validate paths, handle concurrent moves and award uniqueness', () => {
  const r = makeRoom('WORDTEST', players, 'words', true),
    m = r.match!,
    s = m.words!;
  const ready: Move = { type: 'words', round: 0, action: 'ready' };
  act(r, 0, ready, 500);
  assert.equal(s.end, 0);
  assert.equal(view(r, 1).match!.words!.grid, '');
  assert.ok(canApplyMove(r, 1, { move: ready, rev: 0, round: 0, key: m.key }));
  act(r, 1, ready, 1000);
  assert.equal(s.end, 91000);
  const list = boards[m.order[0]][1].split(' ');
  const move = (path: number[]): Move => ({ type: 'words', action: 'find', round: 0, path });
  for (const path of [
    [1, 1, 1],
    [1, 2, 15],
    [-1, 3, 4],
    [4, 3, 2],
    [1, 2],
    [17, 18, 19],
  ])
    assert.throws(() => act(structuredClone(r), 0, move(path), 1500), GameError);
  const common = move(solve(s.grid, list[0])!),
    solo = move(solve(s.grid, list[1])!);
  act(r, 0, common, 2500);
  assert.deepEqual(view(r, 1).match!.words!.found, [[], []]);
  assert.throws(() => act(structuredClone(r), 0, common, 3500), GameError);
  assert.ok(canApplyMove(r, 1, { move: common, rev: 2, key: m.key, round: 0 }));
  act(r, 1, common, 3700);
  act(r, 1, solo, 4200);
  act(r, 0, { ...ready, action: 'finish' }, 5000);
  assert.ok(!m.revealed);
  assert.throws(() => act(structuredClone(r), 0, solo, 5100), GameError);
  act(r, 1, { ...ready, action: 'timeout' }, 91001);
  assert.ok(m.revealed);
  assert.deepEqual(m.points, [wordPoints(list[0]), wordPoints(list[0]) + wordPoints(list[1]) + 2]);
  onlineMove(r, 1, { type: 'next' });
  onlineMove(r, 0, { type: 'next' });
  assert.ok(m.finished && m.winner === 1);
  assert.equal(gameCard(r)?.blocks.length, 2);
  assert.deepEqual(r.tally!.wins, [0, 1]);
});
test('Shared-device word races give each player a full timer and clear the previous private grid', () => {
  const r = makeRoom('LOCAL', players, 'words'),
    m = r.match!;
  for (let round = 0; round < 4; round++) {
    const starts = [m.turn, 1 - m.turn];
    for (let i = 0; i < 2; i++) {
      const seat = starts[i],
        now = 1000 + i * 120000;
      assert.equal(m.turn, seat);
      assert.equal(view(r, seat, now).match!.words!.grid, '');
      act(r, seat, { type: 'words', action: 'ready', round }, now);
      assert.equal(m.words!.end, now + 90000);
      assert.throws(
        () => act(structuredClone(r), seat, { type: 'words', action: 'timeout', round }, now + 1),
        GameError,
      );
      act(r, seat, { type: 'words', action: 'timeout', round }, now + 90000);
    }
    act(r, m.turn, { type: 'next' });
  }
  assert.ok(m.finished && m.winner === -1);
  assert.equal(r.tally!.draws, 1);
  assert.equal(gameCard(r)?.blocks.length, 8);
});
test('Bowling distinguishes spares after a gutter from strikes on a fresh rack', () => {
  assert.equal(frameMarks([0, 10]), '–/');
  assert.equal(frameMarks([10, 0, 10]), 'X–/');
  assert.equal(frameMarks([0, 10, 10]), '–/X');
});

test('The map stops offering to drop pins after locking and separates two identical guesses', () => {
  const r = makeRoom('TWOPLAYS', players, 'world', true);
  const html = (seat: number) => {
    const room = view(r, seat);
    return renderToStaticMarkup(
      createElement(WorldGame, { room, m: room.match!, seat, local: false, busy: false, send() {} }),
    );
  };
  const move = { type: 'world', round: 0, pin: { lat: 12, lon: 0 } } as const;
  onlineMove(r, 0, move);
  assert.match(html(0), /your locked pin/);
  assert.match(html(1), /Tap to drop a pin/);
  assert.doesNotMatch(html(1), /Pin saved|ltMarker ltPick/);
  onlineMove(r, 1, move);
  for (const p of [0, 1]) {
    const result = html(p);
    assert.match(result, /showing both guesses/);
    assert.doesNotMatch(result, /Tap to drop a pin/);
    assert.match(result, /ltPin0" style="[^"]*rotate\(-72deg\)/);
    assert.match(result, /ltPin1" style="[^"]*rotate\(72deg\)/);
  }
});

test('Both word-race summaries show one point each when a three-letter word is shared', () => {
  const r = makeRoom('WORDPAIR', players, 'words', true);
  const m = r.match!;
  const shared = boards[m.order[0]][1].split(' ').find((w) => w.length === 3)!;
  const path = solve(m.words!.grid, shared)!;
  for (const seat of [0, 1]) act(r, seat, { type: 'words', round: 0, action: 'ready' }, 1000);
  for (const seat of [0, 1]) act(r, seat, { type: 'words', round: 0, action: 'find', path }, 2000);
  act(r, 1, { type: 'words', round: 0, action: 'timeout' }, 92000);
  for (const seat of [0, 1]) {
    const room = view(r, seat);
    const result = renderToStaticMarkup(
      createElement(WordsGame, { room, m: room.match!, seat, local: false, busy: false, send() {} }),
    );
    assert.equal(result.match(/1 point</g)?.length, 2);
    assert.doesNotMatch(result, /1 points|★/);
  }
});
