import assert from 'node:assert/strict';
import test from 'node:test';
import { act, canApplyMove, GameError, makePlayer, makeRoom, onlineMove, type Room } from '../lib/games';

const room = (code = 'PAIR2222') => makeRoom(code, [makePlayer('Alex', 0, 0), makePlayer('Bea', 1, 1)], null);
const start = { type: 'start', id: 'four' } as const;
const notes = { type: 'endNotes' } as const;
const date = { type: 'endPlan' } as const;

function finishFour(r: Room) {
  for (const cell of [0, 1, 0, 1, 0, 1, 0]) act(r, r.match!.turn, { type: 'play', cell });
  assert(r.match!.finished);
}
function playlist(r: Room) {
  act(r, 0, { type: 'playlist', list: { id: 'rivals', games: ['four', 'pool', 'darts'] } });
  finishFour(r);
}
function recap(r: Room) {
  playlist(r);
  for (let i = 0; i < 3; i++) act(r, 0, { type: 'advance' });
  assert.equal(r.night?.index, 3);
  assert.equal(r.match, null);
}

test('Ending activities require a standalone result or a playlist recap', () => {
  const lobby = room();
  const live = room();
  act(live, 0, start);
  const midway = room();
  playlist(midway);
  for (const r of [lobby, live, midway]) {
    const before = structuredClone(r);
    for (const move of [date, notes]) {
      assert.throws(() => onlineMove(r, 0, move), GameError);
      assert.throws(() => act(r, 0, move), GameError);
    }
    assert.deepEqual(r, before);
  }
});

test('Shared-device endings keep the score and start a fresh match outside the playlist', () => {
  for (const move of [notes, date]) {
    const r = room('LOCAL');
    if (move.type === 'endPlan') recap(r);
    else {
      act(r, 0, start);
      finishFour(r);
    }
    act(r, 0, move);
    assert.equal(r.selected, move.type === 'endPlan' ? 'date' : 'notes');
    assert.equal(r.match?.id, r.selected);
    assert.equal(r.night, undefined);
    assert.deepEqual(r.tally?.wins, [1, 0]);
    assert.equal(r.tally?.recent.length, 1);
    assert.throws(() => act(r, 0, notes), GameError);
  }
});

test('A partner can decline an ending, then both can choose one on the same result screen', () => {
  const r = room();
  act(r, 0, start);
  finishFour(r);
  const { key, round } = r.match!;
  const previous = { key, round, move: date, rev: r.revision };
  onlineMove(r, 1, date);
  assert.deepEqual(r.proposal, { by: 1, action: 'endPlan' });
  assert.equal(r.match?.key, key);
  assert.throws(() => onlineMove(r, 1, date), GameError);
  onlineMove(r, 0, { type: 'decline' });
  assert.equal(r.proposal, undefined);
  const pending = { ...previous, rev: r.revision };
  onlineMove(r, 1, date);
  assert(!canApplyMove(r, 0, previous));
  assert(!canApplyMove(r, 0, { ...pending, move: notes }));
  assert(!canApplyMove(r, 0, { ...pending, key: 'another' }));
  assert(!canApplyMove(r, 0, { ...pending, round: round + 1 }));
  assert(canApplyMove(r, 0, pending));
  onlineMove(r, 0, date);
  assert.equal(r.match?.id, 'date');
  assert.equal(r.proposal, undefined);
  assert.deepEqual(r.tally?.wins, [1, 0]);
});

test('A recap stays visible until the second player accepts the same activity', () => {
  const r = room();
  recap(r);
  const pending = { rev: r.revision, move: notes };
  onlineMove(r, 0, notes);
  assert.equal(r.night?.results[0]?.id, 'four');
  assert.equal(r.match, null);
  assert(!canApplyMove(r, 1, { ...pending, rev: pending.rev - 1 }));
  assert(!canApplyMove(r, 1, { ...pending, move: date }));
  assert(!canApplyMove(r, 0, pending));
  assert(canApplyMove(r, 1, pending));
  onlineMove(r, 1, notes);
  assert.equal(r.selected, 'notes');
  assert.equal(r.night, undefined);
  assert.equal(r.proposal, undefined);
  assert.deepEqual(r.tally?.wins, [1, 0]);
  assert(!canApplyMove(r, 1, pending));
});
