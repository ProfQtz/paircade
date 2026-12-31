import { check, shuffled } from './common';
import type { Match } from './games';

export const sweepGame = {
  id: 'sweep',
  title: 'Minesweeper Duo',
  category: 'Classics',
  min: 15,
  rounds: 3,
  rules:
    'Take turns opening tiles or marking mines together. Your first tap always opens a safe patch. Each number counts mines touching that tile, even diagonally. Select Flag to mark a mine. Tap a flag again to remove it. When enough adjacent mines are flagged or hit, tap the number to open its remaining neighbours. Each hit costs a heart. One free hint opens a safe tile on each board. Clear all safe tiles to earn a star for every heart left.',
} as const;

export type SweepMove = { type: 'sweep'; round: number; step: number } & (
  { action: 'open' | 'flag'; cell: number } | { action: 'hint' }
);
type Result = { stars: number; opened: number; target: number; hint: boolean };
export type SweepState = {
  side: number;
  mines: number;
  step: number;
  values: number[]; // covered = -2 in views, mine = -1
  open: boolean[];
  flags: boolean[];
  lives: number;
  hint: boolean;
  last?: { cell: number; action: 'opened' | 'marked' | 'unmarked' | 'hint' | 'hit' };
  log: Result[];
};

export function prepareSweep(m: Match) {
  const side = 6 + m.round;
  const empty = () => Array<boolean>(side * side).fill(false);
  m.turn = (m.starter + m.round) % 2;
  m.sweep = {
    side,
    mines: 5 + 3 * m.round,
    step: 0,
    lives: 3,
    hint: false,
    values: Array(side * side).fill(-2),
    open: empty(),
    flags: empty(),
    log: m.sweep?.log ?? [],
  };
}

export function hideSweep(m: Match, _seat: number) {
  const s = m.sweep!;
  if (!m.revealed) m.sweep = { ...s, values: s.values.map((value, i) => (s.open[i] ? value : -2)) };
}

function neighbours(side: number, i: number) {
  const x = i % side,
    y = Math.floor(i / side);
  const list: number[] = [];
  for (let r = Math.max(0, y - 1); r <= Math.min(side - 1, y + 1); r++) {
    for (let c = Math.max(0, x - 1); c <= Math.min(side - 1, x + 1); c++) {
      const j = r * side + c;
      if (i !== j) list.push(j);
    }
  }
  return list;
}

function spread(values: number[], around: number[][], open: boolean[], start: number, flags?: boolean[]) {
  const todo = [start];
  while (todo.length) {
    const i = todo.pop()!;
    if (open[i] || flags?.[i]) continue;
    open[i] = true;
    if (values[i] === 0) todo.push(...around[i]);
  }
}

// Simulate the simplest two deductions from visible clues to favour layouts
// that can be finished without guessing. Never reuse a generated solution as a view.
function solvable(values: number[], around: number[][], start: number, target: number) {
  const known = values.map(() => false),
    flagged = values.map(() => false);
  spread(values, around, known, start);
  if (known.filter(Boolean).length > target - 5) return false;
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < values.length; i++) {
      if (!known[i] || values[i] === 0) continue;
      const hidden = around[i].filter((j) => !known[j] && !flagged[j]);
      if (!hidden.length) continue;
      const left = values[i] - around[i].filter((j) => flagged[j]).length;
      if (left !== 0 && left !== hidden.length) continue;
      for (const j of hidden) {
        if (left === 0) spread(values, around, known, j);
        else flagged[j] = true;
      }
      changed = true;
    }
  }
  return known.filter(Boolean).length === target;
}

function layMines(s: SweepState, start: number, around: number[][]) {
  const pool = s.values.map((_, i) => i).filter((i) => i !== start && !around[start].includes(i));
  // Bound work in the room request even under repeated unlucky shuffles.
  for (let i = 0; i < 36; i++) {
    const chosen = new Set(shuffled(pool).slice(0, s.mines));
    const values = around.map((near, j) => (chosen.has(j) ? -1 : near.filter((k) => chosen.has(k)).length));
    if (solvable(values, around, start, values.length - s.mines) || i === 35) {
      s.values = values;
      break;
    }
  }
}

export function clearable(s: SweepState, cell: number) {
  if (!s.open[cell] || s.values[cell] <= 0) return [];
  const adjacent = neighbours(s.side, cell);
  const marked = adjacent.filter((i) => s.flags[i] || (s.open[i] && s.values[i] === -1));
  if (marked.length !== s.values[cell]) return [];
  return adjacent.filter((i) => !s.flags[i] && !s.open[i]);
}

export const sweepCount = (s: SweepState) => s.open.filter((seen, i) => seen && s.values[i] >= 0).length;

export function moveSweep(m: Match, seat: number, move: SweepMove) {
  const s = m.sweep;
  check(s && !m.finished && !m.revealed && seat === m.turn && move.round === m.round && move.step === s.step);
  const around = s.open.map((_, i) => neighbours(s.side, i));
  if (move.action === 'hint') {
    check(s.step > 0 && !s.hint, 'One hint per board.');
    const safe = s.values.map((_, i) => i).filter((i) => !s.open[i] && s.values[i] >= 0);
    // Correct a misplaced flag before opening deep into the board.
    const cell =
      safe.find((i) => s.flags[i]) ?? safe.find((i) => around[i].some((j) => s.open[j])) ?? safe[0];
    check(cell !== undefined);
    s.flags[cell] = false;
    s.hint = true;
    spread(s.values, around, s.open, cell, s.flags);
    s.last = { cell, action: 'hint' };
  } else {
    const cell = move.cell;
    check(Number.isInteger(cell) && cell >= 0 && cell < s.open.length);
    if (move.action === 'flag') {
      check(s.step > 0 && !s.open[cell], 'Flag a covered tile.');
      s.flags[cell] = !s.flags[cell];
      s.last = { cell, action: s.flags[cell] ? 'marked' : 'unmarked' };
    } else {
      check(move.action === 'open' && !s.flags[cell], 'Remove the flag first.');
      const cells = s.open[cell] ? clearable(s, cell) : [cell];
      check(cells.length > 0, 'Match the number of adjacent mines with flags first.');
      if (!s.step) layMines(s, cell, around);
      s.last = { cell, action: 'opened' };
      for (const j of cells) {
        spread(s.values, around, s.open, j, s.flags);
        if (s.values[j] === -1) {
          s.last = { cell: j, action: 'hit' };
          s.lives--;
          break;
        }
      }
    }
  }
  s.step++;
  const target = s.values.length - s.mines,
    opened = sweepCount(s);
  if (!s.lives || opened === target) {
    s.log.push({ stars: s.lives, opened, target, hint: s.hint });
    m.score += s.lives;
    m.revealed = true;
  } else m.turn = 1 - seat;
}
