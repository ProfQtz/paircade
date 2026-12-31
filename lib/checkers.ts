import { check } from './common';
import type { Match } from './games';

export const checkersGame = {
  id: 'checkers',
  title: 'Checkers',
  category: 'Classics',
  min: 20,
  rounds: 1,
  rules:
    'English draughts. Red starts. Move diagonally forwards on dark squares. If you can jump an opponent, you must. Choose any available capture and keep jumping with the same piece until no more jumps remain. Reaching the far row crowns your piece and ends your turn. Kings can also move and jump backwards. Take or block every opposing piece to win. Three repetitions or 40 turns each without a capture or a regular piece moving is a draw. Swap colours on a rematch.',
} as const;

type Step = { type: 'checkers'; from: number; to: number; step: number };
export type CheckersMove = Step | { type: 'checkers'; step: number; resign: true };
export type Checker = 'r' | 'b' | 'R' | 'B' | '.';
export type CheckersState = {
  squares: Checker[];
  step: number;
  forced: number;
  quiet: number;
  path: number[];
  log: string[];
  positions: string[];
  reason: string;
};

// Cell 0 is a8, red starts on the three rows nearest rank 1.
export const draughtSquare = (i: number) => 'abcdefgh'[i % 8] + (8 - (i >> 3));
export const isJump = ({ from, to }: Step) => Math.abs((from >> 3) - (to >> 3)) === 2;
export const isKing = (p: Checker) => p === 'B' || p === 'R';
export const isRed = (p: Checker) => p === 'r' || p === 'R';
const signature = (m: Match) => m.turn + m.checkers!.squares.join('');
export function prepareCheckers(m: Match) {
  m.turn = m.starter;
  const squares = Array.from({ length: 64 }, (_, i): Checker => {
    if (!((i + (i >> 3)) % 2)) return '.';
    return i < 24 ? 'b' : i >= 40 ? 'r' : '.';
  });
  m.checkers = { squares, step: 0, forced: -1, quiet: 0, path: [], log: [], positions: [], reason: '' };
  m.checkers.positions.push(signature(m));
}

export function checkersActions(m: Match): Step[] {
  const s = m.checkers;
  if (!s || m.finished) return [];
  const red = m.turn === m.starter;
  const jumps: Step[] = [],
    steps: Step[] = [];
  const { squares, step, forced } = s;
  for (let from = 0; from < 64; from++) {
    const piece = squares[from];
    if ((forced !== -1 && from !== forced) || piece === '.' || isRed(piece) !== red) continue;
    const x = from % 8;
    for (const dy of isKing(piece) ? [-8, 8] : [red ? -8 : 8]) {
      for (const dx of [-1, 1]) {
        if (x + dx < 0 || x + dx > 7) continue;
        const near = from + dy + dx;
        if (near < 0 || near >= 64) continue;
        if (squares[near] === '.') {
          if (forced === -1) steps.push({ type: 'checkers', from, to: near, step });
        } else if (isRed(squares[near]) !== red && x + 2 * dx >= 0 && x + 2 * dx <= 7) {
          const far = near + dy + dx;
          if (squares[far] === '.') jumps.push({ type: 'checkers', from, to: far, step });
        }
      }
    }
  }
  return jumps.length ? jumps : steps;
}

export function moveCheckers(m: Match, seat: number, move: CheckersMove) {
  const s = m.checkers;
  check(s && !m.finished && seat === m.turn && move.step === s.step);
  function finish(reason: string, winner = -1) {
    m.finished = true;
    m.winner = winner;
    m.checkers!.reason = reason;
    if (winner >= 0) m.points[winner] = 1;
  }
  if ('resign' in move) {
    check(move.resign === true);
    return finish('Resignation', 1 - seat);
  }
  const valid = checkersActions(m).find((v) => v.from === move.from && v.to === move.to);
  check(valid, 'Choose a highlighted move.');
  const { from, to } = valid;
  const piece = s.squares[from];
  const jump = isJump(valid),
    crowned = !isKing(piece) && (to < 8 || to >= 56);
  if (s.forced === -1) s.path = [from];
  s.path.push(to);
  s.step++;
  s.squares[from] = '.';
  s.squares[to] = crowned ? (piece === 'r' ? 'R' : 'B') : piece;
  if (jump) s.squares[(from + to) / 2] = '.';
  // A move by a man or any capture prevents a return to all earlier positions.
  if (jump || !isKing(piece)) {
    s.quiet = 0;
    s.positions = [];
  } else s.quiet++;
  s.forced = jump && !crowned ? to : -1;
  if (s.forced !== -1 && checkersActions(m).length) return;
  s.forced = -1;
  s.log.push(s.path.map(draughtSquare).join(jump ? '×' : '–') + (crowned ? ' ♛' : ''));
  m.turn = 1 - seat;
  if (!checkersActions(m).length) {
    const left = s.squares.some((p) => p !== '.' && isRed(p) === (m.turn === m.starter));
    return finish(left ? 'No moves left' : 'All pieces captured', seat);
  }
  const position = signature(m);
  s.positions.push(position);
  if (s.positions.filter((p) => p === position).length === 3) return finish('Threefold repetition');
  if (s.quiet >= 80) return finish('40 moves each without progress');
}
