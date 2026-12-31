import assert from 'node:assert/strict';
import test from 'node:test';
import {
  act,
  onlineMove,
  makePlayer,
  makeRoom,
  view,
  info,
  newMatch,
  games,
  GameError,
  type Room,
  type Move,
} from '../lib/games';
import { playlists, versus, result } from '../lib/night';

const room = () => makeRoom('NIGHT222', [makePlayer('Flo', 0, 0), makePlayer('Sid', 1, 1)], null);
const plan: Move = { type: 'playlist', list: { id: 'rivals', games: ['tic', 'rps', 'notes'] } };
function finishTic(r: Room) {
  for (const cell of [0, 3, 1, 4, 2]) onlineMove(r, r.match!.turn, { type: 'play', cell });
  assert(r.match!.finished);
}
test('All nine date playlists queue in order and reach a recap', () => {
  for (const list of playlists) {
    const r = room();
    act(r, 0, { type: 'playlist', list });
    for (let i = 0; i < 3; i++) {
      assert.equal(r.match!.id, list.games[i]);
      assert.equal(r.night!.index, i);
      assert.equal(r.match!.starter, i % 2);
      act(r, 0, { type: 'advance' });
    }
    assert(!r.match);
    assert.equal(r.night?.index, 3);
    assert(!r.tally);
    act(r, 0, { type: 'lobby' });
    assert(!r.night);
  }
});
test('Reject malformed playlists and prevent a second start from replacing live play', () => {
  const r = room();
  for (const bad of [
    { id: 'other', games: ['tic', 'four', 'dice'] },
    { id: 'rivals', games: ['tic', 'tic', 'dice'] },
    { id: 'rivals', games: ['tic', 'four'] },
    { id: 'rivals', games: ['tic', 'four', 'unknown'] },
  ]) {
    assert.throws(() => act(r, 0, { type: 'playlist', list: bad } as Move), GameError);
  }
  act(r, 0, plan);
  assert.throws(() => act(r, 0, plan));
  assert.throws(() => act(r, 0, { type: 'start', id: 'tic' }));
});
test('A completed match counts once across requests, chat, rematches and switching games', () => {
  const r = room();
  act(r, 0, plan);
  finishTic(r);
  assert.deepEqual(r.tally?.wins, [1, 0]);
  const key = r.match!.key;
  onlineMove(r, 1, { type: 'advance' });
  assert.throws(() => onlineMove(r, 1, { type: 'advance' }));
  onlineMove(r, 0, { type: 'chat', text: 'one more?' });
  assert.equal(r.match?.key, key);
  onlineMove(r, 0, { type: 'decline' });
  assert(!r.proposal);
  for (const seat of [0, 1]) onlineMove(r, seat, { type: 'again' });
  finishTic(r);
  assert.deepEqual(r.tally!.wins, [1, 1]);
  for (const seat of [1, 0]) onlineMove(r, seat, { type: 'advance' });
  assert.equal(r.match?.id, 'rps');
  assert.equal(r.night?.results[0]?.winner, 1);
  for (let i = 0; i < 5; i++) {
    for (const seat of [0, 1]) onlineMove(r, seat, { type: 'answer', answer: 'Rock' });
    for (const seat of [0, 1]) onlineMove(r, seat, { type: 'next' });
  }
  assert.equal(r.tally!.draws, 1);
  for (const seat of [0, 1]) onlineMove(r, seat, { type: 'advance' });
  for (let i = 0; i < 5; i++) {
    onlineMove(r, 0, { type: 'answer', answer: 'notes should never enter the scoreboard' });
    assert.equal(view(r, 1).match!.answers[0], null);
    onlineMove(r, 1, { type: 'answer', answer: 'thanks' });
    for (const seat of [0, 1]) onlineMove(r, seat, { type: 'next' });
  }
  assert.equal(r.tally?.together, 1);
  assert.equal(r.tally?.recent.length, 4);
  assert(!JSON.stringify(r.tally).includes('never enter'));
  onlineMove(r, 0, { type: 'lobby' });
  assert.equal(view(r, 1).match?.history.length, 15);
  onlineMove(r, 1, { type: 'lobby' });
  assert(!r.match);
  assert.equal(r.tally?.recent.length, 4);
});
test('A playlist skip requires both players online, does not add a win and can be declined', () => {
  const r = room();
  act(r, 0, plan);
  onlineMove(r, 1, { type: 'advance' });
  assert.equal(r.night?.index, 0);
  onlineMove(r, 0, { type: 'decline' });
  assert(!r.proposal);
  for (const seat of [0, 1]) onlineMove(r, seat, { type: 'advance' });
  assert.equal(r.night?.index, 1);
  assert(!r.tally);
});
test('All 88 games classify shared results and head-to-head results separately', () => {
  for (const g of games) {
    const m = newMatch(g.id);
    m.points = [4, 2];
    m.winner = 0;
    const x = result(m, info(g.id).rounds);
    assert.equal(x.winner, versus.includes(g.id) ? 0 : null);
    assert(!x.detail.includes('NaN'));
  }
  assert.equal(versus.length, 40);
});
test('Mind Meld needs the other player to award a discretionary point online', () => {
  const r = room();
  act(r, 0, { type: 'start', id: 'sync' });
  for (const seat of [0, 1]) onlineMove(r, seat, { type: 'answer', answer: seat ? 'New York' : 'NYC' });
  onlineMove(r, 0, { type: 'count' });
  assert.equal(r.match?.score, 0);
  assert.throws(() => onlineMove(r, 0, { type: 'count' }));
  onlineMove(r, 1, { type: 'count' });
  assert.equal(r.match?.score, 1);
});
