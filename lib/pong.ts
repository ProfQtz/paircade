import type { Match } from './games';
import { check } from './common';
import { between, breeze, finishSport, validateTurn, type Point } from './sports20';

export const pongGame = {
  id: 'pong',
  title: 'Cup Clash',
  category: 'Classics',
  min: 10,
  rounds: 1,
  rules:
    'Flick up from the ball, or tap the table to aim and press Throw. The breeze pushes your ball sideways by the distance shown. Aim into the wind to compensate. Both players get the same wind. Land in each of six cups to clear the rack. Your partner gets an equal number of turns. Most cups after twelve throws each wins.',
} as const;

export type PongMove = { type: 'pong'; step: number } & Point;
type Toss = Point & { seat: number; cup: number; wind: number };
export type PongState = {
  step: number;
  wind: number;
  sunk: number[][];
  last?: Toss;
};

export const cupRack = (quick?: boolean) =>
  quick
    ? [
        { x: 135, y: 105 },
        { x: 225, y: 105 },
        { x: 180, y: 162 },
      ]
    : [
        { x: 100, y: 72 },
        { x: 180, y: 72 },
        { x: 260, y: 72 },
        { x: 138, y: 126 },
        { x: 222, y: 126 },
        { x: 180, y: 181 },
      ];

export function preparePong(m: Match) {
  m.turn = m.starter;
  m.pong = { step: 0, wind: breeze(38), sunk: [[], []] };
}

export function movePong(m: Match, seat: number, v: PongMove, _local = false) {
  const s = m.pong!;
  validateTurn(m, seat, s, v.step);
  check(between(v.x, 30, 330) && between(v.y, 32, 230), 'Aim on the far side of the table.');
  const rack = cupRack(m.quick);
  const x = v.x + s.wind;
  const cup = rack.findIndex(
    (c, i) => !s.sunk[seat].includes(i) && ((x - c.x) / 24) ** 2 + ((v.y - c.y) / 15) ** 2 <= 1,
  );
  if (cup >= 0) {
    s.sunk[seat].push(cup);
    m.points[seat]++;
  }
  s.last = { x, y: v.y, wind: s.wind, seat, cup };
  s.step++;
  m.turn = 1 - seat;
  if (s.step % 2 === 0) {
    if (m.points.includes(rack.length) || s.step >= rack.length * 4) finishSport(m);
    else s.wind = breeze(49);
  }
}

// Every shot and both racks are public.
export function hidePong(_m: Match, _seat: number) {}
