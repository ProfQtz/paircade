import { roundCount } from './length';
import { check, shuffled } from './common';
import type { Match } from './games';

export const archGame = {
  id: 'arch',
  title: 'Bullseye Bay',
  category: 'Classics',
  min: 25,
  rounds: 8,
  rules:
    'Take three shots each at eight seaside ranges. Each pair of arrows shares the same wind. Tap or drag to aim, or adjust the sliders. Aim higher for longer shots and against the wind. The dotted guide shows half the drift and drop. Rings score 10, 8, 6, 4 or 2 from the centre out. Misses score 0. Double one shot per range with your golden arrow. It’s used on your third shot if you save it. Highest total wins.',
} as const;

// Distance in metres, maximum crosswind in m/s and target radius in centimetres.
export const ranges = [
  {
    name: 'Shell Cove',
    distance: 16,
    gust: 4,
    radius: 80,
    prompts: ['What would you draw in the sand for me?', 'Which beach snack would we end up sharing?'],
  },
  {
    name: 'Coconut Quay',
    distance: 21,
    gust: 5,
    radius: 78,
    prompts: ['What would you name our little sailboat?', 'What picnic food would you hide from the gulls?'],
  },
  {
    name: 'Mango Point',
    distance: 24,
    gust: 7,
    radius: 75,
    prompts: [
      'What flavour would our signature ice cream be?',
      'What would you put on our seaside café menu?',
    ],
  },
  {
    name: 'Puffin Rocks',
    distance: 26,
    gust: 8,
    radius: 71,
    prompts: [
      'Which of us would make friends with a puffin first?',
      'What’s our best impression of each other?',
    ],
  },
  {
    name: 'Coral Beach',
    distance: 28,
    gust: 9,
    radius: 68,
    prompts: [
      'What ridiculous souvenir would you buy for me?',
      'Which one of us would pack a whole suitcase for one night?',
    ],
  },
  {
    name: 'Beacon Bluff',
    distance: 31,
    gust: 8,
    radius: 65,
    prompts: [
      'What would our secret lighthouse signal mean?',
      'Which of our adventures deserves its own postcard?',
    ],
  },
  {
    name: 'Sunset Sands',
    distance: 33,
    gust: 9,
    radius: 61,
    prompts: [
      'What would make our perfect sunset date?',
      'Where would we go if we could teleport right now?',
    ],
  },
  {
    name: 'Moonlit Pier',
    distance: 36,
    gust: 9,
    radius: 57,
    prompts: [
      'What would you wish for on a shooting star?',
      'How should we celebrate our best shot tonight?',
    ],
  },
] as const;

type Aim = { x: number; y: number };
export type ArchMove = Aim & { type: 'arch'; round: number; step: number; gold: boolean };
type Hit = Aim & { seat: number; gold: boolean; points: number; bull: boolean };
export type ArchState = {
  wind: number[];
  step: number;
  hits: Hit[];
  prompt: string;
  log: { name: string; points: number[]; bulls: number[] }[];
};
export function prepareArch(m: Match) {
  const range = ranges[m.stage ?? m.round];
  const sign = Math.random() < 0.5 ? -1 : 1;
  const levels = shuffled([
    1 + Math.floor(Math.random() * (range.gust / 3)),
    Math.ceil(range.gust * 0.65),
    range.gust,
  ]);
  const wind = levels.map((n, i) => n * (i === 1 ? -sign : sign));
  m.arch = {
    wind,
    step: 0,
    hits: [],
    log: m.arch?.log ?? [],
    prompt: range.prompts[Math.floor(Math.random() * 2)],
  };
  m.turn = (m.starter + m.round) % 2;
}

// The bow is sighted for 14 m at a fixed forward speed of 70 m/s.
// Horizontal acceleration is proportional to crosswind. Coordinates are in
// centimetres, with positive x right and positive y up on the target plane.
export function drift(round: number, wind: number) {
  const d = ranges[round].distance;
  const t = d / 70;
  return { x: 50 * 0.72 * wind * t * t, y: (-50 * 9.81 * t * (d - 14)) / 70 };
}
export function impact(round: number, wind: number, aim: Aim) {
  const delta = drift(round, wind);
  const x = aim.x + delta.x,
    y = aim.y + delta.y;
  const ring = Math.max(1, Math.ceil((Math.hypot(x, y) * 5) / ranges[round].radius));
  return { x, y, bull: ring === 1, points: Math.max(0, 12 - 2 * ring) };
}
export function goldUsed(s: ArchState, seat: number) {
  return s.hits.some((h) => h.seat === seat && h.gold);
}
export function moveArch(m: Match, seat: number, move: ArchMove) {
  const s = m.arch;
  check(
    s &&
      !m.revealed &&
      !m.finished &&
      seat === m.turn &&
      s.step === move.step &&
      m.round === move.round &&
      s.step < 6,
  );
  check(
    Number.isInteger(move.x) && Number.isInteger(move.y) && Math.abs(move.x) <= 110 && Math.abs(move.y) <= 96,
    'Aim within the range.',
  );
  check(typeof move.gold === 'boolean' && (!move.gold || !goldUsed(s, seat)), 'One golden arrow per range.');
  const gold = move.gold || (s.step >= 4 && !goldUsed(s, seat));
  const result = impact(m.stage ?? m.round, s.wind[Math.floor(s.step / 2)], move);
  const points = result.points * (gold ? 2 : 1);
  s.hits.push({ seat, x: move.x, y: move.y, bull: result.bull, gold, points });
  m.points[seat] += points;
  s.step++;
  if (s.step < 6) {
    m.turn = 1 - seat;
    return;
  }
  const pointsBySeat = [0, 0],
    bulls = [0, 0];
  for (const h of s.hits) {
    pointsBySeat[h.seat] += h.points;
    if (h.bull) bulls[h.seat]++;
  }
  s.log.push({ name: ranges[m.stage ?? m.round].name, points: pointsBySeat, bulls });
  m.revealed = true;
  if (m.round === roundCount(m) - 1)
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
}

// All wind forecasts and previous arrows are public. Uncommitted aim stays local.
export function hideArch(_v: Match, _seat: number) {}
export function archActions(m: Match): ArchMove[] {
  const s = m.arch;
  if (!s || m.finished || m.revealed) return [];
  const d = drift(m.stage ?? m.round, s.wind[Math.floor(s.step / 2)]);
  return [
    { type: 'arch', round: m.round, step: s.step, x: Math.round(-d.x), y: Math.round(-d.y), gold: false },
  ];
}
