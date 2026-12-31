import { check } from './common';
import type { Match } from './games';

export const gemsGame = {
  id: 'gems',
  title: 'Gem Rivals',
  category: 'Classics',
  min: 12,
  rounds: 1,
  rules:
    'Take 16 swaps each on one board. Tap two neighbours or swipe a gem to line up three or more of a kind horizontally or vertically. Each gem earns a point. The featured gem pays double for both players, then changes. The second wave pays double. The third and later waves pay triple. Hints are free. Most points wins.',
} as const;

export const jewelSide = 7;
const colours = 5;
const size = jewelSide ** 2;
export type GemsMove = { type: 'gems'; step: number; from: number; to: number };
type GemWave = { grid: number[]; cleared: number[]; earned: number };
export type GemsState = {
  step: number;
  grid: number[];
  bonus: number;
  limit: number;
  peak: number[];
  chain: number[];
  last?: { waves: GemWave[]; from: number; to: number; bonus: number; total: number; seat: number; shuffled: boolean };
};

export function gemLines(grid: number[]) {
  const hits = new Set<number>();
  for (let i = 0; i < size; i++) {
    for (const stride of [1, jewelSide]) {
      if (stride === 1 && i % jewelSide > jewelSide - 3) continue;
      if (grid[i] === grid[i + stride] && grid[i] === grid[i + 2 * stride]) {
        hits.add(i);
        hits.add(i + stride);
        hits.add(i + 2 * stride);
      }
    }
  }
  return [...hits];
}

export function swapGems(grid: number[], from: number, to: number) {
  if (
    !Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= size || to >= size ||
    grid[from] === grid[to] ||
    Math.abs(from % jewelSide - to % jewelSide) +
      Math.abs(Math.floor(from / jewelSide) - Math.floor(to / jewelSide)) !== 1
  ) return;
  const next = grid.slice();
  next[from] = grid[to];
  next[to] = grid[from];
  if (gemLines(next).length) return next;
}

export function gemHint(grid: number[]) {
  for (let i = 0; i < size; i++) {
    for (const to of [i + 1, i + jewelSide]) if (swapGems(grid, i, to)) return [i, to];
  }
  return [];
}

function gem(exclude: number[] = []) {
  const allowed = Array.from({ length: colours }, (_, i) => i).filter((v) => !exclude.includes(v));
  return allowed[Math.floor(Math.random() * allowed.length)];
}

function freshBoard() {
  // Exclude triples as we deal. Seed a legal opening only if a random board has none.
  const grid: number[] = [];
  for (let i = 0; i < size; i++) {
    const except = [];
    if (i % jewelSide >= 2 && grid[i - 1] === grid[i - 2]) except.push(grid[i - 1]);
    if (i >= 2 * jewelSide && grid[i - jewelSide] === grid[i - 2 * jewelSide]) except.push(grid[i - jewelSide]);
    grid.push(gem(except));
  }
  if (gemHint(grid).length) return grid;
  // Use a known playable diagonal pattern as a bounded fallback.
  const pattern = grid.map((_, i) => (Math.floor(i / jewelSide) + i % jewelSide) % colours);
  pattern[0] = pattern[2] = pattern[jewelSide + 1];
  return pattern;
}

export function prepareGems(m: Match) {
  m.turn = m.starter;
  m.gems = { step: 0, grid: freshBoard(), bonus: gem(), limit: m.quick ? 8 : 16, peak: [0, 0], chain: [0, 0] };
}

export function hideGems(_m: Match, _seat: number) {
  // All information is shared. New gems are generated only after each valid swap.
}

export function moveGems(m: Match, seat: number, v: GemsMove, _local = false) {
  const s = m.gems;
  check(s && !m.finished && !m.revealed && seat === m.turn && v.step === s.step);
  const { from, to } = v;
  let grid = swapGems(s.grid, from, to);
  check(grid, 'Swap neighbouring gems to match at least three.');
  const waves: GemWave[] = [];
  let total = 0;
  for (let wave = 1; wave <= 10; wave++) {
    const cleared = gemLines(grid);
    if (!cleared.length) break;
    let earned = 0;
    for (const i of cleared) earned += (grid[i] === s.bonus ? 2 : 1) * Math.min(3, wave);
    total += earned;
    waves.push({ grid, cleared, earned });
    const next: number[] = [];
    for (let x = 0; x < jewelSide; x++) {
      let write = size - jewelSide + x;
      for (let i = write; i >= 0; i -= jewelSide) {
        if (!cleared.includes(i)) {
          next[write] = grid[i];
          write -= jewelSide;
        }
      }
      for (; write >= 0; write -= jewelSide) next[write] = gem();
    }
    grid = next;
  }
  const shuffled = !!gemLines(grid).length || !gemHint(grid).length;
  s.grid = shuffled ? freshBoard() : grid;
  s.last = { waves, from, to, bonus: s.bonus, total, seat, shuffled };
  m.points[seat] += total;
  s.peak[seat] = Math.max(s.peak[seat], total);
  s.chain[seat] = Math.max(s.chain[seat], waves.length);
  s.step++;
  if (s.step === s.limit * 2) {
    m.finished = true;
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  } else {
    if (s.step % 2 === 0) s.bonus = gem([s.bonus]);
    m.turn = 1 - seat;
  }
}
