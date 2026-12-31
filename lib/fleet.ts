import { check, shuffled } from './common';
import type { Match } from './games';

export const fleetGame = {
  id: 'fleet',
  title: 'Sonar Showdown',
  category: 'Classics',
  min: 15,
  rounds: 1,
  rules:
    'Hide three boats of 4, 3 and 2 squares. Shuffle or arrange them, then lock your map. Take turns firing at one square on the other map. A burst means a hit, a ring means a miss. You each have two free sonar scans. Scan a square to count hidden boat pieces there and in its eight neighbours, then fire anywhere. Counts shrink as you score hits. Land all nine hits to win.',
} as const;

export const side = 7;
export const ocean = Array.from({ length: side * side }, (_, i) => i);
export const boats = [
  { name: 'Orca', size: 4, paint: '#ff6589' },
  { name: 'Ray', size: 3, paint: '#ffc044' },
  { name: 'Koi', size: 2, paint: '#44e4bc' },
];
export const cellsToWin = boats.reduce((sum, b) => sum + b.size, 0);
export const scanLimit = 2;
const col = (cell: number) => cell % side;
const row = (cell: number) => Math.floor(cell / side);
const onMap = (n: number) => Number.isInteger(n) && n >= 0 && n < ocean.length;
export const coord = (cell: number) => 'ABCDEFG'[col(cell)] + (row(cell) + 1);
export const nearby = (a: number, b: number) =>
  Math.abs(row(a) - row(b)) <= 1 && Math.abs(col(a) - col(b)) <= 1;

export type FleetShot = { cell: number; hit: boolean; sunk: number[] };
export type FleetState = {
  step: number;
  ships: number[][][];
  shots: FleetShot[][];
  echoes: { cell: number; count: number }[][];
};
export type FleetMove = { type: 'fleet'; step: number } & (
  { action: 'place'; ships: number[][] } | { action: 'scan' | 'fire'; cell: number }
);

// Canonical boats run right or down from their first square. Never wrap rows.
export function hull(start: number, size: number, down: boolean) {
  if (!onMap(start) || (down ? row(start) : col(start)) + size > side) return [];
  return Array.from({ length: size }, (_, j) => start + j * (down ? side : 1));
}

export function legalFleet(ships: number[][]) {
  if (!Array.isArray(ships) || ships.length !== boats.length) return false;
  const occupied = new Set<number>();
  for (const [i, { size }] of boats.entries()) {
    const boat = ships[i];
    if (!Array.isArray(boat) || boat.length !== size || !onMap(boat[0]) || !onMap(boat[1])) return false;
    const expected = hull(boat[0], size, boat[1] - boat[0] === side);
    if (!expected.length) return false;
    for (let j = 0; j < size; j++) {
      if (boat[j] !== expected[j] || occupied.has(boat[j])) return false;
      occupied.add(boat[j]);
    }
  }
  return true;
}

export function randomFleet() {
  const used = new Set<number>();
  return boats.map(({ size }) => {
    const open = ocean
      .flatMap((cell) => [hull(cell, size, false), hull(cell, size, true)])
      .filter((c) => c.length && c.every((v) => !used.has(v)));
    // The two longer boats cover at most seven cells, leaving adjacent water.
    const ship = shuffled(open)[0];
    ship.forEach((v) => used.add(v));
    return ship;
  });
}

export function prepareFleet(m: Match) {
  m.turn = m.starter;
  m.fleet = {
    step: 0,
    ships: [randomFleet(), randomFleet()],
    shots: [[], []],
    echoes: [[], []],
  };
}

export function hideFleet(v: Match, seat: number) {
  const s = v.fleet!;
  if (v.finished) return;
  v.fleet = {
    ...s,
    ships: s.ships.map((ships, i) => (i === seat ? ships : [])),
    echoes: s.echoes.map((echoes, i) => (i === seat ? echoes : [])),
  };
}

export function fleetActions(m: Match): FleetMove[] {
  const s = m.fleet;
  if (!s || m.finished) return [];
  const { step } = s;
  const seat = m.turn;
  if (step < 2) {
    if (!s.ships[seat].length) return [];
    return [{ type: 'fleet', step, action: 'place', ships: s.ships[seat].map((b) => b.slice()) }];
  }
  const fired = s.shots[seat].map((x) => x.cell);
  const actions: FleetMove[] = [];
  for (const cell of ocean)
    if (!fired.includes(cell)) actions.push({ type: 'fleet', step, action: 'fire', cell });
  if (s.echoes[seat].length < scanLimit) {
    for (const cell of ocean)
      if (!s.echoes[seat].some((p) => p.cell === cell))
        actions.push({ type: 'fleet', step, action: 'scan', cell });
  }
  return actions;
}

export function moveFleet(m: Match, seat: number, move: FleetMove) {
  const s = m.fleet;
  check(
    s && !m.finished && !m.revealed && move.type === 'fleet' && seat === m.turn && move.step === s.step,
    'Wait for your turn.',
  );
  if (s.step < 2) {
    check(move.action === 'place' && legalFleet(move.ships), 'Place all three boats without overlapping.');
    s.ships[seat] = move.ships.map((b) => b.slice());
    s.step++;
    m.turn = 1 - seat;
    return;
  }
  check((move.action === 'scan' || move.action === 'fire') && onMap(move.cell), 'Choose a square.');
  const { cell } = move;
  const target = s.ships[1 - seat];
  const history = s.shots[seat];
  const echoes = s.echoes[seat];
  const struck = (n: number) => history.some((shot) => shot.cell === n);
  if (move.action === 'scan') {
    check(echoes.length < scanLimit, 'Both scans have been used.');
    check(!echoes.some((e) => e.cell === cell), 'You have scanned this square.');
    const count = target.flat().filter((n) => nearby(cell, n) && !struck(n)).length;
    echoes.push({ cell, count });
    s.step++;
    return;
  }
  check(!struck(cell), 'You have already fired here.');
  const ship = target.find((b) => b.includes(cell));
  const sunk = ship && ship.every((n) => n === cell || struck(n)) ? ship.slice() : [];
  history.push({ cell, hit: !!ship, sunk });
  s.step++;
  if (ship) {
    m.points[seat]++;
    for (const echo of echoes) if (nearby(echo.cell, cell)) echo.count--;
    if (m.points[seat] === cellsToWin) {
      m.finished = true;
      m.winner = seat;
      return;
    }
  }
  m.turn = 1 - seat;
}
