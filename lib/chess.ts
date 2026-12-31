import type { Match } from './games';
import { check } from './common';

export const chessGame = {
  id: 'chess',
  title: 'Chess',
  category: 'Classics',
  min: 25,
  rounds: 1,
  rules:
    'White starts. Tap your piece, then a highlighted square. Trap the other king in check to win. To castle, move your king two squares. En passant and all four promotions are supported. Stalemate, insufficient material, three repetitions and 50 moves each without a capture or pawn move automatically draw. No clock. Colours swap on a rematch.',
} as const;

// Square zero is a8. White pieces are upper case. A dot marks an empty square.
const files = 'abcdefgh';
export const squareName = (n: number) => files[n % 8] + (8 - (n >> 3));
export const whitePiece = (p: string) => p >= 'A' && p <= 'Z';
const dirs = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const jumps = [
  [1, 2],
  [2, 1],
  [-1, 2],
  [-2, 1],
  [-1, -2],
  [-2, -1],
  [1, -2],
  [2, -1],
];
const offset = (i: number, dx: number, dy: number) => {
  const x = (i % 8) + dx,
    y = (i >> 3) + dy;
  return x < 0 || x >= 8 || y < 0 || y >= 8 ? -1 : y * 8 + x;
};
const rights: Record<number, string> = { 0: 'q', 7: 'k', 56: 'Q', 63: 'K' };
const promotions = ['q', 'r', 'b', 'n'] as const;
type Ply = { from: number; to: number; promotion?: (typeof promotions)[number] };
type BoardMove = { type: 'chess'; ply: number } & Ply;
export type ChessMove = BoardMove | { type: 'chess'; ply: number; resign: true };
type Position = { squares: string[]; white: boolean; castle: string; ep: number };
export type ChessState = Position & {
  half: number;
  log: string[];
  positions: string[];
  last: number[];
  inCheck: boolean;
  reason: string;
};

function attacked(b: string[], square: number, byWhite: boolean) {
  const knight = byWhite ? 'N' : 'n';
  for (const [dx, dy] of jumps) if (b[offset(square, dx, dy)] === knight) return true;
  for (let k = 0; k < dirs.length; k++) {
    const [dx, dy] = dirs[k];
    let i = offset(square, dx, dy);
    const adjacent = i;
    while (i >= 0 && b[i] === '.') i = offset(i, dx, dy);
    if (i < 0 || whitePiece(b[i]) !== byWhite) continue;
    const p = b[i].toLowerCase();
    if (p === 'q' || p === (k < 4 ? 'r' : 'b')) return true;
    if (i === adjacent && (p === 'k' || (p === 'p' && k >= 4 && dy === (byWhite ? 1 : -1)))) return true;
  }
  return false;
}
function checked(b: string[], white: boolean) {
  return attacked(b, b.indexOf(white ? 'K' : 'k'), !white);
}

function after(s: Position, move: Ply): Position {
  const { from, to, promotion } = move;
  const b = s.squares.slice(),
    p = b[from].toLowerCase();
  let castle = s.castle;
  if (p === 'k') {
    castle = castle.replace(s.white ? /[KQ]/g : /[kq]/g, '');
    if (Math.abs(from - to) === 2) {
      const rook = to > from ? from + 3 : from - 4;
      b[(from + to) / 2] = b[rook];
      b[rook] = '.';
    }
  }
  for (const i of [from, to]) if (rights[i]) castle = castle.replace(rights[i], '');
  if (p === 'p' && to === s.ep) b[to + (s.white ? 8 : -8)] = '.';
  b[to] = promotion ? (s.white ? promotion.toUpperCase() : promotion) : b[from];
  b[from] = '.';
  return {
    squares: b,
    white: !s.white,
    castle,
    ep: p === 'p' && Math.abs(to - from) === 16 ? (to + from) / 2 : -1,
  };
}

function legal(s: Position): Ply[] {
  const out: Ply[] = [],
    b = s.squares,
    w = s.white;
  for (let from = 0; from < 64; from++) {
    if (b[from] === '.' || whitePiece(b[from]) !== w) continue;
    const p = b[from].toLowerCase();
    const add = (to: number) => {
      if (to < 0 || (b[to] !== '.' && whitePiece(b[to]) === w)) return;
      if (p === 'p' && (to < 8 || to > 55)) {
        for (const promotion of promotions) out.push({ from, to, promotion });
      } else out.push({ from, to });
    };
    if (p === 'p') {
      const dy = w ? -1 : 1;
      const forward = offset(from, 0, dy);
      if (b[forward] === '.') {
        add(forward);
        if (from >> 3 === (w ? 6 : 1) && b[forward + dy * 8] === '.') add(forward + dy * 8);
      }
      for (const dx of [-1, 1]) {
        const to = offset(from, dx, dy);
        if (to >= 0 && (b[to] !== '.' || (to === s.ep && b[to - dy * 8] === (w ? 'p' : 'P')))) add(to);
      }
    } else if (p === 'n') {
      for (const [dx, dy] of jumps) add(offset(from, dx, dy));
    } else {
      for (let k = 0; k < dirs.length; k++) {
        if ((p === 'r' && k >= 4) || (p === 'b' && k < 4)) continue;
        const [dx, dy] = dirs[k];
        let to = offset(from, dx, dy);
        while (to >= 0) {
          add(to);
          if (b[to] !== '.' || p === 'k') break;
          to = offset(to, dx, dy);
        }
      }
      if (p === 'k' && from === (w ? 60 : 4) && s.castle && !checked(b, w)) {
        for (const d of [-1, 1]) {
          const rook = from + (d === 1 ? 3 : -4);
          if (!s.castle.includes(rights[rook]) || b[rook] !== (w ? 'R' : 'r')) continue;
          if (b[from + d] !== '.' || b[from + d * 2] !== '.' || (d === -1 && b[from - 3] !== '.')) continue;
          if (!attacked(b, from + d, !w)) add(from + 2 * d);
        }
      }
    }
  }
  // Check the resulting board, including any pawn taken en passant.
  return out.filter((move) => !checked(after(s, move).squares, w));
}

function key(s: Position, options: Ply[]) {
  // An en passant target matters only if it changes the moves available.
  const ep =
    s.ep >= 0 && options.some((move) => move.to === s.ep && s.squares[move.from].toLowerCase() === 'p')
      ? s.ep
      : -1;
  return s.squares.join('') + ' ' + (s.white ? 'w' : 'b') + ' ' + s.castle + ' ' + ep;
}
function insufficient(b: string[]) {
  let minor = 0,
    knights = 0,
    bishopShade = -1;
  for (let i = 0; i < 64; i++) {
    const p = b[i].toLowerCase();
    if (p === '.' || p === 'k') continue;
    if (p === 'n') knights++;
    else if (p === 'b') {
      const shade = (i + (i >> 3)) % 2;
      if (bishopShade >= 0 && bishopShade !== shade) return false;
      bishopShade = shade;
    } else return false;
    minor++;
  }
  return minor <= 1 || knights === 0;
}

function notation(b: string[], options: Ply[], { from, to, promotion }: Ply) {
  const p = b[from].toUpperCase();
  if (p === 'K' && Math.abs(to - from) === 2) return to > from ? 'O-O' : 'O-O-O';
  const capture = b[to] !== '.' || (p === 'P' && from % 8 !== to % 8);
  let prefix = p;
  if (p === 'P') prefix = capture ? files[from % 8] : '';
  else {
    const others = options.filter((move) => move.from !== from && move.to === to && b[move.from] === b[from]);
    if (others.length) {
      if (others.every((m) => m.from % 8 !== from % 8)) prefix += files[from % 8];
      else if (others.every((m) => m.from >> 3 !== from >> 3)) prefix += squareName(from)[1];
      else prefix += squareName(from);
    }
  }
  return prefix + (capture ? 'x' : '') + squareName(to) + (promotion ? '=' + promotion.toUpperCase() : '');
}

export function prepareChess(m: Match) {
  m.turn = m.starter;
  const start: Position = {
    squares: ('rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR').split(''),
    white: true,
    castle: 'KQkq',
    ep: -1,
  };
  m.chess = { ...start, half: 0, log: [], positions: [key(start, [])], last: [], inCheck: false, reason: '' };
}
export function chessActions(m: Match): BoardMove[] {
  const s = m.chess;
  return !s || m.finished ? [] : legal(s).map((move) => ({ ...move, type: 'chess', ply: s.log.length }));
}
export function moveChess(m: Match, seat: number, move: ChessMove) {
  const s = m.chess;
  check(s && !m.finished && m.turn === seat && s.log.length === move.ply);
  function finish(reason: string, winner = -1) {
    m.chess!.reason = reason;
    m.finished = true;
    m.winner = winner;
    if (winner >= 0) m.points[winner] = 1;
  }
  if ('resign' in move) {
    check(move.resign === true);
    return finish('Resignation', 1 - seat);
  }
  const options = legal(s);
  const valid = options.find(
    (a) => a.from === move.from && a.to === move.to && a.promotion === move.promotion,
  );
  check(valid, 'Choose a highlighted move.');
  const { from, to } = valid;
  const san = notation(s.squares, options, valid);
  const reset = s.squares[from].toLowerCase() === 'p' || s.squares[to] !== '.';
  const pos = after(s, valid);
  if (reset || s.castle !== pos.castle) s.positions = [];
  Object.assign(s, pos);
  s.half = reset ? 0 : s.half + 1;
  s.last = [from, to];
  m.turn = 1 - seat;
  s.inCheck = checked(s.squares, s.white);
  const replies = legal(s),
    mate = s.inCheck && !replies.length;
  s.log.push(san + (mate ? '#' : s.inCheck ? '+' : ''));
  const position = key(s, replies);
  s.positions.push(position);
  if (mate) return finish('Checkmate', seat);
  if (!replies.length) return finish('Stalemate');
  if (insufficient(s.squares)) return finish('Insufficient material');
  if (s.half >= 100) return finish('50-move rule');
  if (s.positions.filter((k) => k === position).length >= 3) return finish('Threefold repetition');
}
