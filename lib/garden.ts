import { check, shuffled } from './common';
import type { Match } from './games';

export const gardenGame = {
  id: 'garden',
  title: 'Garden Rivals',
  category: 'Classics',
  min: 20,
  rounds: 1,
  rules:
    'Choose a flower and an empty patch. The missing flower takes its place in the tray. Each plant earns 1 point, plus 3 for matching a golden outline and 2 for each matching flower beside it, even your partner’s. Count up, down, left and right. Plant 3 of the 4 flowers in a bed to earn 5 more. Once per 12-turn season, each player can water to double a move. Most points after 36 turns wins.',
} as const;

export const flowers = ['Tulip', 'Daisy', 'Violet', 'Sunny'] as const;
const species = flowers.map((_, i) => i);
export const seasons = ['Spring', 'Summer', 'Autumn'];
export const seasonLength = 12;
export const gardenSize = 36;
export type GardenMove = { type: 'garden'; flower: number; cell: number; water: boolean };
type Plant = { owner: number; flower: number };
type Gain = { base: number; outline: number; matches: number; bed: number; total: number };
export type GardenState = {
  market: number[];
  targets: number[];
  cells: (Plant | null)[];
  count: number;
  water: boolean[];
  last: { cell: number; points: number; water: boolean } | null;
  best: number[];
};

export function bedCells(bed: number) {
  const start = Math.floor(bed / 3) * 12 + (bed % 3) * 2;
  return [start, start + 1, start + 6, start + 7];
}
const bedIndex = (cell: number) => Math.floor(cell / 12) * 3 + Math.floor((cell % 6) / 2);
export function bedOwner(g: GardenState, bed: number) {
  const owners = bedCells(bed).map((i) => g.cells[i]?.owner);
  return [0, 1].find((seat) => owners.filter((x) => x === seat).length >= 3) ?? -1;
}

export function prepareGarden(m: Match) {
  // One golden outline per bed. All four flowers appear at least twice.
  const targets = Array(gardenSize).fill(-1);
  shuffled([...species, ...species, shuffled(species)[0]]).forEach((type, bed) => {
    targets[shuffled(bedCells(bed))[0]] = type;
  });
  m.garden = {
    market: shuffled(species).slice(0, 3),
    targets,
    cells: Array(gardenSize).fill(null),
    count: 0,
    water: [true, true],
    last: null,
    best: [0, 0],
  };
}

export function gardenGain(g: GardenState, seat: number, a: GardenMove): Gain {
  const { cell, flower, water } = a;
  const outline = g.targets[cell] === flower ? 3 : 0;
  const neighbours = [cell - 6, cell + 6];
  if (cell % 6 > 0) neighbours.push(cell - 1);
  if (cell % 6 < 5) neighbours.push(cell + 1);
  const matches = 2 * neighbours.filter((i) => g.cells[i]?.flower === flower).length;
  // Award the majority exactly once, on the third planting by this player.
  const owned = bedCells(bedIndex(cell)).filter((i) => g.cells[i]?.owner === seat).length;
  const bed = owned === 2 ? 5 : 0;
  return { base: 1, outline, matches, bed, total: (1 + matches + outline + bed) * (water ? 2 : 1) };
}

export function nextFlower(g: GardenState) {
  return species.find((i) => !g.market.includes(i))!;
}

export function moveGarden(m: Match, seat: number, a: GardenMove) {
  const g = m.garden;
  check(g && !m.finished && seat === m.turn, 'Wait for your turn.');
  check(a.type === 'garden' && g.market.includes(a.flower), 'Choose a flower from the tray.');
  check(Number.isInteger(a.cell) && g.cells[a.cell] === null, 'Choose an empty patch.');
  check(typeof a.water === 'boolean' && (!a.water || g.water[seat]), 'Water once per season.');
  const points = gardenGain(g, seat, a).total;
  g.market[g.market.indexOf(a.flower)] = nextFlower(g);
  g.cells[a.cell] = { flower: a.flower, owner: seat };
  if (a.water) g.water[seat] = false;
  g.last = { cell: a.cell, water: a.water, points };
  g.best[seat] = Math.max(g.best[seat], points);
  m.points[seat] += points;
  g.count++;
  m.turn = 1 - seat;
  if (g.count === gardenSize) {
    m.finished = true;
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  } else if (g.count % seasonLength === 0) {
    g.water = [true, true];
  }
}

// The board and tray (including the next flower) are public. There is no hidden deck.
export function hideGarden(_v: Match, _seat: number) {}
