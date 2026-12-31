import { freshIndices } from './rotation';
import { check } from './common';
import type { Match } from './games';
import boards from './word-boards.json';

export const wordsGame = {
  id: 'words',
  title: 'Word Rush',
  category: 'Classics',
  min: 10,
  rounds: 4,
  rules:
    'Race on four grids for 90 seconds each. Slide through neighbouring letters, including diagonals, then lift to score. Or tap letters and press Add. Use a tile once per word. English words of three or more letters earn one point for three letters, three for four, six for five and ten for six or more. Earn two extra for every word only you found. Online you race together. On one device take a private turn each.',
} as const;
export const wordsOrder = (prior: number[], n: number) =>
  freshIndices(boards.length,n,prior);
export const wordPoints = (w: string) => (w.length >= 6 ? 10 : w.length === 5 ? 6 : w.length === 4 ? 3 : 1);
export function adjacent(a: number, b: number) {
  return a !== b && Math.abs((a % 4) - (b % 4)) <= 1 && Math.abs(Math.floor(a / 4) - Math.floor(b / 4)) <= 1;
}
export type WordsState = {
  grid: string;
  ready: boolean[];
  done: boolean[];
  end: number;
  serverNow?: number;
  found: string[][];
  log: { found: string[][]; scores: number[]; unique: number[] }[];
};
export type WordsMove = { type: 'words'; round: number } & (
  { action: 'ready' | 'timeout' | 'finish' } | { action: 'find'; path: number[] }
);
export function prepareWords(m: Match) {
  m.turn = (m.starter + m.round) % 2;
  // Rotate or mirror the board on each visit, preserving the set of paths.
  const orientation = Math.floor(Math.random() * 8);
  const grid = [...boards[m.order[m.round]][0]]
    .map((_, i) => {
      let x = i % 4,
        y = i >> 2;
      if (orientation & 1) x = 3 - x;
      if (orientation & 2) y = 3 - y;
      if (orientation & 4) [x, y] = [y, x];
      return boards[m.order[m.round]][0][4 * y + x];
    })
    .join('');
  m.words = {
    grid,
    ready: [false, false],
    done: [false, false],
    found: [[], []],
    end: 0,
    log: m.words?.log ?? [],
  };
}
export function hideWords(m: Match, seat: number, now: number) {
  const s = m.words!;
  if (!m.revealed && !m.finished)
    m.words = {
      ...s,
      grid: s.end && s.ready[seat] ? s.grid : '',
      serverNow: now,
      found: s.found.map((words, i) => (i === seat ? words : [])),
    };
}
export function moveWords(m: Match, seat: number, v: WordsMove, local: boolean, now: number) {
  const s = m.words!;
  check(!m.finished && !m.revealed && v.round === m.round && (!local || seat === m.turn));
  if (v.action === 'ready') {
    check(!s.ready[seat] && !s.end && !s.done[seat]);
    s.ready[seat] = true;
    if (local || s.ready.every(Boolean)) s.end = now + 90000;
    return;
  }
  check(s.end && s.ready[seat]);
  if (now >= s.end) {
    if (!local) s.done = [true, true];
  } else {
    check(!s.done[seat]);
    if (v.action === 'find') {
      const path = v.path;
      check(
        Array.isArray(path) &&
          path.length >= 3 &&
          path.length <= 16 &&
          new Set(path).size === path.length &&
          path.every((n, i) => Number.isInteger(n) && n >= 0 && n < 16 && (!i || adjacent(n, path[i - 1]))),
        'Connect three or more adjacent tiles.',
      );
      const word = path.map((i) => s.grid[i]).join('');
      check(!s.found[seat].includes(word), 'Already found.');
      check(boards[m.order[m.round]][1].split(' ').includes(word), 'That word is not in the dictionary.');
      s.found[seat].push(word);
      return;
    }
    check(v.action === 'finish');
  }
  s.done[seat] = true;
  if (!s.done[1 - seat]) {
    m.turn = 1 - seat;
    if (local) s.end = 0;
    return;
  }
  s.end = 0;
  const unique = s.found.map((list, i) => list.filter((w) => !s.found[1 - i].includes(w)).length);
  const scores = s.found.map((list, i) => list.reduce((sum, w) => sum + wordPoints(w), 2 * unique[i]));
  m.points = m.points.map((v, i) => v + scores[i]);
  m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  s.log.push({ found: s.found.map((a) => a.slice()), scores, unique });
  m.revealed = true;
}
