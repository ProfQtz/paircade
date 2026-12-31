import { check, shuffled } from './common';
import type { Match } from './games';

export const blocksGame = {
  id: 'blocks',
  title: 'Block Battle',
  category: 'Classics',
  min: 15,
  rounds: 1,
  rules:
    'Take 24 placements each. Select a shape, rotate if needed, then tap a space for its marked square and confirm. Each square earns one point. Fill a row or column to clear it, score eight bonus points and send a rock to the other board. Clear two or more lines at once for another five points. Rocks count towards lines. If no piece fits, a row is swept away for free. Most points wins.',
} as const;

export const blockSide = 7;
const cells = blockSide ** 2;
export const stone = 6;
export const shapes = [
  ['11'],
  ['111'],
  ['10', '11'],
  ['11', '11'],
  ['1111'],
  ['111', '010'],
  ['100', '111'],
  ['110', '011'],
  ['011', '110'],
  ['111', '100', '100'],
  ['111', '101'],
  ['11111'],
];
export const shapeNames = [
  'Pair', 'Trio', 'Corner', 'Square', 'Bar', 'Tee', 'Elbow', 'Zig', 'Zag', 'Big corner', 'Arch', 'Long bar',
];
export type BlocksMove = { type: 'blocks'; step: number; slot: number; rotation: number; cell: number };
export type BlocksState = {
  step: number;
  limit: number;
  grids: number[][];
  hands: number[][];
  lines: number[];
  sent: number[];
  last?: {
    seat: number;
    placed: number[];
    preview: number[];
    colour: number;
    cleared: number[];
    lines: number;
    rocks: number[];
    earned: number;
    swept: number;
  };
  supply: number[];
};

type Square = { x: number; y: number };
export function shapeSquares(id: number, rotation: number): Square[] {
  let pieces: Square[] = [];
  shapes[id].forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] === '1') pieces.push({ x, y });
  });
  for (let i = 0; i < rotation; i++) {
    const height = Math.max(...pieces.map((p) => p.y));
    pieces = pieces.map(({ x, y }) => ({ x: height - y, y: x }));
  }
  return pieces.sort((a, b) => a.y - b.y || a.x - b.x);
}

export function placement(grid: number[], shape: Square[], cell: number) {
  if (!Number.isInteger(cell) || cell < 0 || cell >= cells) return [];
  const placed: number[] = [];
  for (const piece of shape) {
    const x = (cell % blockSide) + piece.x - shape[0].x;
    const y = Math.floor(cell / blockSide) + piece.y - shape[0].y;
    const i = y * blockSide + x;
    if (x < 0 || x >= blockSide || y < 0 || y >= blockSide || grid[i]) return [];
    placed.push(i);
  }
  return placed;
}

export function firstFit(grid: number[], hand: number[]) {
  for (let slot = 0; slot < hand.length; slot++) {
    for (let rotation = 0; rotation < 4; rotation++) {
      const shape = shapeSquares(hand[slot], rotation);
      const cell = grid.findIndex((_, i) => placement(grid, shape, i).length > 0);
      if (cell >= 0) return { slot, rotation, cell };
    }
  }
}

const rows = Array.from({ length: blockSide }, (_, n) =>
  Array.from({ length: blockSide }, (_, i) => n * blockSide + i),
);
const cols = rows.map((_, n) => rows.map((row) => row[n]));
export function blockLines(grid: number[], placed: number[]) {
  const complete = [...rows, ...cols].filter((line) => line.every((i) => grid[i] || placed.includes(i)));
  const lines = complete.length;
  const earned = placed.length + 8 * lines + (lines > 1 ? 5 : 0);
  return { lines, earned, cleared: [...new Set(complete.flat())] };
}

function sendRocks(grid: number[], count: number) {
  const rocks: number[] = [];
  if (count) {
    for (const i of shuffled(rows.flat())) {
      if (grid[i] || blockLines(grid, [i]).lines) continue;
      rocks.push(i);
      grid[i] = stone;
      if (rocks.length === count) break;
    }
  }
  return rocks;
}

function ensureSpace(grid: number[], hand: number[]) {
  // A tight board may need more than one row removed for a square or elbow.
  let swept = 0;
  while (!firstFit(grid, hand)) {
    const count = (line: number[]) => line.filter((i) => grid[i]).length;
    const busiest = rows.reduce((a, b) => count(b) > count(a) ? b : a);
    for (const i of busiest) grid[i] = 0;
    swept++;
  }
  return swept;
}

export function prepareBlocks(m: Match) {
  const limit = m.quick ? 12 : 24;
  // Identical draw order for both players. Persist it for reconnects but never disclose future tiles.
  const supply = [2, 1, 3];
  while (supply.length < limit + 3) supply.push(...shuffled(shapes.map((_, i) => i)));
  m.turn = m.starter;
  m.blocks = {
    step: 0, limit, supply,
    grids: [Array(cells).fill(0), Array(cells).fill(0)],
    hands: [supply.slice(0, 3), supply.slice(0, 3)],
    lines: [0, 0],
    sent: [0, 0],
  };
}

export function hideBlocks(m: Match, _seat: number) {
  m.blocks = { ...m.blocks!, supply: [] };
}

export function moveBlocks(m: Match, seat: number, v: BlocksMove, _local = false) {
  const s = m.blocks;
  check(s && !m.finished && !m.revealed && seat === m.turn && v.step === s.step);
  const { slot, rotation, cell } = v;
  check(Number.isInteger(slot) && slot >= 0 && slot < 3);
  check(Number.isInteger(rotation) && rotation >= 0 && rotation < 4);
  const grid = s.grids[seat];
  const id = s.hands[seat][slot];
  const placed = placement(grid, shapeSquares(id, rotation), cell);
  check(placed.length, 'Choose an open spot that fits the whole shape.');
  const { lines, cleared, earned } = blockLines(grid, placed);
  const colour = 1 + id % 5;
  for (const i of placed) grid[i] = colour;
  const preview = grid.slice();
  for (const i of cleared) grid[i] = 0;
  s.hands[seat][slot] = s.supply[3 + Math.floor(s.step / 2)];
  s.lines[seat] += lines;
  m.points[seat] += earned;
  const opponent = 1 - seat;
  const rocks = sendRocks(s.grids[opponent], lines);
  s.sent[seat] += rocks.length;
  const swept = ensureSpace(s.grids[opponent], s.hands[opponent]);
  s.last = { seat, placed, preview, colour, cleared, lines, rocks, earned, swept };
  s.step++;
  if (s.step === s.limit * 2) {
    m.finished = true;
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  } else {
    m.turn = opponent;
  }
}
