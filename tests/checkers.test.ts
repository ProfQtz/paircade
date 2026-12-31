import test from 'node:test';
import assert from 'node:assert/strict';
import { checkersActions, moveCheckers, draughtSquare, isJump, type Checker } from '../lib/checkers';
import { makeRoom, newMatch, act, view, onlineMove, GameError, type Match } from '../lib/games';

const coordinate = (cell: string) => (8 - Number(cell[1])) * 8 + 'abcdefgh'.indexOf(cell[0]);
function position(squares: Record<string, Checker>) {
  const m = newMatch('checkers'),
    s = m.checkers!;
  s.squares.fill('.');
  for (const [square, piece] of Object.entries(squares)) s.squares[coordinate(square)] = piece;
  s.positions = [m.turn + s.squares.join('')];
  return m;
}
const step = (m: Match, code: string) =>
  moveCheckers(m, m.turn, {
    type: 'checkers',
    step: m.checkers!.step,
    from: coordinate(code.slice(0, 2)),
    to: coordinate(code.slice(2)),
  });
const choices = (m: Match) => checkersActions(m).map((a) => draughtSquare(a.from) + draughtSquare(a.to));

function openings(m: Match, depth: number): number {
  if (depth === 0) return 1;
  let total = 0;
  for (const move of checkersActions(m)) {
    const copy = structuredClone(m);
    moveCheckers(copy, m.turn, move);
    total += openings(copy, depth - Number(copy.turn !== m.turn));
  }
  return total;
}
test('Checkers opening counts include mandatory captures and full turns', () => {
  const m = newMatch('checkers');
  assert.deepEqual(choices(m), ['a3b4', 'c3b4', 'c3d4', 'e3d4', 'e3f4', 'g3f4', 'g3h4']);
  assert.deepEqual(
    [2, 3, 4].map((d) => openings(m, d)),
    [49, 302, 1469],
  );
  assert.equal(m.checkers!.squares.filter((p) => p === 'r').length, 12);
  assert.equal(m.checkers!.squares.filter((p) => p === 'b').length, 12);
});
test('Captures are compulsory and only the jumping piece can continue a chain', () => {
  const m = position({ c3: 'r', h2: 'r', d4: 'b', f6: 'b', g3: 'b' });
  assert.deepEqual(choices(m), ['c3e5', 'h2f4']);
  assert.throws(() => step(m, 'c3b4'), GameError);
  step(m, 'c3e5');
  assert.equal(m.turn, 0);
  assert.equal(m.checkers!.squares[coordinate('d4')], '.');
  assert.deepEqual(choices(m), ['e5g7']);
  assert.throws(() => step(m, 'h2f4'), GameError);
  step(m, 'e5g7');
  assert.equal(m.turn, 1);
  assert.equal(m.checkers!.forced, -1);
  assert.deepEqual(m.checkers!.log, ['c3×e5×g7']);
});
test('Crowning stops a jump sequence. Only short kings can move and jump backwards', () => {
  const m = position({ a6: 'r', b7: 'b', d7: 'b' });
  step(m, 'a6c8');
  assert.equal(m.turn, 1);
  assert.equal(m.checkers!.forced, -1);
  assert.equal(m.checkers!.squares[coordinate('c8')], 'R');
  const man = position({ e5: 'r', f4: 'b' });
  assert.deepEqual(choices(man), ['e5d6', 'e5f6']);
  const king = position({ e5: 'R', f4: 'b' });
  assert.deepEqual(choices(king), ['e5g3']);
  assert.throws(() => step(king, 'e5h2'), GameError);
  step(king, 'e5g3');
  assert(king.finished);
  assert.equal(king.winner, 0);
  assert.equal(king.checkers!.reason, 'All pieces captured');
});
test('A blockade wins and a repeated king position or 40 moves each without progress draws', () => {
  const trapped = position({ a3: 'b', b2: 'r', c1: 'r', e3: 'r' });
  step(trapped, 'e3d4');
  assert(trapped.finished);
  assert.equal(trapped.winner, 0);
  assert.equal(trapped.checkers!.reason, 'No moves left');
  const draw = position({ b8: 'R', g1: 'B' });
  for (let n = 0; n < 2; n++) for (const code of ['b8a7', 'g1h2', 'a7b8', 'h2g1']) step(draw, code);
  assert.equal(draw.checkers!.reason, 'Threefold repetition');
  assert(draw.finished);
  assert.equal(draw.winner, -1);
  const end = position({ b8: 'R', g1: 'B' });
  end.checkers!.quiet = 79;
  step(end, 'b8a7');
  assert.equal(end.checkers!.reason, '40 moves each without progress');
  const reset = position({ c3: 'r', g1: 'B' });
  reset.checkers!.quiet = 79;
  step(reset, 'c3b4');
  assert(!reset.finished);
  assert.equal(reset.checkers!.quiet, 0);
});
test('Stale, illegal and wrong-player moves never change a checker', () => {
  const m = newMatch('checkers'),
    a = checkersActions(m)[0],
    before = JSON.stringify(m);
  assert.throws(() => moveCheckers(m, 1, a), GameError);
  for (const patch of [
    { step: 1 },
    { from: -1 },
    { to: 64 },
    { to: 34 },
    { to: NaN },
    { from: 43 },
    { to: 33.1 },
  ])
    assert.throws(() => moveCheckers(m, 0, { ...a, ...patch }), GameError);
  assert.throws(() => moveCheckers(m, 1, { type: 'checkers', resign: true, step: 0 }), GameError);
  assert.equal(JSON.stringify(m), before);
});
test('Both seats agree after every move, refresh and colour-swapping rematch', () => {
  let r = makeRoom(
    'CHKR1234',
    [
      { name: 'Kit', avatar: 1 },
      { name: 'Lou', avatar: 2 },
    ],
    'checkers',
  );
  for (const starter of [0, 1]) {
    assert.equal(r.match!.turn, starter);
    let jumps = 0;
    while (!r.match!.finished) {
      r = JSON.parse(JSON.stringify(r));
      const seat = r.match!.turn,
        m = view(r, seat).match!;
      assert.deepEqual(m.checkers, view(r, 1 - seat).match!.checkers);
      assert(m.checkers!.step < 150);
      const a = checkersActions(m)[0];
      if (isJump(a)) jumps++;
      onlineMove(r, seat, a);
    }
    assert(jumps > 0);
    assert.equal(r.match!.winner, 1 - starter);
    assert.deepEqual(checkersActions(r.match!), []);
    if (!starter) for (const seat of [0, 1]) onlineMove(r, seat, { type: 'again' });
  }
  act(r, 0, { type: 'again' });
  act(r, 0, { type: 'checkers', step: 0, resign: true });
  assert.equal(r.match!.winner, 1);
  assert.equal(r.match!.checkers!.reason, 'Resignation');
});
