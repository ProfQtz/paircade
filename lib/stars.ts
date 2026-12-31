import { check, shuffled } from './common';

// Each bit is a connection in clockwise order from north.
export const directions = [1, 2, 4, 8];
export const rotateTile = (tile: number) => ((tile << 1) & 15) | (tile >> 3);
export type Sky = { n: number; tiles: number[]; solution: number[]; turns: number; hints: number };
export function tileOwner(n: number, i: number) {
  return (Math.floor(i / n) + (i % n)) % 2;
}
function neighbour(n: number, i: number, d: number) {
  const x = i % n;
  if (d === 0) return i - n;
  if (d === 1) return x === n - 1 ? -1 : i + 1;
  if (d === 2) return i + n;
  return x === 0 ? -1 : i - 1;
}
export function litTiles({ n, tiles }: Sky) {
  const lit = new Set([0]);
  const todo = [0];
  while (todo.length) {
    const p = todo.pop()!;
    directions.forEach((bit, d) => {
      if (!(tiles[p] & bit)) return;
      const q = neighbour(n, p, d);
      if (q < 0 || q >= tiles.length || lit.has(q) || !(tiles[q] & directions[(d + 2) % 4])) return;
      lit.add(q);
      todo.push(q);
    });
  }
  return lit;
}
function path(n: number) {
  // Build a random simple path with a bounded search and a monotone fallback.
  const end = n * n - 1,
    walk = [0],
    seen = new Set(walk);
  const length = 2 * n - 1 + 2 * (n - 3);
  let budget = 450;
  function step(p: number): boolean {
    if (p === end) return walk.length >= length;
    if (--budget < 0 || walk.length >= length + 2) return false;
    for (const d of shuffled([0, 1, 2, 3])) {
      const q = neighbour(n, p, d);
      if (q < 0 || q > end || seen.has(q)) continue;
      walk.push(q);
      seen.add(q);
      if (step(q)) return true;
      seen.delete(q);
      walk.pop();
    }
    return false;
  }
  if (step(0)) return walk;
  for (const step of shuffled([...Array(n - 1).fill(1), ...Array(n - 1).fill(n)]))
    walk.push(walk.at(-1)! + step);
  return walk;
}
export function createSky(n: number): Sky {
  const solution: number[] = Array(n * n).fill(0);
  const route = path(n);
  for (let k = 1; k < route.length; k++) {
    const a = route[k - 1],
      b = route[k];
    const d = [-n, 1, n, -1].indexOf(b - a);
    solution[a] |= directions[d];
    solution[b] |= directions[(d + 2) % 4];
  }
  const tiles = solution.map((s, i) => {
    if (i === 0 || i === n * n - 1) return s;
    if (!s) return shuffled([3, 6, 12, 9, 5, 10])[0];
    const rotations = [s];
    for (let j = 0; j < 3; j++) rotations.push(rotateTile(rotations.at(-1)!));
    return shuffled(rotations.filter((r) => r !== s))[0];
  });
  return { n, solution, tiles, turns: 0, hints: 0 };
}
export function spin(sky: Sky, seat: number, cell: number, from: number, hint: boolean) {
  const { n, tiles, solution } = sky;
  check(
    Number.isInteger(cell) && cell > 0 && cell < tiles.length - 1 && tileOwner(n, cell) === seat,
    'Choose a tile in your colour.',
  );
  check(tiles[cell] === from);
  if (hint) {
    // Hints are independent of the tapped tile, so distractors cannot waste one.
    const i = solution.findIndex(
      (goal, j) => goal !== 0 && goal !== tiles[j] && tileOwner(n, j) === seat,
    );
    check(i >= 0, 'Your path is ready. Let your partner finish their tiles.');
    tiles[i] = solution[i];
    sky.hints++;
  } else tiles[cell] = rotateTile(from);
  sky.turns++;
  return litTiles(sky).has(tiles.length - 1);
}
