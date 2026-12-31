import test from 'node:test';
import assert from 'node:assert/strict';
import {
  act,
  onlineMove,
  canApplyMove,
  makePlayer,
  makeRoom,
  view,
  type GameId,
  type Move,
} from '../lib/games';
import { gameCard, playlistCard } from '../lib/keepsake';
import { localCode, readDate } from '../lib/local-date';
import { prepareArcade, blockedClue } from '../lib/arcade';
import { forbidden } from '../lib/social';

const room = (id: GameId | null) =>
  makeRoom('DATE2222', [makePlayer('Ari', 1, 0), makePlayer('Jem', 2, 1)], id);
const line = (text: string): Move => ({ type: 'answer', answer: text });
const next = { type: 'advance' } as const;
const back = { type: 'lobby' } as const;
const plan: Move = { type: 'playlist', list: { id: 'hour', games: ['tic', 'notes', 'quiz'] } };

test('Mind Meld accepts two simultaneous match votes exactly once, only on the original reveal', () => {
  const r = room('sync');
  onlineMove(r, 0, line('NYC'));
  onlineMove(r, 1, line('New York'));
  const m = r.match!;
  const request = { move: { type: 'count' } as const, rev: r.revision, key: m.key, round: m.round };
  const card = gameCard(view(r, 0));
  onlineMove(r, 0, request.move);
  assert.equal(m.score, 0);
  assert.equal(canApplyMove(r, 0, request), false);
  assert.equal(canApplyMove(r, 1, { ...request, key: 'old' }), false);
  assert.equal(canApplyMove(r, 1, { ...request, round: 5 }), false);
  assert.equal(canApplyMove(r, 1, { ...request, rev: request.rev - 1 }), false);
  assert.equal(canApplyMove(r, 1, request), true);
  onlineMove(r, 1, request.move);
  assert.equal(m.score, 1);
  assert.equal(canApplyMove(r, 1, request), false);
  assert.equal(gameCard(view(r, 1))?.title, card?.title);
  for (const seat of [0, 1]) onlineMove(r, seat, { type: 'next' });
  assert.equal(canApplyMove(r, 1, request), false);
});

test('Both online players can save a playlist recap before leaving and decline without losing scores', () => {
  const r = room(null);
  onlineMove(r, 0, plan);
  for (const cell of [0, 3, 1, 4, 2]) onlineMove(r, r.match!.turn, { type: 'play', cell });
  for (let i = 0; i < 3; i++) for (const seat of [1, 0]) onlineMove(r, seat, next);
  assert.equal(r.match, null);
  const before = playlistCard(r);
  assert.ok(before);
  const request = { rev: r.revision, move: back };
  onlineMove(r, 0, back);
  assert.deepEqual(r.proposal, { action: 'lobby', by: 0 });
  assert.deepEqual(playlistCard(view(r, 1))?.blocks, before.blocks);
  assert.throws(() => onlineMove(r, 0, back));
  assert.throws(() => onlineMove(r, 1, plan));
  assert.throws(() => onlineMove(r, 1, { type: 'start', id: 'sync' }));
  assert(!canApplyMove(r, 0, request));
  assert(canApplyMove(r, 1, request));
  onlineMove(r, 1, { type: 'decline' });
  assert(!r.proposal);
  assert.equal(playlistCard(r)?.id, before.id);
  onlineMove(r, 0, back);
  assert(!canApplyMove(r, 1, request));
  onlineMove(r, 1, back);
  assert(!r.night);
  assert.deepEqual(r.tally?.wins, [1, 0]);
});
test('A waiting host and a one-device couple can still return immediately to the arcade', () => {
  const host = makeRoom('TEST2222', [makePlayer('Jem', 1, 0)], null);
  act(host, 0, plan);
  onlineMove(host, 0, back);
  assert(!host.night);
  const r = room(null);
  act(r, 0, plan);
  for (let i = 0; i < 3; i++) act(r, 0, next);
  act(r, 0, back);
  assert(!r.night);
});
test('One-device recovery restores the correct turn and keeps private answers hidden until reveal', () => {
  const r = room('notes');
  r.code = localCode;
  act(r, 0, line('A secret message'));
  const value = JSON.stringify({ room: r, seat: 1, expires: 101 });
  const saved = readDate(value, 100)!;
  assert.equal(view(saved.room, saved.seat).match!.answers[0], null);
  act(saved.room, 1, line('For you'));
  assert.equal(view(saved.room, 0).match!.answers[0], 'A secret message');
  assert.equal(readDate(value, 101), null);
  assert.equal(readDate(value.replace('LOCAL', 'DATE2222'), 100), null);
  assert.equal(readDate(value.replace('"seat":1', '"seat":2'), 100), null);
  assert.equal(readDate('invalid'), null);
});
for (const id of ['show', 'flags'] as const)
  test(
    id + ' only saves stories and reasons after both partners reveal them, including the correct round',
    () => {
      const r = room(id);
      const m = r.match!;
      const n = id === 'show' ? 5 : 8;
      for (let i = 0; i < n; i++) {
        onlineMove(r, 0, line(JSON.stringify([id === 'show' ? 'Mug' : 'Red flag', 'My story ' + i])));
        assert(!JSON.stringify(view(r, 1)).includes('My story ' + i));
        assert.equal(gameCard(view(r, 1)), null);
        onlineMove(
          r,
          1,
          line(JSON.stringify([id === 'show' ? 'Hat' : 'Green flag', i === 0 ? '' : 'Your story ' + i])),
        );
        const x = gameCard(view(r, 0))!;
        assert.equal(x.blocks.length, 1);
        assert(x.blocks[0].text.includes('My story ' + i));
        assert.equal(x.blocks[0].text.includes('Your story ' + i), i > 0);
        for (const seat of [1, 0]) onlineMove(r, seat, { type: 'next' });
      }
      const all = gameCard(view(r, 1))!;
      assert.equal(all.blocks.length, n);
      all.blocks.forEach((b, i) => assert(b.text.includes('My story ' + i)));
      assert(!JSON.stringify(r.tally).includes('My story'));
      delete m.captions;
      assert(!JSON.stringify(gameCard(r)).includes('undefined'));
      assert.equal(gameCard(r)?.blocks.length, n);
    },
  );
test('Forbidden Words catches split answers and common verb forms without banning longer unrelated words', () => {
  for (const [target, clue] of [
    ['toothbrush', 'tooth brush'],
    ['headphones', 'head phones'],
    ['lighthouse', 'light-house'],
    ['snowman', 'snow men'],
    ['suitcase', 'travelcase'],
    ['sunglasses', 'sun glasses'],
    ['sofa', 'sitting'],
    ['toaster', 'popping'],
    ['pancake', 'flipping'],
    ['hammock', 'lying'],
  ]) {
    const r = room('forbidden');
    const m = r.match!;
    m.order[0] = forbidden.findIndex((x) => x.word === target);
    prepareArcade(m);
    assert(blockedClue('Try ' + clue + '!', target, m.options), clue);
    assert.throws(() => act(r, 0, { type: 'clue', items: [clue] }), /another clue/);
    assert(!m.clue);
  }
  assert(!blockedClue('The carpet is warm', 'car', []));
  assert(!blockedClue('A light in a big house', 'lighthouse', []));
});
test('On My Scale blocks a written answer but allows natural examples', () => {
  const r = room('scale');
  r.match!.target = '2';
  for (const text of ['two', 'The secret number is TWO!', 'It’s   two.'])
    assert.throws(() => act(r, 0, { type: 'clue', items: [text] }), /gives away/);
  act(r, 0, { type: 'clue', items: ['a table for two'] });
  assert.equal(view(r, 1).match?.clue, 'a table for two');
});
