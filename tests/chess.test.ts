import test from 'node:test';
import assert from 'node:assert/strict';
import { chessActions, moveChess, squareName } from '../lib/chess';
import { act, onlineMove, view, makeRoom, GameError, type Match } from '../lib/games';

const game = () =>
  makeRoom(
    'CHESS123',
    [
      { name: 'Ada', avatar: 0 },
      { name: 'Val', avatar: 1 },
    ],
    'chess',
  );
function custom(board: string, castle = '') {
  const m = game().match!;
  m.chess!.squares = board
    .replace(/[1-8]/g, (n) => '.'.repeat(Number(n)))
    .replaceAll('/', '')
    .split('');
  m.chess!.castle = castle;
  m.chess!.positions = [];
  return m;
}
function perft(m: Match, depth: number): number {
  const actions = chessActions(m);
  if (depth === 1) return actions.length;
  let n = 0;
  for (const a of actions) {
    const copy = structuredClone(m);
    moveChess(copy, m.turn, a);
    n += perft(copy, depth - 1);
  }
  return n;
}
function find(m: Match, code: string) {
  return chessActions(m).find((a) => squareName(a.from) + squareName(a.to) + (a.promotion ?? '') === code);
}
function play(m: Match, ...codes: string[]) {
  for (const code of codes) {
    const a = find(m, code);
    assert(a, code + ' must be legal');
    moveChess(m, m.turn, a);
  }
}

test('Chess legal move counts match opening and castling, promotion and endgame reference positions', () => {
  assert.equal(perft(game().match!, 3), 8902);
  const kiwi = custom('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R', 'KQkq');
  assert.equal(perft(kiwi, 3), 97862);
  assert.equal(perft(custom('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8'), 3), 2812);
  assert.equal(perft(custom('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1', 'kq'), 3), 9467);
});
test('Chess saves a move list, detects mate and swaps colours between games', () => {
  let r = game();
  for (const xy of ['f2f3', 'e7e5', 'g2g4', 'd8h4']) {
    r = JSON.parse(JSON.stringify(r));
    const seat = r.match!.turn;
    const m = view(r, seat).match!;
    onlineMove(r, seat, find(m, xy)!);
  }
  const m = r.match!;
  assert.deepEqual(m.chess!.log, ['f3', 'e5', 'g4', 'Qh4#']);
  assert.equal(m.chess!.reason, 'Checkmate');
  assert(m.finished);
  assert.equal(m.winner, 1);
  assert.deepEqual(m.points, [0, 1]);
  assert.deepEqual(chessActions(m), []);
  for (const seat of [0, 1]) onlineMove(r, seat, { type: 'again' });
  assert.equal(r.match!.turn, 1);
  assert.equal(r.match!.chess!.white, true);
  assert.deepEqual(r.match!.chess!.log, []);
  act(r, 1, { type: 'chess', ply: 0, resign: true });
  assert.equal(r.match!.winner, 0);
  assert.equal(r.match!.chess!.reason, 'Resignation');
});
test('Chess rejects out-of-turn, stale, pinned and invalid promotion moves', () => {
  const m = game().match!;
  const a = find(m, 'c2c4')!;
  const before = JSON.stringify(m);
  assert.throws(() => moveChess(m, 1, a), GameError);
  assert.throws(() => moveChess(m, 0, { ...a, ply: 2 }), GameError);
  assert.throws(() => moveChess(m, 0, { ...a, to: 66 }), GameError);
  assert.throws(() => moveChess(m, 0, { ...a, promotion: 'q' }), GameError);
  assert.throws(() => moveChess(m, 1, { type: 'chess', ply: 0, resign: true }), GameError);
  assert.equal(JSON.stringify(m), before);
  const pinned = custom('k3r3/8/8/8/8/8/4N3/4K3');
  assert.equal(find(pinned, 'e2d4'), undefined);
});
test('Chess supports both castles and prevents crossing a threatened square', () => {
  const m = custom('r3k2r/8/8/8/8/8/8/R3K2R', 'KQkq');
  play(m, 'e1g1', 'e8c8');
  assert.deepEqual(m.chess!.log, ['O-O', 'O-O-O']);
  assert.equal(m.chess!.squares.slice(0, 8).join(''), '..kr...r');
  assert.equal(m.chess!.squares.slice(56).join(''), 'R....RK.');
  assert.equal(m.chess!.castle, '');
  assert(!find(custom('k4r2/8/8/8/8/8/8/4K2R', 'K'), 'e1g1'));
});
test('En passant lasts for one move and never exposes a king', () => {
  const m = game().match!;
  play(m, 'e2e4', 'b7b6', 'e4e5', 'd7d5');
  const alt = structuredClone(m);
  play(m, 'e5d6');
  assert.equal(m.chess!.squares[27], '.');
  assert.equal(m.chess!.log.at(-1), 'exd6');
  play(alt, 'g1f3', 'g8f6');
  assert(!find(alt, 'e5d6'));
  const pin = custom('4k3/8/8/K2pP2r/8/8/8/8');
  pin.chess!.ep = 19;
  assert(!find(pin, 'e5d6'));
});
test('All four promotions work and knight underpromotion can draw', () => {
  for (const p of ['q', 'n', 'b', 'r']) {
    const m = custom('7k/P7/8/8/8/8/8/7K');
    play(m, 'a7a8' + p);
    assert.equal(m.chess!.squares[0], p.toUpperCase());
    assert.equal(m.finished, p === 'n' || p === 'b');
    if (m.finished) assert.equal(m.chess!.reason, 'Insufficient material');
  }
});
test('Draws terminate on stalemate, repetition or 50 moves each', () => {
  const m = custom('k7/2Q5/2K5/8/8/8/8/8');
  play(m, 'c7b6');
  assert.equal(m.chess!.reason, 'Stalemate');
  assert.equal(m.winner, -1);
  const r = game().match!;
  for (let n = 0; n < 2; n++) play(r, 'g1f3', 'g8f6', 'f3g1', 'f6g8');
  assert.equal(r.chess!.reason, 'Threefold repetition');
  const h = custom('2k5/8/8/8/8/8/8/4K2R');
  h.chess!.half = 99;
  play(h, 'h1h2');
  assert.equal(h.chess!.reason, '50-move rule');
});
