import assert from 'node:assert/strict';
import test from 'node:test';
import {
  act,
  makePlayer,
  makeRoom,
  memoryFrame,
  memoryRevealMs,
  onlineMove,
  view,
  type Room,
} from '../lib/games';

function game() {
  const room = makeRoom('MEMORY22', [makePlayer('Alex', 0, 0), makePlayer('Jo', 1, 1)], 'memory');
  room.match!.board = Array.from({ length: 16 }, (_, i) => i % 8);
  return room;
}

function flip(r: Room, cell: number) {
  onlineMove(r, r.match!.turn, { type: 'play', cell });
}

test('Both browsers get the whole mismatch window even after a delayed poll', () => {
  const r = game();
  flip(r, 0);
  flip(r, 1);
  const expiry = r.match!.until;
  for (const [seat, time] of [
    [0, expiry - 1699],
    [1, expiry - 500],
    [1, expiry + 5000],
  ]) {
    const snapshot = view(r, seat, time).match!;
    const display = memoryFrame(snapshot, '');
    assert.equal(display.until, 1700);
    assert.deepEqual(display.open, [0, 1]);
    assert.deepEqual(display.board, [0, 1, ...Array(14).fill(-1)]);
    const seen = memoryFrame(snapshot, display.missedPair!.id);
    assert.equal(seen.until, 0);
    assert.deepEqual(seen.open, []);
    assert(seen.board.every((face) => face === -1));
  }
  assert.throws(() => act(structuredClone(r), 1, { type: 'play', cell: 2 }, expiry - 1));
  assert.equal(r.match!.until, expiry);
});

test('Chat and reloads do not restart a consumed mismatch. The next flip retires the event', () => {
  const r = game();
  flip(r, 6);
  flip(r, 14);
  flip(r, 3);
  flip(r, 2);
  const id = r.match!.missedPair!.id;
  onlineMove(r, 1, { type: 'chat', text: 'So close!' });
  const snapshot = JSON.parse(JSON.stringify(view(r, 1, r.match!.until + 2000))).match;
  assert.equal(snapshot.missedPair.id, id);
  const delayed = memoryFrame(snapshot, '');
  assert.deepEqual(delayed.open, [3, 2]);
  assert.deepEqual(delayed.missedPair!.faces, [
    [3, 3],
    [2, 2],
  ]);
  const hidden = memoryFrame(snapshot, id);
  assert.equal(hidden.board[6], -2);
  assert.equal(hidden.board[14], -2);
  assert.equal(hidden.until, 0);
  assert.equal(hidden.board.filter((v) => v === -1).length, 14);
  r.match!.until = Date.now() - 1;
  flip(r, 3);
  assert.equal(view(r, 0).match!.missedPair, undefined);
  flip(r, 2);
  const next = memoryFrame(view(r, 0).match!, id);
  assert.notEqual(next.missedPair!.id, id);
  assert.equal(next.until, memoryRevealMs);
  assert.deepEqual(next.open, [3, 2]);
});

test('One-device games keep their original cooldown without replay data', () => {
  const r = game();
  act(r, 0, { type: 'play', cell: 0 }, 1000);
  act(r, 0, { type: 'play', cell: 1 }, 1000);
  assert.equal(r.match!.missedPair, undefined);
  const snapshot = view(r, 1, 1500).match!;
  assert.equal(memoryFrame(snapshot, ''), snapshot);
  assert.equal(snapshot.until, 1200);
  assert(view(r, 1, 2700).match!.board.every((face) => face === -1));
});
